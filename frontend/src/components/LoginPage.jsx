import React, { useState, useEffect, useRef } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, ShieldCheck, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import authLeftBg from '../assets/tra.png';
import authLeftBg2 from '../assets/tradi.jpg';
import authLeftBg3 from '../assets/rda.jpg';
import UmucoLogo from './UmucoLogo';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { apiUrl } from '../config/api';
import { serverMessage } from '../utils/serverMessages';


const getSlides = (t) => [
  {
    src: authLeftBg,
    heading: t('auth.slide.heading1') || 'Heritage is our',
    accent: t('auth.slide.accent1') || 'Legacy.',
    quote: t('auth.slide.quote1') || '"Heritage connects ancestral wisdom to the digital future."',
  },
  {
    src: authLeftBg2,
    heading: t('auth.slide.heading2') || 'Culture is our',
    accent: t('auth.slide.accent2') || 'Identity.',
    quote: t('auth.slide.quote2') || '"Every tradition shapes who we are becoming."',
  },
   {
     src: authLeftBg3,
     heading: t('auth.signup.slide.heading3') || 'Become part of',
     accent: t('auth.signup.slide.accent3') || 'History.',
     quote: t('auth.signup.slide.quote3') || '"Your story matters\u2014preserved, celebrated, and passed on."',
   },
];

function ImigongoPattern({ id, color, className = '' }) {
  return (
    <svg className={className} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id={id} width="56" height="56" patternUnits="userSpaceOnUse">
          <path d="M28 0 L56 28 L28 56 L0 28 Z" fill="none" stroke={color} strokeWidth="2" />
          <path d="M28 12 L44 28 L28 44 L12 28 Z" fill="none" stroke={color} strokeWidth="2" />
          <path d="M28 22 L34 28 L28 34 L22 28 Z" fill={color} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

function LeftSlideshow() {
  const { t } = useLanguage();
  const SLIDES = getSlides(t);
  const [current, setCurrent] = useState(0);
  const [textVisible, setTextVisible] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setTextVisible(false);
      setTimeout(() => {
        setCurrent(prev => (prev + 1) % SLIDES.length);
        setTextVisible(true);
      }, 250);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const goTo = (idx) => {
    if (idx === current) return;
    setTextVisible(false);
    setTimeout(() => {
      setCurrent(idx);
      setTextVisible(true);
    }, 250);
  };

  const slide = SLIDES[current];

  return (
    <div className="hidden lg:block lg:w-1/2 relative overflow-hidden bg-[#2C1A14]">
      {SLIDES.map((s, idx) => (
        <img
          key={idx}
          src={s.src}
          alt=""
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            transition: 'opacity 0.35s ease',
            opacity: idx === current ? 1 : 0,
            zIndex: idx === current ? 1 : 0,
          }}
        />
      ))}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to top, rgba(0,0,0,0.90) 0%, rgba(0,0,0,0.40) 50%, rgba(0,0,0,0.10) 100%)',
          zIndex: 2,
        }}
      />
      <div
        className="absolute inset-0 flex flex-col justify-end p-12"
        style={{ zIndex: 3 }}
      >
        <div
          style={{
            transition: 'opacity 0.25s ease, transform 0.25s ease',
            opacity: textVisible ? 1 : 0,
            transform: textVisible ? 'translateY(0px)' : 'translateY(8px)',
          }}
        >
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            {slide.heading}{' '}
            <span className="text-[#FCDFD3]">{slide.accent}</span>
          </h2>

          <div className="w-16 h-[2px] bg-[#8D493A] mb-6" />

          <p className="text-sm text-gray-200/90 leading-relaxed font-light max-w-sm">
            {slide.quote}
          </p>
        </div>
        <div className="flex items-center gap-2 mt-10">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => goTo(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              style={{
                width: idx === current ? '24px' : '8px',
                height: '8px',
                borderRadius: '4px',
                background: idx === current ? '#FCDFD3' : 'rgba(255,255,255,0.35)',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                transition: 'width 0.4s ease, background 0.4s ease',
              }}
            />
          ))}
        </div>

        <div className="mt-6 text-xs font-semibold tracking-widest text-white/40">
          {t('auth.slide.footer') || 'Preserving Rwandan Roots and Culture.'}
        </div>
      </div>
    </div>
  );
}

