import type { LessonChapter } from '@/engine/types';
import { CH01_INTRO } from './chapters/ch01-intro';
import { CH02_GETTING_STARTED } from './chapters/ch02-getting-started';
import { CH03_CONSTANTS } from './chapters/ch03-constants';
import { CH04_OPTIMIZERS } from './chapters/ch04-optimizers';
import { CH05_SPARSE_DATA } from './chapters/ch05-sparse-data';

export const SCIPY_CHAPTER_CONTENT: LessonChapter[] = [
  CH01_INTRO,
  CH02_GETTING_STARTED,
  CH03_CONSTANTS,
  CH04_OPTIMIZERS,
  CH05_SPARSE_DATA,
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
