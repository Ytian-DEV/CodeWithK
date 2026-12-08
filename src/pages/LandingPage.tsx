import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CurveOptimizerTeaser } from '@/components/landing/CurveOptimizerTeaser';
import { LogoMark } from '@/components/ui/LogoMark';
import { StatPill } from '@/components/ui/StatPill';
import { usePageMeta } from '@/lib/usePageMeta';
import { useAuthStore } from '@/store/useAuthStore';

export const LandingPage: React.FC = () => {
  usePageMeta(
    'CodeWithK — Learn to think in code, not just prompt it.',
    'Master SciPy, Python, and core CS algorithms with 60fps visualizers, real in-browser Pyodide execution, and active-recall drills.',
  );

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [teaserX0, setTeaserX0] = useState<number>(-2.4);

  const handleTryDemo = () => {
    setTeaserX0((prev) => (prev < 0 ? 3.5 : -2.4));
    const el = document.getElementById('teaser-x0-slider');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el?.focus();
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#111015]">
      {/* Full-Width Obsidian Navbar */}
      <header className="w-full px-5 py-3.5 sm:px-8">
        <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between gap-6">
          <Link to="/" className="inline-flex shrink-0 items-center">
            <LogoMark variant="dark" showWordmark size="lg" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center justify-center gap-8 text-[13px] font-semibold text-[#9B96A8] md:flex"
          >
            <a href="#features" className="transition-colors hover:text-[#F8F7FA]">
              Workspace
            </a>
            <a href="#lab-preview" className="transition-colors hover:text-[#F8F7FA]">
              Interactive Lab
            </a>
            <Link
              to={isAuthenticated ? '/hub' : '/signup'}
              className="transition-colors hover:text-[#F8F7FA]"
            >
              Roadmap
            </Link>
            <Link
              to="/verify/CWK-SCIPY-8492A1"
              className="transition-colors hover:text-[#F8F7FA]"
            >
              Verify
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/hub"
                className="rounded-[8px] border border-[#F6A9C6] bg-[#F6A9C6] px-4 py-2 text-[13px] font-semibold leading-[18px] text-[#09080C] transition-opacity hover:opacity-90"
              >
                Open Course Hub
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-[8px] border border-[#22202B] px-4 py-2 text-[13px] font-semibold leading-[18px] text-[#9B96A8] transition-colors hover:border-[#322F3D] hover:text-[#F8F7FA]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="rounded-[8px] border border-[#F6A9C6] bg-[#F6A9C6] px-4 py-2 text-[13px] font-semibold leading-[18px] text-[#09080C] transition-opacity hover:opacity-90"
                >
                  Start Learning Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Full-Viewport Silk Editorial Stage */}
      <main className="mx-2 mb-2 flex flex-1 flex-col justify-center rounded-[20px] border border-[#E6E2EA] bg-[#FAF9FB] text-[#14101A] sm:mx-3 sm:mb-3">
        <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-12 px-6 py-10 sm:px-10 lg:py-14">
          {/* Hero Section */}
          <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col items-start gap-6 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-3">
                <StatPill type="live" label="Track #1: SciPy Live" />
                <span className="font-mono text-xs text-[#8A8496]">
                  Free &amp; open &nbsp;&bull;&nbsp; 17 sections
                </span>
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.11] tracking-[-0.02em] text-[#14101A] sm:text-[52px]">
                Learn to think in code—not just prompt it.
              </h1>

              <p className="max-w-xl text-base leading-[26px] text-[#5D5768]">
                Master SciPy, Python, and core CS algorithms with 60fps visualizers, real
                in-browser Pyodide execution, and active-recall drills.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={isAuthenticated ? '/hub' : '/signup'}
                  className="rounded-full bg-[#14101A] px-6 py-3 text-[13px] font-semibold leading-[18px] text-[#F8F7FA] transition-colors hover:bg-[#221D2B]"
                >
                  {isAuthenticated ? 'Open Course Hub →' : 'Start Learning Free →'}
                </Link>
                <button
                  type="button"
                  onClick={handleTryDemo}
                  className="cursor-pointer rounded-full border border-[#E6E2EA] bg-white px-6 py-3 text-[13px] font-semibold leading-[18px] text-[#14101A] transition-colors hover:border-[#CFC9D6]"
                >
                  Try Interactive Demo
                </button>
              </div>

              <p className="font-mono text-xs leading-[18px] text-[#8A8496]">
                No local install &nbsp;&middot;&nbsp; Browser Pyodide &nbsp;&middot;&nbsp;
                Verifiable certificates
              </p>
            </div>

            <div id="lab-preview" className="lg:col-span-6">
              <CurveOptimizerTeaser x0={teaserX0} onChangeX0={setTeaserX0} />
            </div>
          </section>

          {/* Flux Feature Bento */}
          <section
            id="features"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <article className="flex flex-col gap-2 rounded-[16px] border border-[#E6E2EA] bg-white p-6">
              <span className="font-mono text-xs leading-[18px] text-[#C7467B]">01</span>
              <h2 className="font-display text-[18px] font-bold leading-[24px] text-[#14101A]">
                Unified 3-Mode Workspace
              </h2>
              <p className="text-sm leading-[22px] text-[#5D5768]">
                Switch seamlessly between Split Studio, Guide View, and Keyboard Card Deck without
                losing step state.
              </p>
            </article>

            <article className="flex flex-col gap-2 rounded-[16px] border border-[#E6E2EA] bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs leading-[18px] text-[#C7467B]">02</span>
                <StatPill type="streak" label="7d Streak" />
              </div>
              <h2 className="font-display text-[18px] font-bold leading-[24px] text-[#14101A]">
                Active-Recall Arcade
              </h2>
              <p className="text-sm leading-[22px] text-[#5D5768]">
                Keep daily streaks, clear your Mistakes Vault, and conquer the 25-question Boss
                Quiz.
              </p>
            </article>

            <article className="flex flex-col gap-2 rounded-[16px] border border-[#E6E2EA] bg-white p-6">
              <span className="font-mono text-xs leading-[18px] text-[#C7467B]">03</span>
              <h2 className="font-display text-[18px] font-bold leading-[24px] text-[#14101A]">
                Modular Multi-Track Core
              </h2>
              <p className="text-sm leading-[22px] text-[#5D5768]">
                Launching with 17 SciPy sections; ready for Python Core, NumPy, Pandas, React &amp;
                PyTorch.
              </p>
            </article>

            <article className="flex flex-col gap-2 rounded-[16px] border border-[#22202B] bg-[#111015] p-6 text-[#F8F7FA]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs leading-[18px] text-[#F6A9C6]">04</span>
                <StatPill type="live" label="WASM Ready" />
              </div>
              <h2 className="font-display text-[18px] font-bold leading-[24px] text-[#F8F7FA]">
                In-Browser Pyodide Lab
              </h2>
              <p className="text-sm leading-[22px] text-[#9B96A8]">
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
