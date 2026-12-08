import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Flame, Search, Terminal } from 'lucide-react';
import { FluxAppShell } from '@/components/layout/FluxAppShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { MasteryRing } from '@/components/ui/MasteryRing';
import { SfxToggle } from '@/components/ui/SfxToggle';
import { StatPill } from '@/components/ui/StatPill';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { TRACK_REGISTRY } from '@/engine/trackRegistry';
import { sfx } from '@/lib/sfx';
import { usePageMeta } from '@/lib/usePageMeta';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useUiStore } from '@/store/useUiStore';

const WEEKLY_ACTIVITY = [
  { day: 'Mon', mins: 42, drills: 26, active: false },
  { day: 'Tue', mins: 58, drills: 38, active: false },
  { day: 'Wed', mins: 34, drills: 22, active: false },
  { day: 'Thu', mins: 76, drills: 54, active: true },
  { day: 'Fri', mins: 48, drills: 31, active: false },
  { day: 'Sat', mins: 62, drills: 40, active: false },
  { day: 'Sun', mins: 51, drills: 34, active: false },
];

const READINESS_COLS = [3, 4, 2, 5, 4, 6, 3, 5, 6, 4];

export const HubPage: React.FC = () => {
  usePageMeta('Course Hub — CodeWithK', 'Track your SciPy mastery, streak, and multi-track roadmap.');

  const { profile, isDemoMode } = useAuthStore();
  const { lessonProgress, mistakes, badges } = useProgressStore();
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);

  const [query, setQuery] = useState('');

  const initials = useMemo(() => {
    const name = profile?.displayName ?? 'Student';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'CK';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [profile?.displayName]);

  const completedChapters = lessonProgress.filter((l) => l.completed).length;
  const openMistakes = mistakes.filter((m) => !m.resolved).length;

  const overallMastery = useMemo(() => {
    if (lessonProgress.length === 0) return 0;
    const sum = lessonProgress.reduce((acc, item) => acc + item.masteryPct, 0);
    return Math.round(sum / 10);
  }, [lessonProgress]);

  const filteredTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TRACK_REGISTRY;
    return TRACK_REGISTRY.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.shortTitle.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.language.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <FluxAppShell>
      {/* Top Utility Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--cwk-border)] pb-4">
        <Link
          to="/profile"
          onClick={() => sfx.click(sfxEnabled)}
          className="flex items-center gap-3 rounded-xl pr-2 transition-opacity hover:opacity-85"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--cwk-pink)] font-display text-sm font-bold text-[var(--cwk-on-pink)]">
            {initials}
          </div>
          <div>
            <div className="text-sm font-semibold leading-tight text-[var(--cwk-ink)]">
              {profile?.displayName ?? 'Student Explorer'}
            </div>
            <div className="font-mono text-xs text-[var(--cwk-muted)]">
              {profile?.email ?? 'student@codewithk.dev'}
            </div>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--cwk-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter tracks..."
              aria-label="Filter learning tracks"
              className="w-44 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] py-1.5 pl-8 pr-3 text-xs text-[var(--cwk-ink)] placeholder:text-[var(--cwk-subtle)] focus:border-[var(--cwk-pink)] focus:outline-none sm:w-56"
            />
          </div>

          <StatPill type="xp" label={`${(profile?.totalXp ?? 0).toLocaleString()} XP`} />
          <StatPill type="streak" label={`${profile?.currentStreak ?? 0}d streak`} />
          <StatPill type="badge" label={`${badges.length}/4 medals`} />
          <ThemeToggle />
          <SfxToggle />
        </div>
      </div>

      {/* Page Heading */}
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.03em]">Learning Overview</h1>
          <p className="mt-1 text-sm text-[var(--cwk-muted)]">
            Track your SciPy syllabus mastery, active recall readiness, and upcoming engineering tracks.
          </p>
        </div>
        {isDemoMode && (
          <StatPill type="planned" label="Local Demo Mode • Saved in Browser" />
        )}
      </div>

      {/* Flux-Inspired Asymmetric Bento Grid */}
      <section className="mt-6 grid gap-4 lg:grid-cols-12">
        {/* Card 1: Mastery Breakdown (Large left bento) */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-muted)]">
                Mastery Breakdown
              </p>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="font-display text-4xl font-bold">{overallMastery}%</span>
                <span className="rounded-full border border-[#1F5C46] bg-[#0E261E] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#D1FAE5]">
                  +12% wk
                </span>
              </div>
            </div>
            <MasteryRing percent={overallMastery} size={36} strokeWidth={3} />
          </div>

          {/* Monochrome + Obsidian + Sakura Venn Bubbles (strictly non-slop, zero purple) */}
          <div className="my-5 flex items-center justify-center py-2">
            <div className="relative h-44 w-64">
              <div className="absolute left-2 top-2 flex h-28 w-28 flex-col items-center justify-center rounded-full border border-[var(--cwk-border-strong)] bg-[var(--cwk-elevated)] text-center text-[var(--cwk-ink)]">
                <span className="font-display text-xl font-bold">45%</span>
                <span className="font-mono text-[10px] text-[var(--cwk-muted)]">Chapters</span>
              </div>
              <div className="absolute right-2 top-4 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#322F3D] bg-[#14101A] text-center text-[#F8F7FA]">
                <span className="font-display text-lg font-bold">30%</span>
                <span className="font-mono text-[10px] text-[#9B96A8]">Labs</span>
              </div>
              <div className="absolute bottom-1 left-20 flex h-20 w-20 flex-col items-center justify-center rounded-full border border-[#F28CB4] bg-[#F6A9C6] text-center text-[#14101A]">
                <span className="font-display text-base font-bold">25%</span>
                <span className="font-mono text-[10px] font-semibold">Quiz</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { label: 'Core Chapters', pct: 60, barClass: 'bg-[var(--cwk-ink)]' },
              { label: 'Live Lab Drills', pct: 48, barClass: 'bg-[var(--cwk-pink)]' },
              { label: 'Quiz Readiness', pct: 78, barClass: 'bg-[var(--cwk-mint)]' },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--cwk-muted)]">{row.label}</span>
                  <span className="font-mono font-semibold text-[var(--cwk-ink)]">{row.pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--cwk-elevated)]">
                  <div className={`h-full rounded-full ${row.barClass}`} style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 7 columns: Top small metrics + Dot Matrix + Nested Obsidian SciPy Card */}
        <div className="grid gap-4 lg:col-span-7 lg:grid-cols-12">
          {/* Card 2: Daily Streak + Lab Practice stacked */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
            <div className="rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-muted)]">
                  Daily Streak
                </p>
                <Flame className="h-4 w-4 text-[var(--cwk-apricot)]" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-display text-3xl font-bold">
                  {profile?.currentStreak ?? 0} days
                </span>
                <span className="font-mono text-xs text-[var(--cwk-muted)]">
                  Best: {profile?.longestStreak ?? 0}d
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-muted)]">
                  Lab Practice
                </p>
                <Terminal className="h-4 w-4 text-[var(--cwk-pink-ink)]" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-display text-3xl font-bold">{completedChapters}/10</span>
                <Link
                  to="/tracks/scipy/mistakes"
                  className="font-mono text-xs font-medium text-[var(--cwk-pink-ink)] hover:underline"
                >
                  {openMistakes} mistakes queued
                </Link>
              </div>
            </div>
          </div>

          {/* Card 3: Exam Readiness Index (Monochrome + Sakura Dot-Matrix) */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-muted)]">
                  Exam Readiness Index
                </p>
                <span className="rounded-full border border-[#6E324F] bg-[#2A1722] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FCE7F3]">
                  Mock Ready
                </span>
              </div>
              <div className="mt-1 font-display text-3xl font-bold">78%</div>
            </div>

            <div
              className="mt-4 grid grid-cols-10 gap-1.5"
              role="img"
              aria-label="Exam readiness dot-matrix chart across 10 SciPy modules"
            >
              {READINESS_COLS.map((filled, colIdx) => (
                <div key={colIdx} className="flex flex-col-reverse gap-1.5">
                  {Array.from({ length: 6 }).map((_, rowIdx) => {
                    const isFilled = rowIdx < filled;
                    const isPeak = isFilled && rowIdx >= 4;
                    return (
                      <span
                        key={rowIdx}
                        className={`h-2.5 w-full rounded-full ${
                          isPeak
                            ? 'bg-[var(--cwk-pink)]'
                            : isFilled
                              ? 'bg-[var(--cwk-border-strong)]'
                              : 'bg-[var(--cwk-elevated)]'
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Card 4: Nested Velvet Obsidian Track #1 Card */}
          <div className="rounded-2xl border border-[#22202B] bg-[#111015] p-5 text-[#F8F7FA] lg:col-span-12">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <StatPill type="live" label="Track #1 • Live" />
                  <span className="font-mono text-xs text-[#9B96A8]">17 Syllabus Modules</span>
                </div>
                <h2 className="font-display text-xl font-bold">
                  SciPy — Scientific Python Lab
                </h2>
                <p className="text-xs text-[#9B96A8]">
                  Next up: Ch. 04 SciPy Optimizers • BFGS &amp; local-minima convergence
                </p>
              </div>

              <Link
                to="/tracks/scipy/lesson/scipy-04"
                onClick={() => sfx.click(sfxEnabled)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F6A9C6] px-4 py-2 text-xs font-semibold text-[#09080C] transition-opacity hover:opacity-90"
              >
                Continue Ch. 4 →
              </Link>
            </div>

            {/* Weekly Paired Pill Bars */}
            <div className="mt-5 grid grid-cols-7 items-end gap-3 border-t border-[#22202B] pt-4">
              {WEEKLY_ACTIVITY.map((col) => (
                <div key={col.day} className="flex flex-col items-center gap-2">
                  <div className="flex h-20 items-end gap-1.5">
                    <div
                      className={`w-3 rounded-full ${col.active ? 'bg-[#F6A9C6]' : 'bg-[#2A2734]'}`}
                      style={{ height: `${Math.round((col.mins / 80) * 100)}%` }}
                      title={`${col.mins} study mins`}
                    />
                    <div
                      className={`w-3 rounded-full ${col.active ? 'bg-[#F8F7FA]' : 'bg-[#3A3648]'}`}
                      style={{ height: `${Math.round((col.drills / 80) * 100)}%` }}
                      title={`${col.drills} drills completed`}
                    />
                  </div>
                  <span
                    className={`font-mono text-[10px] ${
                      col.active ? 'font-bold text-[#F6A9C6]' : 'text-[#676275]'
                    }`}
                  >
                    {col.day}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Track Roadmap Strip */}
      <section className="mt-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold">Multi-Track Roadmap</h2>
            <p className="text-xs text-[var(--cwk-muted)]">
              Modular CS &amp; engineering tracks sharing one mastery engine.
            </p>
          </div>
          <span className="font-mono text-xs text-[var(--cwk-muted)]">
            {filteredTracks.length} track{filteredTracks.length === 1 ? '' : 's'} shown
          </span>
        </div>

        {filteredTracks.length === 0 ? (
          <EmptyState
            title="No matching tracks"
            description={`No engineering tracks matched "${query}". Clear the search box to view all 6 roadmap tracks.`}
            actionLabel="Clear Filter"
            onAction={() => setQuery('')}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTracks.map((track) => {
              const isLive = track.status === 'live';
              return (
                <div
                  key={track.id}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5 transition-colors hover:border-[var(--cwk-border-strong)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <StatPill
                        type={isLive ? 'live' : 'planned'}
                        label={isLive ? 'Live Now' : 'Planned'}
                      />
                      <span className="font-mono text-[11px] text-[var(--cwk-muted)]">
                        {track.moduleCount} modules
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-bold text-[var(--cwk-ink)]">
                      {track.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--cwk-muted)]">
                      {track.tagline}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--cwk-border)] pt-3">
                    <span className="font-mono text-[11px] text-[var(--cwk-subtle)]">
                      {track.language}
                    </span>
                    {isLive ? (
                      <Link
                        to={`/tracks/${track.id}`}
                        onClick={() => sfx.click(sfxEnabled)}
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--cwk-pink)] px-3 py-1 text-xs font-semibold text-[var(--cwk-on-pink)] transition-opacity hover:opacity-90"
                      >
                        Open Track
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <Link
                        to={`/tracks/${track.id}`}
                        className="font-mono text-xs font-medium text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]"
                      >
                        Preview Syllabus →
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </FluxAppShell>
  );
};
