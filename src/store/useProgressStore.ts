import { create } from 'zustand';
import type { AchievementId } from '@/components/ui/AchievementMedal';
import {
  dataRepo,
  type BookmarkRecord,
  type ChallengeAttemptInput,
  type ChallengeAttemptResult,
  type DailyActivityEntry,
  type LessonProgressRecord,
  type MistakeRecord,
  type PyodideRunResult,
  type QuizAttemptInput,
  type QuizAttemptRecord,
  type QuizAttemptResult,
  type StudyPlanRecord,
  type UserBundle,
} from '@/lib/dataRepo';
import { useAuthStore } from './useAuthStore';

interface ProgressState {
  hydrated: boolean;
  lessonProgress: LessonProgressRecord[];
  mistakes: MistakeRecord[];
  bookmarks: BookmarkRecord[];
  studyPlan: StudyPlanRecord;
  badges: AchievementId[];
  certificates: UserBundle['certificates'];
  completedChallengeIds: string[];
  activityLog: Record<string, DailyActivityEntry>;
  quizBestPct: number | null;
  quizAttempts: QuizAttemptRecord[];
  hydrate: (bundle: UserBundle) => void;
  setStudyPlan: (plan: StudyPlanRecord) => void;
  saveStudyPlan: (userId: string, plan: StudyPlanRecord) => Promise<void>;
  toggleStudyDay: (userId: string, trackId: string, dayNumber: number) => Promise<void>;
  saveLessonProgress: (userId: string, record: LessonProgressRecord) => Promise<void>;
  recordChallengeAttempt: (
    userId: string,
    input: ChallengeAttemptInput,
  ) => Promise<ChallengeAttemptResult>;
  recordPyodideRun: (userId: string) => Promise<PyodideRunResult>;
  recordQuizAttempt: (userId: string, input: QuizAttemptInput) => Promise<QuizAttemptResult>;
  toggleBookmark: (
    userId: string,
    bookmark: Omit<BookmarkRecord, 'createdAt'>,
  ) => Promise<void>;
  reset: () => void;
}

const DEFAULT_PLAN: StudyPlanRecord = {
  trackId: 'scipy',
  paceMode: '2w',
  targetDate: null,
  completedDays: [],
};

export const useProgressStore = create<ProgressState>((set) => ({
  hydrated: false,
  lessonProgress: [],
  mistakes: [],
  bookmarks: [],
  studyPlan: DEFAULT_PLAN,
  badges: [],
  certificates: [],
  completedChallengeIds: [],
  activityLog: {},
  quizBestPct: null,
  quizAttempts: [],
  hydrate: (bundle) =>
    set({
      hydrated: true,
      lessonProgress: bundle.lessonProgress,
      mistakes: bundle.mistakes,
      bookmarks: bundle.bookmarks,
      studyPlan: bundle.studyPlan,
      badges: bundle.badges,
      certificates: bundle.certificates,
      completedChallengeIds: bundle.completedChallengeIds ?? [],
      activityLog: bundle.activityLog ?? {},
      quizBestPct: bundle.quizBestPct ?? null,
      quizAttempts: bundle.quizAttempts ?? [],
    }),
  setStudyPlan: (studyPlan) => set({ studyPlan }),
  saveStudyPlan: async (userId, plan) => {
    const saved = await dataRepo.saveStudyPlan(userId, plan);
    set({ studyPlan: saved });
  },
  toggleStudyDay: async (userId, trackId, dayNumber) => {
    const bundle = await dataRepo.toggleStudyDay(userId, trackId, dayNumber);
    useProgressStore.getState().hydrate(bundle);
  },
  saveLessonProgress: async (userId, record) => {
    const bundle = await dataRepo.saveLessonProgress(userId, record);
    useProgressStore.getState().hydrate(bundle);
    useAuthStore.getState().syncProfile(bundle.profile);
  },
  recordChallengeAttempt: async (userId, input) => {
    const res = await dataRepo.recordChallengeAttempt(userId, input);
    useProgressStore.getState().hydrate(res.bundle);
    useAuthStore.getState().syncProfile(res.bundle.profile);
    return res;
  },
  recordPyodideRun: async (userId) => {
    const res = await dataRepo.recordPyodideRun(userId);
    useProgressStore.getState().hydrate(res.bundle);
    useAuthStore.getState().syncProfile(res.bundle.profile);
    return res;
  },
  recordQuizAttempt: async (userId, input) => {
    const res = await dataRepo.recordQuizAttempt(userId, input);
    useProgressStore.getState().hydrate(res.bundle);
    useAuthStore.getState().syncProfile(res.bundle.profile);
    return res;
  },
  toggleBookmark: async (userId, bookmark) => {
    const bundle = await dataRepo.toggleBookmark(userId, bookmark);
    useProgressStore.getState().hydrate(bundle);
  },
  reset: () =>
    set({
      hydrated: false,
      lessonProgress: [],
      mistakes: [],
      bookmarks: [],
      studyPlan: DEFAULT_PLAN,
      badges: [],
      certificates: [],
      completedChallengeIds: [],
      activityLog: {},
      quizBestPct: null,
      quizAttempts: [],
    }),
}));
