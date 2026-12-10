import { describe, expect, it } from 'vitest';
import {
  ACHIEVEMENT_BADGES,
  getTrackById,
  SCIPY_CHAPTERS,
  TRACK_REGISTRY,
} from '@/engine/trackRegistry';

describe('trackRegistry', () => {
  it('registers SciPy as the live launch track with 19 modules and 11 ordered chapters', () => {
    const scipy = getTrackById('scipy');
    expect(scipy).toBeDefined();
    expect(scipy?.status).toBe('live');
    expect(scipy?.moduleCount).toBe(19);
    expect(SCIPY_CHAPTERS).toHaveLength(11);
    expect(SCIPY_CHAPTERS.map((c) => c.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  it('includes planned tracks in the roadmap and returns undefined for unknown track IDs', () => {
    expect(TRACK_REGISTRY.length).toBeGreaterThanOrEqual(5);
    expect(TRACK_REGISTRY.some((t) => t.status === 'coming-soon')).toBe(true);
    expect(getTrackById('unknown-track-id')).toBeUndefined();
  });

  it('defines all four achievement medal IDs', () => {
    expect(ACHIEVEMENT_BADGES).toEqual([
      'first-script',
      'week-streak',
      'bfgs-master',
      'boss-slayer',
    ]);
  });
});
