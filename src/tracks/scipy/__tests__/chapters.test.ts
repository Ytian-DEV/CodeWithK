import { describe, expect, it } from 'vitest';
import {
  SCIPY_CHAPTER_CONTENT,
  getSciPyChapter,
  isSciPyChapterLive,
} from '@/tracks/scipy';

describe('SciPy Chapters 1-5 Curriculum Engine', () => {
  it('registers chapters 1 through 5 cleanly in order with starter Python labs', () => {
    expect(SCIPY_CHAPTER_CONTENT).toHaveLength(5);
    SCIPY_CHAPTER_CONTENT.forEach((ch, idx) => {
      expect(ch.order).toBe(idx + 1);
      expect(ch.id).toBe(`scipy-0${idx + 1}`);
      expect(ch.starterLabCode.trim().length).toBeGreaterThan(20);
      expect(isSciPyChapterLive(ch.id)).toBe(true);
    });
    expect(isSciPyChapterLive('scipy-06')).toBe(false);
  });

  it('includes valid challenges and 3-tier hints in every live chapter', () => {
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

  it('resolves chapters by id or slug and falls back to Chapter 1', () => {
    expect(getSciPyChapter('optimizers').id).toBe('scipy-04');
    expect(getSciPyChapter('scipy-05').slug).toBe('sparse-data');
    expect(getSciPyChapter('non-existent').id).toBe('scipy-01');
  });
});
