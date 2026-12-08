import { describe, expect, it } from 'vitest';
import { LocalDemoRepo } from '@/lib/dataRepo';

describe('LocalDemoRepo', () => {
  it('starts with clean zeroed user state instead of fabricated static data', async () => {
    const repo = new LocalDemoRepo();
    const bundle = await repo.loadUserBundle('demo-1', 'ada@codewithk.dev');

    expect(bundle.profile.id).toBe('demo-1');
    expect(bundle.profile.email).toBe('ada@codewithk.dev');
    expect(bundle.profile.displayName).toBe('Ada');
    expect(bundle.profile.totalXp).toBe(0);
    expect(bundle.profile.currentStreak).toBe(0);
    expect(bundle.lessonProgress).toEqual([]);
    expect(bundle.mistakes).toEqual([]);
    expect(bundle.certificates).toEqual([]);
    expect(bundle.badges).toEqual([]);
    expect(bundle.completedChallengeIds).toEqual([]);
    expect(bundle.quizAttempts).toEqual([]);
  });

  it('persists profile, study plan, idempotent challenge XP, and mistake resolution', async () => {
    const repo = new LocalDemoRepo();
    await repo.loadUserBundle('demo-2', 'linus@codewithk.dev');

    await repo.updateProfile('demo-2', {
      displayName: 'Linus Tester',
      onboardingCompleted: true,
      preferredView: 'deck',
    });

    await repo.saveStudyPlan('demo-2', {
      trackId: 'scipy',
      paceMode: '1w',
      targetDate: null,
      completedDays: [1, 2],
    });

    const toggledDay = await repo.toggleStudyDay('demo-2', 'scipy', 3);
    expect(toggledDay.studyPlan.completedDays).toEqual([1, 2, 3]);

    // Miss once -> queues mistake
    const failRes = await repo.recordChallengeAttempt('demo-2', {
      trackId: 'scipy',
      chapterId: 'scipy-04',
      chapterTitle: '04 SciPy Optimizers',
      challengeId: 'ch04-mcq',
      title: 'BFGS Local Minima',
      passed: false,
      xpReward: 25,
    });
    expect(failRes.xpAwarded).toBe(0);
    expect(failRes.bundle.mistakes.filter((m) => !m.resolved)).toHaveLength(1);

    // Pass -> resolves mistake, awards XP, unlocks bfgs-master
    const passRes = await repo.recordChallengeAttempt('demo-2', {
      trackId: 'scipy',
      chapterId: 'scipy-04',
      chapterTitle: '04 SciPy Optimizers',
      challengeId: 'ch04-mcq',
      title: 'BFGS Local Minima',
      passed: true,
      xpReward: 25,
    });
    expect(passRes.xpAwarded).toBe(25);
    expect(passRes.bundle.profile.totalXp).toBe(25);
    expect(passRes.bundle.mistakes.filter((m) => !m.resolved)).toHaveLength(0);
    expect(passRes.bundle.badges).toContain('bfgs-master');

    // Second pass -> idempotent (0 duplicate XP)
    const repeatRes = await repo.recordChallengeAttempt('demo-2', {
      trackId: 'scipy',
      chapterId: 'scipy-04',
      chapterTitle: '04 SciPy Optimizers',
      challengeId: 'ch04-mcq',
      title: 'BFGS Local Minima',
      passed: true,
      xpReward: 25,
    });
    expect(repeatRes.xpAwarded).toBe(0);
    expect(repeatRes.bundle.profile.totalXp).toBe(25);

    // Pyodide run -> unlocks first-script & increments activity runs
    const runRes = await repo.recordPyodideRun('demo-2');
    expect(runRes.bundle.badges).toContain('first-script');
    const today = new Date().toISOString().slice(0, 10);
    expect(runRes.bundle.activityLog[today]?.runs).toBe(1);

    // Toggle bookmark on and off
    const bmOn = await repo.toggleBookmark('demo-2', {
      trackId: 'scipy',
      chapterId: 'scipy-04',
      chapterTitle: 'SciPy Optimizers',
      blockId: 'chapter',
    });
    expect(bmOn.bookmarks).toHaveLength(1);
    const bmOff = await repo.toggleBookmark('demo-2', {
      trackId: 'scipy',
      chapterId: 'scipy-04',
      chapterTitle: 'SciPy Optimizers',
      blockId: 'chapter',
    });
    expect(bmOff.bookmarks).toHaveLength(0);
  });

  it('mints verifiable certificates on passing boss quiz attempts and keeps XP idempotent', async () => {
    const repo = new LocalDemoRepo();
    await repo.loadUserBundle('demo-quiz', 'grace@codewithk.dev');

    // Attempt below 80% -> does not pass or mint certificate
    const failQuiz = await repo.recordQuizAttempt('demo-quiz', {
      trackId: 'scipy',
      mode: 'untimed',
      score: 15,
      totalQuestions: 25,
      durationSec: 120,
    });
    expect(failQuiz.pct).toBe(60);
    expect(failQuiz.passed).toBe(false);
    expect(failQuiz.xpAwarded).toBe(0);
    expect(failQuiz.certificateMinted).toBeNull();
    expect(failQuiz.bundle.certificates).toHaveLength(0);

    // Attempt at 92% -> passes, awards +200 XP, unlocks boss-slayer, mints certificate
    const passQuiz = await repo.recordQuizAttempt('demo-quiz', {
      trackId: 'scipy',
      mode: 'timed',
      score: 23,
      totalQuestions: 25,
      durationSec: 640,
    });
    expect(passQuiz.pct).toBe(92);
    expect(passQuiz.passed).toBe(true);
    expect(passQuiz.xpAwarded).toBe(200);
    expect(passQuiz.bundle.badges).toContain('boss-slayer');
    expect(passQuiz.certificateMinted).not.toBeNull();

    const code = passQuiz.certificateMinted!.verificationCode;
    const verified = await repo.verifyCertificateByCode(code);
    expect(verified).not.toBeNull();
    expect(verified?.verificationCode).toBe(code);

    // Repeat passing quiz -> 0 duplicate XP & preserves existing certificate
    const repeatPass = await repo.recordQuizAttempt('demo-quiz', {
      trackId: 'scipy',
      mode: 'untimed',
      score: 25,
      totalQuestions: 25,
      durationSec: 400,
    });
    expect(repeatPass.xpAwarded).toBe(0);
    expect(repeatPass.certificateMinted).toBeNull();
    expect(repeatPass.bundle.quizBestPct).toBe(100);
  });

  it('returns null when verifying non-existent certificate codes', async () => {
    const repo = new LocalDemoRepo();
    const invalid = await repo.verifyCertificateByCode('CWK-SCIPY-NOTFOUND');
    expect(invalid).toBeNull();
  });
});
