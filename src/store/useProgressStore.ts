import { create } from 'zustand';
import type {
  AchievementId,
} from '@/components/ui/AchievementMedal';
import type {
  BookmarkRecord,
  CertificateRecord,
  LessonProgressRecord,
  MistakeRecord,
  StudyPlanRecord,
  UserBundle,
} from '@/lib/dataRepo';

interface ProgressState {
  hydrated: boolean;
  lessonProgress: LessonProgressRecord[];
  mistakes: MistakeRecord[];
  bookmarks: BookmarkRecord[];
  studyPlan: StudyPlanRecord;
  badges: AchievementId[];
  certificates: CertificateRecord[];
  hydrate: (bundle: UserBundle) => void;
  setStudyPlan: (plan: StudyPlanRecord) => void;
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
  hydrate: (bundle) =>
    set({
      hydrated: true,
      lessonProgress: bundle.lessonProgress,
      mistakes: bundle.mistakes,
      bookmarks: bundle.bookmarks,
      studyPlan: bundle.studyPlan,
      badges: bundle.badges,
      certificates: bundle.certificates,
    }),
  setStudyPlan: (studyPlan) => set({ studyPlan }),
  reset: () =>
    set({
      hydrated: false,
      lessonProgress: [],
      mistakes: [],
      bookmarks: [],
      studyPlan: DEFAULT_PLAN,
      badges: [],
      certificates: [],
    }),
}));
