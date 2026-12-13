import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAppState } from '../context/AppStateContext';

interface AuthPageProps {
  mode: 'login' | 'register';
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const { login, signup, showToast } = useAppState();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accessibilityFocus, setAccessibilityFocus] = useState('Hands-Free Web Navigation');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    resetEmail?: string;
  }>({});

  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};

    if (isRegister && fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!validateEmail(email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      if (isRegister) {
        signup(fullName.trim(), email.trim(), accessibilityFocus);
      } else {
        login(email.trim());
      }
      navigate('/dashboard');
    }, 500);
  };

  const handleSocialDemo = (provider: 'Google' | 'Apple') => {
    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      login(
        provider === 'Google' ? 'ananya.rao@voicebridge.app' : 'ananya.icloud@voicebridge.app',
        'Ananya Rao'
      );
      showToast(`Signed in via ${provider} (simulated workspace).`, 'info');
      navigate('/dashboard');
    }, 450);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(resetEmail)) {
      setErrors((prev) => ({
        ...prev,
        resetEmail: 'Enter a valid email to receive a reset link.',
      }));
      return;
    }
    setErrors((prev) => ({ ...prev, resetEmail: undefined }));
    setResetSent(true);
    showToast(`Password reset instructions sent to ${resetEmail.trim()} (simulated).`, 'info');
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] dark:bg-[#080C18] text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row">
      {/* Left Context Panel */}
      <div className="lg:w-5/12 bg-white dark:bg-[#0B1020] border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800/80 p-6 sm:p-10 lg:p-12 flex flex-col justify-between vb-surface">
        <div>
          <div className="flex items-center justify-between gap-4 mb-10">
            <Link to="/" className="rounded-md">
              <Logo />
            </Link>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Home</span>
              </Link>
            </div>
          </div>

          <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-400 mb-3">
            VoiceBridge Accessibility Control Center
          </p>
          <h1
            className="font-display font-bold text-slate-950 dark:text-white tracking-tight mb-4"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
          >
            {isRegister
              ? 'Create your voice-first accessibility profile'
              : 'Welcome back to your control center'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-md vb-muted">
            Access your saved voice preferences, multilingual presets, Chrome extension bridge, and
            activity history in one calm workspace.
          </p>
        </div>

        <div className="hidden lg:block pt-10 mt-10 border-t border-slate-200/80 dark:border-slate-800/80 space-y-3 text-sm text-slate-600 dark:text-slate-300 vb-muted">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
            <span>English, Telugu, and Hindi voice support</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
            <span>Safe verbal confirmation on every form submission</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
            <span>Adjustable text scaling and high-contrast themes</span>
          </div>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-12">
        <div className="w-full max-w-md">
          {forgotOpen ? (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1629] p-6 sm:p-8 vb-card-shadow vb-surface">
              <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white mb-2">
                Reset password
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 vb-muted">
                Enter the email linked to your VoiceBridge account and we will send recovery
                instructions.
              </p>

              {resetSent ? (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Recovery instructions queued</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Check <span className="font-mono text-slate-950 dark:text-white">{resetEmail}</span>{' '}
                    for your simulated password recovery link.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotOpen(false);
                      setResetSent(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
                  >
                    Return to sign in
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                    >
                      Email address
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm"
                    />
                    {errors.resetEmail && (
                      <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.resetEmail}</span>
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setForgotOpen(false)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold cursor-pointer"
                    >
                      Send reset link
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1629] p-6 sm:p-8 vb-card-shadow vb-surface">
              {/* Screen Switcher Tabs */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#080C18] border border-slate-200 dark:border-slate-800 mb-6">
                <Link
                  to="/login"
                  className={`py-2 text-center text-sm font-medium rounded-lg transition-colors ${
                    !isRegister
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className={`py-2 text-center text-sm font-medium rounded-lg transition-colors ${
                    isRegister
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  Create Account
                </Link>
              </div>

              <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white mb-1">
                {isRegister ? 'Get started with VoiceBridge' : 'Sign in to VoiceBridge'}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 vb-muted">
                {isRegister
                  ? 'Set up your personal accessibility preferences in seconds.'
                  : 'Enter your details below or continue with a demo account.'}
              </p>

              {/* Social Login Visual Buttons */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSocialDemo('Google')}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-[#151E34] hover:bg-slate-100 dark:hover:bg-[#1C2744] border border-slate-200 dark:border-slate-700/80 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <span className="font-display font-bold text-cyan-600 dark:text-cyan-400">G</span>
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSocialDemo('Apple')}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-[#151E34] hover:bg-slate-100 dark:hover:bg-[#1C2744] border border-slate-200 dark:border-slate-700/80 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <span className="font-display font-bold text-violet-600 dark:text-violet-300">
                    A
                  </span>
                  <span>Apple</span>
                </button>
              </div>

              <div className="relative flex items-center justify-center my-5">
                <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
                <span className="px-3 text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-[#0F1629] whitespace-nowrap">
                  or continue with email
                </span>
                <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {isRegister && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                    >
                      Full name
                    </label>
                    <div className="relative">
                      <User
                        className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ananya Rao"
                        autoComplete="name"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm"
                      />
                    </div>
                    {errors.fullName && (
                      <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.fullName}</span>
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ananya@voicebridge.app"
                      autoComplete="email"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm"
                    />
                  </div>
                  {errors.email && (
                    <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      autoComplete={isRegister ? 'new-password' : 'current-password'}
                      className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.password}</span>
                    </p>
                  )}
                </div>

                {isRegister && (
                  <div>
                    <label
                      htmlFor="accessibility-focus"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                    >
                      Primary accessibility goal
                    </label>
                    <select
                      id="accessibility-focus"
                      value={accessibilityFocus}
                      onChange={(e) => setAccessibilityFocus(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080C18] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm"
                    >
                      <option value="Hands-Free Web Navigation">Hands-Free Web Navigation</option>
                      <option value="Visual & Spoken Summaries">Visual &amp; Spoken Summaries</option>
                      <option value="Temporary Injury / Typing Relief">
                        Temporary Injury / Typing Relief
                      </option>
                      <option value="Multilingual Assistance (Telugu / Hindi)">
                        Multilingual Assistance (Telugu / Hindi)
                      </option>
                    </select>
                  </div>
                )}

                {!isRegister && (
                  <div className="flex items-center justify-between gap-4 pt-1">
                    <label className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 bg-white dark:bg-[#080C18] accent-violet-600"
                      />
                      <span>Remember me</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setResetEmail(email);
                        setForgotOpen(true);
                      }}
                      className="text-sm text-cyan-700 dark:text-cyan-400 hover:text-cyan-600 dark:hover:text-cyan-300 font-medium cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60 shadow-sm"
                >
                  <span>
                    {isSubmitting
                      ? isRegister
                        ? 'Creating account...'
                        : 'Signing in...'
                      : isRegister
                      ? 'Create Account'
                      : 'Sign In'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 vb-muted">
                <span>Want to preview without typing?</span>
                <button
                  type="button"
                  onClick={() => {
                    login('ananya.rao@voicebridge.app', 'Ananya Rao');
                    navigate('/dashboard');
                  }}
                  className="text-cyan-700 dark:text-cyan-400 hover:text-cyan-600 dark:hover:text-cyan-300 font-semibold cursor-pointer whitespace-nowrap"
                >
                  Instant Demo Sign In
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
