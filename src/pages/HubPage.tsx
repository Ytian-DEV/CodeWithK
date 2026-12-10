import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Layers, Search, Sparkles, Trophy } from 'lucide-react';
import { FluxAppShell } from '@/components/layout/FluxAppShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { SfxToggle } from '@/components/ui/SfxToggle';
import { StatPill } from '@/components/ui/StatPill';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { SCIPY_CHAPTERS, TRACK_REGISTRY } from '@/engine/trackRegistry';
import { usePageMeta } from '@/lib/usePageMeta';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';

type CategoryFilter = 'all' | 'live' | 'python' | 'data' | 'web' | 'ai';

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Courses' },
  { id: 'live', label: 'Live Now' },
  { id: 'python', label: 'Python' },
  { id: 'data', label: 'Data & Math' },
  { id: 'web', label: 'Web' },
  { id: 'ai', label: 'AI & ML' },
];

const TRACK_META: Record<
  string,
  { categoryLabel: string; categories: CategoryFilter[]; motif: 'curve' | 'rings' | 'nodes' | 'bars' | 'grid' }
> = {
  scipy: {
    categoryLabel: 'Python · Scientific',
    categories: ['all', 'live', 'python', 'data'],
    motif: 'curve',
  },
  'python-core': {
    categoryLabel: 'Python · Foundations',
    categories: ['all', 'python'],
    motif: 'nodes',
  },
  numpy: {
    categoryLabel: 'Data · Arrays',
    categories: ['all', 'python', 'data'],
    motif: 'grid',
  },
  pandas: {
    categoryLabel: 'Data · Analysis',
    categories: ['all', 'python', 'data'],
    motif: 'bars',
  },
  react: {
    categoryLabel: 'Web · TypeScript',
    categories: ['all', 'web'],
    motif: 'rings',
  },
  pytorch: {
    categoryLabel: 'AI · Deep Learning',
    categories: ['all', 'python', 'ai'],
    motif: 'curve',
  },
};

