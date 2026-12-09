import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Eye, EyeOff } from 'lucide-react';
import { z } from 'zod';
import WayglimBackground from '@/components/WayglimBackground';
import { LogoMark } from '@/components/ui/LogoMark';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { sfx } from '@/lib/sfx';
import { usePageMeta } from '@/lib/usePageMeta';
import { useAuthStore } from '@/store/useAuthStore';
import { useUiStore } from '@/store/useUiStore';

interface AuthPageProps {
  mode: 'signin' | 'signup';
}

const authSchema = z.object({
  fullName: z.string().trim().optional(),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

const GoogleMark = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

const GitHubMark = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);
  const theme = useUiStore((s) => s.theme);
  const logoVariant = theme === 'dark' ? 'dark' : 'light';

  const {
    isAuthenticated,
    signInWithEmail,
    signUpWithEmail,
    signInWithOAuth,
    signInDemo,
    updateProfile,
    loading,
    error,
    clearError,
    isDemoMode,
  } = useAuthStore();

  const isSignIn = mode === 'signin';
  const redirectTarget = (location.state as { from?: string } | null)?.from || '/hub';

  usePageMeta(
    isSignIn ? 'Sign In — CodeWithK' : 'Create Account — CodeWithK',
    'Sign in or create a free CodeWithK account to sync your SciPy mastery and certificates.',
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const parsed = authSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'email') nextErrors.email = issue.message;
        if (issue.path[0] === 'password') nextErrors.password = issue.message;
      }
      setFieldErrors(nextErrors);
      sfx.error(sfxEnabled);
      return;
    }

    setFieldErrors({});
    const ok = isSignIn
      ? await signInWithEmail(parsed.data.email, parsed.data.password)
      : await signUpWithEmail(parsed.data.email, parsed.data.password);

    if (ok) {
      if (!isSignIn && parsed.data.fullName && parsed.data.fullName.length >= 2) {
        await updateProfile({ displayName: parsed.data.fullName });
      }
      sfx.success(sfxEnabled);
      navigate(redirectTarget, { replace: true });
    } else {
      sfx.error(sfxEnabled);
    }
  };

  const handleDemoEnter = async () => {
    sfx.success(sfxEnabled);
    await signInDemo();
    navigate(redirectTarget, { replace: true });
  };

  return (
    <div className="cwk-ambient-canvas flex min-h-screen w-full items-stretch justify-center p-3 text-[var(--cwk-ink)] sm:p-5 lg:p-6">
      <div
        style={{ boxShadow: 'var(--cwk-card-shadow)' }}
        className="grid w-full max-w-[1440px] flex-1 overflow-hidden rounded-[32px] border border-[var(--cwk-border)] bg-[var(--cwk-surface-soft)] backdrop-blur-xl lg:grid-cols-12"
      >
        {/* Left Wayglim Pastel Editorial Showcase */}
        <aside className="relative isolate flex flex-col justify-between overflow-hidden border-b border-[var(--cwk-border)] p-6 text-[var(--cwk-ink)] sm:p-10 lg:col-span-6 lg:border-b-0 lg:border-r lg:p-11">
          <WayglimBackground variant={theme} />
          <div className="relative z-10 flex items-center justify-between gap-4">
            <Link to="/" className="inline-flex items-center">
              <LogoMark variant={logoVariant} showWordmark size="md" />
            </Link>
            <Link
              to="/"
              className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/85 px-4 py-1.5 text-xs font-medium text-[var(--cwk-muted)] shadow-2xs backdrop-blur-md transition-colors hover:text-[var(--cwk-ink)]"
            >
              ← Home
            </Link>
          </div>

          <div className="relative z-10 my-8 flex flex-col gap-6 lg:my-auto">
            <h1
              className={`font-display text-3xl font-bold leading-[1.1] tracking-[-0.025em] text-[var(--cwk-ink)] sm:text-[38px] ${
                theme === 'dark' ? 'drop-shadow-[0_2px_14px_rgba(13,7,9,0.8)]' : ''
              }`}
            >
              Build real mental models—not prompt habits.
            </h1>

            {/* Sense-Inspired Pastel Bento Collage */}
            <div className="flex flex-col gap-3.5">
              {/* Featured Full-Width Peach Tile */}
              <div className="cwk-art-peach cwk-pastel-tile-border relative overflow-hidden rounded-[24px] p-5 shadow-md">
                <svg
                  viewBox="0 0 380 96"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 top-1 h-24 w-72 opacity-60"
                >
                  <path
                    d="M 12 72 Q 70 14, 130 58 T 250 38 T 360 22"
                    stroke="currentColor"
                    strokeOpacity="0.22"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 130 58 T 250 38 T 360 22"
                    stroke="#E86A33"
                    strokeOpacity="0.65"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                    strokeLinecap="round"
                  />
                  <circle cx="360" cy="22" r="5" fill="#E86A33" />
                  <circle cx="360" cy="22" r="10" fill="#E86A33" fillOpacity="0.2" />
                </svg>

                <div className="relative z-10 flex items-end justify-between gap-4 pt-6">
                  <div>
                    <div className="font-display text-lg font-bold text-[var(--cwk-ink)]">
                      Browser-Native Pyodide
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--cwk-muted)]">
                      Real Python, NumPy &amp; SciPy in WebAssembly
                    </p>
                  </div>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--cwk-surface)]/95 text-[var(--cwk-accent)] shadow-sm">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>

              {/* Side-by-Side Pastel Tiles */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="cwk-art-sage cwk-pastel-tile-border relative flex min-h-[124px] flex-col justify-between overflow-hidden rounded-[22px] p-4 shadow-sm">
                  <svg
                    viewBox="0 0 120 72"
                    fill="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2 top-2 h-16 w-24 opacity-45"
                  >
                    <circle cx="88" cy="24" r="24" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
                    <circle cx="88" cy="24" r="14" stroke="#E86A33" strokeOpacity="0.5" strokeWidth="1.5" />
                    <circle cx="88" cy="24" r="4" fill="#E86A33" />
                  </svg>
                  <span className="font-mono text-[11px] font-semibold text-[var(--cwk-accent-ink)]">
                    02
                  </span>
                  <div className="relative z-10">
                    <div className="font-display text-sm font-bold text-[var(--cwk-ink)]">
                      Mistakes Vault
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--cwk-muted)]">
                      Spaced active recall with 3-tier hints.
                    </p>
                  </div>
                </div>

                <div className="cwk-art-sky cwk-pastel-tile-border relative flex min-h-[124px] flex-col justify-between overflow-hidden rounded-[22px] p-4 shadow-sm">
                  <svg
                    viewBox="0 0 120 72"
                    fill="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2 top-2 h-16 w-24 opacity-45"
                  >
                    <line x1="50" y1="42" x2="78" y2="20" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
                    <line x1="78" y1="20" x2="104" y2="34" stroke="#E86A33" strokeOpacity="0.6" strokeWidth="1.5" />
                    <circle cx="50" cy="42" r="4" fill="currentColor" fillOpacity="0.35" />
                    <circle cx="78" cy="20" r="4.5" fill="#E86A33" />
                    <circle cx="104" cy="34" r="4" fill="currentColor" fillOpacity="0.35" />
                  </svg>
                  <span className="font-mono text-[11px] font-semibold text-[var(--cwk-accent-ink)]">
                    03
                  </span>
                  <div className="relative z-10">
                    <div className="font-display text-sm font-bold text-[var(--cwk-ink)]">
                      Verified Credentials
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--cwk-muted)]">
                      25-question Boss Assessment diplomas.
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating Frosted Code Pill Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[20px] border border-[var(--cwk-border)] bg-[var(--cwk-code-bg)] px-4 py-3 font-mono text-xs shadow-md sm:rounded-full">
                <span className="text-[#C8C3D6]">
                  &gt;&gt;&gt; res = minimize(f, x0=-2.4, method=&apos;BFGS&apos;)
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#1F1D2B] px-3 py-1 text-[11px] font-medium text-[#F48452]">
                  <span className="h-2 w-2 rounded-full bg-[#34D399]" aria-hidden="true" />
                  x* = -1.306 &middot; converged
                </span>
              </div>
            </div>
          </div>

          <div className="hidden lg:block" aria-hidden="true" />
        </aside>

        {/* Right Frosted Off-White Form Stage */}
        <main
          id="main-content"
          className="relative flex flex-col justify-between overflow-hidden bg-[var(--cwk-surface)] p-6 sm:p-10 lg:col-span-6 lg:p-11"
        >
          <div className="cwk-dot-grid pointer-events-none absolute inset-x-0 top-0 h-56" aria-hidden="true" />

          <div className="relative z-10 flex items-center justify-end gap-2.5 text-xs text-[var(--cwk-muted)]">
            <ThemeToggle className="h-8 w-8 rounded-full bg-[var(--cwk-bg)] shadow-2xs" />
            <span>{isSignIn ? "Don't have an account?" : 'Already have an account?'}</span>
            <Link
              to={isSignIn ? '/signup' : '/login'}
              onClick={clearError}
              className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-3.5 py-1.5 font-semibold text-[var(--cwk-accent-ink)] shadow-2xs transition-colors hover:border-[var(--cwk-accent)]/40 hover:bg-[var(--cwk-accent-soft)]"
            >
              {isSignIn ? 'Create one →' : 'Sign in →'}
            </Link>
          </div>

          <div className="relative z-10 mx-auto my-auto flex w-full max-w-[404px] flex-col gap-5 py-6">
            <div className="space-y-3 text-center">
              <div className="cwk-sense-orb mx-auto h-12 w-12 rounded-full" aria-hidden="true" />
              <h2 className="font-display text-[32px] font-bold leading-[38px] tracking-[-0.02em] text-[var(--cwk-ink)]">
                {isSignIn ? 'Welcome back' : 'Create your account'}
              </h2>
              {isSignIn && (
                <p className="text-sm leading-[22px] text-[var(--cwk-muted)]">
                  Pick up your courses, streaks, and Mistakes Vault where you left off.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  void signInWithOAuth('google').then(() => {
                    if (isDemoMode) navigate(redirectTarget, { replace: true });
                  });
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-4 py-2.5 text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)] shadow-2xs transition-colors hover:border-[var(--cwk-border-strong)] hover:bg-[var(--cwk-bg)] disabled:opacity-50"
              >
                <GoogleMark />
                <span>Continue with Google</span>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  void signInWithOAuth('github').then(() => {
                    if (isDemoMode) navigate(redirectTarget, { replace: true });
                  });
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-4 py-2.5 text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)] shadow-2xs transition-colors hover:border-[var(--cwk-border-strong)] hover:bg-[var(--cwk-bg)] disabled:opacity-50"
              >
                <GitHubMark />
                <span>Continue with GitHub</span>
              </button>
            </div>

            <div className="relative flex items-center py-1">
              <div className="w-full border-t border-[var(--cwk-border)]" />
              <span className="shrink-0 bg-[var(--cwk-surface)] px-3 text-xs font-medium text-[var(--cwk-subtle)]">
                or continue with email
              </span>
              <div className="w-full border-t border-[var(--cwk-border)]" />
            </div>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              {!isSignIn && (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="auth-fullname" className="text-xs font-medium text-[var(--cwk-muted)]">
                    Full Name <span className="text-[var(--cwk-subtle)]">(for certificates)</span>
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ada Lovelace"
                    className="w-full rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-bg)]/80 px-4 py-2.5 text-sm leading-[22px] text-[var(--cwk-ink)] placeholder:text-[var(--cwk-subtle)] transition-all focus:border-[var(--cwk-accent)] focus:bg-[var(--cwk-surface)] focus:ring-4 focus:ring-[var(--cwk-accent)]/12 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="auth-email" className="text-xs font-medium text-[var(--cwk-muted)]">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-bg)]/80 px-4 py-2.5 text-sm leading-[22px] text-[var(--cwk-ink)] placeholder:text-[var(--cwk-subtle)] transition-all focus:border-[var(--cwk-accent)] focus:bg-[var(--cwk-surface)] focus:ring-4 focus:ring-[var(--cwk-accent)]/12 focus:outline-none"
                />
                {fieldErrors.email && (
                  <p className="text-xs text-[var(--cwk-coral)]">{fieldErrors.email}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="auth-password" className="text-xs font-medium text-[var(--cwk-muted)]">
                  Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isSignIn ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-bg)]/80 py-2.5 pl-4 pr-10 text-sm leading-[22px] text-[var(--cwk-ink)] placeholder:text-[var(--cwk-subtle)] transition-all focus:border-[var(--cwk-accent)] focus:bg-[var(--cwk-surface)] focus:ring-4 focus:ring-[var(--cwk-accent)]/12 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 cursor-pointer text-[var(--cwk-subtle)] hover:text-[var(--cwk-ink)]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-xs text-[var(--cwk-coral)]">{fieldErrors.password}</p>
                )}
              </div>

              {error && (
                <div className="rounded-2xl border border-[var(--cwk-coral)]/30 bg-[var(--cwk-coral)]/10 px-4 py-2.5 text-xs text-[var(--cwk-coral)]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-1 w-full cursor-pointer rounded-full bg-[var(--cwk-accent)] px-6 py-3 text-[13px] font-semibold leading-[18px] text-[var(--cwk-on-accent)] shadow-[0_10px_24px_-6px_rgba(232,106,51,0.45)] transition-all hover:brightness-95 active:scale-[0.99] disabled:opacity-50"
              >
                {loading
                  ? 'Authenticating...'
                  : isSignIn
                    ? 'Sign In to Studio →'
                    : 'Create Free Account →'}
              </button>
            </form>

            {isDemoMode && (
              <div className="flex items-center justify-between gap-3 rounded-[22px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)]/90 px-4 py-3 shadow-2xs">
                <div className="flex items-center gap-3">
                  <span className="cwk-sense-orb h-8 w-8 shrink-0 rounded-full" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-semibold text-[var(--cwk-ink)]">
                      Local Studio Sandbox
                    </div>
                    <div className="text-[11px] text-[var(--cwk-muted)]">
                      Explore immediately with saved browser progress
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDemoEnter}
                  className="shrink-0 cursor-pointer rounded-full bg-[var(--cwk-accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--cwk-accent-ink)] transition-colors hover:bg-[var(--cwk-accent)] hover:text-[var(--cwk-on-accent)]"
                >
                  Demo Hub →
                </button>
              </div>
            )}
          </div>

          <div className="hidden lg:block" aria-hidden="true" />
        </main>
      </div>
    </div>
  );
};
