import React from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/ui/EmptyState';
import { useProgressStore } from '@/store/useProgressStore';

export const MistakesVaultView: React.FC = () => {
  const mistakes = useProgressStore((s) => s.mistakes);
  const unresolved = mistakes.filter((m) => !m.resolved);

  return (
    <div className="mx-auto flex w-full max-w-[920px] flex-col gap-6 py-2">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--cwk-border)] pb-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--cwk-ink)]">
            Mistakes Vault
          </h1>
          <p className="mt-1 text-sm text-[var(--cwk-muted)]">
            Any missed intuition check or failing Python lab queues here until you pass it cleanly.
          </p>
        </div>
        <span className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-3 py-1 font-mono text-xs text-[var(--cwk-muted)]">
          {unresolved.length} queued
        </span>
      </div>

      {unresolved.length === 0 ? (
        <EmptyState
          title="No mistakes queued"
          description="Missed challenges automatically appear here for spaced review. Everything you have attempted so far is clear."
          actionLabel="Explore Ch. 01 SciPy Intro"
          onAction={() => {
            window.location.assign('/tracks/scipy/lesson/scipy-01');
          }}
        />
      ) : (
        <div className="space-y-3">
          {unresolved.map((item) => {
            const chapterIdGuess = item.challengeId.startsWith('ch0')
              ? `scipy-${item.challengeId.slice(2, 4)}`
              : 'scipy-01';
            return (
              <div
                key={`${item.trackId}-${item.challengeId}`}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--cwk-pink-ink)]">
                    <span>{item.chapterTitle}</span>
                    <span>&bull;</span>
                    <span className="text-[var(--cwk-muted)]">
                      Missed {item.missCount} {item.missCount === 1 ? 'time' : 'times'}
                    </span>
                  </div>
                  <h2 className="font-display text-base font-bold text-[var(--cwk-ink)]">
                    {item.title}
                  </h2>
                </div>

                <Link
                  to={`/tracks/scipy/lesson/${chapterIdGuess}`}
                  className="shrink-0 rounded-full bg-[var(--cwk-accent)] px-4 py-2 text-xs font-semibold text-[var(--cwk-on-accent)] shadow-sm transition-all hover:brightness-95"
                >
                  Retry in Lesson →
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
