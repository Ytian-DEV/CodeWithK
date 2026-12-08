import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Code2, Layers, ShieldCheck } from 'lucide-react';
import { CurveOptimizerTeaser } from '@/components/landing/CurveOptimizerTeaser';
import { Button } from '@/components/ui/Button';
import { LogoMark } from '@/components/ui/LogoMark';
import { StatPill } from '@/components/ui/StatPill';
import { SfxToggle } from '@/components/ui/SfxToggle';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { SCIPY_CHAPTERS } from '@/engine/trackRegistry';
import { sfx } from '@/lib/sfx';
import { usePageMeta } from '@/lib/usePageMeta';
import { useAuthStore } from '@/store/useAuthStore';
import { useUiStore } from '@/store/useUiStore';

export const LandingPage: React.FC = () => {
  usePageMeta(
    'CodeWithK — Learn to think in code, not just prompt it.',
    '100% free interactive CS & Python mastery studio with live browser Pyodide execution, active recall drills, and verifiable certificates.',
  );

  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { openAuthModal, sfxEnabled } = useUiStore();

  const handlePrimaryCta = () => {
    sfx.click(sfxEnabled);
    if (isAuthenticated) {
      navigate('/hub');
    } else {
      openAuthModal('signup');
    }
  };

  return (
    <div className="min-h-screen bg-[#09080C] p-2 sm:p-4">
      <div className="mx-auto max-w-[1440px] rounded-[24px] border border-[#22202B] bg-[#111015] p-2 sm:p-3">
        {/* Top Velvet Obsidian Navigation */}
        <header className="flex flex-wrap items-center justify-between gap-4 px-3 py-3 text-[#F8F7FA]">
          <Link to="/" className="inline-flex items-center">
            <LogoMark variant="dark" showWordmark size="sm" />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 text-[13px] font-medium text-[#9B96A8] md:flex">
            <a href="#features" className="transition-colors hover:text-[#F8F7FA]">
              Studio
            </a>
            <a href="#curriculum" className="transition-colors hover:text-[#F8F7FA]">
              SciPy Syllabus
            </a>
            <Link to="/verify/CWK-SCIPY-8492A1" className="transition-colors hover:text-[#F8F7FA]">
              Verify Diploma
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle className="border-[#22202B] bg-[#191720] text-[#9B96A8]" />
            <SfxToggle className="border-[#22202B] bg-[#191720] text-[#9B96A8]" />
            {isAuthenticated ? (
              <Button variant="primary" size="sm" pill onClick={() => navigate('/hub')}>
                Open Course Hub →
              </Button>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    sfx.click(sfxEnabled);
                    openAuthModal('signin');
                  }}
                  className="border-[#22202B] text-[#F8F7FA]"
                >
                  Sign In
                </Button>
                <Button variant="primary" size="sm" pill onClick={handlePrimaryCta}>
                  Start Free
                </Button>
              </>
            )}
          </div>
        </header>

        {/* Rounded Editorial Viewport */}
        <main className="rounded-[20px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)] px-5 py-8 text-[var(--cwk-ink)] sm:px-10 sm:py-12">
          {/* Hero Split */}
          <section className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-6 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <StatPill type="live" label="Track #1 Live • SciPy 17-Module Lab" />
                <StatPill type="xp" label="100% Free Forever" />
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] sm:text-5xl">
                Learn to think in code—
                <span className="text-[var(--cwk-pink-ink)]">not just prompt it.</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[var(--cwk-muted)]">
                An interactive CS &amp; scientific computing studio built for real retention. Write
                live Python directly in your browser with Pyodide, fix weak concepts in your Mistake
                Bank, and earn verifiable diplomas.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" size="lg" pill onClick={handlePrimaryCta}>
                  {isAuthenticated ? 'Resume SciPy Lab' : 'Start SciPy Track Free'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <a
                  href="#curriculum"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-5 py-3 text-sm font-semibold text-[var(--cwk-ink)] transition-colors hover:border-[var(--cwk-border-strong)]"
                >
                  Explore 17 Modules
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-[var(--cwk-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--cwk-mint)]" />
                  Browser Pyodide Runtime
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--cwk-mint)]" />
                  Zero Install Required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--cwk-mint)]" />
                  Exam &amp; Interview Ready
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <CurveOptimizerTeaser />
            </div>
          </section>

          {/* Asymmetric 4-Card Feature Bento */}
          <section id="features" className="mt-14 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-pink-ink)]">
                  Built for Mastery
                </p>
                <h2 className="font-display text-2xl font-bold sm:text-3xl">
                  Four tools that turn passive reading into fluency
                </h2>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-12">
              <div className="rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 md:col-span-4">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] text-[var(--cwk-pink-ink)]">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold">Active Recall &amp; Mistake Bank</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--cwk-muted)]">
                  Missed drills automatically queue into your Mistake Bank with graduated 3-tier
                  hints so weak areas become permanent strengths.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 md:col-span-4">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] text-[var(--cwk-lab-sky)]">
                  <Layers className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold">Multi-View Study Modes</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--cwk-muted)]">
                  Switch seamlessly between Split Lab Studio, Reading Guide, and single-concept
                  Flashcard Deck mode with keyboard shortcuts.
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 md:col-span-4">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] text-[var(--cwk-mint)]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold">Verifiable Diploma Certificates</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--cwk-muted)]">
                  Pass the capstone exam at 80%+ to mint a public, print-grade CodeWithK diploma
                  with a permanent verification code.
                </p>
              </div>

              <div className="rounded-2xl border border-[#22202B] bg-[#111015] p-6 text-[#F8F7FA] md:col-span-12">
                <div className="grid items-center gap-6 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#22202B] bg-[#191720] px-3 py-1 font-mono text-[11px] text-[#7DD3FC]">
                      <Code2 className="h-3.5 w-3.5" />
                      Client-Side WebAssembly Python
                    </div>
                    <h3 className="font-display text-2xl font-bold">
                      Real In-Browser Pyodide Execution
                    </h3>
                    <p className="text-[13px] leading-relaxed text-[#9B96A8]">
                      Run genuine NumPy and SciPy computations—CSR sparse matrices, Dijkstra shortest
                      paths, cubic splines, and t-tests—with zero server latency or paid tiers.
                    </p>
                  </div>
                  <div className="lg:col-span-6">
                    <pre className="overflow-x-auto rounded-xl border border-[#22202B] bg-[#0B0A0F] p-4 font-mono text-xs leading-relaxed text-[#E6E2EA]">
                      <span className="text-[#676275]"># Ch. 06 • Dijkstra Shortest Path in Browser</span>
                      {'\n'}
                      <span className="text-[#F6A9C6]">from</span> scipy.sparse.csgraph{' '}
                      <span className="text-[#F6A9C6]">import</span> dijkstra{'\n'}
                      dist = dijkstra(csr_matrix(adj), directed=
                      <span className="text-[#7DD3FC]">False</span>, indices=0){'\n'}
                      <span className="text-[#34D399]"># -&gt; array([0., 1., 3., 2.])</span>
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SciPy Track Syllabus Preview */}
          <section id="curriculum" className="mt-14 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-pink-ink)]">
                  Track #1 Curriculum
                </p>
                <h2 className="font-display text-2xl font-bold sm:text-3xl">
                  10 Core SciPy Chapters • 17 Complete Syllabus Modules
                </h2>
              </div>
              <Button variant="secondary" size="sm" pill onClick={handlePrimaryCta}>
                Open Full Syllabus →
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {SCIPY_CHAPTERS.map((ch) => (
                <div
                  key={ch.id}
                  className="rounded-xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-4 transition-colors hover:border-[var(--cwk-border-strong)]"
                >
                  <div className="flex items-center justify-between font-mono text-[11px] text-[var(--cwk-muted)]">
                    <span>CH {String(ch.order).padStart(2, '0')}</span>
                    <span>{ch.estimatedMinutes}m</span>
                  </div>
                  <div className="mt-2 font-display text-sm font-bold text-[var(--cwk-ink)]">
                    {ch.title}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Editorial Footer */}
          <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--cwk-border)] pt-6 text-xs text-[var(--cwk-muted)]">
            <div className="flex items-center gap-3">
              <LogoMark variant="dark" size="sm" />
              <span>CodeWithK • Built for thinkers who build.</span>
            </div>
            <div className="flex items-center gap-4 font-mono">
              <Link to="/verify/CWK-SCIPY-8492A1" className="hover:text-[var(--cwk-ink)]">
                Sample Verified Certificate
              </Link>
              <span>100% Free • MIT-friendly educational labs</span>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
};
