import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/ui/EmptyState';
import { useProgressStore } from '@/store/useProgressStore';
import { SCIPY_CHAPTER_CONTENT } from '@/tracks/scipy';

type FilterMode = 'all' | 'unsolved' | 'solved' | 'code';

export const ExercisesHubView: React.FC = () => {
  const completedChallengeIds = useProgressStore((s) => s.completedChallengeIds);
  const [filter, setFilter] = useState<FilterMode>('all');

  const allExercises = useMemo(
    () =>
      SCIPY_CHAPTER_CONTENT.flatMap((chapter) =>
        chapter.blocks
          .filter((b): b is Extract<typeof b, { type: 'challenge' }> => b.type === 'challenge')
          .map((b) => ({
            chapterId: chapter.id,
            chapterOrder: chapter.order,
            chapterTitle: chapter.title,
            challenge: b.challenge,
            solved: completedChallengeIds.includes(b.challenge.id),
          })),
      ),
    [completedChallengeIds],
  );

  const filtered = useMemo(
    () =>
      allExercises.filter((item) => {
        if (filter === 'unsolved') return !item.solved;
        if (filter === 'solved') return item.solved;
        if (filter === 'code') return item.challenge.kind === 'code';
        return true;
      }),
    [allExercises, filter],
  );

  const solvedTotal = allExercises.filter((e) => e.solved).length;

  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-6 py-2">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--cwk-border)] pb-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--cwk-ink)]">
            SciPy Exercises Hub
          </h1>
          <p className="mt-1 text-sm text-[var(--cwk-muted)]">
            {solvedTotal} of {allExercises.length} graded conceptual drills and live Pyodide coding
            checks solved.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-[10px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-1">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'unsolved', label: 'Unsolved' },
              { id: 'solved', label: 'Solved' },
              { id: 'code', label: 'Pyodide Code' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`cursor-pointer rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-[var(--cwk-ink)] text-[var(--cwk-bg)]'
                  : 'text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching exercises"
          description="No exercises match the selected filter right now."
          actionLabel="Show All Exercises"
          onAction={() => setFilter('all')}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((item) => (
            <div
              key={item.challenge.id}
              className="flex flex-col justify-between gap-4 rounded-[14px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-[var(--cwk-pink-ink)]">
                    CH {String(item.chapterOrder).padStart(2, '0')} &bull;{' '}
                    {item.challenge.kind === 'code' ? 'Pyodide Code' : 'Concept Check'}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] ${
                      item.solved
                        ? 'border-[#1F5C46] bg-[#0E261E] text-[#D1FAE5]'
                        : 'border-[var(--cwk-border)] bg-[var(--cwk-elevated)] text-[var(--cwk-muted)]'
                    }`}
                  >
                    {item.solved ? 'Solved' : `+${item.challenge.xpReward} XP`}
                  </span>
                </div>
                <p className="text-sm font-semibold leading-snug text-[var(--cwk-ink)]">
                  {item.challenge.prompt}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--cwk-border)] pt-3">
                <span className="text-xs text-[var(--cwk-muted)]">{item.chapterTitle}</span>
                <Link
                  to={`/tracks/scipy/lesson/${item.chapterId}`}
                  className="font-mono text-xs font-semibold text-[var(--cwk-pink-ink)] hover:underline"
                >
                  {item.solved ? 'Review →' : 'Solve Now →'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
