import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import config from "../config/env.js";
import pool from "../config/db.js";
import { sendOtpEmail, sendAdminAlertEmail } from "../utils/email.js";
import { successResponse, errorResponse } from "../utils/response.js";
import {
  createUser,
  createGoogleUser,
  findUserByEmail,
  findUserById,
  findUserByGoogleId,
  getAllUsers,
  normalizeEmail,
  saveOtp,
  verifyOtp,
  clearOtp,
  markEmailVerified,
  updatePassword,
  updateUserProfile,
} from "../models/userModels.js";
import { recordDailyLogin } from "../models/gamificationModel.js";

const googleClient = new OAuth2Client(config.google.clientId, null, {
  clock_tolerance: 7200,
});

const generateToken = (id) => {
  return jwt.sign({ id }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

// 6-digit code from a cryptographically secure source.
const generateOtp = () => crypto.randomInt(100000, 1000000).toString();

const OTP_ERRORS = {
  expired: "This code has expired. Request a new one.",
  too_many: "Too many wrong codes. Request a new one.",
  invalid: "That code is not right. Check the email and try again.",
};
const otpErrorMessage = (result) => OTP_ERRORS[result?.error] || OTP_ERRORS.invalid;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const register = async (req, res) => {
  const { name, password, role = "user", explorerType } = req.body;
  const email = normalizeEmail(req.body.email);

  try {
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ success: false, message: "Enter a valid email address" });
    }

    if (name.length < 4) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 4 characters",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    // Only allow 'user' role in public registration - admin accounts must be created via script
    if (role !== "user") {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    // Validate explorer type
    const validExplorerTypes = [
      "warrior",
      "nature-lover",
      "royal-historian",
      "folktale-hunter",
      "music-explorer",
    ];
    if (explorerType && !validExplorerTypes.includes(explorerType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid explorer type",
      });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser && !existingUser.is_verified) {
      // Sign-up was started but never confirmed: take the new details and send a fresh code
      // instead of locking the person out with "account already exists".
      const hashed = await bcrypt.hash(password, 10);
      await pool.query(
        `UPDATE users SET name = $1, password = $2, explorer_type = COALESCE($3, explorer_type), updated_at = NOW() WHERE id = $4`,
        [name, hashed, explorerType || null, existingUser.id],
      );
      const otp = generateOtp();
      await saveOtp(existingUser.email, otp);
      let sent = true;
      try {
        await sendOtpEmail({ to: existingUser.email, otp, name, purpose: "verify your email" });
      } catch (emailError) {
        sent = false;
        console.error("Email sending failed during registration:", emailError.message);
      }
      return successResponse(
        res,
        { user: { id: existingUser.id, name, email: existingUser.email, role: existingUser.role }, needsVerification: true },
        sent ? "We sent a new verification code to your email." : "We could not send the email. Use Resend code to try again.",
        200,
      );
    }
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Sign in or reset your password.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await createUser({
      name,
      email,
      password: hashedPassword,
      role,
      explorerType,
    });

    const otp = generateOtp();

    await saveOtp(email, otp);

    // Try to send email, but don't fail registration if email times out
    let emailSent = false;
    try {
      await sendOtpEmail({ to: email, otp, name, purpose: "verify your email" });
      emailSent = true;
    } catch (emailError) {
      console.error("Email sending failed during registration:", emailError.message);
      // Continue with registration even if email fails
    }

    const responseData = {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };

    const message = emailSent
      ? "Registration successful. Check your email to verify your account."
      : "Registration successful. Email delivery failed - please use resend OTP or contact support if you don't receive the verification code.";

    return successResponse(res, responseData, message, 201);
  } catch (error) {
    console.error("Register error:", error);
    return errorResponse(res, "Internal server error", 500);
  }
};

