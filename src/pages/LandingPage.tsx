import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CurveOptimizerTeaser } from '@/components/landing/CurveOptimizerTeaser';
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
  const [teaserX0, setTeaserX0] = useState<number>(-2.4);
  const logoVariant = theme === 'dark' ? 'dark' : 'light';

  const handleTryDemo = () => {
    setTeaserX0((prev) => (prev < 0 ? 3.5 : -2.4));
    const el = document.getElementById('teaser-x0-slider');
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
              href="#lab-preview"
              className="rounded-full px-4 py-1.5 transition-colors hover:bg-[var(--cwk-surface)] hover:text-[var(--cwk-ink)]"
            >
              Interactive Lab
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
                className="rounded-full bg-[var(--cwk-accent)] px-5 py-2 text-[13px] font-semibold leading-[18px] text-[var(--cwk-on-accent)] shadow-sm transition-all hover:brightness-95"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-4 py-2 text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)] transition-colors hover:border-[var(--cwk-border-strong)]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="rounded-full bg-[var(--cwk-accent)] px-5 py-2 text-[13px] font-semibold leading-[18px] text-[var(--cwk-on-accent)] shadow-sm transition-all hover:brightness-95"
                >
                  Start Learning Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Full-Viewport Rounded Off-White Stage */}
      <main
        id="main-content"
        style={{ boxShadow: 'var(--cwk-card-shadow)' }}
        className="mx-2.5 mb-3 flex flex-1 flex-col justify-center rounded-[28px] border border-[var(--cwk-border)] bg-[var(--cwk-surface-soft)] backdrop-blur-md sm:mx-4 sm:mb-4"
      >
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-12 px-6 py-10 sm:px-10 lg:py-14">
          {/* Hero Section */}
          <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col items-start gap-6 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-3">
                <StatPill type="live" label="Track #1: SciPy Live" />
                <span className="font-mono text-xs text-[var(--cwk-subtle)]">
                  Free &amp; open &nbsp;&bull;&nbsp; 17 sections
                </span>
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-[var(--cwk-ink)] sm:text-[52px]">
                Learn to think in code—not just prompt it.
              </h1>

              <p className="max-w-xl text-base leading-[26px] text-[var(--cwk-muted)]">
                Master SciPy, Python, and core CS algorithms with 60fps visualizers, real
                in-browser Pyodide execution, and active-recall drills.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={isAuthenticated ? '/hub' : '/signup'}
                  className="rounded-full bg-[var(--cwk-accent)] px-6 py-3 text-[13px] font-semibold leading-[18px] text-[var(--cwk-on-accent)] shadow-sm transition-all hover:brightness-95"
                >
                  {isAuthenticated ? 'Open Dashboard →' : 'Start Learning Free →'}
                </Link>
                <button
                  type="button"
                  onClick={handleTryDemo}
                  className="cursor-pointer rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-6 py-3 text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)] shadow-2xs transition-colors hover:border-[var(--cwk-border-strong)]"
                >
                  Try Interactive Demo
                </button>
              </div>

              <p className="font-mono text-xs leading-[18px] text-[var(--cwk-subtle)]">
                No local install &nbsp;&middot;&nbsp; Browser Pyodide &nbsp;&middot;&nbsp;
                Verifiable certificates
              </p>
            </div>

            <div id="lab-preview" className="lg:col-span-6">
              <CurveOptimizerTeaser x0={teaserX0} onChangeX0={setTeaserX0} />
            </div>
          </section>

          {/* Warm Pastel Feature Bento */}
          <section
            id="features"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <article className="cwk-card-elevated flex flex-col gap-2.5 rounded-[22px] p-6">
              <span className="font-mono text-xs font-semibold text-[var(--cwk-accent-ink)]">
                01
              </span>
              <h2 className="font-display text-[18px] font-bold leading-[24px] text-[var(--cwk-ink)]">
                Unified 3-Mode Workspace
              </h2>
              <p className="text-sm leading-[22px] text-[var(--cwk-muted)]">
                Switch seamlessly between Split Studio, Guide View, and Keyboard Card Deck without
                losing step state.
              </p>
            </article>

            <article className="cwk-card-elevated flex flex-col gap-2.5 rounded-[22px] p-6">
              <span className="font-mono text-xs font-semibold text-[var(--cwk-accent-ink)]">
                02
              </span>
              <h2 className="font-display text-[18px] font-bold leading-[24px] text-[var(--cwk-ink)]">
                Active-Recall Arcade
              </h2>
              <p className="text-sm leading-[22px] text-[var(--cwk-muted)]">
                Keep daily streaks, clear your Mistakes Vault, and conquer the 25-question Boss
                Quiz.
              </p>
            </article>

            <article className="cwk-card-elevated flex flex-col gap-2.5 rounded-[22px] p-6">
              <span className="font-mono text-xs font-semibold text-[var(--cwk-accent-ink)]">
                03
              </span>
              <h2 className="font-display text-[18px] font-bold leading-[24px] text-[var(--cwk-ink)]">
                Modular Multi-Track Core
              </h2>
              <p className="text-sm leading-[22px] text-[var(--cwk-muted)]">
                Launching with 17 SciPy sections; ready for Python Core, NumPy, Pandas, React &amp;
                PyTorch.
              </p>
            </article>

            <article className="cwk-art-peach flex flex-col gap-2.5 rounded-[22px] border border-[var(--cwk-border)] p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--cwk-accent-ink)]">
                  04
                </span>
                <StatPill type="live" label="WASM Ready" />
              </div>
              <h2 className="font-display text-[18px] font-bold leading-[24px] text-[var(--cwk-ink)]">
                In-Browser Pyodide Lab
              </h2>
              <p className="text-sm leading-[22px] text-[var(--cwk-ink)]/80">
                Execute real Python, NumPy &amp; SciPy in a WebAssembly worker with 10s loop
                protection.
              </p>
            </article>
          </section>
        </div>
      </main>
    </div>
  );
};
