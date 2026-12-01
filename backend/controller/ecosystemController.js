// Unified ecosystem API: access status, plans, tourism content, challenges,
// and the admin tools for pricing, access rules and subscriptions.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pool from "../config/db.js";
import { awardXP, awardBadge } from "../models/gamificationModel.js";
import { SCENE_BADGES } from "../data/ecosystemSeed.js";
import {
  resolveTier, getActiveSubscription, getAccessRules, tierAllows, requiredTierFor, canAccess,
  invalidateAccessRules,
} from "../middleware/access.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PRIVATE_ASSETS_DIR = path.resolve(__dirname, "..", "private-assets");

const EXPERIENCES = ["education", "mining", "tourism"];
const SCENES = ["kandt-house", "heritage-village", "geological-explorer"];
const fail = (res, err, msg = "Internal server error") => {
  console.error(msg, err);
  res.status(500).json({ success: false, message: msg });
};

// ── Access & onboarding ─────────────────────────────────────────────────────

export const getMyAccess = async (req, res) => {
  try {
    const [tier, subscription, rules, progress] = await Promise.all([
      resolveTier(req.user),
      getActiveSubscription(req.user.id),
      getAccessRules(),
      pool.query(
        `SELECT COUNT(*) FILTER (WHERE p.completed_at IS NOT NULL)::int AS completed,
                COUNT(DISTINCT c.scene) FILTER (WHERE p.completed_at IS NOT NULL)::int AS scenes
         FROM user_challenge_progress p JOIN challenges c ON c.id = p.challenge_id WHERE p.user_id = $1`,
        [req.user.id],
      ),
    ]);
    const saved = await pool.query(`SELECT COUNT(*)::int AS count FROM saved_items WHERE user_id = $1`, [req.user.id])
      .catch(() => ({ rows: [{ count: 0 }] }));
    const entitlements = {};
    for (const [key, required] of rules) entitlements[key] = tierAllows(tier, required);
    res.json({
      success: true,
      tier,
      subscription,
      entitlements,
      onboardedAt: req.user.onboarded_at || null,
      lastExperience: req.user.last_experience || null,
      progress: {
        challengesCompleted: progress.rows[0]?.completed || 0,
        scenesWithProgress: progress.rows[0]?.scenes || 0,
        savedItems: saved.rows[0]?.count || 0,
        xp: req.user.xp || 0,
        level: req.user.level || 1,
      },
    });
  } catch (err) { fail(res, err); }
};

export const updateOnboarding = async (req, res) => {
  try {
    const { completed, lastExperience } = req.body || {};
    if (lastExperience != null && !EXPERIENCES.includes(lastExperience)) {
      return res.status(400).json({ success: false, message: "Unknown experience" });
    }
    const { rows } = await pool.query(
      `UPDATE users SET
         onboarded_at = CASE WHEN $2::boolean IS TRUE AND onboarded_at IS NULL THEN NOW() ELSE onboarded_at END,
         last_experience = COALESCE($3, last_experience),
         updated_at = NOW()
       WHERE id = $1 RETURNING onboarded_at, last_experience`,
      [req.user.id, completed === true, lastExperience ?? null],
    );
    res.json({ success: true, onboardedAt: rows[0].onboarded_at, lastExperience: rows[0].last_experience });
  } catch (err) { fail(res, err); }
};

// ── Plans (public) ──────────────────────────────────────────────────────────

const planOut = (p) => ({
  code: p.code, name: p.name, description: p.description,
  price: p.price_amount == null ? null : Number(p.price_amount), currency: p.currency,
  billingInterval: p.billing_interval, durationDays: p.duration_days, features: p.features || [],
  renewalTerms: p.renewal_terms, cancellationTerms: p.cancellation_terms, paymentNote: p.payment_note,
  isPublished: p.is_published, sortOrder: p.sort_order,
});

