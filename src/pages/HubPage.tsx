import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FluxAppShell } from '@/components/layout/FluxAppShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { SfxToggle } from '@/components/ui/SfxToggle';
import { StatPill } from '@/components/ui/StatPill';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { SCIPY_CHAPTERS, TRACK_REGISTRY } from '@/engine/trackRegistry';
import { usePageMeta } from '@/lib/usePageMeta';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useUiStore } from '@/store/useUiStore';

const ROADMAP_CATEGORY_LABELS: Record<string, string> = {
  scipy: 'PYTHON • LIVE',
  'python-core': 'PYTHON',
  numpy: 'DATA',
  pandas: 'DATA',
  react: 'WEB • TS',
  pytorch: 'AI • PYTHON',
};

const WEEKDAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

function getCurrentWeekDates(): { label: string; iso: string; isToday: boolean }[] {
  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const utcDay = now.getUTCDay(); // 0=Sun..6=Sat
  const offsetFromMon = utcDay === 0 ? 6 : utcDay - 1;
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  monday.setUTCDate(monday.getUTCDate() - offsetFromMon);

  return WEEKDAY_LABELS.map((label, idx) => {
    const d = new Date(monday);
    d.setUTCDate(monday.getUTCDate() + idx);
    const iso = d.toISOString().slice(0, 10);
    return { label, iso, isToday: iso === todayIso };
  });
}

