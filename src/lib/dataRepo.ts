import { isSupabaseConfigured, supabase } from './supabase';
import type { ThemeId } from '@/styles/themeRegistry';
import type { AchievementId } from '@/components/ui/AchievementMedal';

export type LessonViewMode = 'split' | 'guide' | 'deck';
export type StudyPaceMode = '1w' | '2w' | '4w';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  role: 'student' | 'admin';
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  preferredView: LessonViewMode;
  preferredTheme: ThemeId;
  sfxEnabled: boolean;
  onboardingCompleted: boolean;
}

export interface LessonProgressRecord {
  trackId: string;
  chapterId: string;
  currentStep: number;
  totalSteps: number;
  masteryPct: number;
  completed: boolean;
  updatedAt: string;
}

export interface MistakeRecord {
  trackId: string;
  challengeId: string;
  title: string;
  chapterTitle: string;
  missCount: number;
  resolved: boolean;
  lastMissedAt: string;
}

export interface BookmarkRecord {
  trackId: string;
  chapterId: string;
  chapterTitle: string;
  blockId: string;
  createdAt: string;
}

export interface StudyPlanRecord {
  trackId: string;
  paceMode: StudyPaceMode;
  targetDate: string | null;
  completedDays: number[];
}

export interface CertificateRecord {
  trackId: string;
  recipientName: string;
  verificationCode: string;
  issuedAt: string;
  bossScorePct?: number;
  bossCorrect?: number;
  bossTotal?: number;
  earnedBadges?: AchievementId[];
}

export interface DailyActivityEntry {
  lessons: number;
  runs: number;
}

export interface QuizAttemptRecord {
  trackId: string;
  mode: 'untimed' | 'timed';
  score: number;
  totalQuestions: number;
  pct: number;
  durationSec: number;
  completedAt: string;
}

export interface UserBundle {
  profile: UserProfile;
  lessonProgress: LessonProgressRecord[];
  mistakes: MistakeRecord[];
  bookmarks: BookmarkRecord[];
  studyPlan: StudyPlanRecord;
  badges: AchievementId[];
  certificates: CertificateRecord[];
  completedChallengeIds: string[];
  activityLog: Record<string, DailyActivityEntry>;
  quizBestPct: number | null;
  quizAttempts: QuizAttemptRecord[];
}

export interface ChallengeAttemptInput {
  trackId: string;
  chapterId: string;
  chapterTitle: string;
  challengeId: string;
  title: string;
  passed: boolean;
  xpReward: number;
  hintsUsed?: number;
}

export interface ChallengeAttemptResult {
  bundle: UserBundle;
  xpAwarded: number;
  newlyUnlockedBadges: AchievementId[];
}

export interface PyodideRunResult {
  bundle: UserBundle;
  newlyUnlockedBadges: AchievementId[];
}

export interface QuizAttemptInput {
  trackId: string;
  mode: 'untimed' | 'timed';
  score: number;
  totalQuestions: number;
  durationSec: number;
}

export interface QuizAttemptResult {
  bundle: UserBundle;
  pct: number;
  passed: boolean;
  xpAwarded: number;
  certificateMinted: CertificateRecord | null;
  newlyUnlockedBadges: AchievementId[];
}

export interface DataRepository {
  loadUserBundle(userId: string, email: string): Promise<UserBundle>;
  updateProfile(userId: string, patch: Partial<UserProfile>): Promise<UserProfile>;
  saveStudyPlan(userId: string, plan: StudyPlanRecord): Promise<StudyPlanRecord>;
  saveLessonProgress(userId: string, record: LessonProgressRecord): Promise<UserBundle>;
  recordChallengeAttempt(userId: string, input: ChallengeAttemptInput): Promise<ChallengeAttemptResult>;
  recordPyodideRun(userId: string): Promise<PyodideRunResult>;
  recordQuizAttempt(userId: string, input: QuizAttemptInput): Promise<QuizAttemptResult>;
  toggleStudyDay(userId: string, trackId: string, dayNumber: number): Promise<UserBundle>;
  toggleBookmark(userId: string, bookmark: Omit<BookmarkRecord, 'createdAt'>): Promise<UserBundle>;
  verifyCertificateByCode(code: string): Promise<CertificateRecord | null>;
}

