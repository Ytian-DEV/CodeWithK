import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FluxAppShell } from '@/components/layout/FluxAppShell';
import { EmptyState } from '@/components/ui/EmptyState';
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
  { day: 'MON', studyPct: 48, labPct: 38, active: false },
  { day: 'TUE', studyPct: 58, labPct: 46, active: false },
  { day: 'WED', studyPct: 46, labPct: 34, active: false },
  { day: 'THU', studyPct: 92, labPct: 76, active: true },
  { day: 'FRI', studyPct: 54, labPct: 40, active: false },
  { day: 'SAT', studyPct: 60, labPct: 48, active: false },
  { day: 'SUN', studyPct: 46, labPct: 36, active: false },
];

const DOT_MATRIX_COLS = [
  { dots: 3, highlight: false },
  { dots: 4, highlight: false },
  { dots: 2, highlight: false },
  { dots: 4, highlight: true },
  { dots: 3, highlight: false },
  { dots: 2, highlight: false },
  { dots: 5, highlight: false },
  { dots: 3, highlight: true },
  { dots: 2, highlight: false },
  { dots: 4, highlight: false },
  { dots: 5, highlight: true },
  { dots: 3, highlight: false },
  { dots: 3, highlight: false },
];

const ROADMAP_CATEGORY_LABELS: Record<string, string> = {
  scipy: 'PYTHON • LIVE',
  'python-core': 'PYTHON',
  numpy: 'DATA',
  pandas: 'DATA',
  react: 'WEB • TS',
  pytorch: 'AI • PYTHON',
};

const TIMEFRAMES = ['Today', '7 Days', '30 Days'] as const;

