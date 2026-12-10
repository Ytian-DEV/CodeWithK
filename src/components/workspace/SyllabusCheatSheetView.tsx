import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { MasteryRing } from '@/components/ui/MasteryRing';
import { useProgressStore } from '@/store/useProgressStore';
import { SCIPY_CHAPTER_CONTENT } from '@/tracks/scipy';

const QUICK_REFERENCE: Record<string, string> = {
  'scipy-01': 'import scipy, numpy as np | scipy.optimize, scipy.sparse, scipy.constants',
  'scipy-02': 'scipy.__version__ | from scipy import constants | dir(constants)',
  'scipy-03': 'constants.kilo, mebi, gibi, atm, bar, eV, c, h, Avogadro',
  'scipy-04': 'optimize.root(eqn, x0) | optimize.minimize(eqn, x0, method="BFGS"|"Nelder-Mead")',
  'scipy-05': 'csr_matrix(arr) | .data, .indices, .indptr, .count_nonzero(), .eliminate_zeros(), .tocsc()',
  'scipy-06': 'connected_components, dijkstra, floyd_warshall, bellman_ford, depth_first_order',
  'scipy-07': 'Delaunay, ConvexHull, KDTree(pts).query(pt) | euclidean, cityblock, cosine, hamming',
  'scipy-08': 'scipy.io.savemat(buf, data) | scipy.io.loadmat(buf, squeeze_me=True)',
  'scipy-09': 'interp1d(x, y), CubicSpline(x, y), UnivariateSpline(x, y), Rbf(x, y)',
  'scipy-10': 'ttest_ind(a, b), kstest(x, "norm"), describe(x), skew, kurtosis, normaltest',
  'scipy-11':
    'special.jn, yn, jn_zeros, gamma | integrate.quad, dblquad, odeint | linalg.solve | fft.rfft, signal.find_peaks',
};

const MASTERY_TOOLS = [
  { label: 'Pyodide Lab', to: '/tracks/scipy/lab', desc: 'Scratchpad Python/SciPy WASM console' },
  { label: 'Exercises Hub', to: '/tracks/scipy/exercises', desc: 'All programming, tracing, and blank drills' },
  { label: 'Final Practice', to: '/tracks/scipy/practice', desc: '12 cross-chapter cumulative capstone challenges' },
  { label: 'Boss Quiz (25Q)', to: '/tracks/scipy/quiz', desc: 'Timed or practice track assessment (80%+ certifies)' },
  { label: 'Mistakes Vault', to: '/tracks/scipy/mistakes', desc: 'Spaced review queue of missed items' },
  { label: 'Flashcard Deck', to: '/tracks/scipy/deck', desc: 'Keyboard-driven intuition recall deck' },
  { label: 'Study Plan & Cert', to: '/tracks/scipy/study-plan', desc: 'Pace planner & earned verification link' },
];

export const SyllabusCheatSheetView: React.FC = () => {
  const lessonProgress = useProgressStore((s) => s.lessonProgress);
  const [query, setQuery] = useState('');

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SCIPY_CHAPTER_CONTENT;
    return SCIPY_CHAPTER_CONTENT.filter((ch) => {
      const ref = (QUICK_REFERENCE[ch.id] ?? '').toLowerCase();
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.subtitle.toLowerCase().includes(q) ||
        ref.includes(q)
      );
    });
  }, [query]);

  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6 py-2">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--cwk-border)] pb-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--cwk-ink)]">
            SciPy Syllabus &amp; Cheat Sheet
          </h1>
          <p className="mt-1 text-sm text-[var(--cwk-muted)]">
            Search all {SCIPY_CHAPTER_CONTENT.length} SciPy chapters, core API signatures, and
            workspace tools.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cwk-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter APIs, functions, chapters…"
            aria-label="Filter SciPy syllabus and APIs"
            className="w-full rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] py-2 pl-10 pr-4 text-xs text-[var(--cwk-ink)] placeholder:text-[var(--cwk-subtle)] focus:border-[var(--cwk-pink)] focus:outline-none"
          />
        </div>
      </div>

      <section className="grid gap-3 md:grid-cols-2">
        {filteredChapters.map((ch) => {
          const pct = lessonProgress.find((p) => p.chapterId === ch.id)?.masteryPct ?? 0;
          return (
            <Link
              key={ch.id}
              to={`/tracks/scipy/lesson/${ch.id}`}
              className="flex flex-col justify-between gap-3 rounded-[14px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5 transition-colors hover:border-[var(--cwk-border-strong)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-xs text-[var(--cwk-pink-ink)]">
                    CH {String(ch.order).padStart(2, '0')} &bull; {ch.estimatedMinutes} min
                  </div>
                  <h2 className="mt-1 font-display text-lg font-bold text-[var(--cwk-ink)]">
                    {ch.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--cwk-muted)]">
                    {ch.subtitle}
                  </p>
                </div>
                <MasteryRing percent={pct} size={32} strokeWidth={3} />
              </div>

              <div className="rounded-[8px] border border-[#22202B] bg-[#0B0A0F] px-3 py-2 font-mono text-[11px] text-[#E6E2EA]">
                {QUICK_REFERENCE[ch.id]}
              </div>
            </Link>
          );
        })}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[var(--cwk-ink)]">Mastery Studio Tools</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MASTERY_TOOLS.map((tool) => (
            <Link
              key={tool.to}
              to={tool.to}
              className="rounded-[12px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-4 transition-colors hover:border-[var(--cwk-border-strong)]"
            >
              <div className="font-display text-sm font-bold text-[var(--cwk-ink)]">{tool.label}</div>
              <p className="mt-1 text-xs text-[var(--cwk-muted)]">{tool.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
