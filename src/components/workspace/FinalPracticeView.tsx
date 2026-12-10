import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChallengeCard } from '@/components/workspace/ChallengeCard';
import { useProgressStore } from '@/store/useProgressStore';
import { FINAL_CAPSTONE_EXERCISES, type CapstoneExercise } from '@/tracks/scipy';

type SectionFilter = 'all' | CapstoneExercise['section'];

export const FinalPracticeView: React.FC = () => {
  const completedChallengeIds = useProgressStore((s) => s.completedChallengeIds);
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');

  const solvedCount = useMemo(
    () =>
      FINAL_CAPSTONE_EXERCISES.filter((ex) => completedChallengeIds.includes(ex.id)).length,
    [completedChallengeIds],
  );

  const visibleExercises = useMemo(() => {
    if (sectionFilter === 'all') return FINAL_CAPSTONE_EXERCISES;
    return FINAL_CAPSTONE_EXERCISES.filter((ex) => ex.section === sectionFilter);
  }, [sectionFilter]);

  const pct = Math.round((solvedCount / FINAL_CAPSTONE_EXERCISES.length) * 100);

  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-6 py-2">
      {/* Header Banner */}
      <section className="cwk-art-peach relative overflow-hidden rounded-[26px] border border-[var(--cwk-border)] p-6 text-[var(--cwk-ink)] sm:p-7">
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl space-y-2">
            <span className="inline-flex rounded-full bg-[var(--cwk-surface)]/85 px-3 py-1 font-mono text-[11px] font-semibold text-[var(--cwk-accent-ink)]">
              POST-CURRICULUM CUMULATIVE DRILLS
            </span>
            <h1 className="font-display text-3xl font-bold tracking-tight">
              Final Mastery Practice Suite
            </h1>
            <p className="text-sm leading-relaxed text-[var(--cwk-ink)]/80">
              Reinforce everything across all 11 SciPy chapters using mixed output tracing,
              fill-in-the-blank code templates, and multi-module Pyodide programming labs.
            </p>
          </div>

          <div className="min-w-[180px] rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/90 px-4 py-3 backdrop-blur-xs">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-display text-2xl font-bold text-[var(--cwk-ink)]">
                {solvedCount} / {FINAL_CAPSTONE_EXERCISES.length}
              </span>
              <span className="font-mono text-xs font-semibold text-[var(--cwk-accent-ink)]">
                {pct}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--cwk-elevated)]">
              <div
                className="h-full rounded-full bg-[var(--cwk-accent)] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-1">
          {(
            [
              { id: 'all', label: `All (${FINAL_CAPSTONE_EXERCISES.length})` },
              { id: 'trace', label: 'Output Tracing (4)' },
              { id: 'fill-blank', label: 'Fill in the Blanks (4)' },
              { id: 'code', label: 'Live Programming (4)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionFilter(tab.id)}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                sectionFilter === tab.id
                  ? 'bg-[var(--cwk-accent)] text-[var(--cwk-on-accent)] shadow-2xs'
                  : 'text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Link
          to="/tracks/scipy/quiz"
          className="font-mono text-xs font-semibold text-[var(--cwk-accent-ink)] hover:underline"
        >
          Ready for the 25Q Boss Exam? →
        </Link>
      </div>

      {/* Capstone Challenge Cards */}
      <div className="space-y-5">
        {visibleExercises.map((item) => (
          <div key={item.id} className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5 px-1">
              {item.topicTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[var(--cwk-muted)]"
                >
                  scipy.{tag}
                </span>
              ))}
            </div>
            <ChallengeCard
              trackId="scipy"
              chapterId="scipy-capstone"
              chapterTitle="Final Mastery Practice"
              challenge={item.challenge}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