export const HubPage: React.FC = () => {
  usePageMeta('Course Hub — CodeWithK', 'Track your SciPy mastery, streak, and multi-track roadmap.');

  const profile = useAuthStore((s) => s.profile);
  const { lessonProgress, mistakes } = useProgressStore();
  const { theme, sfxEnabled, setShortcutsOpen } = useUiStore();
  const searchRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [timeframeIdx, setTimeframeIdx] = useState(0);

  const isDark = theme === 'dark';

  const initials = useMemo(() => {
    const name = profile?.displayName ?? 'CB';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'CK';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [profile?.displayName]);

  const openMistakes = mistakes.filter((m) => !m.resolved).length;

  const overallMastery = useMemo(() => {
    if (lessonProgress.length === 0) return 0;
    const sum = lessonProgress.reduce((acc, item) => acc + item.masteryPct, 0);
    return Math.round(sum / 10);
  }, [lessonProgress]);

  const roadmapTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return TRACK_REGISTRY.filter((t) => t.id !== 'scipy');
    }
    return TRACK_REGISTRY.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.shortTitle.toLowerCase().includes(q) ||
        t.language.toLowerCase().includes(q),
    );
  }, [query]);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    [],
  );

  return (
    <FluxAppShell>
      {/* Top Utility Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/profile"
          onClick={() => sfx.click(sfxEnabled)}
          className="flex items-center gap-3 transition-opacity hover:opacity-85"
        >
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-medium ${
              isDark
                ? 'border border-[#22202B] bg-[#191720] text-[#F6A9C6]'
                : 'bg-[#14101A] text-[#F6A9C6]'
            }`}
          >
            {initials}
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)]">
              {profile?.displayName ?? 'Christian Boyles'}
            </span>
            <span className="text-xs font-medium leading-4 text-[var(--cwk-subtle)]">
              {profile?.email ?? 'student@codewithk.dev'}
            </span>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex h-[38px] w-full items-center gap-2 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] pl-4 pr-2.5 sm:w-[300px]">
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SciPy, Python, labs…"
              aria-label="Search tracks and labs"
              className="min-w-0 flex-1 bg-transparent text-sm leading-[22px] text-[var(--cwk-ink)] placeholder:text-[var(--cwk-subtle)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              title="Keyboard shortcuts (?)"
              className="cursor-pointer rounded bg-[var(--cwk-elevated)] px-1.5 py-0.5 font-mono text-xs leading-[18px] text-[var(--cwk-subtle)] hover:text-[var(--cwk-ink)]"
            >
              ⌘K
            </button>
          </div>

          <Link
            to="/tracks/scipy/mistakes"
            onClick={() => sfx.click(sfxEnabled)}
            className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-3 font-mono text-xs text-[var(--cwk-muted)] transition-colors hover:border-[var(--cwk-border-strong)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#F6A9C6]" />
            <span>{openMistakes} queued</span>
          </Link>

          <ThemeToggle className="h-[38px] w-[38px] rounded-full bg-[var(--cwk-surface)]" />
          <SfxToggle className="h-[38px] w-[38px] rounded-full bg-[var(--cwk-surface)]" />
        </div>
      </div>

      {/* Title Row */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold leading-[42px] tracking-[-0.015em] text-[var(--cwk-ink)] sm:text-[36px]">
            Learning Overview
          </h1>
          <p className="mt-1 text-sm leading-[22px] text-[var(--cwk-muted)]">
            Build real mental models—not prompt habits.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            sfx.click(sfxEnabled);
            setTimeframeIdx((prev) => (prev + 1) % TIMEFRAMES.length);
          }}
          className="cursor-pointer rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-4 py-2 font-mono text-xs leading-[18px] text-[var(--cwk-muted)] transition-colors hover:border-[var(--cwk-border-strong)]"
        >
          {todayFormatted} &nbsp;&bull;&nbsp; {TIMEFRAMES[timeframeIdx]} ▾
        </button>
      </div>

      {/* Flux Bento Grid */}
      <section className="mt-6 flex flex-col gap-4 lg:flex-row">
        {/* Left Card: Mastery Breakdown */}
        <article className="flex w-full shrink-0 flex-col justify-between gap-4 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 lg:w-[376px]">
          <div className="flex flex-col gap-4">
            <p className="text-[13px] font-semibold leading-[18px] text-[var(--cwk-muted)]">
              Mastery Breakdown
            </p>

            <div className="flex items-center gap-2.5">
              <span className="font-display text-[36px] font-bold leading-[42px] tracking-[-0.015em] text-[var(--cwk-ink)]">
                {(profile?.totalXp ?? 1240).toLocaleString()}
              </span>
              <span className="rounded-full bg-[var(--cwk-pink-soft)] px-2 py-1 font-mono text-xs leading-[18px] text-[var(--cwk-pink-ink)]">
                +12% XP
              </span>
            </div>

            {/* Overlapping Proportional Circles */}
            <div className="relative mx-auto my-1 h-[208px] w-full max-w-[328px]">
              <div
                className={`absolute left-[14px] top-[14px] flex h-[144px] w-[144px] flex-col items-center justify-center rounded-full border text-center ${
                  isDark
                    ? 'border-[#322F3D] bg-[#1B1924] text-[#F8F7FA]'
                    : 'border-[#D4CEDC] bg-[#E6E2EA] text-[#14101A]'
                }`}
              >
                <span className="font-display text-2xl font-bold leading-[30px] tracking-[-0.01em]">
                  {overallMastery}%
                </span>
                <span className="text-xs font-medium leading-4 text-[var(--cwk-muted)]">
                  SciPy Labs
                </span>
              </div>

              <div
                className={`absolute right-[12px] top-[24px] flex h-[118px] w-[118px] flex-col items-center justify-center rounded-full text-center ${
                  isDark ? 'bg-[#F8F7FA] text-[#14101A]' : 'bg-[#14101A] text-[#F8F7FA]'
                }`}
              >
                <span className="font-display text-2xl font-bold leading-[30px] tracking-[-0.01em]">
                  92%
                </span>
                <span
                  className={`text-xs font-medium leading-4 ${
                    isDark ? 'text-[#5D5768]' : 'text-[#9B96A8]'
                  }`}
                >
                  Boss Quiz
                </span>
              </div>

              <div
                className={`absolute bottom-[8px] left-[114px] flex h-[88px] w-[88px] flex-col items-center justify-center rounded-full text-center text-[#14101A] ${
                  isDark ? 'bg-[#F6A9C6]' : 'bg-[#F28CB4]'
                }`}
              >
                <span className="font-display text-[18px] font-bold leading-6">30+</span>
                <span className="text-xs font-medium leading-4 text-[#14101A]">Drills</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {[
              { label: 'Optimizers & Roots', pct: 85, barColor: 'bg-[var(--cwk-ink)]' },
              { label: 'Sparse & Graphs', pct: 60, barColor: 'bg-[#8A8496]' },
              { label: 'Stats & Splines', pct: 35, barColor: 'bg-[var(--cwk-pink)]' },
            ].map((row) => (
              <div key={row.label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[18px] font-bold leading-6 text-[var(--cwk-ink)]">
                    {row.pct}%
                  </span>
                  <span className="text-xs font-medium leading-4 text-[var(--cwk-muted)]">
                    {row.label}
                  </span>
                </div>
                <div className="h-[6px] w-full overflow-hidden rounded-full bg-[var(--cwk-elevated)]">
                  <div
                    className={`h-full rounded-full ${row.barColor}`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        {/* Right Bento Column */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {/* Top Sub-Row */}
          <div className="flex flex-col gap-4 sm:flex-row">
            {/* Stacked Compact Metrics */}
            <div className="flex shrink-0 flex-col gap-4 sm:w-[232px]">
              <article className="flex flex-col gap-2 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-5 py-4">
                <span className="text-xs font-medium leading-4 text-[var(--cwk-muted)]">
                  Daily Streak
                </span>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-2xl font-bold leading-[30px] tracking-[-0.01em] text-[var(--cwk-ink)]">
                    {profile?.currentStreak ?? 7} days
                  </span>
                  <span className="font-mono text-xs leading-[18px] text-[var(--cwk-subtle)]">
                    Best {profile?.longestStreak ?? 12}d
                  </span>
                </div>
              </article>

              <article className="flex flex-col gap-2 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-5 py-4">
                <span className="text-xs font-medium leading-4 text-[var(--cwk-muted)]">
                  Lab Practice
                </span>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-2xl font-bold leading-[30px] tracking-[-0.01em] text-[var(--cwk-ink)]">
                    5.8 hrs
                  </span>
                  <span className="font-mono text-xs leading-[18px] text-[var(--cwk-subtle)]">
                    10 labs
                  </span>
                </div>
              </article>
            </div>

            {/* Exam Readiness Index Dot-Matrix Card */}
            <article className="flex min-w-0 flex-1 flex-col justify-between gap-3 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5">
              <div>
                <p className="text-[13px] font-semibold leading-[18px] text-[var(--cwk-muted)]">
                  Exam Readiness Index
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="font-display text-[36px] font-bold leading-[42px] tracking-[-0.015em] text-[var(--cwk-ink)]">
                    78%
                  </span>
                  <span className="rounded-full bg-[var(--cwk-pink-soft)] px-2 py-1 font-mono text-xs leading-[18px] text-[var(--cwk-pink-ink)]">
                    +10%
                  </span>
                </div>
              </div>

              <div
                className="flex items-end justify-between gap-2 pt-2"
                role="img"
                aria-label="Exam readiness index across 13 study checkpoints"
              >
                {DOT_MATRIX_COLS.map((col, colIdx) => (
                  <div key={colIdx} className="flex flex-col-reverse items-center gap-1.5">
                    {Array.from({ length: col.dots }).map((_, dotIdx) => (
                      <span
                        key={dotIdx}
                        className={`h-2.5 w-2.5 rounded-full ${
                          col.highlight
                            ? isDark
                              ? 'bg-[#F6A9C6]'
                              : 'bg-[#F28CB4]'
                            : isDark
                              ? 'bg-[#2B2836]'
                              : 'bg-[#DDD8E4]'
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </article>
          </div>

          {/* Nested Obsidian Card: Track #1 SciPy */}
          <article className="flex flex-1 flex-col justify-between gap-4 rounded-[16px] border border-[#22202B] bg-[#111015] p-6 text-[#F8F7FA]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-[18px] font-bold leading-6 text-[#F8F7FA]">
                Track #1: SciPy — Scientific Python Lab
              </h2>
              <Link
                to="/tracks/scipy"
                onClick={() => sfx.click(sfxEnabled)}
                className="rounded-[8px] bg-[#F6A9C6] px-4 py-2 text-[13px] font-semibold leading-[18px] text-[#14101A] transition-all hover:brightness-95"
              >
                Continue Ch. 4 →
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-8">
              <div className="flex items-center gap-2">
                <span className="h-7 w-1 rounded-full bg-[#F6A9C6]" />
                <div>
                  <div className="font-display text-2xl font-bold leading-[30px] tracking-[-0.01em]">
                    {overallMastery}%
                  </div>
                  <div className="text-xs font-medium leading-4 text-[#9B96A8]">
                    Chapters Mastered
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-7 w-1 rounded-full bg-[#E6E2EA]" />
                <div>
                  <div className="font-display text-2xl font-bold leading-[30px] tracking-[-0.01em]">
                    {Math.max(lessonProgress.length, 6)} / 10
                  </div>
                  <div className="text-xs font-medium leading-4 text-[#9B96A8]">
                    Interactive Labs
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-7 w-1 rounded-full bg-[#676275]" />
                <div>
                  <div className="font-display text-2xl font-bold leading-[30px] tracking-[-0.01em]">
                    {openMistakes}
                  </div>
                  <div className="text-xs font-medium leading-4 text-[#9B96A8]">
                    Mistakes Queued
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="grid h-[88px] grid-cols-7 items-end gap-2 sm:gap-4">
                {WEEKLY_ACTIVITY.map((col) => (
                  <div key={col.day} className="flex h-full items-end justify-center gap-1.5">
                    <div
                      className={`w-3.5 rounded-full sm:w-4 ${
                        col.active ? 'bg-[#F6A9C6]' : 'bg-[#24212E]'
                      }`}
                      style={{ height: `${col.studyPct}%` }}
                    />
                    <div
                      className={`w-3.5 rounded-full sm:w-4 ${
                        col.active ? 'bg-[#E6E2EA]' : 'bg-[#1A1822]'
                      }`}
                      style={{ height: `${col.labPct}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2 text-center font-mono text-xs leading-[18px] sm:gap-4">
                {WEEKLY_ACTIVITY.map((col) => (
                  <span
                    key={col.day}
                    className={col.active ? 'text-[#F6A9C6]' : 'text-[#676275]'}
                  >
                    {col.day}
                  </span>
                ))}
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Multi-Track Roadmap Strip */}
      <section className="mt-6 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display text-[18px] font-bold leading-6 text-[var(--cwk-ink)]">
            Multi-Track Roadmap
          </h2>
          <span className="text-xs font-medium leading-4 text-[var(--cwk-subtle)]">
            Modular engine ready for more languages &amp; frameworks
          </span>
        </div>

        {roadmapTracks.length === 0 ? (
          <EmptyState
            title="No matching tracks"
            description={`No engineering tracks matched "${query}".`}
            actionLabel="Clear Filter"
            onAction={() => setQuery('')}
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {roadmapTracks.map((track) => {
              const isLive = track.status === 'live';
              return (
                <Link
                  key={track.id}
                  to={`/tracks/${track.id}`}
                  onClick={() => sfx.click(sfxEnabled)}
                  className="flex flex-col gap-2 rounded-[12px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-4 transition-colors hover:border-[var(--cwk-border-strong)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs leading-[18px] text-[var(--cwk-subtle)]">
                      {ROADMAP_CATEGORY_LABELS[track.id] ?? track.language.toUpperCase()}
                    </span>
                    <StatPill
                      type={isLive ? 'live' : 'planned'}
                      label={isLive ? 'Live' : 'Planned'}
                    />
                  </div>
                  <span className="text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)]">
                    {track.shortTitle}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </FluxAppShell>
  );
};