function generateVerificationCode(trackId: string): string {
  const arr = new Uint8Array(3);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    arr[0] = Math.floor(Math.random() * 256);
    arr[1] = Math.floor(Math.random() * 256);
    arr[2] = Math.floor(Math.random() * 256);
  }
  const hex = Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `CWK-${trackId.toUpperCase()}-${hex}`;
}

const DEMO_STORAGE_KEY = 'cwk:demo_bundle_v2';

function formatDisplayNameFromEmail(email: string): string {
  const local = email.split('@')[0]?.trim();
  if (!local) return 'Learner';
  return local
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .slice(0, 40);
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayIso(todayIso: string): string {
  const d = new Date(`${todayIso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function applyStreakUpdate(profile: UserProfile, todayIso: string): UserProfile {
  if (profile.lastActiveDate === todayIso) {
    return profile;
  }
  const yesterdayIso = getYesterdayIso(todayIso);
  const nextStreak = profile.lastActiveDate === yesterdayIso ? profile.currentStreak + 1 : 1;
  return {
    ...profile,
    currentStreak: nextStreak,
    longestStreak: Math.max(profile.longestStreak, nextStreak),
    lastActiveDate: todayIso,
  };
}

export function createInitialDemoBundle(
  userId = 'demo-student',
  email = 'student@codewithk.dev',
): UserBundle {
  return {
    profile: {
      id: userId,
      email,
      displayName: formatDisplayNameFromEmail(email),
      avatarUrl: null,
      role: 'student',
      totalXp: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      preferredView: 'split',
      preferredTheme: 'light',
      sfxEnabled: true,
      onboardingCompleted: false,
    },
    lessonProgress: [],
    mistakes: [],
    bookmarks: [],
    studyPlan: {
      trackId: 'scipy',
      paceMode: '2w',
      targetDate: null,
      completedDays: [],
    },
    badges: [],
    certificates: [],
    completedChallengeIds: [],
    activityLog: {},
    quizBestPct: null,
    quizAttempts: [],
  };
}

export class LocalDemoRepo implements DataRepository {
  private memoryFallback: UserBundle | null = null;

  private getMemoryOrStorage(): UserBundle | null {
    if (typeof window === 'undefined' || !window.localStorage) {
      return this.memoryFallback;
    }
    try {
      const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UserBundle;
        this.memoryFallback = parsed;
        return parsed;
      }
      return this.memoryFallback;
    } catch {
      return this.memoryFallback;
    }
  }

  private saveStorage(bundle: UserBundle): void {
    this.memoryFallback = bundle;
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(bundle));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }

  async loadUserBundle(userId: string, email: string): Promise<UserBundle> {
    const existing = this.getMemoryOrStorage();
    if (existing) {
      return {
        ...createInitialDemoBundle(userId, email),
        ...existing,
        profile: { ...existing.profile, id: userId, email },
      };
    }
    const seeded = createInitialDemoBundle(userId, email);
    this.saveStorage(seeded);
    return seeded;
  }

  async updateProfile(userId: string, patch: Partial<UserProfile>): Promise<UserProfile> {
    const existing = this.getMemoryOrStorage() ?? createInitialDemoBundle(userId);
    const updatedProfile: UserProfile = {
      ...existing.profile,
      ...patch,
      id: userId,
    };
    const updatedBundle: UserBundle = { ...existing, profile: updatedProfile };
    this.saveStorage(updatedBundle);
    return updatedProfile;
  }

  async saveStudyPlan(userId: string, plan: StudyPlanRecord): Promise<StudyPlanRecord> {
    const existing = this.getMemoryOrStorage() ?? createInitialDemoBundle(userId);
    const updatedBundle: UserBundle = { ...existing, studyPlan: plan };
    this.saveStorage(updatedBundle);
    return plan;
  }

  async saveLessonProgress(userId: string, record: LessonProgressRecord): Promise<UserBundle> {
    const existing = this.getMemoryOrStorage() ?? createInitialDemoBundle(userId);
    const prevIdx = existing.lessonProgress.findIndex(
      (p) => p.trackId === record.trackId && p.chapterId === record.chapterId,
    );
    const nextProgress = [...existing.lessonProgress];
    if (prevIdx >= 0) {
      const prev = nextProgress[prevIdx];
      nextProgress[prevIdx] = {
        ...record,
        masteryPct: Math.max(prev.masteryPct, record.masteryPct),
        completed: prev.completed || record.completed,
      };
    } else {
      nextProgress.push(record);
    }
    const updatedBundle: UserBundle = { ...existing, lessonProgress: nextProgress };
    this.saveStorage(updatedBundle);
    return updatedBundle;
  }

  async recordChallengeAttempt(
    userId: string,
    input: ChallengeAttemptInput,
  ): Promise<ChallengeAttemptResult> {
    const existing = this.getMemoryOrStorage() ?? createInitialDemoBundle(userId);
    const today = getTodayIso();
    const now = new Date().toISOString();

    let nextProfile = applyStreakUpdate(existing.profile, today);
    let xpAwarded = 0;
    const completedIds = new Set(existing.completedChallengeIds ?? []);
    const nextBadges = new Set<AchievementId>(existing.badges);
    const newlyUnlockedBadges: AchievementId[] = [];
    let nextMistakes = [...existing.mistakes];

    if (input.passed) {
      if (!completedIds.has(input.challengeId)) {
        completedIds.add(input.challengeId);
        xpAwarded = input.xpReward;
        nextProfile = {
          ...nextProfile,
          totalXp: nextProfile.totalXp + xpAwarded,
        };
      }

      nextMistakes = nextMistakes.map((m) =>
        m.challengeId === input.challengeId && m.trackId === input.trackId
          ? { ...m, resolved: true }
          : m,
      );

      if (input.chapterId === 'scipy-04' && !nextBadges.has('bfgs-master')) {
        nextBadges.add('bfgs-master');
        newlyUnlockedBadges.push('bfgs-master');
      }
      if (nextProfile.currentStreak >= 7 && !nextBadges.has('week-streak')) {
        nextBadges.add('week-streak');
        newlyUnlockedBadges.push('week-streak');
      }
    } else {
      const mistakeIdx = nextMistakes.findIndex(
        (m) => m.challengeId === input.challengeId && m.trackId === input.trackId,
      );
      if (mistakeIdx >= 0) {
        const cur = nextMistakes[mistakeIdx];
        nextMistakes[mistakeIdx] = {
          ...cur,
          missCount: cur.missCount + 1,
          resolved: false,
          lastMissedAt: now,
        };
      } else {
        nextMistakes.push({
          trackId: input.trackId,
          challengeId: input.challengeId,
          title: input.title,
          chapterTitle: input.chapterTitle,
          missCount: 1,
          resolved: false,
          lastMissedAt: now,
        });
      }
    }

    const prevDay = existing.activityLog?.[today] ?? { lessons: 0, runs: 0 };
    const nextActivityLog = {
      ...(existing.activityLog ?? {}),
      [today]: { lessons: prevDay.lessons + 1, runs: prevDay.runs },
    };

    const updatedBundle: UserBundle = {
      ...existing,
      profile: nextProfile,
      mistakes: nextMistakes,
      badges: Array.from(nextBadges),
      completedChallengeIds: Array.from(completedIds),
      activityLog: nextActivityLog,
    };
    this.saveStorage(updatedBundle);
    return { bundle: updatedBundle, xpAwarded, newlyUnlockedBadges };
  }

  async recordPyodideRun(userId: string): Promise<PyodideRunResult> {
    const existing = this.getMemoryOrStorage() ?? createInitialDemoBundle(userId);
    const today = getTodayIso();
    const nextProfile = applyStreakUpdate(existing.profile, today);
    const nextBadges = new Set<AchievementId>(existing.badges);
    const newlyUnlockedBadges: AchievementId[] = [];

    if (!nextBadges.has('first-script')) {
      nextBadges.add('first-script');
      newlyUnlockedBadges.push('first-script');
    }
    if (nextProfile.currentStreak >= 7 && !nextBadges.has('week-streak')) {
      nextBadges.add('week-streak');
      newlyUnlockedBadges.push('week-streak');
    }

    const prevDay = existing.activityLog?.[today] ?? { lessons: 0, runs: 0 };
    const nextActivityLog = {
      ...(existing.activityLog ?? {}),
      [today]: { lessons: prevDay.lessons, runs: prevDay.runs + 1 },
    };

    const updatedBundle: UserBundle = {
      ...existing,
      profile: nextProfile,
      badges: Array.from(nextBadges),
      activityLog: nextActivityLog,
    };
    this.saveStorage(updatedBundle);
    return { bundle: updatedBundle, newlyUnlockedBadges };
  }

  async toggleBookmark(
    userId: string,
    bookmark: Omit<BookmarkRecord, 'createdAt'>,
  ): Promise<UserBundle> {
    const existing = this.getMemoryOrStorage() ?? createInitialDemoBundle(userId);
    const exists = existing.bookmarks.some(
      (b) =>
        b.trackId === bookmark.trackId &&
        b.chapterId === bookmark.chapterId &&
        b.blockId === bookmark.blockId,
    );
    const nextBookmarks = exists
      ? existing.bookmarks.filter(
          (b) =>
            !(
              b.trackId === bookmark.trackId &&
              b.chapterId === bookmark.chapterId &&
              b.blockId === bookmark.blockId
            ),
        )
      : [
          ...existing.bookmarks,
          {
            ...bookmark,
            createdAt: new Date().toISOString(),
          },
        ];

    const updatedBundle: UserBundle = { ...existing, bookmarks: nextBookmarks };
    this.saveStorage(updatedBundle);
    return updatedBundle;
  }

  async recordQuizAttempt(userId: string, input: QuizAttemptInput): Promise<QuizAttemptResult> {
    const existing = this.getMemoryOrStorage() ?? createInitialDemoBundle(userId);
    const today = getTodayIso();
    const now = new Date().toISOString();
    const pct =
      input.totalQuestions > 0 ? Math.round((input.score / input.totalQuestions) * 100) : 0;
    const passed = pct >= 80;

    let nextProfile = applyStreakUpdate(existing.profile, today);
    const completedIds = new Set(existing.completedChallengeIds ?? []);
    const passSentinel = `${input.trackId}-boss-quiz-pass`;
    let xpAwarded = 0;

    if (passed && !completedIds.has(passSentinel)) {
      completedIds.add(passSentinel);
      xpAwarded = 200;
      nextProfile = { ...nextProfile, totalXp: nextProfile.totalXp + xpAwarded };
    }

    const nextBadges = new Set<AchievementId>(existing.badges);
    const newlyUnlockedBadges: AchievementId[] = [];
    if (pct >= 90 && !nextBadges.has('boss-slayer')) {
      nextBadges.add('boss-slayer');
      newlyUnlockedBadges.push('boss-slayer');
    }
    if (nextProfile.currentStreak >= 7 && !nextBadges.has('week-streak')) {
      nextBadges.add('week-streak');
      newlyUnlockedBadges.push('week-streak');
    }

    const nextCerts = [...existing.certificates];
    let certificateMinted: CertificateRecord | null = null;
    const alreadyHasCert = nextCerts.some((c) => c.trackId === input.trackId);
    if (passed && !alreadyHasCert) {
      certificateMinted = {
        trackId: input.trackId,
        recipientName: nextProfile.displayName,
        verificationCode: generateVerificationCode(input.trackId),
        issuedAt: now,
        bossScorePct: pct,
        bossCorrect: input.score,
        bossTotal: input.totalQuestions,
        earnedBadges: Array.from(nextBadges),
      };
      nextCerts.push(certificateMinted);
    }

    const attempt: QuizAttemptRecord = {
      trackId: input.trackId,
      mode: input.mode,
      score: input.score,
      totalQuestions: input.totalQuestions,
      pct,
      durationSec: input.durationSec,
      completedAt: now,
    };

    const prevDay = existing.activityLog?.[today] ?? { lessons: 0, runs: 0 };
    const nextActivityLog = {
      ...(existing.activityLog ?? {}),
      [today]: { lessons: prevDay.lessons + 1, runs: prevDay.runs },
    };

    const nextBestPct =
      existing.quizBestPct === null ? pct : Math.max(existing.quizBestPct, pct);

    const updatedBundle: UserBundle = {
      ...existing,
      profile: nextProfile,
      badges: Array.from(nextBadges),
      certificates: nextCerts,
      completedChallengeIds: Array.from(completedIds),
      activityLog: nextActivityLog,
      quizBestPct: nextBestPct,
      quizAttempts: [attempt, ...(existing.quizAttempts ?? [])],
    };
    this.saveStorage(updatedBundle);
    return {
      bundle: updatedBundle,
      pct,
      passed,
      xpAwarded,
      certificateMinted,
      newlyUnlockedBadges,
    };
  }

  async toggleStudyDay(userId: string, trackId: string, dayNumber: number): Promise<UserBundle> {
    const existing = this.getMemoryOrStorage() ?? createInitialDemoBundle(userId);
    const curDays = existing.studyPlan.completedDays ?? [];
    const nextDays = curDays.includes(dayNumber)
      ? curDays.filter((d) => d !== dayNumber)
      : [...curDays, dayNumber].sort((a, b) => a - b);
    const updatedBundle: UserBundle = {
      ...existing,
      studyPlan: {
        ...existing.studyPlan,
        trackId,
        completedDays: nextDays,
      },
    };
    this.saveStorage(updatedBundle);
    return updatedBundle;
  }

  async verifyCertificateByCode(code: string): Promise<CertificateRecord | null> {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return null;
    const existing = this.getMemoryOrStorage();
    if (!existing) return null;
    const found = existing.certificates.find(
      (c) => c.verificationCode.toUpperCase() === normalized,
    );
    return found ?? null;
  }
}

export class SupabaseRepo implements DataRepository {
  async loadUserBundle(userId: string, email: string): Promise<UserBundle> {
    if (!supabase) throw new Error('Supabase client is not configured.');

    const [
      profileRes,
      progressRes,
      mistakesRes,
      bookmarksRes,
      planRes,
      badgesRes,
      certsRes,
      attemptsRes,
      quizRes,
    ] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('lesson_progress').select('*').eq('user_id', userId),
      supabase.from('mistake_bank').select('*').eq('user_id', userId).eq('resolved', false),
      supabase.from('bookmarks').select('*').eq('user_id', userId),
      supabase
        .from('study_plans')
        .select('*')
        .eq('user_id', userId)
        .eq('track_id', 'scipy')
        .maybeSingle(),
      supabase.from('user_badges').select('badge_id').eq('user_id', userId),
      supabase.from('certificates').select('*').eq('user_id', userId),
      supabase
        .from('challenge_attempts')
        .select('challenge_id,is_correct,attempted_at')
        .eq('user_id', userId),
      supabase
        .from('quiz_attempts')
        .select('track_id,mode,score,total_questions,duration_sec,completed_at')
        .eq('user_id', userId)
        .order('completed_at', { ascending: false }),
    ]);

    if (profileRes.error) throw profileRes.error;

    const p = profileRes.data;
    const profile: UserProfile = p
      ? {
          id: p.id,
          email,
          displayName: p.display_name,
          avatarUrl: p.avatar_url,
          role: p.role,
          totalXp: p.total_xp,
          currentStreak: p.current_streak,
          longestStreak: p.longest_streak,
          lastActiveDate: p.last_active_date,
          preferredView: p.preferred_view,
          preferredTheme: p.preferred_theme,
          sfxEnabled: p.sfx_enabled,
          onboardingCompleted: p.onboarding_completed,
        }
      : createInitialDemoBundle(userId, email).profile;

    const activityLog: Record<string, DailyActivityEntry> = {};
    const completedChallengeIds = new Set<string>();
    for (const row of attemptsRes.data ?? []) {
      const day = String(row.attempted_at).slice(0, 10);
      const cur = activityLog[day] ?? { lessons: 0, runs: 0 };
      activityLog[day] = { lessons: cur.lessons + 1, runs: cur.runs };
      if (row.is_correct) {
        completedChallengeIds.add(row.challenge_id);
      }
    }

    let quizBestPct: number | null = null;
    const quizAttempts: QuizAttemptRecord[] = [];
    for (const q of quizRes.data ?? []) {
      if (q.total_questions > 0) {
        const pct = Math.round((q.score / q.total_questions) * 100);
        quizBestPct = quizBestPct === null ? pct : Math.max(quizBestPct, pct);
        quizAttempts.push({
          trackId: q.track_id,
          mode: q.mode,
          score: q.score,
          totalQuestions: q.total_questions,
          pct,
          durationSec: q.duration_sec,
          completedAt: q.completed_at,
        });
      }
    }

    return {
      profile,
      lessonProgress: (progressRes.data ?? []).map((row) => ({
        trackId: row.track_id,
        chapterId: row.chapter_id,
        currentStep: row.current_step,
        totalSteps: row.total_steps,
        masteryPct: row.mastery_pct,
        completed: row.completed,
        updatedAt: row.updated_at,
      })),
      mistakes: (mistakesRes.data ?? []).map((row) => ({
        trackId: row.track_id,
        challengeId: row.challenge_id,
        title: row.challenge_id,
        chapterTitle: row.track_id.toUpperCase(),
        missCount: row.miss_count,
        resolved: row.resolved,
        lastMissedAt: row.last_missed_at,
      })),
      bookmarks: (bookmarksRes.data ?? []).map((row) => ({
        trackId: row.track_id,
        chapterId: row.chapter_id,
        chapterTitle: row.chapter_id,
        blockId: row.block_id,
        createdAt: row.created_at,
      })),
      studyPlan: planRes.data
        ? {
            trackId: planRes.data.track_id,
            paceMode: planRes.data.pace_mode,
            targetDate: planRes.data.target_date,
            completedDays: Array.isArray(planRes.data.completed_days)
              ? planRes.data.completed_days
              : [],
          }
        : { trackId: 'scipy', paceMode: '2w', targetDate: null, completedDays: [] },
      badges: (badgesRes.data ?? []).map((b) => b.badge_id as AchievementId),
      certificates: (certsRes.data ?? []).map((c) => ({
        trackId: c.track_id,
        recipientName: c.recipient_name,
        verificationCode: c.verification_code,
        issuedAt: c.issued_at,
      })),
      completedChallengeIds: Array.from(completedChallengeIds),
      activityLog,
      quizBestPct,
      quizAttempts,
    };
  }

  async updateProfile(userId: string, patch: Partial<UserProfile>): Promise<UserProfile> {
    if (!supabase) throw new Error('Supabase client is not configured.');
    const dbPatch: Record<string, unknown> = {};
    if (patch.displayName !== undefined) dbPatch.display_name = patch.displayName;
    if (patch.avatarUrl !== undefined) dbPatch.avatar_url = patch.avatarUrl;
    if (patch.preferredView !== undefined) dbPatch.preferred_view = patch.preferredView;
    if (patch.preferredTheme !== undefined) dbPatch.preferred_theme = patch.preferredTheme;
    if (patch.sfxEnabled !== undefined) dbPatch.sfx_enabled = patch.sfxEnabled;
    if (patch.onboardingCompleted !== undefined) dbPatch.onboarding_completed = patch.onboardingCompleted;

    const { data, error } = await supabase
      .from('profiles')
      .update(dbPatch)
      .eq('id', userId)
      .select('*')
      .single();

    if (error) throw error;
    return {
      id: data.id,
      email: patch.email ?? '',
      displayName: data.display_name,
      avatarUrl: data.avatar_url,
      role: data.role,
      totalXp: data.total_xp,
      currentStreak: data.current_streak,
      longestStreak: data.longest_streak,
      lastActiveDate: data.last_active_date,
      preferredView: data.preferred_view,
      preferredTheme: data.preferred_theme,
      sfxEnabled: data.sfx_enabled,
      onboardingCompleted: data.onboarding_completed,
    };
  }

  async saveStudyPlan(userId: string, plan: StudyPlanRecord): Promise<StudyPlanRecord> {
    if (!supabase) throw new Error('Supabase client is not configured.');
    const { error } = await supabase.from('study_plans').upsert(
      {
        user_id: userId,
        track_id: plan.trackId,
        pace_mode: plan.paceMode,
        target_date: plan.targetDate,
        completed_days: plan.completedDays,
      },
      { onConflict: 'user_id,track_id' },
    );
    if (error) throw error;
    return plan;
  }

  async saveLessonProgress(userId: string, record: LessonProgressRecord): Promise<UserBundle> {
    if (!supabase) throw new Error('Supabase client is not configured.');
    const { error } = await supabase.from('lesson_progress').upsert(
      {
        user_id: userId,
        track_id: record.trackId,
        chapter_id: record.chapterId,
        current_step: record.currentStep,
        total_steps: record.totalSteps,
        mastery_pct: record.masteryPct,
        completed: record.completed,
        updated_at: record.updatedAt,
      },
      { onConflict: 'user_id,track_id,chapter_id' },
    );
    if (error) throw error;
    const email = (await supabase.auth.getUser()).data.user?.email ?? '';
    return this.loadUserBundle(userId, email);
  }

  async recordChallengeAttempt(
    userId: string,
    input: ChallengeAttemptInput,
  ): Promise<ChallengeAttemptResult> {
    if (!supabase) throw new Error('Supabase client is not configured.');

    const bundleBefore = await this.loadUserBundle(userId, '');
    const alreadySolved = bundleBefore.completedChallengeIds.includes(input.challengeId);
    const xpAwarded = input.passed && !alreadySolved ? input.xpReward : 0;

    if (input.passed && !alreadySolved) {
      await supabase.from('challenge_attempts').insert({
        user_id: userId,
        track_id: input.trackId,
        challenge_id: input.challengeId,
        is_correct: true,
        hints_used: input.hintsUsed ?? 0,
        xp_earned: xpAwarded,
      });

      const nextProfile = applyStreakUpdate(bundleBefore.profile, getTodayIso());
      await supabase
        .from('profiles')
        .update({
          total_xp: bundleBefore.profile.totalXp + xpAwarded,
          current_streak: nextProfile.currentStreak,
          longest_streak: nextProfile.longestStreak,
          last_active_date: nextProfile.lastActiveDate,
        })
        .eq('id', userId);
    } else if (!input.passed) {
      await supabase.from('challenge_attempts').insert({
        user_id: userId,
        track_id: input.trackId,
        challenge_id: input.challengeId,
        is_correct: false,
        hints_used: input.hintsUsed ?? 0,
        xp_earned: 0,
      });
    }

    if (input.passed) {
      await supabase
        .from('mistake_bank')
        .update({ resolved: true })
        .eq('user_id', userId)
        .eq('track_id', input.trackId)
        .eq('challenge_id', input.challengeId);
    } else {
      const existingMistake = bundleBefore.mistakes.find(
        (m) => m.challengeId === input.challengeId && m.trackId === input.trackId,
      );
      await supabase.from('mistake_bank').upsert(
        {
          user_id: userId,
          track_id: input.trackId,
          challenge_id: input.challengeId,
          miss_count: (existingMistake?.missCount ?? 0) + 1,
          resolved: false,
          last_missed_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,track_id,challenge_id' },
      );
    }

    const newlyUnlockedBadges: AchievementId[] = [];
    if (
      input.passed &&
      input.chapterId === 'scipy-04' &&
      !bundleBefore.badges.includes('bfgs-master')
    ) {
      await supabase
        .from('user_badges')
        .upsert({ user_id: userId, badge_id: 'bfgs-master' }, { onConflict: 'user_id,badge_id' });
      newlyUnlockedBadges.push('bfgs-master');
    }

    const bundleAfter = await this.loadUserBundle(userId, bundleBefore.profile.email);
    return { bundle: bundleAfter, xpAwarded, newlyUnlockedBadges };
  }

  async recordPyodideRun(userId: string): Promise<PyodideRunResult> {
    if (!supabase) throw new Error('Supabase client is not configured.');
    const before = await this.loadUserBundle(userId, '');
    const newlyUnlockedBadges: AchievementId[] = [];

    if (!before.badges.includes('first-script')) {
      await supabase
        .from('user_badges')
        .upsert({ user_id: userId, badge_id: 'first-script' }, { onConflict: 'user_id,badge_id' });
      newlyUnlockedBadges.push('first-script');
    }

    const nextProfile = applyStreakUpdate(before.profile, getTodayIso());
    await supabase
      .from('profiles')
      .update({
        current_streak: nextProfile.currentStreak,
        longest_streak: nextProfile.longestStreak,
        last_active_date: nextProfile.lastActiveDate,
      })
      .eq('id', userId);

    const bundle = await this.loadUserBundle(userId, before.profile.email);
    return { bundle, newlyUnlockedBadges };
  }

  async toggleBookmark(
    userId: string,
    bookmark: Omit<BookmarkRecord, 'createdAt'>,
  ): Promise<UserBundle> {
    if (!supabase) throw new Error('Supabase client is not configured.');
    const existing = await supabase
      .from('bookmarks')
      .select('id')
      .eq('user_id', userId)
      .eq('track_id', bookmark.trackId)
      .eq('chapter_id', bookmark.chapterId)
      .eq('block_id', bookmark.blockId)
      .maybeSingle();

    if (existing.data?.id) {
      await supabase.from('bookmarks').delete().eq('id', existing.data.id);
    } else {
      await supabase.from('bookmarks').insert({
        user_id: userId,
        track_id: bookmark.trackId,
        chapter_id: bookmark.chapterId,
        block_id: bookmark.blockId,
      });
    }

    const email = (await supabase.auth.getUser()).data.user?.email ?? '';
    return this.loadUserBundle(userId, email);
  }

  async recordQuizAttempt(userId: string, input: QuizAttemptInput): Promise<QuizAttemptResult> {
    if (!supabase) throw new Error('Supabase client is not configured.');
    const before = await this.loadUserBundle(userId, '');
    const pct =
      input.totalQuestions > 0 ? Math.round((input.score / input.totalQuestions) * 100) : 0;
    const passed = pct >= 80;

    await supabase.from('quiz_attempts').insert({
      user_id: userId,
      track_id: input.trackId,
      mode: input.mode,
      score: input.score,
      total_questions: input.totalQuestions,
      duration_sec: input.durationSec,
    });

    const passSentinel = `${input.trackId}-boss-quiz-pass`;
    let xpAwarded = 0;
    if (passed && !before.completedChallengeIds.includes(passSentinel)) {
      xpAwarded = 200;
      await supabase.from('challenge_attempts').insert({
        user_id: userId,
        track_id: input.trackId,
        challenge_id: passSentinel,
        is_correct: true,
        hints_used: 0,
        xp_earned: xpAwarded,
      });
    }

    const nextProfile = applyStreakUpdate(before.profile, getTodayIso());
    await supabase
      .from('profiles')
      .update({
        total_xp: before.profile.totalXp + xpAwarded,
        current_streak: nextProfile.currentStreak,
        longest_streak: nextProfile.longestStreak,
        last_active_date: nextProfile.lastActiveDate,
      })
      .eq('id', userId);

    const newlyUnlockedBadges: AchievementId[] = [];
    if (pct >= 90 && !before.badges.includes('boss-slayer')) {
      await supabase
        .from('user_badges')
        .upsert({ user_id: userId, badge_id: 'boss-slayer' }, { onConflict: 'user_id,badge_id' });
      newlyUnlockedBadges.push('boss-slayer');
    }

    let certificateMinted: CertificateRecord | null = null;
    const hasCert = before.certificates.some((c) => c.trackId === input.trackId);
    if (passed && !hasCert) {
      const code = generateVerificationCode(input.trackId);
      const { data: certRow } = await supabase
        .from('certificates')
        .insert({
          user_id: userId,
          track_id: input.trackId,
          recipient_name: before.profile.displayName,
          verification_code: code,
        })
        .select('*')
        .single();
      if (certRow) {
        certificateMinted = {
          trackId: certRow.track_id,
          recipientName: certRow.recipient_name,
          verificationCode: certRow.verification_code,
          issuedAt: certRow.issued_at,
          bossScorePct: pct,
          bossCorrect: input.score,
          bossTotal: input.totalQuestions,
          earnedBadges: [...before.badges, ...newlyUnlockedBadges],
        };
      }
    }

    const email = (await supabase.auth.getUser()).data.user?.email ?? before.profile.email;
    const bundle = await this.loadUserBundle(userId, email);
    return {
      bundle,
      pct,
      passed,
      xpAwarded,
      certificateMinted,
      newlyUnlockedBadges,
    };
  }

  async toggleStudyDay(userId: string, trackId: string, dayNumber: number): Promise<UserBundle> {
    if (!supabase) throw new Error('Supabase client is not configured.');
    const before = await this.loadUserBundle(userId, '');
    const curDays = before.studyPlan.completedDays ?? [];
    const nextDays = curDays.includes(dayNumber)
      ? curDays.filter((d) => d !== dayNumber)
      : [...curDays, dayNumber].sort((a, b) => a - b);

    await this.saveStudyPlan(userId, {
      ...before.studyPlan,
      trackId,
      completedDays: nextDays,
    });

    const email = (await supabase.auth.getUser()).data.user?.email ?? before.profile.email;
    return this.loadUserBundle(userId, email);
  }

  async verifyCertificateByCode(code: string): Promise<CertificateRecord | null> {
    if (!supabase) throw new Error('Supabase client is not configured.');
    const normalized = code.trim().toUpperCase();
    if (!normalized) return null;
    const { data, error } = await supabase.rpc('verify_certificate', { p_code: normalized });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return null;
    return {
      trackId: row.track_id,
      recipientName: row.recipient_name,
      verificationCode: row.verification_code,
      issuedAt: row.issued_at,
    };
  }
}

export const dataRepo: DataRepository = isSupabaseConfigured
  ? new SupabaseRepo()
  : new LocalDemoRepo();
