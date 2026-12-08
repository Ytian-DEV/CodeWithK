import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Code2, Sparkles } from 'lucide-react';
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
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--cwk-border)] pb-4">
          <div className="space-y-1.5">
            <Link
              to="/hub"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Course Hub
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold sm:text-3xl">{track.title}</h1>
              <StatPill
                type={isLive ? 'live' : 'planned'}
                label={isLive ? 'Track #1 • Live' : 'Upcoming Track'}
              />
            </div>
            <p className="max-w-2xl text-sm text-[var(--cwk-muted)]">{track.tagline}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#22202B] bg-[#111015] p-5 text-[#F8F7FA]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-[#F6A9C6]">
                <Code2 className="h-4 w-4" />
                {isMistakesView
                  ? 'Milestone 2/3 Preview • Mistake Bank Queue'
                  : 'Milestone 2 Handoff • Interactive Pyodide Studio'}
              </div>
              <p className="max-w-2xl text-sm text-[#9B96A8]">
                {isLive
                  ? 'The 10-chapter SciPy curriculum, live Pyodide Web Worker runner, Split/Guide/Deck lesson views, and Mistake Bank drills are ready to wire in Milestone 2.'
                  : `${track.shortTitle} (${track.moduleCount} modules) is registered in the modular track architecture and will plug straight into the shared studio engine.`}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#322F3D] bg-[#191720] px-3 py-1 font-mono text-xs text-[#F8F7FA]">
              <Sparkles className="h-3.5 w-3.5 text-[#F6A9C6]" />
              {track.moduleCount} Modules
            </span>
          </div>
        </div>

        {track.chapters.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold">SciPy 10-Chapter Syllabus Map</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {track.chapters.map((ch) => {
                const progress = lessonProgress.find((l) => l.chapterId === ch.id);
                const pct = progress?.masteryPct ?? 0;
                return (
                  <div
                    key={ch.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-4"
                  >
                    <div>
                      <div className="font-mono text-[11px] text-[var(--cwk-muted)]">
                        Chapter {String(ch.order).padStart(2, '0')} • {ch.estimatedMinutes} min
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