export const listPlans = async (req, res) => {
  try {
    const [{ rows }, rules] = await Promise.all([
      pool.query(`SELECT * FROM plans WHERE is_published = true ORDER BY sort_order, id`),
      pool.query(`SELECT resource_key, required_tier, label FROM access_rules ORDER BY resource_key`),
    ]);
    res.json({
      success: true,
      plans: rows.map(planOut),
      rules: rules.rows.map((r) => ({ key: r.resource_key, requiredTier: r.required_tier, label: r.label })),
      paymentsEnabled: false,
    });
  } catch (err) { fail(res, err); }
};

// ── Tourism ─────────────────────────────────────────────────────────────────

export const listDestinations = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, slug, name, category, region, summary, body, image_url, image_credit, scene_slug, sources, verification_status
       FROM tourism_destinations WHERE is_published = true ORDER BY sort_order, id`,
    );
    res.json({ success: true, destinations: rows });
  } catch (err) { fail(res, err); }
};

export const listScenes = async (req, res) => {
  try {
    const tier = await resolveTier(req.user);
    const progress = await pool.query(
      `SELECT c.scene, COUNT(*)::int AS total, COUNT(p.completed_at)::int AS completed
       FROM challenges c LEFT JOIN user_challenge_progress p ON p.challenge_id = c.id AND p.user_id = $1
       WHERE c.is_published = true GROUP BY c.scene`,
      [req.user.id],
    );
    const byScene = Object.fromEntries(progress.rows.map((r) => [r.scene, r]));
    const scenes = await Promise.all(SCENES.map(async (slug) => {
      const required = await requiredTierFor(`tourism.scene.${slug}`);
      return {
        slug,
        requiredTier: required,
        unlocked: tierAllows(tier, required),
        challenges: byScene[slug]?.total || 0,
        completed: byScene[slug]?.completed || 0,
      };
    }));
    res.json({ success: true, tier, scenes });
  } catch (err) { fail(res, err); }
};

// Requires requireAccess(`tourism.scene.${slug}`) in the route.
export const getScene = async (req, res) => {
  try {
    const { slug } = req.params;
    if (!SCENES.includes(slug)) return res.status(404).json({ success: false, message: "Scene not found" });
    const tier = req.accessTier || (await resolveTier(req.user));
    const { rows } = await pool.query(
      `SELECT hotspot_key, title, body, kind, is_illustrative, tier, sources, verification_status
       FROM tourism_scene_content WHERE scene_slug = $1 ORDER BY sort_order, id`,
      [slug],
    );
    // Hotspot-level premium content is withheld, not just hidden.
    const hotspots = rows.map((h) => (tierAllows(tier, h.tier)
      ? { ...h, locked: false }
      : { hotspot_key: h.hotspot_key, title: h.title, kind: h.kind, tier: h.tier, locked: true }));
    res.json({ success: true, slug, tier, hotspots });
  } catch (err) { fail(res, err); }
};

/**
 * Premium 3D asset files. Free scene assets are served as static files by the
 * frontend; anything that must stay behind the paywall lives outside the web
 * root and is only streamed after the access check.
 *  - SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY + SUPABASE_ASSETS_BUCKET set:
 *    redirect to a 60-second signed URL from a private bucket.
 *  - otherwise: stream from backend/private-assets/<scene>/<file>.
 */
export const getSceneAsset = async (req, res) => {
  try {
    const { slug, file } = req.params;
    if (!SCENES.includes(slug) || !/^[a-z0-9][a-z0-9._-]{0,120}\.(glb|gltf|bin|ktx2|jpg|png|webp)$/i.test(file)) {
      return res.status(404).json({ success: false, message: "Not found" });
    }
    const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ASSETS_BUCKET } = process.env;
    if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY && SUPABASE_ASSETS_BUCKET) {
      const objectPath = `${slug}/${file}`;
      const r = await fetch(`${SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/sign/${encodeURIComponent(SUPABASE_ASSETS_BUCKET)}/${objectPath}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ expiresIn: 60 }),
      });
      if (!r.ok) return res.status(404).json({ success: false, message: "Not found" });
      const data = await r.json();
      res.setHeader("Cache-Control", "private, no-store");
      return res.redirect(302, `${SUPABASE_URL.replace(/\/$/, "")}/storage/v1${data.signedURL}`);
    }
    const filePath = path.resolve(PRIVATE_ASSETS_DIR, slug, file);
    if (!filePath.startsWith(PRIVATE_ASSETS_DIR + path.sep) || !fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: "Not found" });
    }
    res.setHeader("Cache-Control", "private, max-age=300");
    res.sendFile(filePath);
  } catch (err) { fail(res, err); }
};

