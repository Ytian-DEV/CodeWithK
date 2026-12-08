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
}

export interface UserBundle {
  profile: UserProfile;
  lessonProgress: LessonProgressRecord[];
  mistakes: MistakeRecord[];
  bookmarks: BookmarkRecord[];
  studyPlan: StudyPlanRecord;
  badges: AchievementId[];
  certificates: CertificateRecord[];
}

export interface DataRepository {
  loadUserBundle(userId: string, email: string): Promise<UserBundle>;
  updateProfile(userId: string, patch: Partial<UserProfile>): Promise<UserProfile>;
  saveStudyPlan(userId: string, plan: StudyPlanRecord): Promise<StudyPlanRecord>;
  verifyCertificateByCode(code: string): Promise<CertificateRecord | null>;
}

const DEMO_STORAGE_KEY = 'cwk:demo_bundle_v1';

export function createInitialDemoBundle(userId = 'demo-student', email = 'student@codewithk.dev'): UserBundle {
  const now = new Date().toISOString();
  return {
    profile: {
      id: userId,
      email,
      displayName: 'Christian Boyles',
      avatarUrl: null,
      role: 'student',
      totalXp: 1240,
      currentStreak: 7,
      longestStreak: 12,
      lastActiveDate: now.slice(0, 10),
      preferredView: 'split',
      preferredTheme: 'light',
      sfxEnabled: true,
      onboardingCompleted: false,
    },
    lessonProgress: [
      { trackId: 'scipy', chapterId: 'scipy-01', currentStep: 4, totalSteps: 4, masteryPct: 100, completed: true, updatedAt: now },
      { trackId: 'scipy', chapterId: 'scipy-02', currentStep: 4, totalSteps: 4, masteryPct: 100, completed: true, updatedAt: now },
      { trackId: 'scipy', chapterId: 'scipy-03', currentStep: 5, totalSteps: 5, masteryPct: 100, completed: true, updatedAt: now },
      { trackId: 'scipy', chapterId: 'scipy-04', currentStep: 3, totalSteps: 6, masteryPct: 65, completed: false, updatedAt: now },
      { trackId: 'scipy', chapterId: 'scipy-05', currentStep: 2, totalSteps: 5, masteryPct: 40, completed: false, updatedAt: now },
      { trackId: 'scipy', chapterId: 'scipy-06', currentStep: 2, totalSteps: 5, masteryPct: 40, completed: false, updatedAt: now },
    ],
    mistakes: [
      {
        trackId: 'scipy',
        challengeId: 'opt-local-minima',
        title: 'BFGS Local Minimum Basin Trap',
        chapterTitle: '04 SciPy Optimizers',
        missCount: 1,
        resolved: false,
        lastMissedAt: now,
      },
      {
        trackId: 'scipy',
        challengeId: 'sparse-csr-indptr',
        title: 'CSR indptr Row Offset Indexing',
        chapterTitle: '05 Sparse Data',
        missCount: 1,
        resolved: false,
        lastMissedAt: now,
      },
      {
        trackId: 'scipy',
        challengeId: 'graph-dijkstra-weights',
        title: 'Negative Weights in Dijkstra vs Bellman-Ford',
        chapterTitle: '06 SciPy Graphs',
        missCount: 1,
        resolved: false,
        lastMissedAt: now,
      },
    ],
    bookmarks: [
      {
        trackId: 'scipy',
        chapterId: 'scipy-04',
        chapterTitle: '04 SciPy Optimizers',
        blockId: 'bfgs-intuition',
        createdAt: now,
      },
    ],
    studyPlan: {
      trackId: 'scipy',
      paceMode: '2w',
      targetDate: null,
      completedDays: [1, 2, 3],
    },
    badges: ['first-script', 'boss-slayer'],
    certificates: [
      {
        trackId: 'scipy',
        recipientName: 'Christian Earl James Boyles',
        verificationCode: 'CWK-SCIPY-8492A1',
        issuedAt: now,
      },
    ],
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

  async verifyCertificateByCode(code: string): Promise<CertificateRecord | null> {
    const normalized = code.trim().toUpperCase();
    const existing = this.getMemoryOrStorage() ?? createInitialDemoBundle();
    const found = existing.certificates.find(
      (c) => c.verificationCode.toUpperCase() === normalized,
    );
    if (found) return found;
    if (normalized === 'CWK-SCIPY-8492A1') {
      return createInitialDemoBundle().certificates[0];
    }
    return null;
  }
}

export class SupabaseRepo implements DataRepository {
  async loadUserBundle(userId: string, email: string): Promise<UserBundle> {
    if (!supabase) throw new Error('Supabase client is not configured.');

    const [profileRes, progressRes, mistakesRes, bookmarksRes, planRes, badgesRes, certsRes] =
      await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase.from('lesson_progress').select('*').eq('user_id', userId),
        supabase.from('mistake_bank').select('*').eq('user_id', userId).eq('resolved', false),
        supabase.from('bookmarks').select('*').eq('user_id', userId),
        supabase.from('study_plans').select('*').eq('user_id', userId).eq('track_id', 'scipy').maybeSingle(),
        supabase.from('user_badges').select('badge_id').eq('user_id', userId),
        supabase.from('certificates').select('*').eq('user_id', userId),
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

  async verifyCertificateByCode(code: string): Promise<CertificateRecord | null> {
    if (!supabase) throw new Error('Supabase client is not configured.');
    const { data, error } = await supabase.rpc('verify_certificate', { p_code: code });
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