function renderTrackMotif(motif: 'curve' | 'rings' | 'nodes' | 'bars' | 'grid') {
  switch (motif) {
    case 'rings':
      return (
        <svg viewBox="0 0 120 64" fill="none" aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-14 w-24 opacity-40">
          <circle cx="88" cy="26" r="22" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
          <circle cx="88" cy="26" r="12" stroke="#D9677F" strokeOpacity="0.5" strokeWidth="1.5" />
          <circle cx="88" cy="26" r="3.5" fill="#D9677F" />
        </svg>
      );
    case 'nodes':
      return (
        <svg viewBox="0 0 120 64" fill="none" aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-14 w-24 opacity-40">
          <line x1="50" y1="38" x2="78" y2="18" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
          <line x1="78" y1="18" x2="104" y2="32" stroke="#D9677F" strokeOpacity="0.6" strokeWidth="1.5" />
          <circle cx="50" cy="38" r="3.5" fill="currentColor" fillOpacity="0.35" />
          <circle cx="78" cy="18" r="4" fill="#D9677F" />
          <circle cx="104" cy="32" r="3.5" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
    case 'bars':
      return (
        <svg viewBox="0 0 120 64" fill="none" aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-14 w-24 opacity-40">
          <rect x="64" y="28" width="8" height="22" rx="4" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
          <rect x="78" y="16" width="8" height="34" rx="4" stroke="#D9677F" strokeOpacity="0.55" strokeWidth="1.5" />
          <rect x="92" y="22" width="8" height="28" rx="4" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
        </svg>
      );
    case 'grid':
      return (
        <svg viewBox="0 0 120 64" fill="none" aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-14 w-24 opacity-40">
          <rect x="58" y="12" width="18" height="18" rx="5" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1.5" />
          <rect x="82" y="12" width="18" height="18" rx="5" stroke="#D9677F" strokeOpacity="0.55" strokeWidth="1.5" />
          <rect x="58" y="34" width="18" height="18" rx="5" stroke="#D9677F" strokeOpacity="0.4" strokeWidth="1.5" />
          <rect x="82" y="34" width="18" height="18" rx="5" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 64" fill="none" aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-14 w-24 opacity-40">
          <path d="M 36 46 Q 62 12, 82 34 T 112 18" stroke="#D9677F" strokeOpacity="0.55" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="112" cy="18" r="3.5" fill="#D9677F" />
        </svg>
      );
  }
}

const WEEKDAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

function getCurrentWeekDates(): { label: string; iso: string; isToday: boolean }[] {
  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const utcDay = now.getUTCDay();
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
  usePageMeta(
    'Dashboard — CodeWithK',
    'Browse interactive coding courses, track your real progress, and launch in-browser labs.',
  );

  const profile = useAuthStore((s) => s.profile);
  const { lessonProgress, mistakes, completedChallengeIds, activityLog, quizBestPct } =
    useProgressStore();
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
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');

  const firstName = useMemo(() => {
    const name = profile?.displayName?.trim() || 'Learner';
    return name.split(/\s+/)[0];
  }, [profile?.displayName]);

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
    () => Object.values(activityLog).reduce((acc, entry) => acc + (entry?.runs ?? 0), 0),
    [activityLog],
  );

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
        lessonPct: maxVal > 0 && d.lessons > 0 ? Math.max(20, Math.round((d.lessons / maxVal) * 100)) : 0,
        runPct: maxVal > 0 && d.runs > 0 ? Math.max(20, Math.round((d.runs / maxVal) * 100)) : 0,
      })),
    };
  }, [activityLog]);

  const filteredTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRACK_REGISTRY.filter((track) => {
      const meta = TRACK_META[track.id];
      const matchesCat =
        activeCategory === 'all' || (meta ? meta.categories.includes(activeCategory) : false);
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        track.title.toLowerCase().includes(q) ||
        track.shortTitle.toLowerCase().includes(q) ||
        track.tagline.toLowerCase().includes(q) ||
        track.language.toLowerCase().includes(q) ||
        (meta?.categoryLabel.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, activeCategory]);

  const featuredLiveTrack = useMemo(
    () => filteredTracks.find((t) => t.id === 'scipy') ?? null,
    [filteredTracks],
  );

  const otherTracks = useMemo(
    () => filteredTracks.filter((t) => t.id !== 'scipy'),
    [filteredTracks],
  );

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
      {/* Top Bar — Sense-inspired Title + Search Pill + Controls */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[var(--cwk-ink)] sm:text-[34px]">
            Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-[var(--cwk-muted)]">
            Browse interactive courses, practice in Pyodide, and build real mental models.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex h-10 w-full items-center gap-2 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] pl-3.5 pr-2.5 shadow-2xs sm:w-[290px]">
            <Search className="h-4 w-4 shrink-0 text-[var(--cwk-subtle)]" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses, Python, SciPy…"
              aria-label="Search courses and tracks"
              className="min-w-0 flex-1 bg-transparent text-sm text-[var(--cwk-ink)] placeholder:text-[var(--cwk-subtle)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => searchRef.current?.focus()}
              title="Focus search (⌘K / Ctrl+K)"
              className="cursor-pointer rounded-full bg-[var(--cwk-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--cwk-subtle)] hover:text-[var(--cwk-ink)]"
            >
              ⌘K
            </button>
          </div>

          <ThemeToggle className="h-10 w-10 rounded-full bg-[var(--cwk-surface)] shadow-2xs" />
          <SfxToggle className="h-10 w-10 rounded-full bg-[var(--cwk-surface)] shadow-2xs" />

          <Link
            to="/profile"
            title={profile?.displayName ?? 'Profile'}
            className="flex h-10 items-center gap-2 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] pl-1.5 pr-3.5 shadow-2xs transition-colors hover:border-[var(--cwk-border-strong)]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--cwk-accent-soft)] text-xs font-bold text-[var(--cwk-accent-ink)]">
              {initials}
            </span>
            <span className="hidden text-xs font-semibold text-[var(--cwk-ink)] sm:inline">
              {firstName}
            </span>
          </Link>
        </div>
      </header>

      {/* Main 2-Column Layout: Courses & Search (Left) + Real Study Pulse (Right) */}
      <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Left Primary Column — Course Browsing & Discovery */}
        <section className="flex min-w-0 flex-col gap-6">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter courses by category"
              className="flex flex-wrap items-center gap-2"
            >
              {CATEGORY_TABS.map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(tab.id)}
                    style={
                      isActive ? { boxShadow: 'var(--cwk-pill-active-shadow)' } : undefined
                    }
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-xs transition-all ${
                      isActive
                        ? 'bg-[var(--cwk-pill-active-bg)] font-semibold text-[var(--cwk-ink)]'
                        : 'bg-[var(--cwk-elevated)]/80 font-medium text-[var(--cwk-muted)] hover:bg-[var(--cwk-surface)] hover:text-[var(--cwk-ink)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-xs text-[var(--cwk-subtle)]">
              {filteredTracks.length} {filteredTracks.length === 1 ? 'course' : 'courses'}
            </span>
          </div>

          {filteredTracks.length === 0 ? (
            <EmptyState
              title="No matching courses"
              description={`No courses matched "${query}" in this category.`}
              actionLabel="Reset Filters"
              onAction={() => {
                setQuery('');
                setActiveCategory('all');
              }}
            />
          ) : (
            <>
              {/* Featured Live Course Card (Track #1: SciPy) */}
              {featuredLiveTrack && (
                <article className="cwk-refracted-glass group overflow-hidden rounded-[28px] transition-all hover:border-[var(--cwk-border-strong)]">
                  <div className="cwk-art-peach relative flex flex-col justify-between gap-6 overflow-hidden p-6 sm:min-h-[188px] sm:flex-row sm:items-end">
                    <svg
                      viewBox="0 0 380 96"
                      fill="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute right-6 top-2 h-24 w-72 opacity-50"
                    >
                      <path
                        d="M 12 72 Q 70 14, 130 58 T 250 38 T 360 22"
                        stroke="currentColor"
                        strokeOpacity="0.2"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 130 58 T 250 38 T 360 22"
                        stroke="#D9677F"
                        strokeOpacity="0.65"
                        strokeWidth="2.5"
                        strokeDasharray="4 4"
                        strokeLinecap="round"
                      />
                      <circle cx="360" cy="22" r="5" fill="#D9677F" />
                    </svg>

                    <div className="relative z-10 flex max-w-xl flex-col gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[var(--cwk-surface)]/80 px-3 py-1 font-mono text-[11px] font-medium text-[var(--cwk-ink)] backdrop-blur-xs">
                          {SCIPY_CHAPTERS.length} Chapters · {featuredLiveTrack.moduleCount} Modules
                        </span>
                      </div>
                      <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--cwk-ink)] sm:text-[28px]">
                        {featuredLiveTrack.title}
                      </h2>
                      <p className="text-sm leading-relaxed text-[var(--cwk-ink)]/80">
                        {featuredLiveTrack.tagline}
                      </p>
                    </div>

                    <Link
                      to={`/tracks/scipy/lesson/${nextChapter.id}`}
                      aria-label={
                        lessonProgress.length === 0
                          ? `Start SciPy Chapter ${nextChapter.order}`
                          : `Continue SciPy Chapter ${nextChapter.order}`
                      }
                      className="relative z-10 inline-flex h-12 w-12 shrink-0 items-center justify-center self-end rounded-full bg-[var(--cwk-surface)]/95 text-[var(--cwk-accent)] shadow-md transition-transform group-hover:scale-105"
                    >
                      <ArrowUpRight className="h-5 w-5" />
                    </Link>
                  </div>

                  {/* Real Course Progress + Quick Mode Launchers */}
                  <div className="flex flex-col gap-4 p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-5">
                        <div>
                          <div className="font-display text-xl font-bold text-[var(--cwk-ink)]">
                            {overallMastery}%
                          </div>
                          <div className="text-xs text-[var(--cwk-muted)]">Course Mastery</div>
                        </div>
                        <div className="h-7 w-px bg-[var(--cwk-border)]" />
                        <div>
                          <div className="font-display text-xl font-bold text-[var(--cwk-ink)]">
                            {completedChapters}/{SCIPY_CHAPTERS.length}
                          </div>
                          <div className="text-xs text-[var(--cwk-muted)]">Chapters Done</div>
                        </div>
                        <div className="h-7 w-px bg-[var(--cwk-border)]" />
                        <div>
                          <div className="font-display text-xl font-bold text-[var(--cwk-ink)]">
                            {openMistakes}
                          </div>
                          <div className="text-xs text-[var(--cwk-muted)]">Mistakes Queued</div>
                        </div>
                      </div>

                      <Link
                        to={`/tracks/scipy/lesson/${nextChapter.id}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[var(--cwk-accent)] px-5 py-2.5 text-[13px] font-semibold text-[var(--cwk-on-accent)] shadow-[0_10px_24px_-6px_rgba(217,103,127,0.42)] transition-all hover:brightness-95"
                      >
                        <span>
                          {lessonProgress.length === 0
                            ? `Start Ch. ${nextChapter.order}`
                            : `Continue Ch. ${nextChapter.order}`}
                        </span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--cwk-elevated)]">
                      <div
                        className="h-full rounded-full bg-[var(--cwk-accent)] transition-all duration-300"
                        style={{ width: `${overallMastery}%` }}
                      />
                    </div>

                    {/* Course-Scoped Quick Links (Moved out of global sidebar) */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Link
                        to="/tracks/scipy"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/80 px-3.5 py-1.5 text-xs font-medium text-[var(--cwk-ink)] transition-colors hover:border-[var(--cwk-accent)]/40 hover:bg-[var(--cwk-accent-soft)] hover:text-[var(--cwk-accent-ink)]"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Syllabus &amp; Studio</span>
                      </Link>
                      <Link
                        to="/tracks/scipy/deck"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/80 px-3.5 py-1.5 text-xs font-medium text-[var(--cwk-ink)] transition-colors hover:border-[var(--cwk-accent)]/40 hover:bg-[var(--cwk-accent-soft)] hover:text-[var(--cwk-accent-ink)]"
                      >
                        <Layers className="h-3.5 w-3.5" />
                        <span>Flashcard Deck</span>
                      </Link>
                      <Link
                        to="/tracks/scipy/quiz"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/80 px-3.5 py-1.5 text-xs font-medium text-[var(--cwk-ink)] transition-colors hover:border-[var(--cwk-accent)]/40 hover:bg-[var(--cwk-accent-soft)] hover:text-[var(--cwk-accent-ink)]"
                      >
                        <Trophy className="h-3.5 w-3.5" />
                        <span>Boss Quiz (25 Qs)</span>
                      </Link>
                      <Link
                        to="/tracks/scipy/exercises"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/80 px-3.5 py-1.5 text-xs font-medium text-[var(--cwk-ink)] transition-colors hover:border-[var(--cwk-accent)]/40 hover:bg-[var(--cwk-accent-soft)] hover:text-[var(--cwk-accent-ink)]"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Practice Drills</span>
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              {/* Upcoming & Additional Courses Grid */}
              {otherTracks.length > 0 && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-[var(--cwk-ink)]">
                      {featuredLiveTrack ? 'Upcoming Tracks' : 'Matching Courses'}
                    </h2>
                    <span className="text-xs text-[var(--cwk-subtle)]">
                      Modular engine expanding across core CS &amp; data stacks
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {otherTracks.map((track) => {
                      const meta = TRACK_META[track.id] ?? {
                        categoryLabel: track.language,
                        motif: 'curve' as const,
                      };
                      const isLive = track.status === 'live';

                      return (
                        <Link
                          key={track.id}
                          to={`/tracks/${track.id}`}
                          className="cwk-refracted-glass group relative flex flex-col justify-between gap-4 overflow-hidden rounded-[24px] p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--cwk-border-strong)]"
                        >
                          {renderTrackMotif(meta.motif)}

                          <div className="relative z-10 flex items-center justify-between gap-2">
                            <StatPill
                              type={isLive ? 'live' : 'planned'}
                              label={isLive ? 'Live' : 'Planned'}
                            />
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--cwk-surface)]/90 text-[var(--cwk-accent)] shadow-2xs transition-transform group-hover:scale-105">
                              <ArrowUpRight className="h-4 w-4" />
                            </span>
                          </div>

                          <div className="relative z-10">
                            <p className="font-mono text-[11px] font-semibold text-[var(--cwk-rose)]">
                              {meta.categoryLabel}
                            </p>
                            <h3 className="mt-1 font-display text-base font-bold text-[var(--cwk-ink)]">
                              {track.shortTitle}
                            </h3>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--cwk-muted)]">
                              {track.tagline}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* Right Summary Panel — Real Personal Stats & Readiness */}
        <aside className="flex flex-col gap-4">
          {/* Greeting & Real Counters Card */}
          <article className="cwk-refracted-glass flex flex-col gap-4 rounded-[26px] p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--cwk-accent-ink)]">
                  <span className="cwk-sense-orb h-2.5 w-2.5 rounded-full" aria-hidden="true" />
                  <span>{todayFormatted}</span>
                </p>
                <h2 className="mt-1 font-display text-xl font-bold leading-snug text-[var(--cwk-ink)]">
                  Welcome back, {firstName}
                </h2>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--cwk-accent-soft)] font-display text-sm font-bold text-[var(--cwk-accent-ink)]">
                {initials}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)]/85 p-3.5">
                <span className="text-xs font-medium text-[var(--cwk-muted)]">XP Earned</span>
                <div className="mt-1 font-display text-2xl font-bold text-[var(--cwk-ink)]">
                  {totalXp.toLocaleString()}
                </div>
              </div>
              <div className="rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)]/85 p-3.5">
                <span className="text-xs font-medium text-[var(--cwk-muted)]">Daily Streak</span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-display text-2xl font-bold text-[var(--cwk-ink)]">
                    {currentStreak}d
                  </span>
                  {longestStreak > 0 && (
                    <span className="font-mono text-[11px] text-[var(--cwk-subtle)]">
                      best {longestStreak}d
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)]/85 px-4 py-3">
              <div>
                <div className="text-xs font-medium text-[var(--cwk-muted)]">Lab Practice</div>
                <div className="font-display text-lg font-bold text-[var(--cwk-ink)]">
                  {solvedCount} solved
                </div>
              </div>
              <span className="rounded-full bg-[var(--cwk-surface)] px-3 py-1 font-mono text-xs text-[var(--cwk-muted)] shadow-2xs">
                {totalPyodideRuns} Python runs
              </span>
            </div>
          </article>

          {/* Exam Readiness Dot-Matrix Card (10 Real SciPy Chapters) */}
          <article className="cwk-refracted-glass flex flex-col gap-3.5 rounded-[26px] p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[var(--cwk-muted)]">
                Exam Readiness Index
              </p>
              {quizBestPct !== null && (
                <span className="rounded-full bg-[var(--cwk-accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--cwk-accent-ink)]">
                  Quiz {quizBestPct}%
                </span>
              )}
            </div>

            <div className="font-display text-3xl font-bold text-[var(--cwk-ink)]">
              {readinessPct}%
            </div>

            {lessonProgress.length === 0 ? (
              <p className="text-xs leading-5 text-[var(--cwk-subtle)]">
                Complete SciPy lessons or challenges to build your chapter-by-chapter readiness profile.
              </p>
            ) : (
              <div
                className="flex items-end justify-between gap-1.5 pt-1"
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
                      <span className="h-2.5 w-2.5 rounded-full bg-[var(--cwk-elevated)]" />
                    ) : (
                      Array.from({ length: col.dots }).map((_, dotIdx) => (
                        <span
                          key={dotIdx}
                          className={`h-2.5 w-2.5 rounded-full ${
                            col.completed
                              ? 'bg-[var(--cwk-accent)]'
                              : 'bg-[var(--cwk-border-strong)]'
                          }`}
                        />
                      ))
                    )}
                  </div>
                ))}
              </div>
            )}
          </article>

          {/* Weekly Lab Activity Card (Real Data Only) */}
          <article className="cwk-refracted-glass flex flex-col gap-3.5 rounded-[26px] p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[var(--cwk-muted)]">Weekly Lab Activity</p>
              <span className="font-mono text-[11px] text-[var(--cwk-subtle)]">This week</span>
            </div>

            {weeklyActivity.maxVal === 0 ? (
              <div className="rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-bg)]/85 px-4 py-5 text-center text-xs leading-relaxed text-[var(--cwk-subtle)]">
                No lab runs logged this week yet. Open a SciPy chapter or Pyodide Lab to start.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="grid h-[76px] grid-cols-7 items-end gap-1.5">
                  {weeklyActivity.days.map((col) => (
                    <div
                      key={col.iso}
                      title={`${col.label}: ${col.lessons} checks, ${col.runs} Python runs`}
                      className="flex h-full items-end justify-center gap-1"
                    >
                      <div
                        className={`w-2.5 rounded-full ${
                          col.isToday ? 'bg-[var(--cwk-accent)]' : 'bg-[var(--cwk-border-strong)]'
                        }`}
                        style={{ height: `${col.lessonPct}%` }}
                      />
                      <div
                        className={`w-2.5 rounded-full ${
                          col.isToday ? 'bg-[var(--cwk-ink)]' : 'bg-[var(--cwk-elevated)]'
                        }`}
                        style={{ height: `${col.runPct}%` }}
                      />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-[10px]">
                  {weeklyActivity.days.map((col) => (
                    <span
                      key={col.iso}
                      className={
                        col.isToday
                          ? 'font-semibold text-[var(--cwk-accent-ink)]'
                          : 'text-[var(--cwk-subtle)]'
                      }
                    >
                      {col.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </article>
        </aside>
      </div>
    </FluxAppShell>
  );
};