// ── Challenges ──────────────────────────────────────────────────────────────

const challengeOut = (c, unlocked) => ({
  slug: c.slug, experience: c.experience, scene: c.scene, type: c.type, tier: c.tier,
  title: c.title, prompt: unlocked ? c.prompt : null, payload: unlocked ? c.payload : null,
  xp: c.xp, completed: !!c.completed_at, attempts: c.attempts || 0, locked: !unlocked,
  verificationStatus: c.verification_status,
});

async function challengeAllowed(user, tier, challenge) {
  // Tourism challenges sit inside a 3D scene and follow that scene's rule.
  // Mining quests have no scene rule (an unknown rule would default to premium).
  if (challenge.experience === "tourism" && !(await canAccess(user, `tourism.scene.${challenge.scene}`)).allowed) return false;
  if (challenge.tier === "premium") return tierAllows(tier, await requiredTierFor("challenges.premium"));
  return tierAllows(tier, challenge.tier);
}

export const listChallenges = async (req, res) => {
  try {
    const scene = typeof req.query.scene === "string" ? req.query.scene : null;
    const tier = await resolveTier(req.user);
    const { rows } = await pool.query(
      `SELECT c.*, p.completed_at, p.attempts FROM challenges c
       LEFT JOIN user_challenge_progress p ON p.challenge_id = c.id AND p.user_id = $1
       WHERE c.is_published = true AND ($2::text IS NULL OR c.scene = $2)
       ORDER BY c.scene, c.sort_order, c.id`,
      [req.user.id, scene],
    );
    const out = [];
    for (const c of rows) out.push(challengeOut(c, await challengeAllowed(req.user, tier, c)));
    res.json({ success: true, tier, challenges: out });
  } catch (err) { fail(res, err); }
};

function checkAnswer(challenge, answer) {
  const expected = challenge.answer || {};
  if (challenge.type === "quiz") return Number.isInteger(answer?.index) && answer.index === expected.index;
  if (challenge.type === "find") return typeof answer?.node === "string" && answer.node === expected.node;
  if (challenge.type === "match") {
    return Array.isArray(answer?.pairs) && Array.isArray(expected.pairs)
      && answer.pairs.length === expected.pairs.length
      && answer.pairs.every((v, i) => v === expected.pairs[i]);
  }
  return false;
}