export const resendOtp = async (req, res) => {
  const email = normalizeEmail(req.body.email);

  try {
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, message: "No account found with this email" });
    }

    if (user.is_verified) {
      return res.status(400).json({ success: false, message: "Email already verified" });
    }

    const otp = generateOtp();
    await saveOtp(email, otp);

    try {
      await sendOtpEmail({ to: user.email, otp, name: user.name, purpose: "verify your email" });
    } catch (emailError) {
      console.error("Resend OTP email failed:", emailError.message);
      return res.status(502).json({ success: false, message: "We could not send the email right now. Please try again in a minute." });
    }

    return res.status(200).json({
      success: true,
      message: "A new verification code has been sent to your email. Please check your inbox.",
    });
  } catch (error) {
    console.error("Resend OTP error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const verifyEmail = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const otp = String(req.body.otp || "").trim();

  try {
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const user = await verifyOtp(email, otp);
    if (!user || user.error) {
      return res.status(400).json({
        success: false,
        message: otpErrorMessage(user),
      });
    }

    await markEmailVerified(email);
    await clearOtp(email);

    const verifiedUser = await findUserByEmail(email);
    const token = generateToken(verifiedUser.id);

    // Respond immediately, then record daily login in background
    res.status(200).json({
      success: true,
      message: "Email verified",
      token,
      user: {
        id: verifiedUser.id,
        name: verifiedUser.name,
        email: verifiedUser.email,
        role: verifiedUser.role,
        explorerType: verifiedUser.explorer_type,
        xp: verifiedUser.xp,
        level: verifiedUser.level,
        currentStreak: verifiedUser.current_streak,
        bestStreak: verifiedUser.best_streak,
        totalDays: verifiedUser.total_days,
        avatar: verifiedUser.avatar,
      },
    });

    // Fire-and-forget — don't block the response
    recordDailyLogin(verifiedUser.id).catch((loginError) => {
      console.error("Daily login error:", loginError);
    });

    return;
  } catch (error) {
    console.error("Verify email error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const login = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const { password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No account found with that email address",
      });
    }

    const isMatch = user.password
      ? await bcrypt.compare(password, user.password)
      : false;
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: user.password
          ? "Wrong password. Try again or reset it."
          : "This account signs in with Google. Use Continue with Google, or reset your password to add one.",
      });
    }

    // Right password but the email was never confirmed: send a fresh code so the
    // person can finish signing in instead of hitting a dead end.
    if (!user.is_verified) {
      const otp = generateOtp();
      await saveOtp(user.email, otp);
      sendOtpEmail({ to: user.email, otp, name: user.name, purpose: "verify your email" })
        .catch((e) => console.error("Login verification email failed:", e.message));
      return res.status(403).json({
        success: false,
        code: "EMAIL_NOT_VERIFIED",
        email: user.email,
        message: "Please confirm your email first. We sent you a 6-digit code.",
      });
    }

    const token = generateToken(user.id);

    // Record daily login for gamification
    let dailyLoginResult;
    try {
      dailyLoginResult = await recordDailyLogin(user.id);
    } catch (loginError) {
      console.error("Daily login error:", loginError);
      dailyLoginResult = null;
    }

    // Security: notify owner whenever an admin account logs in (fire-and-forget)
    if (user.role === 'admin') {
      sendAdminAlertEmail({
        type: 'admin_login',
        meta: {
          userId:    user.id,
          ip:        req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress,
          userAgent: req.headers['user-agent'],
        },
      }).catch((e) => console.error('Admin login alert email failed:', e.message));
    }

    const refreshedUser = await findUserById(user.id);

    // Build user payload — admins never expose name or email in the response.
    const userPayload = {
      id:           refreshedUser.id,
      role:         refreshedUser.role,
      explorerType: refreshedUser.explorer_type,
      xp:           refreshedUser.xp,
      level:        refreshedUser.level,
      currentStreak: refreshedUser.current_streak,
      bestStreak:    refreshedUser.best_streak,
      totalDays:     refreshedUser.total_days,
      avatar:        refreshedUser.avatar,
    };

    // Only include identifying fields for non-admin accounts
    if (refreshedUser.role !== 'admin') {
      userPayload.name  = refreshedUser.name;
      userPayload.email = refreshedUser.email;
    }

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: userPayload,
      dailyLogin: dailyLoginResult,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    // Fetch full user including gamification data
    const user = await findUserById(req.user.id);
    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        explorerType: user.explorer_type,
        xp: user.xp,
        level: user.level,
        currentStreak: user.current_streak,
        bestStreak: user.best_streak,
        totalDays: user.total_days,
        avatar: user.avatar,
        bio: user.bio,
        language: user.language,
        notifications: user.notifications,
        accessibility: user.accessibility,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const forgotPassword = async (req, res) => {
  const email = normalizeEmail(req.body.email);

  try {
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If the email exists, OTP has been sent",
      });
    }

    const otp = generateOtp();

    await saveOtp(email, otp);

    try {
      await sendOtpEmail({ to: user.email, otp, name: user.name, purpose: "reset your password" });
    } catch (emailError) {
      console.warn("Forgot password OTP email failed:", emailError.message);
    }

    return res.status(200).json({
      success: true,
      message: "If the email exists, OTP has been sent",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return res.status(200).json({
      success: true,
      message: "If the email exists, OTP has been sent",
    });
  }
};

