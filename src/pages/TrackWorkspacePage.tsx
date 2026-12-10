import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Bookmark, HelpCircle, Menu, X } from 'lucide-react';
import { LogoMark } from '@/components/ui/LogoMark';
import { MasteryRing } from '@/components/ui/MasteryRing';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { ConstantsUnitConverter } from '@/components/visualizers/ConstantsUnitConverter';
import { GraphPathVisualizer } from '@/components/visualizers/GraphPathVisualizer';
import { InterpolationVisualizer } from '@/components/visualizers/InterpolationVisualizer';
import { OptimizerVisualizer } from '@/components/visualizers/OptimizerVisualizer';
import { SignificanceTestVisualizer } from '@/components/visualizers/SignificanceTestVisualizer';
import { SparseMatrixVisualizer } from '@/components/visualizers/SparseMatrixVisualizer';
import { SpatialGeometryVisualizer } from '@/components/visualizers/SpatialGeometryVisualizer';
import { BossQuizView } from '@/components/workspace/BossQuizView';
import { ChallengeCard } from '@/components/workspace/ChallengeCard';
import { DeckModeView } from '@/components/workspace/DeckModeView';
import { ExercisesHubView } from '@/components/workspace/ExercisesHubView';
import { FinalPracticeView } from '@/components/workspace/FinalPracticeView';
import { MistakesVaultView } from '@/components/workspace/MistakesVaultView';
import { PyodideEditorPane } from '@/components/workspace/PyodideEditorPane';
import { PyodideSandboxView } from '@/components/workspace/PyodideSandboxView';
import { StudyPlanCertView } from '@/components/workspace/StudyPlanCertView';
import { SyllabusCheatSheetView } from '@/components/workspace/SyllabusCheatSheetView';
import { SCIPY_CHAPTERS } from '@/engine/trackRegistry';
import type { VisualizerId } from '@/engine/types';
import type { LessonViewMode } from '@/lib/dataRepo';
import { usePageMeta } from '@/lib/usePageMeta';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useUiStore } from '@/store/useUiStore';
import { getSciPyChapter } from '@/tracks/scipy';

type WorkspaceTool =
  | 'lesson'
  | 'lab'
  | 'exercises'
  | 'practice'
  | 'mistakes'
  | 'quiz'
  | 'deck'
  | 'syllabus'
  | 'study-plan';

function renderVisualizer(id: VisualizerId) {
  switch (id) {
    case 'constants':
      return <ConstantsUnitConverter />;
    case 'optimizer':
      return <OptimizerVisualizer />;
    case 'sparse':
      return <SparseMatrixVisualizer />;
    case 'graph':
      return <GraphPathVisualizer />;
    case 'spatial':
      return <SpatialGeometryVisualizer />;
    case 'interpolation':
      return <InterpolationVisualizer />;
    case 'significance':
      return <SignificanceTestVisualizer />;
  }
}

const TOOL_LABELS: Record<Exclude<WorkspaceTool, 'lesson'>, string> = {
  lab: 'Pyodide Lab',
  exercises: 'Exercises Hub',
  practice: 'Final Practice',
  mistakes: 'Mistakes Vault',
  quiz: 'Boss Quiz (25Q)',
  deck: 'Flashcard Deck',
  syllabus: 'Syllabus & Cheat Sheet',
  'study-plan': 'Study Plan & Cert',
};