export const submitChallenge = async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT * FROM challenges WHERE slug = $1 AND is_published = true`, [req.params.slug]);
    const challenge = rows[0];
    if (!challenge) return res.status(404).json({ success: false, message: "Challenge not found" });

    const tier = await resolveTier(req.user);
    if (!(await challengeAllowed(req.user, tier, challenge))) {
      return res.status(403).json({ success: false, code: "PREMIUM_REQUIRED", message: "This challenge needs a premium plan." });
    }

    const correct = checkAnswer(challenge, req.body?.answer);
    const attempt = await pool.query(
      `INSERT INTO user_challenge_progress (user_id, challenge_id, attempts) VALUES ($1, $2, 1)
       ON CONFLICT (user_id, challenge_id) DO UPDATE SET attempts = user_challenge_progress.attempts + 1
       RETURNING attempts, completed_at`,
      [req.user.id, challenge.id],
    );
    // Atomic: only the request that flips completed_at from NULL earns XP,
    // so repeats (or parallel submissions) never award twice.
    const newlyCompleted = correct ? (await pool.query(
      `UPDATE user_challenge_progress SET completed_at = NOW()
       WHERE user_id = $1 AND challenge_id = $2 AND completed_at IS NULL RETURNING completed_at`,
      [req.user.id, challenge.id],
    )).rows.length > 0 : false;
    const progress = { rows: [{ attempts: attempt.rows[0].attempts, completed_at: attempt.rows[0].completed_at || (newlyCompleted ? new Date() : null) }] };
    let xpAwarded = 0;
    let badge = null;
    if (newlyCompleted) {
      await awardXP(req.user.id, challenge.xp, `Challenge: ${challenge.slug}`);
      xpAwarded = challenge.xp;
      // Scene badge once every challenge the user can access in the scene is done.
      const remaining = await pool.query(
        `SELECT COUNT(*)::int AS n FROM challenges c
         LEFT JOIN user_challenge_progress p ON p.challenge_id = c.id AND p.user_id = $1
         WHERE c.scene = $2 AND c.is_published = true AND c.tier = 'free' AND p.completed_at IS NULL`,
        [req.user.id, challenge.scene],
      );
      if (remaining.rows[0].n === 0) {
        const b = await pool.query(
          `SELECT b.id, b.name, b.icon FROM badges b WHERE b.trigger_type = 'scene_complete' AND b.name = $1`,
          [SCENE_BADGES.find((x) => x.scene === challenge.scene)?.name ?? null],
        );
        if (b.rows[0]) {
          const awarded = await awardBadge(req.user.id, b.rows[0].id);
          if (awarded) badge = b.rows[0];
        }
      }
    }
    res.json({
      success: true,
      correct,
      completed: !!progress.rows[0].completed_at,
      attempts: progress.rows[0].attempts,
      explanation: correct ? challenge.explanation : null,
      xpAwarded,
      badge,
    });
  } catch (err) { fail(res, err); }
};

// ── Admin: pricing, access rules, subscriptions ─────────────────────────────

export const adminListPlans = async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT * FROM plans ORDER BY sort_order, id`);
    res.json({ success: true, plans: rows.map(planOut) });
  } catch (err) { fail(res, err); }
};

export const adminUpdatePlan = async (req, res) => {
  try {
    const b = req.body || {};
    const price = b.price === "" || b.price == null ? null : Number(b.price);
    if (price != null && (!Number.isFinite(price) || price < 0)) {
      return res.status(400).json({ success: false, message: "Price must be a positive number or empty" });
    }
    if (b.features != null && (!Array.isArray(b.features) || b.features.some((f) => typeof f !== "string"))) {
      return res.status(400).json({ success: false, message: "Features must be a list of text" });
    }
    if (b.currency != null && !/^[A-Z]{3}$/.test(b.currency)) {
      return res.status(400).json({ success: false, message: "Currency must be a 3-letter code" });
    }
    const { rows } = await pool.query(
      `UPDATE plans SET
         name = COALESCE($2, name), description = COALESCE($3, description),
         price_amount = CASE WHEN $4::boolean THEN $5::numeric ELSE price_amount END,
         currency = COALESCE($6, currency), billing_interval = COALESCE($7, billing_interval),
         duration_days = COALESCE($8, duration_days), features = COALESCE($9::jsonb, features),
         renewal_terms = COALESCE($10, renewal_terms), cancellation_terms = COALESCE($11, cancellation_terms),
         payment_note = COALESCE($12, payment_note), is_published = COALESCE($13, is_published), updated_at = NOW()
       WHERE code = $1 RETURNING *`,
      [req.params.code, b.name ?? null, b.description ?? null, "price" in b, price, b.currency ?? null,
        b.billingInterval ?? null, b.durationDays ?? null, b.features ? JSON.stringify(b.features) : null,
        b.renewalTerms ?? null, b.cancellationTerms ?? null, b.paymentNote ?? null,
        typeof b.isPublished === "boolean" ? b.isPublished : null],
    );
    if (!rows[0]) return res.status(404).json({ success: false, message: "Plan not found" });
    res.json({ success: true, plan: planOut(rows[0]) });
  } catch (err) { fail(res, err); }
};

