import { exerciseThumb } from '../exerciseThumb';

describe('exerciseThumb', () => {
  it('returns thumbnail for known own exercise (puente-de-gluteos)', () => {
    const result = exerciseThumb('puente-de-gluteos');
    // Should return either videoThumbs or OWN_EXERCISE_STILLS
    expect(result).toBeDefined();
  });

  it('returns thumbnail for another known own exercise (sentadilla-goblet)', () => {
    const result = exerciseThumb('sentadilla-goblet');
    expect(result).toBeDefined();
  });

  it('returns undefined for unknown exercise', () => {
    const result = exerciseThumb('unknown-exercise-id');
    expect(result).toBeUndefined();
  });

  it('handles empty string', () => {
    const result = exerciseThumb('');
    expect(result).toBeUndefined();
  });
});