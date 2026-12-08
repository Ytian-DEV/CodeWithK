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

  it('returns null when verifying non-existent certificate codes', async () => {
    const repo = new LocalDemoRepo();
    const invalid = await repo.verifyCertificateByCode('CWK-SCIPY-8492A1');
    expect(invalid).toBeNull();
  });
});