export const adminListRules = async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT * FROM access_rules ORDER BY resource_key`);
    res.json({ success: true, rules: rows });
  } catch (err) { fail(res, err); }
};

export const adminSetRule = async (req, res) => {
  try {
    const key = req.params.key;
    const { requiredTier, label } = req.body || {};
    if (!/^[a-z0-9._-]{3,160}$/.test(key)) return res.status(400).json({ success: false, message: "Invalid resource key" });
    if (!["free", "premium", "staff"].includes(requiredTier)) {
      return res.status(400).json({ success: false, message: "requiredTier must be free, premium or staff" });
    }
    const { rows } = await pool.query(
      `INSERT INTO access_rules (resource_key, required_tier, label) VALUES ($1,$2,$3)
       ON CONFLICT (resource_key) DO UPDATE SET required_tier = EXCLUDED.required_tier,
         label = COALESCE(EXCLUDED.label, access_rules.label), updated_at = NOW()
       RETURNING *`,
      [key, requiredTier, label ?? null],
    );
    invalidateAccessRules();
    res.json({ success: true, rule: rows[0] });
  } catch (err) { fail(res, err); }
};

export const adminListSubscriptions = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT s.*, u.name AS user_name, u.email AS user_email FROM user_subscriptions s
       JOIN users u ON u.id = s.user_id ORDER BY s.created_at DESC LIMIT 200`,
    );
    res.json({ success: true, subscriptions: rows });
  } catch (err) { fail(res, err); }
};

export const adminGrantSubscription = async (req, res) => {
  try {
    const { email, userId, planCode = "premium", endsAt = null, note = null } = req.body || {};
    const plan = await pool.query(`SELECT code, duration_days FROM plans WHERE code = $1`, [planCode]);
    if (!plan.rows[0]) return res.status(400).json({ success: false, message: "Unknown plan" });
    const user = await pool.query(
      `SELECT id FROM users WHERE ($1::int IS NOT NULL AND id = $1) OR ($2::text IS NOT NULL AND lower(email) = lower($2)) LIMIT 1`,
      [Number.isInteger(userId) ? userId : null, typeof email === "string" ? email.trim() : null],
    );
    if (!user.rows[0]) return res.status(404).json({ success: false, message: "User not found" });
    let ends = endsAt ? new Date(endsAt) : null;
    if (ends && Number.isNaN(ends.getTime())) return res.status(400).json({ success: false, message: "Invalid end date" });
    if (!ends && plan.rows[0].duration_days) ends = new Date(Date.now() + plan.rows[0].duration_days * 86400000);
    // One active subscription per user: close the previous one.
    await pool.query(
      `UPDATE user_subscriptions SET status = 'cancelled', updated_at = NOW() WHERE user_id = $1 AND status = 'active'`,
      [user.rows[0].id],
    );
    const { rows } = await pool.query(
      `INSERT INTO user_subscriptions (user_id, plan_code, ends_at, source, granted_by, note)
       VALUES ($1,$2,$3,'manual_admin',$4,$5) RETURNING *`,
      [user.rows[0].id, planCode, ends, req.user.id, note],
    );
    res.status(201).json({ success: true, subscription: rows[0] });
  } catch (err) { fail(res, err); }
};

export const adminRevokeSubscription = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ success: false, message: "Invalid id" });
    const { rows } = await pool.query(
      `UPDATE user_subscriptions SET status = 'cancelled', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id],
    );
    if (!rows[0]) return res.status(404).json({ success: false, message: "Subscription not found" });
    res.json({ success: true, subscription: rows[0] });
  } catch (err) { fail(res, err); }
};
