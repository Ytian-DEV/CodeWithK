import { describe, expect, it } from 'vitest';
import {
  SCIPY_CHAPTER_CONTENT,
  getSciPyChapter,
  isSciPyChapterLive,
} from '@/tracks/scipy';
import { SCIPY_BOSS_QUIZ } from '@/tracks/scipy/bossQuiz';

describe('SciPy Full 10-Chapter Curriculum & 25Q Boss Quiz', () => {
  it('registers all 10 chapters cleanly in order with starter Python labs', () => {
    expect(SCIPY_CHAPTER_CONTENT).toHaveLength(10);
    SCIPY_CHAPTER_CONTENT.forEach((ch, idx) => {
      const padded = String(idx + 1).padStart(2, '0');
      expect(ch.order).toBe(idx + 1);
      expect(ch.id).toBe(`scipy-${padded}`);
      expect(ch.starterLabCode.trim().length).toBeGreaterThan(20);
      expect(isSciPyChapterLive(ch.id)).toBe(true);
    });
  });

  it('includes valid challenges and 3-tier hints across all 10 chapters', () => {
    const challengeIds = new Set<string>();

    for (const chapter of SCIPY_CHAPTER_CONTENT) {
      const challenges = chapter.blocks.filter((b) => b.type === 'challenge');
      expect(challenges.length).toBeGreaterThanOrEqual(2);

      for (const block of challenges) {
        if (block.type !== 'challenge') continue;
        const c = block.challenge;
        expect(challengeIds.has(c.id)).toBe(false);
        challengeIds.add(c.id);
        expect(c.hints).toHaveLength(3);
        expect(c.xpReward).toBeGreaterThan(0);

        if (c.kind === 'mcq') {
          expect(c.options && c.options.length).toBeGreaterThanOrEqual(3);
          expect(c.correctOptionIndex).toBeGreaterThanOrEqual(0);
          expect(c.correctOptionIndex).toBeLessThan(c.options!.length);
        } else {
          expect(c.starterCode?.length).toBeGreaterThan(10);
          expect(c.verifyCode?.length).toBeGreaterThan(10);
        }
      }
    }
  });

  it('provides 25 unique Boss Quiz questions spanning all 10 SciPy chapters', () => {
    expect(SCIPY_BOSS_QUIZ).toHaveLength(25);
    const ids = new Set<string>();
    const coveredChapters = new Set<string>();

    for (const q of SCIPY_BOSS_QUIZ) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      coveredChapters.add(q.chapterId);
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.correctOptionIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctOptionIndex).toBeLessThan(q.options.length);
      expect(q.explanation.length).toBeGreaterThan(10);
    }

    expect(coveredChapters.size).toBe(10);
  });

  it('resolves chapters by id or slug and falls back to Chapter 1', () => {
    expect(getSciPyChapter('optimizers').id).toBe('scipy-04');
    expect(getSciPyChapter('scipy-10').slug).toBe('significance-tests');
    expect(getSciPyChapter('non-existent').id).toBe('scipy-01');
  });
});
