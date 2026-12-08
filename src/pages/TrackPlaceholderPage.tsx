import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FluxAppShell } from '@/components/layout/FluxAppShell';
import { MasteryRing } from '@/components/ui/MasteryRing';
import { StatPill } from '@/components/ui/StatPill';
import { getTrackById } from '@/engine/trackRegistry';
import { usePageMeta } from '@/lib/usePageMeta';
import { useProgressStore } from '@/store/useProgressStore';
import { NotFoundPage } from './NotFoundPage';

export const TrackPlaceholderPage: React.FC = () => {
  const { trackId = 'scipy' } = useParams<{ trackId: string }>();
  const location = useLocation();
  const track = getTrackById(trackId);
  const lessonProgress = useProgressStore((s) => s.lessonProgress);

  usePageMeta(
    track ? `${track.title} — CodeWithK` : 'Track Not Found — CodeWithK',
    track?.tagline,
  );

  if (!track) {
    return <NotFoundPage />;
  }

  const isMistakesView = location.pathname.includes('/mistakes');
  const isLive = track.status === 'live';

  return (
    <FluxAppShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <Link
            to="/hub"
            className="inline-block font-mono text-xs text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]"
          >
            ← Dashboard
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-bold leading-[42px] tracking-[-0.015em] sm:text-[36px]">
              {track.title}
            </h1>
            <StatPill
              type={isLive ? 'live' : 'planned'}
              label={isLive ? 'Track #1 • Live' : 'Planned'}
            />
          </div>
          <p className="max-w-2xl text-sm leading-[22px] text-[var(--cwk-muted)]">{track.tagline}</p>
        </div>

        <div className="cwk-art-peach rounded-[22px] border border-[var(--cwk-border)] p-6 text-[var(--cwk-ink)]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="font-mono text-xs font-semibold text-[var(--cwk-accent-ink)]">
                {isMistakesView
                  ? 'Mastery Workspace • Mistakes Vault'
                  : 'Modular Track Engine • Upcoming Course'}
              </div>
              <p className="max-w-2xl text-sm leading-[22px] text-[var(--cwk-ink)]/80">
                {isLive
                  ? 'The 10-chapter SciPy curriculum, live Pyodide Web Worker runner, Split/Guide/Deck lesson views, and Mistakes Vault drills plug directly into this workspace shell.'
                  : `${track.shortTitle} (${track.moduleCount} modules) is registered in the modular track architecture and will use the shared studio engine.`}
              </p>
            </div>
            <span className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/85 px-3.5 py-1 font-mono text-xs font-medium text-[var(--cwk-ink)]">
              {track.moduleCount} Modules
            </span>
          </div>
        </div>

        {track.chapters.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-[18px] font-bold leading-6">
              SciPy 10-Chapter Syllabus Map
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {track.chapters.map((ch) => {
                const progress = lessonProgress.find((l) => l.chapterId === ch.id);
                const pct = progress?.masteryPct ?? 0;
                return (
                  <div
                    key={ch.id}
                    className="flex items-center justify-between gap-4 rounded-[12px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-4"
                  >
                    <div>
                      <div className="font-mono text-xs text-[var(--cwk-muted)]">
                        Chapter {String(ch.order).padStart(2, '0')} &bull; {ch.estimatedMinutes} min
                      </div>
                      <div className="mt-0.5 font-display text-base font-bold">{ch.title}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[var(--cwk-muted)]">{pct}%</span>
                      <MasteryRing percent={pct} size={28} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </FluxAppShell>
  );
};
