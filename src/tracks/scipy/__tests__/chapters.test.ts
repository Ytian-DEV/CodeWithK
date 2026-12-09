import { describe, expect, it } from 'vitest';
import { checkTraceAnswer, evaluateFillBlanks } from '@/engine/challengeEvaluator';
import {
  FINAL_CAPSTONE_EXERCISES,
  getSciPyChapter,
  isSciPyChapterLive,
  SCIPY_CHAPTER_CONTENT,
} from '@/tracks/scipy';
import { SCIPY_BOSS_QUIZ } from '@/tracks/scipy/bossQuiz';

describe('SciPy Full 11-Chapter Curriculum, Exercise Suite & 25Q Boss Quiz', () => {
  it('registers all 11 chapters cleanly in order with starter Python labs', () => {
    expect(SCIPY_CHAPTER_CONTENT).toHaveLength(11);
    SCIPY_CHAPTER_CONTENT.forEach((ch, idx) => {
      const padded = String(idx + 1).padStart(2, '0');
      expect(ch.order).toBe(idx + 1);
      expect(ch.id).toBe(`scipy-${padded}`);
      expect(ch.starterLabCode.trim().length).toBeGreaterThan(20);
      expect(isSciPyChapterLive(ch.id)).toBe(true);
    });
  });

  it('includes programming, output tracing, fill-in-the-blank, and hints in every chapter', () => {
    const challengeIds = new Set<string>();

    for (const chapter of SCIPY_CHAPTER_CONTENT) {
      const challenges = chapter.blocks
        .filter((b): b is Extract<typeof b, { type: 'challenge' }> => b.type === 'challenge')
        .map((b) => b.challenge);

      expect(challenges.length).toBeGreaterThanOrEqual(5);
      expect(challenges.some((c) => c.kind === 'code')).toBe(true);
      expect(challenges.some((c) => c.kind === 'trace')).toBe(true);
      expect(challenges.some((c) => c.kind === 'fill-blank')).toBe(true);

      for (const c of challenges) {
        expect(challengeIds.has(c.id)).toBe(false);
        challengeIds.add(c.id);
        expect(c.hints).toHaveLength(3);
        expect(c.xpReward).toBeGreaterThan(0);

        if (c.kind === 'mcq') {
          expect(c.options && c.options.length).toBeGreaterThanOrEqual(3);
          expect(c.correctOptionIndex).toBeGreaterThanOrEqual(0);
          expect(c.correctOptionIndex).toBeLessThan(c.options!.length);
        } else if (c.kind === 'code') {
          expect(c.starterCode?.length).toBeGreaterThan(10);
          expect(c.verifyCode?.length).toBeGreaterThan(10);
        } else if (c.kind === 'trace') {
          expect(c.codeSnippet?.length).toBeGreaterThan(10);
          expect(c.expectedOutputs && c.expectedOutputs.length).toBeGreaterThan(0);
        } else {
          expect(c.codeTemplate?.length).toBeGreaterThan(10);
          expect(c.blanks && c.blanks.length).toBeGreaterThan(0);
          c.blanks!.forEach((b, idx) => {
            expect(c.codeTemplate).toContain(`{{${idx}}}`);
            expect(b.accepted.length).toBeGreaterThan(0);
          });
        }
      }
    }
  });

  it('provides 12 unique cumulative Final Mastery Practice exercises spanning trace, fill-blank, and code', () => {
    expect(FINAL_CAPSTONE_EXERCISES).toHaveLength(12);
    expect(FINAL_CAPSTONE_EXERCISES.filter((e) => e.section === 'trace')).toHaveLength(4);
    expect(FINAL_CAPSTONE_EXERCISES.filter((e) => e.section === 'fill-blank')).toHaveLength(4);
    expect(FINAL_CAPSTONE_EXERCISES.filter((e) => e.section === 'code')).toHaveLength(4);

    const chapterChallengeIds = new Set(
      SCIPY_CHAPTER_CONTENT.flatMap((ch) =>
        ch.blocks
          .filter((b): b is Extract<typeof b, { type: 'challenge' }> => b.type === 'challenge')
          .map((b) => b.challenge.id),
      ),
    );
    const capstoneIds = new Set<string>();

    for (const item of FINAL_CAPSTONE_EXERCISES) {
      expect(capstoneIds.has(item.id)).toBe(false);
      expect(chapterChallengeIds.has(item.id)).toBe(false);
      capstoneIds.add(item.id);
      expect(item.challenge.hints).toHaveLength(3);
    }
  });

  it('provides 25 unique Boss Quiz questions spanning all 11 SciPy chapters', () => {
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

    expect(coveredChapters.size).toBe(11);
  });

  it('evaluates output tracing and fill-in-the-blank submissions reliably', () => {
    expect(checkTraceAnswer(' 24.0 \r\n 10 ', ['24.0\n10'])).toBe(true);
    expect(checkTraceAnswer('24\n9', ['24.0\n10'])).toBe(false);

    const blankRes = evaluateFillBlanks(
      [' minimize ', '"BFGS"', 'success'],
      [
        { accepted: ['minimize'] },
        { accepted: ["'BFGS'"] },
        { accepted: ['success'] },
      ],
    );
    expect(blankRes.allPassed).toBe(true);
    expect(blankRes.results).toEqual([true, true, true]);
  });

  it('resolves chapters by id or slug including Chapter 11 User Guide', () => {
    expect(getSciPyChapter('optimizers').id).toBe('scipy-04');
    expect(getSciPyChapter('scipy-10').slug).toBe('significance-tests');
    expect(getSciPyChapter('user-guide').id).toBe('scipy-11');
    expect(getSciPyChapter('scipy-11').slug).toBe('user-guide');
    expect(getSciPyChapter('non-existent').id).toBe('scipy-01');
  });
});