export const TrackWorkspacePage: React.FC = () => {
  const { '*': splat = '' } = useParams<{ '*': string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const profile = useAuthStore((s) => s.profile);
  const {
    lessonProgress,
    mistakes,
    bookmarks,
    completedChallengeIds,
    saveLessonProgress,
    toggleBookmark,
  } = useProgressStore();
  const setShortcutsOpen = useUiStore((s) => s.setShortcutsOpen);
  const theme = useUiStore((s) => s.theme);
  const logoVariant = theme === 'dark' ? 'dark' : 'light';

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [viewMode, setViewMode] = useState<LessonViewMode>(profile?.preferredView ?? 'split');

  const routeTool: WorkspaceTool = useMemo(() => {
    if (splat === 'lab' || location.pathname.endsWith('/lab')) return 'lab';
    if (splat === 'exercises' || location.pathname.endsWith('/exercises')) return 'exercises';
    if (splat === 'practice' || location.pathname.endsWith('/practice')) return 'practice';
    if (splat === 'mistakes' || location.pathname.endsWith('/mistakes')) return 'mistakes';
    if (splat === 'quiz' || location.pathname.endsWith('/quiz')) return 'quiz';
    if (splat === 'deck' || location.pathname.endsWith('/deck')) return 'deck';
    if (splat === 'syllabus' || location.pathname.endsWith('/syllabus')) return 'syllabus';
    if (splat === 'study-plan' || location.pathname.endsWith('/study-plan')) return 'study-plan';
    return 'lesson';
  }, [splat, location.pathname]);

  const requestedChapterSlug = useMemo(() => {
    if (splat.startsWith('lesson/')) return splat.replace('lesson/', '');
    if (splat.startsWith('chapters/')) return splat.replace('chapters/', '');
    return 'scipy-01';
  }, [splat]);

  const chapterMeta = useMemo(
    () =>
      SCIPY_CHAPTERS.find(
        (c) => c.id === requestedChapterSlug || c.slug === requestedChapterSlug,
      ) ?? SCIPY_CHAPTERS[0],
    [requestedChapterSlug],
  );

  const chapter = useMemo(() => getSciPyChapter(chapterMeta.id), [chapterMeta.id]);
  const effectiveViewMode: LessonViewMode = routeTool === 'deck' ? 'deck' : viewMode;

  usePageMeta(
    routeTool !== 'lesson'
      ? `${TOOL_LABELS[routeTool]} — CodeWithK`
      : `${chapterMeta.title} — SciPy Studio | CodeWithK`,
  );

  useEffect(() => {
    if (routeTool !== 'lesson') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === '1') setViewMode('guide');
      if (e.key === '2') setViewMode('deck');
      if (e.key === '3') setViewMode('split');
      if (e.key.toLowerCase() === 'b' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        void handleBookmarkToggle();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeTool, chapterMeta.id, profile?.id, bookmarks]);

  const chapterChallenges = useMemo(
    () =>
      chapter.blocks
        .filter((b): b is Extract<typeof b, { type: 'challenge' }> => b.type === 'challenge')
        .map((b) => b.challenge),
    [chapter],
  );

  const syncChapterMastery = async () => {
    if (!profile?.id || chapterChallenges.length === 0) return;
    const solved = useProgressStore.getState().completedChallengeIds;
    const solvedInCh = chapterChallenges.filter((c) => solved.includes(c.id)).length;
    const pct = Math.round((solvedInCh / chapterChallenges.length) * 100);
    await saveLessonProgress(profile.id, {
      trackId: 'scipy',
      chapterId: chapter.id,
      currentStep: solvedInCh,
      totalSteps: chapterChallenges.length,
      masteryPct: pct,
      completed: solvedInCh >= chapterChallenges.length,
      updatedAt: new Date().toISOString(),
    });
  };

  const openMistakesCount = mistakes.filter((m) => !m.resolved).length;
  const completedChaptersCount = lessonProgress.filter((l) => l.completed).length;
  const trackPct = Math.round((completedChaptersCount / SCIPY_CHAPTERS.length) * 100);
  const totalXp = profile?.totalXp ?? 0;

  const isBookmarked = bookmarks.some(
    (b) => b.trackId === 'scipy' && b.chapterId === chapterMeta.id,
  );

  const handleBookmarkToggle = async () => {
    if (!profile?.id) return;
    await toggleBookmark(profile.id, {
      trackId: 'scipy',
      chapterId: chapterMeta.id,
      chapterTitle: `${String(chapterMeta.order).padStart(2, '0')} ${chapterMeta.title}`,
      blockId: 'chapter',
    });
  };

  const prevChapter = SCIPY_CHAPTERS.find((c) => c.order === chapterMeta.order - 1);
  const nextChapter = SCIPY_CHAPTERS.find((c) => c.order === chapterMeta.order + 1);

  const masteryNavItems: {
    tool: Exclude<WorkspaceTool, 'lesson'>;
    to: string;
    label: string;
    badge?: number;
  }[] = [
    { tool: 'lab', to: '/tracks/scipy/lab', label: 'Pyodide Lab' },
    { tool: 'exercises', to: '/tracks/scipy/exercises', label: 'Exercises Hub' },
    { tool: 'practice', to: '/tracks/scipy/practice', label: 'Final Practice' },
    {
      tool: 'mistakes',
      to: '/tracks/scipy/mistakes',
      label: 'Mistakes Vault',
      badge: openMistakesCount > 0 ? openMistakesCount : undefined,
    },
    { tool: 'quiz', to: '/tracks/scipy/quiz', label: 'Boss Quiz (25Q)' },
    { tool: 'deck', to: '/tracks/scipy/deck', label: 'Flashcards' },
    { tool: 'syllabus', to: '/tracks/scipy/syllabus', label: 'Syllabus & Cheat Sheet' },
    { tool: 'study-plan', to: '/tracks/scipy/study-plan', label: 'Study Plan & Cert' },
  ];

  const renderRailContent = () => (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-5">
        <div className="cwk-refracted-glass space-y-2 rounded-[20px] p-3.5">
          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-muted)]">
            <span>Track #1: SciPy</span>
            <span className="font-semibold text-[var(--cwk-ink)]">
              {completedChaptersCount}/{SCIPY_CHAPTERS.length}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--cwk-elevated)]">
            <div
              className="h-full rounded-full bg-[var(--cwk-accent)] transition-all"
              style={{ width: `${trackPct}%` }}
            />
          </div>
        </div>

        <div className="space-y-1">
          <p className="px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--cwk-subtle)]">
            Core Lessons ({SCIPY_CHAPTERS.length})
          </p>
          {SCIPY_CHAPTERS.map((ch) => {
            const pct = lessonProgress.find((p) => p.chapterId === ch.id)?.masteryPct ?? 0;
            const active = routeTool === 'lesson' && chapterMeta.id === ch.id;

            return (
              <Link
                key={ch.id}
                to={`/tracks/scipy/lesson/${ch.id}`}
                onClick={() => setMobileDrawerOpen(false)}
                style={active ? { boxShadow: 'var(--cwk-pill-active-shadow)' } : undefined}
                className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs transition-all ${
                  active
                    ? 'bg-[var(--cwk-pill-active-bg)] font-semibold text-[var(--cwk-pill-active-ink)]'
                    : 'font-medium text-[var(--cwk-muted)] hover:bg-[var(--cwk-surface)]/60 hover:text-[var(--cwk-ink)]'
                }`}
              >
                <MasteryRing percent={pct} size={18} strokeWidth={2.2} />
                <span className="truncate">
                  {String(ch.order).padStart(2, '0')} {ch.title}
                </span>
              </Link>
            );
          })}
        </div>

        <div className="space-y-1 border-t border-[var(--cwk-border)] pt-4">
          <p className="px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--cwk-subtle)]">
            Mastery Tools
          </p>
          {masteryNavItems.map((item) => {
            const isActive = routeTool === item.tool;
            return (
              <Link
                key={item.tool}
                to={item.to}
                onClick={() => setMobileDrawerOpen(false)}
                style={isActive ? { boxShadow: 'var(--cwk-pill-active-shadow)' } : undefined}
                className={`flex items-center justify-between rounded-full px-3.5 py-2 text-xs transition-all ${
                  isActive
                    ? 'bg-[var(--cwk-pill-active-bg)] font-semibold text-[var(--cwk-pill-active-ink)]'
                    : 'font-medium text-[var(--cwk-muted)] hover:bg-[var(--cwk-surface)]/60 hover:text-[var(--cwk-ink)]'
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-[var(--cwk-accent-soft)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--cwk-accent-ink)]">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="px-3 font-mono text-[11px] whitespace-nowrap text-[var(--cwk-subtle)]">
        {SCIPY_CHAPTERS.length} Chapters &bull; 19 Modules
      </div>
    </div>
  );

  const chapterFooterNav = (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cwk-border)] pt-5">
      {prevChapter ? (
        <Link
          to={`/tracks/scipy/lesson/${prevChapter.id}`}
          className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-4 py-2 text-xs font-semibold text-[var(--cwk-ink)] hover:border-[var(--cwk-border-strong)]"
        >
          ← Ch. {String(prevChapter.order).padStart(2, '0')} {prevChapter.title}
        </Link>
      ) : (
        <span />
      )}

      {nextChapter ? (
        <Link
          to={`/tracks/scipy/lesson/${nextChapter.id}`}
          className="rounded-full bg-[var(--cwk-accent)] px-5 py-2 text-xs font-semibold text-[var(--cwk-on-accent)] shadow-sm hover:brightness-95"
        >
          Next: Ch. {String(nextChapter.order).padStart(2, '0')} {nextChapter.title} →
        </Link>
      ) : (
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/tracks/scipy/practice"
            className="rounded-full bg-[var(--cwk-accent)] px-5 py-2 text-xs font-semibold text-[var(--cwk-on-accent)] shadow-sm hover:brightness-95"
          >
            Next: Final Mastery Practice →
          </Link>
          <Link
            to="/tracks/scipy/quiz"
            className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-4 py-2 text-xs font-semibold text-[var(--cwk-ink)] hover:border-[var(--cwk-border-strong)]"
          >
            25Q Boss Quiz
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <div className="cwk-ambient-canvas flex min-h-screen w-full flex-col text-[var(--cwk-ink)]">
      {/* Top Workspace Utility Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cwk-border)] bg-[var(--cwk-shell-bg)] px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open chapter menu"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] text-[var(--cwk-ink)] lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Link to="/hub" className="inline-flex items-center">
            <LogoMark variant={logoVariant} size="sm" />
          </Link>

          <Link
            to="/hub"
            className="rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] px-3.5 py-1 text-xs font-semibold text-[var(--cwk-ink)] shadow-2xs transition-colors hover:border-[var(--cwk-border-strong)]"
          >
            ← Dashboard
          </Link>

          <span className="hidden font-mono text-xs text-[var(--cwk-muted)] sm:inline">
            {routeTool !== 'lesson'
              ? `SciPy / ${TOOL_LABELS[routeTool]}`
              : `SciPy / ${String(chapterMeta.order).padStart(2, '0')} ${chapterMeta.title}`}
          </span>
        </div>

        {(routeTool === 'lesson' || routeTool === 'deck') && (
          <div className="flex items-center gap-1 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-elevated)] p-1">
            {(
              [
                { id: 'guide', label: 'Guide' },
                { id: 'deck', label: 'Deck' },
                { id: 'split', label: 'Split Studio' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setViewMode(mode.id);
                  if (routeTool === 'deck' && mode.id !== 'deck') {
                    navigate(`/tracks/scipy/lesson/${chapter.id}`);
                  }
                }}
                style={
                  effectiveViewMode === mode.id
                    ? { boxShadow: 'var(--cwk-pill-active-shadow)' }
                    : undefined
                }
                className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                  effectiveViewMode === mode.id
                    ? 'bg-[var(--cwk-pill-active-bg)] text-[var(--cwk-pill-active-ink)]'
                    : 'text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          {routeTool === 'lesson' && (
            <button
              type="button"
              onClick={() => void handleBookmarkToggle()}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                isBookmarked
                  ? 'border-[var(--cwk-accent)]/40 bg-[var(--cwk-accent-soft)] text-[var(--cwk-accent-ink)]'
                  : 'border-[var(--cwk-border)] bg-[var(--cwk-surface)] text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShortcutsOpen(true)}
            aria-label="Keyboard shortcuts"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] text-[var(--cwk-muted)] hover:text-[var(--cwk-ink)]"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          <ThemeToggle className="h-8 w-8 rounded-full bg-[var(--cwk-surface)]" />

          {totalXp > 0 && (
            <span className="rounded-full border border-[var(--cwk-pill-xp-border)] bg-[var(--cwk-pill-xp-bg)] px-3 py-1 font-mono text-xs font-semibold text-[var(--cwk-pill-xp-ink)]">
              {totalXp.toLocaleString()} XP
            </span>
          )}
        </div>
      </header>

      {/* Main Split Frame */}
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[252px] shrink-0 p-3.5 lg:block">{renderRailContent()}</aside>

        {mobileDrawerOpen && (
          <div
            className="fixed inset-0 z-40 flex bg-black/40 backdrop-blur-xs lg:hidden"
            onClick={() => setMobileDrawerOpen(false)}
          >
            <aside
              className="cwk-ambient-canvas flex h-full w-[276px] flex-col border-r border-[var(--cwk-border)] p-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <LogoMark variant={logoVariant} showWordmark size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close chapter menu"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)] text-[var(--cwk-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">{renderRailContent()}</div>
            </aside>
          </div>
        )}

        <div className="min-w-0 flex-1 p-2.5 sm:p-4 lg:pl-0">
          <main
            id="main-content"
            style={{ boxShadow: 'var(--cwk-card-shadow)' }}
            className="relative min-h-full w-full overflow-hidden rounded-[28px] border border-[var(--cwk-border)] bg-[var(--cwk-surface-soft)] p-5 text-[var(--cwk-ink)] backdrop-blur-xl sm:p-7"
          >
            <div className="cwk-dot-grid pointer-events-none absolute inset-x-0 top-0 h-56 opacity-65" aria-hidden="true" />
            <div
              aria-hidden="true"
              className="cwk-art-peach pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-20 blur-3xl"
            />
            <div className="relative z-10">
            {routeTool === 'lab' ? (
              <PyodideSandboxView />
            ) : routeTool === 'exercises' ? (
              <ExercisesHubView />
            ) : routeTool === 'practice' ? (
              <FinalPracticeView />
            ) : routeTool === 'mistakes' ? (
              <MistakesVaultView />
            ) : routeTool === 'quiz' ? (
              <BossQuizView />
            ) : routeTool === 'syllabus' ? (
              <SyllabusCheatSheetView />
            ) : routeTool === 'study-plan' ? (
              <StudyPlanCertView />
            ) : effectiveViewMode === 'deck' ? (
              <DeckModeView
                chapter={chapter}
                onSwitchToSplit={() => {
                  setViewMode('split');
                  if (routeTool === 'deck') {
                    navigate(`/tracks/scipy/lesson/${chapter.id}`);
                  }
                }}
              />
            ) : effectiveViewMode === 'guide' ? (
              <article className="mx-auto max-w-[780px] space-y-6">
                <header className="space-y-2 border-b border-[var(--cwk-border)] pb-5">
                  <div className="font-mono text-xs text-[var(--cwk-muted)]">
                    CHAPTER {String(chapter.order).padStart(2, '0')} &nbsp;&bull;&nbsp;{' '}
                    {chapter.estimatedMinutes} MIN &nbsp;&bull;&nbsp; {completedChallengeIds.length}{' '}
                    total solved
                  </div>
                  <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                    {chapter.title}
                  </h1>
                  <p className="text-base leading-relaxed text-[var(--cwk-muted)]">
                    {chapter.subtitle}
                  </p>
                </header>

                {chapter.blocks.map((block) => {
                  if (block.type === 'concept') {
                    return (
                      <section key={block.id} className="space-y-3">
                        <h2 className="font-display text-xl font-bold">{block.title}</h2>
                        {block.body.map((p, i) => (
                          <p key={i} className="text-sm leading-[24px] text-[var(--cwk-muted)]">
                            {p}
                          </p>
                        ))}
                        {block.bullets && (
                          <ul className="space-y-1.5 rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-4 text-xs leading-relaxed text-[var(--cwk-ink)]">
                            {block.bullets.map((b, i) => (
                              <li key={i} className="flex gap-2">
                                <span className="font-mono text-[var(--cwk-accent-ink)]">
                                  &bull;
                                </span>
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </section>
                    );
                  }
                  if (block.type === 'refresher') {
                    return (
                      <section
                        key={block.id}
                        className="rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5"
                      >
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-muted)]">
                          {block.label}
                        </p>
                        <h3 className="mt-1 font-display text-base font-bold">{block.title}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--cwk-muted)]">
                          {block.body}
                        </p>
                        {block.code && (
                          <pre className="mt-3 overflow-x-auto rounded-[12px] border border-[#2B2838] bg-[var(--cwk-code-bg)] p-3.5 font-mono text-xs text-[#E6E2EA]">
                            {block.code}
                          </pre>
                        )}
                      </section>
                    );
                  }
                  if (block.type === 'formula') {
                    return (
                      <section
                        key={block.id}
                        className="rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5"
                      >
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-accent-ink)]">
                          {block.label}
                        </p>
                        <div className="mt-2 font-mono text-sm font-bold text-[var(--cwk-ink)]">
                          {block.expression}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--cwk-muted)]">
                          {block.explanation}
                        </p>
                      </section>
                    );
                  }
                  if (block.type === 'code') {
                    return (
                      <section
                        key={block.id}
                        className="rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-5"
                      >
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-accent-ink)]">
                          {block.title}
                        </p>
                        <pre className="mt-2.5 overflow-x-auto rounded-[12px] border border-[#2B2838] bg-[var(--cwk-code-bg)] p-3.5 font-mono text-xs text-[#E6E2EA]">
                          {block.code}
                        </pre>
                        {block.caption && (
                          <p className="mt-2 font-mono text-[11px] text-[var(--cwk-muted)]">
                            {block.caption}
                          </p>
                        )}
                      </section>
                    );
                  }
                  if (block.type === 'visualizer') {
                    return <div key={block.id}>{renderVisualizer(block.visualizerId)}</div>;
                  }
                  if (block.type === 'challenge') {
                    return (
                      <ChallengeCard
                        key={block.id}
                        trackId="scipy"
                        chapterId={chapter.id}
                        chapterTitle={`${String(chapter.order).padStart(2, '0')} ${chapter.title}`}
                        challenge={block.challenge}
                        onAttemptCompleted={() => void syncChapterMastery()}
                      />
                    );
                  }
                  return null;
                })}

                {chapterFooterNav}
              </article>
            ) : (
              <div>
                <div className="grid items-start gap-6 xl:grid-cols-12">
                  <div className="space-y-5 xl:col-span-6">
                    <header className="space-y-2">
                      <div className="font-mono text-xs text-[var(--cwk-muted)]">
                        CHAPTER {String(chapter.order).padStart(2, '0')} &nbsp;&bull;&nbsp;{' '}
                        {chapter.estimatedMinutes} MIN
                      </div>
                      <h1 className="font-display text-3xl font-bold tracking-tight">
                        {chapter.title}
                      </h1>
                      <p className="text-sm leading-[22px] text-[var(--cwk-muted)]">
                        {chapter.subtitle}
                      </p>
                    </header>

                    {chapter.blocks.map((block) => {
                      if (block.type === 'concept') {
                        return (
                          <section key={block.id} className="space-y-2.5">
                            <h2 className="font-display text-lg font-bold">{block.title}</h2>
                            {block.body.map((p, i) => (
                              <p key={i} className="text-sm leading-[22px] text-[var(--cwk-muted)]">
                                {p}
                              </p>
                            ))}
                            {block.bullets && (
                              <ul className="space-y-1.5 rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-4 text-xs leading-relaxed">
                                {block.bullets.map((b, i) => (
                                  <li key={i} className="flex gap-2">
                                    <span className="font-mono text-[var(--cwk-accent-ink)]">
                                      &bull;
                                    </span>
                                    <span>{b}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </section>
                        );
                      }
                      if (block.type === 'refresher') {
                        return (
                          <section
                            key={block.id}
                            className="rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-4"
                          >
                            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-muted)]">
                              {block.label}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-[var(--cwk-muted)]">
                              {block.body}
                            </p>
                            {block.code && (
                              <pre className="mt-2.5 overflow-x-auto rounded-[12px] border border-[#2B2838] bg-[var(--cwk-code-bg)] p-3.5 font-mono text-xs text-[#E6E2EA]">
                                {block.code}
                              </pre>
                            )}
                          </section>
                        );
                      }
                      if (block.type === 'formula') {
                        return (
                          <section
                            key={block.id}
                            className="rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-4"
                          >
                            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-accent-ink)]">
                              {block.label}
                            </p>
                            <div className="mt-1.5 font-mono text-xs font-bold text-[var(--cwk-ink)]">
                              {block.expression}
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[var(--cwk-muted)]">
                              {block.explanation}
                            </p>
                          </section>
                        );
                      }
                      if (block.type === 'code') {
                        return (
                          <section
                            key={block.id}
                            className="rounded-[18px] border border-[var(--cwk-border)] bg-[var(--cwk-surface)] p-4"
                          >
                            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--cwk-accent-ink)]">
                              {block.title}
                            </p>
                            <pre className="mt-2 overflow-x-auto rounded-[12px] border border-[#2B2838] bg-[var(--cwk-code-bg)] p-3.5 font-mono text-xs text-[#E6E2EA]">
                              {block.code}
                            </pre>
                            {block.caption && (
                              <p className="mt-2 font-mono text-[11px] text-[var(--cwk-muted)]">
                                {block.caption}
                              </p>
                            )}
                          </section>
                        );
                      }
                      if (block.type === 'challenge') {
                        return (
                          <ChallengeCard
                            key={block.id}
                            trackId="scipy"
                            chapterId={chapter.id}
                            chapterTitle={`${String(chapter.order).padStart(2, '0')} ${chapter.title}`}
                            challenge={block.challenge}
                            onAttemptCompleted={() => void syncChapterMastery()}
                          />
                        );
                      }
                      return null;
                    })}
                  </div>

                  <div className="space-y-5 xl:sticky xl:top-4 xl:col-span-6">
                    {chapter.visualizerId && renderVisualizer(chapter.visualizerId)}
                    <PyodideEditorPane
                      key={chapter.id}
                      initialCode={chapter.starterLabCode}
                      heightClass="min-h-[210px]"
                    />
                  </div>
                </div>

                {chapterFooterNav}
              </div>
            )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
