import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CertificateHeroPreview } from '@/components/landing/CertificateHeroPreview';
import { LogoMark } from '@/components/ui/LogoMark';
import { StatPill } from '@/components/ui/StatPill';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { usePageMeta } from '@/lib/usePageMeta';
import { useAuthStore } from '@/store/useAuthStore';
import { useUiStore } from '@/store/useUiStore';

export const LandingPage: React.FC = () => {
  usePageMeta(
    'CodeWithK — Learn to think in code, not just prompt it.',
    'Master SciPy, Python, and core CS algorithms with 60fps visualizers, real in-browser Pyodide execution, and active-recall drills.',
  );

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const theme = useUiStore((s) => s.theme);
  const [previewName, setPreviewName] = useState<string>('');
  const logoVariant = theme === 'dark' ? 'dark' : 'light';

  const handleTryDemo = () => {
    const el = document.getElementById('cert-preview-name');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el?.focus();
  };

  return (
    <div className="cwk-ambient-canvas flex min-h-screen w-full flex-col text-[var(--cwk-ink)]">
      {/* Full-Width Soft Alabaster Navbar */}
      <header className="w-full px-5 py-4 sm:px-8">
        <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between gap-6">
          <Link to="/" className="inline-flex shrink-0 items-center">
            <LogoMark variant={logoVariant} showWordmark size="md" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center justify-center gap-2 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface-soft)] px-2 py-1.5 text-[13px] font-medium text-[var(--cwk-muted)] shadow-2xs backdrop-blur-md md:flex"
          >
            <a
              href="#features"
              className="rounded-full px-4 py-1.5 transition-colors hover:bg-[var(--cwk-surface)] hover:text-[var(--cwk-ink)]"
            >
              Workspace
            </a>
            <a
              href="#certificate-preview"
              className="rounded-full px-4 py-1.5 transition-colors hover:bg-[var(--cwk-surface)] hover:text-[var(--cwk-ink)]"
            >
              Certificates
            </a>
            <Link
              to={isAuthenticated ? '/hub' : '/signup'}
              className="rounded-full px-4 py-1.5 transition-colors hover:bg-[var(--cwk-surface)] hover:text-[var(--cwk-ink)]"
            >
              Courses
            </Link>
            <Link
              to="/verify"
              className="rounded-full px-4 py-1.5 transition-colors hover:bg-[var(--cwk-surface)] hover:text-[var(--cwk-ink)]"
            >
              Verify
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <ThemeToggle className="h-9 w-9 rounded-full bg-[var(--cwk-surface)] shadow-2xs" />
            {isAuthenticated ? (
              <Link
                to="/hub"
                className="rounded-full bg-[var(--cwk-accent)] px-5 py-2 text-[13px] font-semibold leading-[18px] text-[var(--cwk-on-accent)] shadow-[0_8px_20px_-6px_rgba(232,106,51,0.45)] transition-all hover:brightness-95"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-4 py-2 text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)] shadow-2xs transition-colors hover:border-[var(--cwk-border-strong)]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="rounded-full bg-[var(--cwk-accent)] px-5 py-2 text-[13px] font-semibold leading-[18px] text-[var(--cwk-on-accent)] shadow-[0_8px_20px_-6px_rgba(232,106,51,0.45)] transition-all hover:brightness-95"
                >
                  Start Learning Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Full-Viewport Luminous Glass Stage */}
      <main
        id="main-content"
        style={{ boxShadow: 'var(--cwk-card-shadow)' }}
        className="relative mx-2.5 mb-3 flex flex-1 flex-col justify-center overflow-hidden rounded-[32px] border border-[var(--cwk-border)] bg-[var(--cwk-surface-soft)] backdrop-blur-xl sm:mx-5 sm:mb-5"
      >
        <div className="cwk-dot-grid pointer-events-none absolute inset-x-0 top-0 h-72 opacity-80" aria-hidden="true" />
        <div
          aria-hidden="true"
          className="cwk-art-peach pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full opacity-35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="cwk-art-lavender pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full opacity-35 blur-3xl"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-col gap-12 px-6 py-10 sm:px-10 lg:py-14">
          {/* Hero Section */}
          <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col items-start gap-6 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatPill type="live" label="Track #1: SciPy Live" />
                <span className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/80 px-3 py-1 font-mono text-[11px] text-[var(--cwk-muted)]">
                  Free &amp; open &bull; 17 sections
                </span>
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-[-0.028em] text-[var(--cwk-ink)] sm:text-[54px]">
                Learn to think in code—not just prompt it.
              </h1>

              <p className="max-w-xl text-base leading-[26px] text-[var(--cwk-muted)]">
                Master SciPy, Python, and core CS algorithms with 60fps visualizers, real
                in-browser Pyodide execution, and active-recall drills.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={isAuthenticated ? '/hub' : '/signup'}
                  className="rounded-full bg-[var(--cwk-accent)] px-6 py-3 text-[13px] font-semibold leading-[18px] text-[var(--cwk-on-accent)] shadow-[0_12px_26px_-6px_rgba(232,106,51,0.45)] transition-all hover:brightness-95"
                >
                  {isAuthenticated ? 'Open Dashboard →' : 'Start Learning Free →'}
                </Link>
                <button
                  type="button"
                  onClick={handleTryDemo}
                  className="cursor-pointer rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-6 py-3 text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)] shadow-2xs transition-colors hover:border-[var(--cwk-border-strong)]"
                >
                  Preview Your Certificate
                </button>
              </div>

              <p className="font-mono text-xs leading-[18px] text-[var(--cwk-subtle)]">
                No local install &nbsp;&middot;&nbsp; Browser Pyodide &nbsp;&middot;&nbsp;
                Verifiable certificates
              </p>
            </div>

            <div id="certificate-preview" className="lg:col-span-6">
              <CertificateHeroPreview
                recipientName={previewName}
                onChangeRecipientName={setPreviewName}
              />
            </div>
          </section>

          {/* Sense-Inspired 4-Card Pastel Bento */}
          <section
            id="features"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <article className="cwk-art-peach cwk-pastel-tile-border relative flex flex-col justify-between gap-4 overflow-hidden rounded-[26px] p-6 shadow-md transition-transform hover:-translate-y-0.5">
              <svg
                viewBox="0 0 120 64"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-2 h-14 w-24 opacity-35"
              >
                <rect x="8" y="8" width="46" height="48" rx="8" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5" />
                <rect x="62" y="8" width="46" height="48" rx="8" stroke="#E86A33" strokeOpacity="0.55" strokeWidth="1.5" />
              </svg>
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--cwk-accent-ink)]">
                  01
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--cwk-surface)]/90 text-[var(--cwk-accent)] shadow-2xs">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="relative z-10 space-y-1.5">
                <h2 className="font-display text-[18px] font-bold leading-[24px] text-[var(--cwk-ink)]">
                  Unified 3-Mode Workspace
                </h2>
                <p className="text-sm leading-[21px] text-[var(--cwk-ink)]/75">
                  Switch between Split Studio, Guide View, and Keyboard Card Deck without losing
                  step state.
                </p>
              </div>
            </article>

            <article className="cwk-art-sage cwk-pastel-tile-border relative flex flex-col justify-between gap-4 overflow-hidden rounded-[26px] p-6 shadow-md transition-transform hover:-translate-y-0.5">
              <svg
                viewBox="0 0 120 64"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-2 h-14 w-24 opacity-40"
              >
                <circle cx="88" cy="26" r="22" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
                <circle cx="88" cy="26" r="12" stroke="#E86A33" strokeOpacity="0.5" strokeWidth="1.5" />
                <circle cx="88" cy="26" r="3.5" fill="#E86A33" />
              </svg>
              <span className="relative z-10 font-mono text-xs font-semibold text-[var(--cwk-accent-ink)]">
                02
              </span>
              <div className="relative z-10 space-y-1.5">
                <h2 className="font-display text-[18px] font-bold leading-[24px] text-[var(--cwk-ink)]">
                  Active-Recall Arcade
                </h2>
                <p className="text-sm leading-[21px] text-[var(--cwk-ink)]/75">
                  Keep daily streaks, clear your Mistakes Vault, and conquer the 25-question Boss
                  Quiz.
                </p>
              </div>
            </article>

            <article className="cwk-art-sky cwk-pastel-tile-border relative flex flex-col justify-between gap-4 overflow-hidden rounded-[26px] p-6 shadow-md transition-transform hover:-translate-y-0.5">
              <svg
                viewBox="0 0 120 64"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-2 h-14 w-24 opacity-40"
              >
                <line x1="50" y1="38" x2="78" y2="18" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
                <line x1="78" y1="18" x2="104" y2="32" stroke="#E86A33" strokeOpacity="0.6" strokeWidth="1.5" />
                <circle cx="50" cy="38" r="3.5" fill="currentColor" fillOpacity="0.35" />
                <circle cx="78" cy="18" r="4" fill="#E86A33" />
                <circle cx="104" cy="32" r="3.5" fill="currentColor" fillOpacity="0.35" />
              </svg>
              <span className="relative z-10 font-mono text-xs font-semibold text-[var(--cwk-accent-ink)]">
                03
              </span>
              <div className="relative z-10 space-y-1.5">
                <h2 className="font-display text-[18px] font-bold leading-[24px] text-[var(--cwk-ink)]">
                  Modular Multi-Track Core
                </h2>
                <p className="text-sm leading-[21px] text-[var(--cwk-ink)]/75">
                  Launching with 17 SciPy sections; ready for Python Core, NumPy, Pandas, React &amp;
                  PyTorch.
                </p>
              </div>
            </article>

            <article className="cwk-art-lavender cwk-pastel-tile-border relative flex flex-col justify-between gap-4 overflow-hidden rounded-[26px] p-6 shadow-md transition-transform hover:-translate-y-0.5">
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--cwk-accent-ink)]">
                  04
                </span>
                <StatPill type="live" label="WASM Ready" />
              </div>
              <div className="relative z-10 space-y-1.5">
                <h2 className="font-display text-[18px] font-bold leading-[24px] text-[var(--cwk-ink)]">
                  In-Browser Pyodide Lab
                </h2>
                <p className="text-sm leading-[21px] text-[var(--cwk-ink)]/75">
                  Execute real Python, NumPy &amp; SciPy in a WebAssembly worker with 10s loop
                  protection.
                </p>
              </div>
            </article>
          </section>
        </div>
      </main>
    </div>
  );
};
