import type { LessonChapter } from '@/engine/types';
import { CHAPTER_EXTRA_EXERCISES } from './chapterPracticePack';
import { CH01_INTRO } from './chapters/ch01-intro';
import { CH02_GETTING_STARTED } from './chapters/ch02-getting-started';
import { CH03_CONSTANTS } from './chapters/ch03-constants';
import { CH04_OPTIMIZERS } from './chapters/ch04-optimizers';
import { CH05_SPARSE_DATA } from './chapters/ch05-sparse-data';
import { CH06_GRAPHS } from './chapters/ch06-graphs';
import { CH07_SPATIAL_DATA } from './chapters/ch07-spatial-data';
import { CH08_MATLAB_ARRAYS } from './chapters/ch08-matlab-arrays';
import { CH09_INTERPOLATION } from './chapters/ch09-interpolation';
import { CH10_SIGNIFICANCE_TESTS } from './chapters/ch10-significance-tests';
import { CH11_USER_GUIDE } from './chapters/ch11-user-guide';

export { FINAL_CAPSTONE_EXERCISES, type CapstoneExercise } from './finalCapstoneExercises';

const BASE_CHAPTERS: LessonChapter[] = [
  CH01_INTRO,
  CH02_GETTING_STARTED,
  CH03_CONSTANTS,
  CH04_OPTIMIZERS,
  CH05_SPARSE_DATA,
  CH06_GRAPHS,
  CH07_SPATIAL_DATA,
  CH08_MATLAB_ARRAYS,
  CH09_INTERPOLATION,
  CH10_SIGNIFICANCE_TESTS,
];

export const SCIPY_CHAPTER_CONTENT: LessonChapter[] = [
  ...BASE_CHAPTERS.map((chapter) => ({
    ...chapter,
    blocks: [...chapter.blocks, ...(CHAPTER_EXTRA_EXERCISES[chapter.id] ?? [])],
  })),
  CH11_USER_GUIDE,
];

export function getSciPyChapter(chapterIdOrSlug?: string): LessonChapter {
  if (!chapterIdOrSlug) return SCIPY_CHAPTER_CONTENT[0];
  const found = SCIPY_CHAPTER_CONTENT.find(
    (c) => c.id === chapterIdOrSlug || c.slug === chapterIdOrSlug,
  );
  return found ?? SCIPY_CHAPTER_CONTENT[0];
}

export function isSciPyChapterLive(chapterIdOrSlug: string): boolean {
  return SCIPY_CHAPTER_CONTENT.some(
    (c) => c.id === chapterIdOrSlug || c.slug === chapterIdOrSlug,
  );
}