export const resetPassword = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const otp = String(req.body.otp || "").trim();
  const { newPassword } = req.body;

  try {
    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const user = await verifyOtp(email, otp);
    if (!user || user.error) {
      return res.status(400).json({
        success: false,
        message: otpErrorMessage(user),
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await updatePassword(email, hashedPassword);
    await clearOtp(email);
    // The code reached their inbox, so the email address is confirmed too.
    if (!user.is_verified) await markEmailVerified(email);

    return res.status(200).json({
      success: true,
      message: "Password reset successful",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getAllUsersController = async (req, res) => {
  try {
    const users = await getAllUsers();
    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Get all users error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

/**
 * Verify a Google ID token (from the token client / implicit flow)
 * and log the user in or create a new account.
 */
export const googleLogin = async (req, res) => {
  const { idToken, role } = req.body;

  try {
    if (!config.google.clientId || !config.google.clientSecret) {
      return res.status(501).json({ success: false, message: "Google login not configured" });
    }
    if (!idToken) {
      return res.status(400).json({ success: false, message: "Google ID token is required" });
    }
    if (role && !["user", "government"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    // Always verify the signature, audience and expiry with Google's public keys.
    // (Decoding the token without verifying it would let anyone forge a sign-in.)
    let payload = null;
    try {
      const ticket = await Promise.race([
        googleClient.verifyIdToken({ idToken, audience: config.google.clientId }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("verifyIdToken timeout")), 20000)),
      ]);
      payload = ticket.getPayload();
    } catch (err) {
      console.warn("Google verifyIdToken failed:", err.message);
      if (err.message === "verifyIdToken timeout") {
        return res.status(503).json({ success: false, message: "Could not reach Google. Please try again." });
      }
    }

    if (!payload || !payload.email || !payload.sub) {
      return res.status(400).json({ success: false, message: "Invalid Google credentials" });
    }

    if (payload.email_verified === false) {
      return res.status(400).json({ success: false, message: "Google account email not verified" });
    }

    // ── Find or create user ────────────────────────────────────────────────
    const googleId = payload.sub;
    let user = await findUserByGoogleId(googleId);

    if (!user) {
      user = await findUserByEmail(payload.email);
      if (user) {
        // Same email already registered with a password: link the Google account to it.
        await updateUserProfile(user.id, { google_id: googleId, is_verified: true });
        user = await findUserByEmail(payload.email);
      } else {
        user = await createGoogleUser({
          googleId,
          name: payload.name || "User",
          email: normalizeEmail(payload.email),
          role: role || "user",
        });
      }
    }

    if (!user.is_verified) {
      await markEmailVerified(user.email);
    }

    const token = generateToken(user.id);

    return res.status(200).json({
      success: true,
      message: "Google login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Google login error:", error);
    if (error.response?.data?.error_description) {
      return res.status(400).json({
        success: false,
        message: error.response.data.error_description,
      });
    }
    if (error.message && error.message.includes("Token used too late")) {
      return res.status(400).json({
        success: false,
        message: "Google token expired",
      });
    }
    if (
      [
        "ENOTFOUND",
        "ECONNRESET",
        "ECONNREFUSED",
        "ETIMEDOUT",
        "EAI_AGAIN",
        "ECONNABORTED",
      ].includes(error.code)
    ) {
      return res.status(503).json({
        success: false,
        message:
          "Unable to connect to Google. Please check your internet connection and try again.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Google login failed",
    });
  }
};