export const HubPage: React.FC = () => {
  usePageMeta('Course Hub — CodeWithK', 'Track your SciPy mastery, streak, and multi-track roadmap.');

  const profile = useAuthStore((s) => s.profile);
  const { lessonProgress, mistakes, completedChallengeIds, activityLog, quizBestPct } =
    useProgressStore();
  const theme = useUiStore((s) => s.theme);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const [query, setQuery] = useState('');
  const isDark = theme === 'dark';

  const initials = useMemo(() => {
    const name = profile?.displayName ?? 'Learner';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'CK';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [profile?.displayName]);

  const completedChapters = lessonProgress.filter((l) => l.completed).length;
  const openMistakes = mistakes.filter((m) => !m.resolved).length;
  const solvedCount = completedChallengeIds.length;

  const overallMastery = useMemo(() => {
    if (lessonProgress.length === 0) return 0;
    const sum = SCIPY_CHAPTERS.reduce((acc, ch) => {
      const found = lessonProgress.find((p) => p.chapterId === ch.id);
      return acc + (found?.masteryPct ?? 0);
    }, 0);
    return Math.round(sum / SCIPY_CHAPTERS.length);
  }, [lessonProgress]);

  const totalPyodideRuns = useMemo(
    () =>
      Object.values(activityLog).reduce((acc, entry) => acc + (entry?.runs ?? 0), 0),
    [activityLog],
  );

  const domainBreakdown = useMemo(() => {
    const avgFor = (ids: string[]) => {
      const total = ids.reduce((acc, id) => {
        const entry = lessonProgress.find((l) => l.chapterId === id);
        return acc + (entry?.masteryPct ?? 0);
      }, 0);
      return Math.round(total / ids.length);
    };
    return [
      {
        label: 'Intro & Optimizers',
        pct: avgFor(['scipy-01', 'scipy-02', 'scipy-03', 'scipy-04']),
        barColor: 'bg-[var(--cwk-ink)]',
      },
      {
        label: 'Sparse & Graphs',
        pct: avgFor(['scipy-05', 'scipy-06']),
        barColor: 'bg-[#8A8496]',
      },
      {
        label: 'Spatial, Splines & Stats',
        pct: avgFor(['scipy-07', 'scipy-08', 'scipy-09', 'scipy-10']),
        barColor: 'bg-[var(--cwk-pink)]',
      },
    ];
  }, [lessonProgress]);

  const readinessPct =
    quizBestPct === null ? overallMastery : Math.round((overallMastery + quizBestPct) / 2);

  const chapterReadiness = useMemo(
    () =>
      SCIPY_CHAPTERS.map((ch) => {
        const pct = lessonProgress.find((l) => l.chapterId === ch.id)?.masteryPct ?? 0;
        const dots = pct === 0 ? 0 : Math.max(1, Math.round((pct / 100) * 5));
        return { id: ch.id, title: ch.title, pct, dots, completed: pct >= 100 };
      }),
    [lessonProgress],
  );

  const nextChapter =
    SCIPY_CHAPTERS.find(
      (ch) => !lessonProgress.some((p) => p.chapterId === ch.id && p.completed),
    ) ?? SCIPY_CHAPTERS[0];

  const weeklyActivity = useMemo(() => {
    const days = getCurrentWeekDates();
    const mapped = days.map((d) => {
      const entry = activityLog[d.iso] ?? { lessons: 0, runs: 0 };
      return { ...d, lessons: entry.lessons, runs: entry.runs };
    });
    const maxVal = mapped.reduce((m, d) => Math.max(m, d.lessons, d.runs), 0);
    return {
      maxVal,
      days: mapped.map((d) => ({
        ...d,
        lessonPct: maxVal > 0 && d.lessons > 0 ? Math.max(18, Math.round((d.lessons / maxVal) * 100)) : 0,
        runPct: maxVal > 0 && d.runs > 0 ? Math.max(18, Math.round((d.runs / maxVal) * 100)) : 0,
      })),
    };
  }, [activityLog]);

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

  const totalXp = profile?.totalXp ?? 0;
  const currentStreak = profile?.currentStreak ?? 0;
  const longestStreak = profile?.longestStreak ?? 0;

  return (
    <FluxAppShell>
      {/* Top Utility Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/profile"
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
              {profile?.displayName ?? 'Learner'}
            </span>
            <span className="text-xs font-medium leading-4 text-[var(--cwk-subtle)]">
              {profile?.email ?? ''}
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
              onClick={() => searchRef.current?.focus()}
              title="Focus search (⌘K / Ctrl+K)"
              className="cursor-pointer rounded bg-[var(--cwk-elevated)] px-1.5 py-0.5 font-mono text-xs leading-[18px] text-[var(--cwk-subtle)] hover:text-[var(--cwk-ink)]"
            >
              ⌘K
            </button>
          </div>

          <Link
            to="/tracks/scipy/mistakes"
            className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-3 font-mono text-xs text-[var(--cwk-muted)] transition-colors hover:border-[var(--cwk-border-strong)]"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                openMistakes > 0 ? 'bg-[#F6A9C6]' : 'bg-[var(--cwk-border-strong)]'
              }`}
            />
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

        <div className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-4 py-2 font-mono text-xs leading-[18px] text-[var(--cwk-muted)]">
          {todayFormatted}
        </div>
      </div>

      {/* Flux Bento Grid */}
      <section className="mt-6 flex flex-col gap-4 lg:flex-row">
        {/* Left Card: Mastery Breakdown */}
        <article className="flex w-full shrink-0 flex-col justify-between gap-4 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-6 lg:w-[376px]">
          <div className="flex flex-col gap-4">
            <p className="text-[13px] font-semibold leading-[18px] text-[var(--cwk-muted)]">
              Mastery Breakdown
            </p>

            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-[36px] font-bold leading-[42px] tracking-[-0.015em] text-[var(--cwk-ink)]">
                {totalXp.toLocaleString()}
              </span>
              <span className="font-mono text-xs leading-[18px] text-[var(--cwk-subtle)]">
                XP earned
              </span>
            </div>

            {/* Overlapping Proportional Circles from Real Metrics */}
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
                  SciPy Mastery
                </span>
              </div>

              <div
                className={`absolute right-[12px] top-[24px] flex h-[118px] w-[118px] flex-col items-center justify-center rounded-full text-center ${
                  isDark ? 'bg-[#F8F7FA] text-[#14101A]' : 'bg-[#14101A] text-[#F8F7FA]'
                }`}
              >
                <span className="font-display text-2xl font-bold leading-[30px] tracking-[-0.01em]">
                  {completedChapters}/10
                </span>
                <span
                  className={`text-xs font-medium leading-4 ${
                    isDark ? 'text-[#5D5768]' : 'text-[#9B96A8]'
                  }`}
                >
                  Chapters
                </span>
              </div>

              <div
                className={`absolute bottom-[8px] left-[114px] flex h-[88px] w-[88px] flex-col items-center justify-center rounded-full text-center text-[#14101A] ${
                  isDark ? 'bg-[#F6A9C6]' : 'bg-[#F28CB4]'
                }`}
              >
                <span className="font-display text-[18px] font-bold leading-6">{solvedCount}</span>
                <span className="text-xs font-medium leading-4 text-[#14101A]">Solved</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {domainBreakdown.map((row) => (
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
                    className={`h-full rounded-full transition-all duration-300 ${row.barColor}`}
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
                    {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
                  </span>
                  {longestStreak > 0 && (
                    <span className="font-mono text-xs leading-[18px] text-[var(--cwk-subtle)]">
                      Best {longestStreak}d
                    </span>
                  )}
                </div>
              </article>

              <article className="flex flex-col gap-2 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-5 py-4">
                <span className="text-xs font-medium leading-4 text-[var(--cwk-muted)]">
                  Lab Practice
                </span>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-2xl font-bold leading-[30px] tracking-[-0.01em] text-[var(--cwk-ink)]">
                    {solvedCount} solved
                  </span>
                  <span className="font-mono text-xs leading-[18px] text-[var(--cwk-subtle)]">
                    {totalPyodideRuns} runs
                  </span>
                </div>
              </article>
            </div>

            {/* Exam Readiness Index Dot-Matrix Card (10 columns = 10 real SciPy Chapters) */}
            <article className="flex min-w-0 flex-1 flex-col justify-between gap-3 rounded-[16px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5">
              <div>
                <p className="text-[13px] font-semibold leading-[18px] text-[var(--cwk-muted)]">
                  Exam Readiness Index
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-display text-[36px] font-bold leading-[42px] tracking-[-0.015em] text-[var(--cwk-ink)]">
                    {readinessPct}%
                  </span>
                  {quizBestPct !== null && (
                    <span className="rounded-full bg-[var(--cwk-pink-soft)] px-2 py-0.5 font-mono text-xs text-[var(--cwk-pink-ink)]">
                      Quiz {quizBestPct}%
                    </span>
                  )}
                </div>
              </div>

              {lessonProgress.length === 0 ? (
                <p className="pt-2 text-xs leading-5 text-[var(--cwk-subtle)]">
                  Complete SciPy lessons or challenges to track chapter-by-chapter exam readiness.
                </p>
              ) : (
                <div
                  className="flex items-end justify-between gap-2 pt-2"
                  role="img"
                  aria-label="Exam readiness across 10 SciPy chapters"
                >
                  {chapterReadiness.map((col) => (
                    <div
                      key={col.id}
                      title={`${col.title}: ${col.pct}%`}
                      className="flex flex-col-reverse items-center gap-1.5"
                    >
                      {col.dots === 0 ? (
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            isDark ? 'bg-[#1D1B24]' : 'bg-[#ECE8F2]'
                          }`}
                        />
                      ) : (
                        Array.from({ length: col.dots }).map((_, dotIdx) => (
                          <span
                            key={dotIdx}
                            className={`h-2.5 w-2.5 rounded-full ${
                              col.completed
                                ? isDark
                                  ? 'bg-[#F6A9C6]'
                                  : 'bg-[#F28CB4]'
                                : isDark
                                  ? 'bg-[#3A3548]'
                                  : 'bg-[#CFC9D6]'
                            }`}
                          />
                        ))
                      )}
                    </div>
                  ))}
                </div>
              )}
            </article>
          </div>

          {/* Nested Obsidian Card: Track #1 SciPy */}
          <article className="flex flex-1 flex-col justify-between gap-4 rounded-[16px] border border-[#22202B] bg-[#111015] p-6 text-[#F8F7FA]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-[18px] font-bold leading-6 text-[#F8F7FA]">
                Track #1: SciPy — Scientific Python Lab
              </h2>
              <Link
                to={`/tracks/scipy/lesson/${nextChapter.id}`}
                className="rounded-[8px] bg-[#F6A9C6] px-4 py-2 text-[13px] font-semibold leading-[18px] text-[#14101A] transition-all hover:brightness-95"
              >
                {lessonProgress.length === 0
                  ? `Start Ch. ${nextChapter.order} →`
                  : `Continue Ch. ${nextChapter.order} →`}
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
                    {completedChapters} / 10
                  </div>
                  <div className="text-xs font-medium leading-4 text-[#9B96A8]">
                    Chapters Completed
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

            {weeklyActivity.maxVal === 0 ? (
              <div className="rounded-[10px] border border-[#22202B] bg-[#0B0A0F] px-4 py-5 text-center font-mono text-xs text-[#9B96A8]">
                No lab activity recorded this week yet — open Chapter 1 to run live Python.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="grid h-[88px] grid-cols-7 items-end gap-2 sm:gap-4">
                  {weeklyActivity.days.map((col) => (
                    <div
                      key={col.iso}
                      title={`${col.label}: ${col.lessons} checks, ${col.runs} Python runs`}
                      className="flex h-full items-end justify-center gap-1.5"
                    >
                      <div
                        className={`w-3.5 rounded-full sm:w-4 ${
                          col.isToday ? 'bg-[#F6A9C6]' : 'bg-[#2A2736]'
                        }`}
                        style={{ height: `${col.lessonPct}%` }}
                      />
                      <div
                        className={`w-3.5 rounded-full sm:w-4 ${
                          col.isToday ? 'bg-[#E6E2EA]' : 'bg-[#1D1B26]'
                        }`}
                        style={{ height: `${col.runPct}%` }}
                      />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-2 text-center font-mono text-xs leading-[18px] sm:gap-4">
                  {weeklyActivity.days.map((col) => (
                    <span
                      key={col.iso}
                      className={col.isToday ? 'text-[#F6A9C6]' : 'text-[#676275]'}
                    >
                      {col.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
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
