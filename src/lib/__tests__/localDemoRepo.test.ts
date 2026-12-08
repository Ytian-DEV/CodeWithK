import { describe, expect, it } from 'vitest';
import { LocalDemoRepo } from '@/lib/dataRepo';

describe('LocalDemoRepo', () => {
  it('seeds expected initial demo profile, progress, mistakes, and sample certificate', async () => {
    const repo = new LocalDemoRepo();
    const bundle = await repo.loadUserBundle('demo-1', 'ada@codewithk.dev');

    expect(bundle.profile.id).toBe('demo-1');
    expect(bundle.profile.email).toBe('ada@codewithk.dev');
    expect(bundle.profile.totalXp).toBe(1240);
    expect(bundle.profile.currentStreak).toBe(7);
    expect(bundle.lessonProgress.length).toBeGreaterThanOrEqual(6);
    expect(bundle.mistakes.length).toBeGreaterThanOrEqual(3);
    expect(bundle.certificates[0]?.verificationCode).toBe('CWK-SCIPY-8492A1');
  });

  it('persists profile and study plan updates across subsequent reads', async () => {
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
      completedDays: [1, 2, 3, 4],
    });

    const reloaded = await repo.loadUserBundle('demo-2', 'linus@codewithk.dev');
    expect(reloaded.profile.displayName).toBe('Linus Tester');
    expect(reloaded.profile.onboardingCompleted).toBe(true);
    expect(reloaded.profile.preferredView).toBe('deck');
    expect(reloaded.studyPlan.paceMode).toBe('1w');
    expect(reloaded.studyPlan.completedDays).toEqual([1, 2, 3, 4]);
  });

  it('verifies known certificate codes case-insensitively and returns null for unknown codes', async () => {
    const repo = new LocalDemoRepo();
    const valid = await repo.verifyCertificateByCode('cwk-scipy-8492a1');
    expect(valid).not.toBeNull();
    expect(valid?.trackId).toBe('scipy');

    const invalid = await repo.verifyCertificateByCode('CWK-DOES-NOT-EXIST');
    expect(invalid).toBeNull();
  });
});