function LoginPage({ onNavigate, onLoginSuccess, isGovLogin = false }) {
  const { t, language } = useLanguage();
  const { login, googleLogin, completeLogin } = useAuth();
  // t() echoes the key back when a string is missing; fall back to English then.
  const tx = (key, fallback) => { const v = t(key); return !v || v === key ? fallback : v; };

  // ?reset=1&email=... opens "Forgot password" directly (used by Mining.UmucoCore).
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const linkedEmail = params?.get('email') || '';

  const [showPassword, setShowPassword] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(params?.get('reset') === '1');
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false); // signed in with an unconfirmed email
  const [isAdminCode, setIsAdminCode] = useState(false); // administrator second step (code sent after password)
  const [verificationStep, setVerificationStep] = useState('email');
  const [resetEmail, setResetEmail] = useState(linkedEmail);
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [formData, setFormData] = useState({ email: linkedEmail, password: '', rememberMe: false });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [noAccount, setNoAccount] = useState(false);
  const [notice, setNotice] = useState('');
  const [resendIn, setResendIn] = useState(0);
  const resendTimer = useRef(null);

  useEffect(() => () => clearInterval(resendTimer.current), []);

  const startResendCooldown = () => {
    clearInterval(resendTimer.current);
    setResendIn(30);
    resendTimer.current = setInterval(() => {
      setResendIn((s) => {
        if (s <= 1) { clearInterval(resendTimer.current); return 0; }
        return s - 1;
      });
    }, 1000);
  };

  const postJson = async (path, body) => {
    const response = await fetch(apiUrl(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(serverMessage(data.message, t) || tx('auth.somethingWrong', 'Something went wrong'));
    return data;
  };

  const resetCodeInputs = () => setVerificationCode(['', '', '', '', '', '']);

  const backToSignIn = (email) => {
    setIsForgotPassword(false);
    setIsVerifyingEmail(false);
    setVerificationStep('email');
    resetCodeInputs();
    setNewPassword('');
    setConfirmNewPassword('');
    setError('');
    if (email) setFormData((prev) => ({ ...prev, email, password: '' }));
  };

  const openForgotPassword = () => {
    setIsForgotPassword(true);
    setVerificationStep('email');
    setResetEmail(formData.email.trim());
    resetCodeInputs();
    setError('');
    setNotice('');
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  // Accepts one digit per box, or several at once (fast typing, SMS/email autofill),
  // spreading them across the following boxes.
  const handleCodeChange = (element, index) => {
    const digits = element.value.replace(/\D/g, '');
    const newCode = [...verificationCode];
    if (!digits) {
      newCode[index] = '';
      setVerificationCode(newCode);
      return;
    }
    digits.slice(0, 6 - index).split('').forEach((d, i) => { newCode[index + i] = d; });
    setVerificationCode(newCode);
    const inputs = element.parentElement?.querySelectorAll('input');
    const next = Math.min(index + digits.length, 5);
    if (inputs && inputs[next]) inputs[next].focus();
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !verificationCode[index] && e.target.previousSibling)
      e.target.previousSibling.focus();
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const newCode = [...verificationCode];
    pasted.split('').forEach((char, i) => { newCode[i] = char; });
    setVerificationCode(newCode);
    const nextIndex = Math.min(pasted.length, 5);
    const inputs = e.target.closest('.flex')?.querySelectorAll('input');
    if (inputs && inputs[nextIndex]) inputs[nextIndex].focus();
  };


  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);
      if (onLoginSuccess) {
        onLoginSuccess(result.user);
      } else {
        onNavigate('dashboard');
      }
    } catch (err) {
      if (err?.code === 'EMAIL_NOT_VERIFIED' || err?.code === 'MFA_REQUIRED') {
        setIsVerifyingEmail(true);
        setIsAdminCode(err.code === 'MFA_REQUIRED');
        resetCodeInputs();
        setNotice(tx('auth.verifyNotice', `We sent a 6-digit code to ${err.email || formData.email}. Enter it to finish signing in.`));
        startResendCooldown();
        return;
      }
      setNoAccount(err?.status === 404);
      setError(serverMessage(err?.message, t) || tx('auth.couldNotSignIn', 'Couldn’t sign you in'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyEmailSubmit = async (e) => {
    e.preventDefault();
    const code = verificationCode.join('');
    if (code.length !== 6) { setError(tx('auth.enterAllDigits', 'Enter all 6 digits.')); return; }
    setIsLoading(true);
    setError('');
    try {
      const data = await postJson('/auth/verify-email', { email: formData.email.trim(), otp: code });
      const signedIn = completeLogin(data.token, data.user);
      if (onLoginSuccess) onLoginSuccess(signedIn);
      else onNavigate('dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const resendVerificationCode = async () => {
    if (resendIn > 0) return;
    setError('');
    try {
      if (isAdminCode) {
        // Administrators get a fresh code by repeating the password step.
        try {
          await login(formData.email, formData.password);
        } catch (e) {
          if (e?.code !== 'MFA_REQUIRED') throw e;
        }
      } else {
        await postJson('/auth/resend-otp', { email: formData.email.trim() });
      }
      setNotice(tx('auth.codeResent', 'A new code is on its way. Check your inbox and spam folder.'));
      resetCodeInputs();
      startResendCooldown();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGoogleSuccess = async (response) => {
    setIsLoading(true);
    setError('');

    try {
      if (!response?.credential) {
        throw new Error('Google sign-in did not return a credential.');
      }
      const result = await googleLogin(response.credential);
      if (onLoginSuccess) {
        onLoginSuccess(result.user);
      } else {
        onNavigate('dashboard');
      }
    } catch (err) {
      setError(serverMessage(err?.message, t) || tx('server.googleFailed', 'Google sign-in failed. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleFailure = () => {
    setError(t('auth.googleError') || 'Google Sign-In failed');
  };


  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await postJson('/auth/forgot-password', { email: resetEmail.trim() });
      resetCodeInputs();
      setNotice(tx('auth.reset.codeSent', 'If an account uses this email, a 6-digit code is on its way. It expires in 10 minutes.'));
      setVerificationStep('code');
      startResendCooldown();
    } catch (err) {
      setError(err?.message || tx('auth.somethingWrong', 'Something went wrong'));
    } finally {
      setIsLoading(false);
    }
  };

  const resendResetCode = async () => {
    if (resendIn > 0) return;
    setError('');
    try {
      await postJson('/auth/forgot-password', { email: resetEmail.trim() });
      setNotice(tx('auth.codeResent', 'A new code is on its way. Check your inbox and spam folder.'));
      resetCodeInputs();
      startResendCooldown();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCodeSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const code = verificationCode.join('');
    if (code.length !== 6) { setError(tx('auth.enterAllDigits', 'Enter all 6 digits.')); return; }
    if (newPassword.length < 8) { setError(tx('auth.passwordTooShort', 'Use at least 8 characters for the new password.')); return; }
    if (newPassword !== confirmNewPassword) { setError(tx('auth.passwordsDontMatch', 'The two passwords do not match.')); return; }
    setIsLoading(true);
    try {
      await postJson('/auth/reset-password', { email: resetEmail.trim(), otp: code, newPassword });
      setNotice('');
      setVerificationStep('success');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const govTitle =
    language === 'rw'
      ? 'Murakaza neza, Abakozi ba Leta'
      : language === 'fr'
      ? 'Bienvenue, personnel gouvernemental'
      : 'Welcome, Government Staff';

  const govSubtitle =
    language === 'rw'
      ? "Injira ukoresheje konti yawe yemewe ya Leta."
      : language === 'fr'
      ? 'Connectez-vous avec vos identifiants gouvernementaux autorisés.'
      : 'Sign in with your authorized government credentials.';

  return (
    <section className="w-full min-h-screen flex font-sans bg-[#FDFBF7]">
      <style>{`
        @keyframes loginRise {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: none; }
        }
        .login-rise {
          opacity: 0;
          animation: loginRise 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) forwards;
          animation-delay: calc(var(--i, 0) * 90ms);
        }
        @media (prefers-reduced-motion: reduce) {
          .login-rise { opacity: 1; animation: none; }
        }
      `}</style>

      <LeftSlideshow />

      <div className="relative w-full lg:w-1/2 flex flex-col p-8 md:p-12 lg:p-16 bg-[#FAF8F5] lg:shadow-[-24px_0_48px_-32px_rgba(44,26,20,0.18)]">
        <ImigongoPattern
          id="imi-login-panel"
          color="#8D493A"
          className="absolute inset-0 w-full h-full opacity-[0.035] pointer-events-none"
        />

        <div className="relative flex items-center justify-between w-full mb-8">
          <button
            onClick={() => onNavigate('home')}
            className="inline-flex items-center space-x-2 text-xs font-semibold text-[#8D493A] hover:text-[#3E2723] transition-colors focus:outline-none"
          >
            <ArrowLeft className="w-4 h-4" />
            <span style={{ fontFamily: 'Poppins, sans-serif' }} className="font-semibold">{t('auth.backToHome') || 'Back to Home'}</span>
          </button>
          <div className="flex items-center space-x-1.5">
            <UmucoLogo style={{ width: 50, height: 50, display: 'block', flexShrink: 0, overflow: 'hidden', borderRadius: '50%' }} />
          </div>
        </div>

        <div className="relative w-full max-w-md mx-auto my-auto">
          {isVerifyingEmail ? (
            <>
              <div className="login-rise text-left mb-8" style={{ '--i': 0 }}>
                <button type="button" onClick={() => backToSignIn()}
                  className="inline-flex items-center space-x-2 text-xs font-semibold text-[#8D493A] hover:text-[#3E2723] mb-4 transition-colors">
                  <ArrowLeft className="w-4 h-4" /><span>{tx('auth.backToSignIn', 'Back to sign in')}</span>
                </button>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#8D493A] mb-2">{tx('auth.verifyEmail', 'Confirm your email')}</h1>
                <p className="text-xs md:text-sm text-[#6F5B55]">{tx('auth.enterCode', 'Enter the 6-digit code sent to')} {formData.email.trim()}.</p>
              </div>
              {notice && !error && (
                <p className="login-rise mb-4 rounded-2xl border border-[#EADBC8] bg-white px-4 py-3 text-xs leading-relaxed text-[#5F5650]" role="status" style={{ '--i': 0 }}>{notice}</p>
              )}
              {error && (
                <p className="login-rise mb-4 rounded-2xl border border-[#E8C9BE] bg-[#FCEFEA] px-4 py-3 text-xs leading-relaxed text-[#8D493A]" role="alert" style={{ '--i': 0 }}>{error}</p>
              )}
              <form onSubmit={handleVerifyEmailSubmit} className="space-y-6">
                <div className="login-rise text-left" style={{ '--i': 1 }}>
                  <div className="flex justify-between gap-2 max-w-sm mx-auto" onPaste={handleOtpPaste}>
                      {verificationCode.map((data, index) => (
                        <input key={index} type="text" inputMode="numeric" autoComplete={index === 0 ? 'one-time-code' : 'off'} name="code" maxLength="6" value={data}
                          aria-label={`${tx('auth.verificationCode', 'Verification code')} ${index + 1}`}
                          onChange={(e) => handleCodeChange(e.target, index)}
                          onKeyDown={(e) => handleKeyDown(e, index)}
                          onFocus={(e) => e.target.select()}
                          className="w-12 h-12 bg-white border border-[#EADBC8] rounded-2xl text-center text-sm font-bold text-[#2C1A14] shadow-[0_1px_2px_rgba(44,26,20,0.04)] focus:outline-none focus:border-[#8D493A] focus:ring-4 focus:ring-[#8D493A]/10 transition-all duration-200" />
                      ))}
                    </div>
                </div>
                <button type="submit" disabled={isLoading} className="login-rise w-full bg-[#8D493A] hover:bg-[#3E2723] disabled:opacity-70 text-white py-3.5 px-4 rounded-2xl font-semibold text-xs tracking-widest uppercase transition-all duration-200 shadow-[0_10px_24px_-12px_rgba(141,73,58,0.65)] hover:-translate-y-0.5" style={{ '--i': 2 }}>
                  {isLoading ? tx('auth.loading.verifying', 'Checking...') : tx('auth.confirmAndSignIn', 'Confirm and sign in')}
                </button>
                  <p className="text-center text-xs text-[#6F5B55]">
                    {tx('auth.noCode', 'No email?')}{' '}
                    <button type="button" onClick={resendVerificationCode} disabled={resendIn > 0}
                      className="font-bold text-[#8D493A] hover:underline disabled:text-neutral-400 disabled:no-underline bg-transparent border-none p-0">
                      {resendIn > 0 ? tx('auth.resendIn', 'Resend in {seconds}s').replace('{seconds}', resendIn) : tx('auth.resendOtp', 'Resend code')}
                    </button>
                  </p>
              </form>
            </>
          ) : !isForgotPassword ? (
            <>
              <div className="login-rise text-left mb-8" style={{ '--i': 0 }}>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#8D493A] mb-2 font-sans">
                  {isGovLogin ? govTitle : (t('auth.welcomeBack') || 'Welcome back.')}
                </h1>
                <p className="text-xs md:text-sm text-[#6F5B55]">
                  {isGovLogin ? govSubtitle : (t('auth.readyToAccess') || 'Access your heritage gateway and continue your journey.')}
                </p>
              </div>

              {error && (
                <div className="login-rise mb-4 rounded-2xl overflow-hidden" style={{ '--i': 0, border: '1px solid #e8dcd0', background: '#fff', boxShadow: '0 4px 16px rgba(0,0,0,0.07)' }}>
                  <div className="flex items-start gap-3 p-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: '#e8dcd0', color: '#6b3e26' }}>
                      <ShieldCheck className="w-5 h-5 text-[#8D493A]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold mb-0.5" style={{ color: '#4b2e1e' }}>
                        {noAccount ? tx('auth.accountNotFound', 'Account not found') : tx('auth.couldNotSignIn', 'Couldn’t sign you in')}
                      </p>
                      <p className="text-xs leading-relaxed" style={{ color: '#6b4c3b' }}>{error}</p>
                      <p className="text-[11px] mt-1" style={{ color: '#8a6a58' }}>
                        {noAccount ? (
                          <>
                            {tx('auth.wantToJoin', 'Want to join?')}{' '}
                            <button
                              type="button"
                              onClick={() => onNavigate('signup')}
                              className="font-bold bg-transparent border-none p-0 cursor-pointer hover:underline"
                              style={{ color: '#6b3e26' }}
                            >
                              {tx('auth.createAccount', 'Create an account')}
                            </button>
                          </>
                        ) : (
                          <>
                            {tx('auth.needHelp', 'Need help?')}{' '}
                            <button
                              type="button"
                              onClick={openForgotPassword}
                              className="font-bold bg-transparent border-none p-0 cursor-pointer hover:underline"
                              style={{ color: '#6b3e26' }}
                            >
                              {tx('auth.resetYourPassword', 'Reset your password')}
                            </button>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-5">
                <div className="login-rise relative text-left" style={{ '--i': 1 }}>
                  <label className="block text-[10px] font-bold text-[#2C1A14] tracking-wider uppercase mb-1.5">{t('auth.labelEmail') || 'Email Address'}</label>
                  <div className="relative">
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder={t('auth.placeholder.email') || 'name@domain.com'}
                      className="w-full bg-white border border-[#EADBC8]/60 rounded-2xl pl-10 pr-4 py-3.5 text-xs text-[#2C1A14] placeholder-neutral-400/70 shadow-[0_1px_2px_rgba(44,26,20,0.04)] focus:outline-none focus:border-[#8D493A] focus:ring-4 focus:ring-[#8D493A]/10 transition-all duration-200"
                      required
                    />
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"><Mail className="w-4 h-4" /></span>
                  </div>
                </div>

                <div className="login-rise relative text-left" style={{ '--i': 2 }}>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-bold text-[#2C1A14] tracking-wider uppercase">{t('auth.labelPassword') || 'Password'}</label>
                    <button
                      type="button"
                      onClick={openForgotPassword}
                      className="text-[10px] font-bold text-[#8D493A] hover:underline focus:outline-none"
                    >
                      {t('auth.forgotPassword') || 'Forgot password?'}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder={t('auth.placeholder.password') || '••••••••'}
                      className="w-full bg-white border border-[#EADBC8]/60 rounded-2xl pl-10 pr-10 py-3.5 text-xs text-[#2C1A14] placeholder-neutral-400/70 shadow-[0_1px_2px_rgba(44,26,20,0.04)] focus:outline-none focus:border-[#8D493A] focus:ring-4 focus:ring-[#8D493A]/10 transition-all duration-200"
                      required
                    />
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"><Lock className="w-4 h-4" /></span>
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 focus:outline-none">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <label className="login-rise flex items-center space-x-2 cursor-pointer select-none pt-1" style={{ '--i': 3 }}>
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleInputChange}
                    className="accent-[#8D493A] h-4 w-4 rounded border-neutral-300"
                  />
                  <span className="text-xs text-[#6F5B55]">{t('auth.rememberMe') || 'Remember me for 30 days'}</span>
                </label>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="login-rise group w-full bg-[#8D493A] hover:bg-[#723A2E] disabled:opacity-70 text-white py-3.5 px-4 rounded-2xl font-bold text-xs tracking-widest uppercase transition-all duration-200 mt-4 flex items-center justify-center space-x-2 shadow-[0_10px_24px_-12px_rgba(141,73,58,0.65)] hover:shadow-[0_14px_28px_-12px_rgba(141,73,58,0.75)] hover:-translate-y-0.5"
                  style={{ '--i': 4 }}
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                      </svg>
                      <span>{t('auth.loading.signingIn') || 'Signing In...'}</span>
                    </>
                  ) : (
                    <span className="flex items-center gap-1">
                      {t('auth.signIn') || 'Login'}
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  )}
                </button>
              </form>

              <div className="login-rise relative flex py-6 items-center" style={{ '--i': 5 }}>
                <div className="flex-grow border-t border-neutral-200"></div>
                <span className="flex-shrink mx-4 text-neutral-400 text-[11px] font-medium">{t('auth.orContinueWith') || 'or continue with'}</span>
                <div className="flex-grow border-t border-neutral-200"></div>
              </div>

              <div className="login-rise w-full mb-6" style={{ '--i': 6 }}>
                {GoogleLogin ? (
                  <div className="w-full h-[52px] flex items-center justify-center overflow-hidden rounded-2xl border border-[#EADBC8]/80 shadow-xs hover:border-[#8D493A]/50 transition-all duration-200 [&>div]:!w-full [&_iframe]:!w-full [&_iframe]:!h-[52px] [&_iframe]:!m-0 [&_iframe]:!border-none">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={handleGoogleFailure}
                      shape="rectangular"
                      theme="outline"
                      size="large"
                      width="100%"
                      logo_alignment="center"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleGoogleSuccess}
                    className="w-full h-[52px] flex items-center justify-center gap-3 border border-[#EADBC8]/80 bg-white hover:bg-[#FDFBF7] active:scale-[0.99] rounded-2xl text-xs font-semibold text-[#2C1A14] transition-all duration-200 shadow-xs hover:border-[#8D493A]/50 hover:shadow-sm"
                  >
                    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                      <path fill="#EA4335" d="M12 5.04c1.64 0 3.12.56 4.28 1.67l3.2-3.2C17.52 1.64 14.96 1 12 1 7.36 1 3.4 3.68 1.48 7.6l3.8 2.96C6.24 7.4 8.88 5.04 12 5.04z"/>
                      <path fill="#4285F4" d="M23.52 12.32c0-.8-.08-1.56-.2-2.32H12v4.4h6.48c-.28 1.48-1.12 2.72-2.36 3.56l3.68 2.84c2.16-2 3.4-4.96 3.4-8.48z"/>
                      <path fill="#FBBC05" d="M5.28 14.76c-.24-.72-.36-1.48-.36-2.28s.12-1.56.36-2.28L1.48 7.24C.52 9.16 0 11.28 0 13.5s.52 4.34 1.48 6.26l3.8-3z"/>
                      <path fill="#34A853" d="M12 23c3.24 0 5.96-1.08 7.96-2.92l-3.68-2.84c-1.04.7-2.36 1.12-4.28 1.12-3.12 0-5.76-2.36-6.72-5.52l-3.8 2.96C3.4 20.32 7.36 23 12 23z"/>
                    </svg>
                    <span>{tx('auth.signInGoogle', 'Sign in with Google')}</span>
                  </button>
                )}
              </div>

              <p className="login-rise text-xs text-[#6F5B55] mt-2 text-center" style={{ '--i': 7 }}>
                {t('auth.noAccount') || "Don't have an account?"}{' '}
                <button onClick={() => onNavigate('signup')} className="font-bold text-[#8D493A] hover:underline bg-transparent border-none p-0 cursor-pointer">
                  {t('auth.signUp') || 'Sign up'}
                </button>
              </p>
            </>
          ) : (
            <>
              <div className="login-rise text-left mb-8" style={{ '--i': 0 }}>
                <button type="button" onClick={() => backToSignIn()}
                  className="inline-flex items-center space-x-2 text-xs font-semibold text-[#8D493A] hover:text-[#3E2723] mb-4 transition-colors">
                  <ArrowLeft className="w-4 h-4" /><span>{t('auth.backToSignIn') || 'Back to Sign In'}</span>
                </button>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#8D493A] mb-2">{t('auth.resetPassword') || 'Reset Password'}</h1>
                <p className="text-xs md:text-sm text-[#6F5B55]">
                  {verificationStep === 'email' && tx('auth.reset.emailLabel', 'Enter the email you sign in with. We will send you a 6-digit code.')}
                  {verificationStep === 'code' && `${tx('auth.reset.codeLabel', 'Enter the code sent to')} ${resetEmail.trim()} ${tx('auth.reset.andNewPassword', 'and choose a new password.')}`}
                  {verificationStep === 'success' && tx('auth.reset.successLabel', 'Your password has been changed.')}
                </p>
              </div>
              {notice && !error && verificationStep !== 'success' && (
                <p className="login-rise mb-4 rounded-2xl border border-[#EADBC8] bg-white px-4 py-3 text-xs leading-relaxed text-[#5F5650]" role="status" style={{ '--i': 0 }}>{notice}</p>
              )}
              {error && (
                <p className="login-rise mb-4 rounded-2xl border border-[#E8C9BE] bg-[#FCEFEA] px-4 py-3 text-xs leading-relaxed text-[#8D493A]" role="alert" style={{ '--i': 0 }}>{error}</p>
              )}

              {verificationStep === 'email' && (
                <form onSubmit={handleEmailSubmit} className="space-y-5">
                  <div className="login-rise relative text-left" style={{ '--i': 1 }}>
                    <label className="block text-[10px] font-bold text-[#2C1A14] tracking-wider uppercase mb-1.5">{t('auth.labelEmail') || 'Email Address'}</label>
                    <div className="relative">
                      <input type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)}
                        placeholder={t('auth.placeholder.email') || 'name@domain.com'}
                        className="w-full bg-white border border-[#EADBC8] rounded-2xl pl-10 pr-4 py-3 text-xs text-[#2C1A14] placeholder-neutral-400 shadow-[0_1px_2px_rgba(44,26,20,0.04)] focus:outline-none focus:border-[#8D493A] focus:ring-4 focus:ring-[#8D493A]/10 transition-all duration-200"
                        required />
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"><Mail className="w-4 h-4" /></span>
                    </div>
                  </div>
                  <button type="submit"
                    disabled={isLoading}
                    className="login-rise w-full bg-[#8D493A] hover:bg-[#3E2723] disabled:opacity-70 text-white py-3.5 px-4 rounded-2xl font-semibold text-xs tracking-widest uppercase transition-all duration-200 shadow-[0_10px_24px_-12px_rgba(141,73,58,0.65)] hover:-translate-y-0.5"
                    style={{ '--i': 2 }}>
                    {isLoading ? tx('auth.sending', 'Sending...') : tx('auth.reset.sendCode', 'Send code')}
                  </button>
                </form>
              )}

              {verificationStep === 'code' && (
                <form onSubmit={handleCodeSubmit} className="space-y-5">
                  <div className="login-rise text-left" style={{ '--i': 1 }}>
                    <label className="block text-[10px] font-bold text-[#2C1A14] tracking-wider uppercase mb-3 text-center">{tx('auth.verificationCode', 'Verification code')}</label>
                    <div className="flex justify-between gap-2 max-w-sm mx-auto" onPaste={handleOtpPaste}>
                      {verificationCode.map((data, index) => (
                        <input key={index} type="text" inputMode="numeric" autoComplete={index === 0 ? 'one-time-code' : 'off'} name="code" maxLength="6" value={data}
                          aria-label={`${tx('auth.verificationCode', 'Verification code')} ${index + 1}`}
                          onChange={(e) => handleCodeChange(e.target, index)}
                          onKeyDown={(e) => handleKeyDown(e, index)}
                          onFocus={(e) => e.target.select()}
                          className="w-12 h-12 bg-white border border-[#EADBC8] rounded-2xl text-center text-sm font-bold text-[#2C1A14] shadow-[0_1px_2px_rgba(44,26,20,0.04)] focus:outline-none focus:border-[#8D493A] focus:ring-4 focus:ring-[#8D493A]/10 transition-all duration-200" />
                      ))}
                    </div>
                  </div>
                  <div className="login-rise relative text-left" style={{ '--i': 2 }}>
                    <label htmlFor="new-password" className="block text-[10px] font-bold text-[#2C1A14] tracking-wider uppercase mb-1.5">{tx('auth.newPassword', 'New password')}</label>
                    <div className="relative">
                      <input id="new-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required
                        value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                        placeholder={tx('auth.newPasswordHint', 'At least 8 characters')}
                        className="w-full bg-white border border-[#EADBC8] rounded-2xl pl-10 pr-10 py-3 text-xs text-[#2C1A14] placeholder-neutral-400 shadow-[0_1px_2px_rgba(44,26,20,0.04)] focus:outline-none focus:border-[#8D493A] focus:ring-4 focus:ring-[#8D493A]/10 transition-all duration-200" />
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"><Lock className="w-4 h-4" /></span>
                      <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? tx('auth.hidePassword', 'Hide password') : tx('auth.showPassword', 'Show password')}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 focus:outline-none">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="login-rise relative text-left" style={{ '--i': 3 }}>
                    <label htmlFor="confirm-new-password" className="block text-[10px] font-bold text-[#2C1A14] tracking-wider uppercase mb-1.5">{tx('auth.confirmNewPassword', 'Repeat new password')}</label>
                    <div className="relative">
                      <input id="confirm-new-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required
                        value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="w-full bg-white border border-[#EADBC8] rounded-2xl pl-10 pr-10 py-3 text-xs text-[#2C1A14] placeholder-neutral-400 shadow-[0_1px_2px_rgba(44,26,20,0.04)] focus:outline-none focus:border-[#8D493A] focus:ring-4 focus:ring-[#8D493A]/10 transition-all duration-200" />
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"><Lock className="w-4 h-4" /></span>
                    </div>
                  </div>
                  <button type="submit" disabled={isLoading} className="login-rise w-full bg-[#8D493A] hover:bg-[#3E2723] disabled:opacity-70 text-white py-3.5 px-4 rounded-2xl font-semibold text-xs tracking-widest uppercase transition-all duration-200 shadow-[0_10px_24px_-12px_rgba(141,73,58,0.65)] hover:-translate-y-0.5" style={{ '--i': 4 }}>
                    {isLoading ? tx('auth.saving', 'Saving...') : tx('auth.reset.save', 'Save new password')}
                  </button>
                  <p className="text-center text-xs text-[#6F5B55]">
                    {tx('auth.noCode', 'No email?')}{' '}
                    <button type="button" onClick={resendResetCode} disabled={resendIn > 0}
                      className="font-bold text-[#8D493A] hover:underline disabled:text-neutral-400 disabled:no-underline bg-transparent border-none p-0">
                      {resendIn > 0 ? tx('auth.resendIn', 'Resend in {seconds}s').replace('{seconds}', resendIn) : tx('auth.resendOtp', 'Resend code')}
                    </button>
                  </p>
                </form>
              )}

              {verificationStep === 'success' && (
                <div className="login-rise bg-[#FCDFD3]/15 border border-[#EADBC8]/30 rounded-2xl p-6 flex flex-col items-center text-center shadow-[0_16px_32px_-20px_rgba(44,26,20,0.25)]" style={{ '--i': 1 }}>
                  <div className="w-12 h-12 bg-[#8D493A]/20 rounded-full flex items-center justify-center mb-3">
                    <CheckCircle2 className="w-6 h-6 text-[#8D493A]" />
                  </div>
                  <p className="text-sm font-bold text-[#8D493A] mb-1">{tx('auth.reset.doneTitle', 'Password changed')}</p>
                  <p className="text-xs text-[#6F5B55] leading-relaxed max-w-xs">
                    {tx('auth.reset.doneText', 'Sign in with your new password.')}
                  </p>
                  <button type="button" onClick={() => { setNotice(''); backToSignIn(resetEmail.trim()); }}
                    className="mt-5 w-full bg-[#8D493A] hover:bg-[#3E2723] text-white py-3 px-4 rounded-2xl font-semibold text-xs tracking-wide transition-all duration-200 hover:-translate-y-0.5">
                    {t('auth.reset.backLogin') || 'Return to Log In'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default LoginPage;