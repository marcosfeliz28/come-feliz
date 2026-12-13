import { navyBodyFat, bodyFatFromRows, missingForBodyFat, type BodyFatInput } from '../bodyFat';

describe('bodyFat', () => {
  describe('navyBodyFat', () => {
    it('returns null for invalid height', () => {
      const input: BodyFatInput = { sex: 'male', heightCm: 100, waistCm: 80, neckCm: 35 };
      expect(navyBodyFat(input)).toBeNull();
    });

    it('returns null for invalid waist', () => {
      const input: BodyFatInput = { sex: 'male', heightCm: 180, waistCm: 30, neckCm: 35 };
      expect(navyBodyFat(input)).toBeNull();
    });

    it('returns null for invalid neck', () => {
      const input: BodyFatInput = { sex: 'male', heightCm: 180, waistCm: 80, neckCm: 15 };
      expect(navyBodyFat(input)).toBeNull();
    });

    it('returns valid percentage for male', () => {
      const input: BodyFatInput = { sex: 'male', heightCm: 180, waistCm: 90, neckCm: 38 };
      const result = navyBodyFat(input);
      expect(result).not.toBeNull();
      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThanOrEqual(3);
      expect(result).toBeLessThanOrEqual(60);
    });

    it('returns valid percentage for female', () => {
      const input: BodyFatInput = { sex: 'female', heightCm: 165, waistCm: 80, neckCm: 32, hipCm: 95 };
      const result = navyBodyFat(input);
      expect(result).not.toBeNull();
      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThanOrEqual(3);
      expect(result).toBeLessThanOrEqual(60);
    });

    it('returns null for female without hip', () => {
      const input: BodyFatInput = { sex: 'female', heightCm: 165, waistCm: 80, neckCm: 32 };
      expect(navyBodyFat(input)).toBeNull();
    });

    it('returns null for invalid hip (female)', () => {
      const input: BodyFatInput = { sex: 'female', heightCm: 165, waistCm: 80, neckCm: 32, hipCm: 40 };
      expect(navyBodyFat(input)).toBeNull();
    });

    it('returns null when waist - neck <= 0 (male)', () => {
      const input: BodyFatInput = { sex: 'male', heightCm: 180, waistCm: 35, neckCm: 38 };
      expect(navyBodyFat(input)).toBeNull();
    });
  });

  describe('missingForBodyFat', () => {
    it('returns waist and neck for male with no measures', () => {
      const missing = missingForBodyFat('male', { waist: null, neck: null });
      expect(missing).toContain('waist');
      expect(missing).toContain('neck');
      expect(missing).not.toContain('hip');
    });

    it('returns only missing measures for male', () => {
      const missing = missingForBodyFat('male', { waist: 80, neck: null });
      expect(missing).toEqual(['neck']);
    });

    it('returns waist, neck, hip for female with no measures', () => {
      const missing = missingForBodyFat('female', { waist: null, neck: null, hip: null });
      expect(missing).toContain('waist');
      expect(missing).toContain('neck');
      expect(missing).toContain('hip');
    });

    it('returns only missing measures for female', () => {
      const missing = missingForBodyFat('female', { waist: 80, neck: 32, hip: null });
      expect(missing).toEqual(['hip']);
    });

    it('returns empty array when all measures present (male)', () => {
      const missing = missingForBodyFat('male', { waist: 80, neck: 38 });
      expect(missing).toEqual([]);
    });

    it('returns empty array when all measures present (female)', () => {
      const missing = missingForBodyFat('female', { waist: 80, neck: 32, hip: 95 });
      expect(missing).toEqual([]);
    });
  });

  describe('bodyFatFromRows', () => {
    it('returns null pct and missing when rows empty', () => {
      const result = bodyFatFromRows('male', 180, []);
      expect(result.pct).toBeNull();
      expect(result.missing).toContain('waist');
      expect(result.missing).toContain('neck');
    });

    it('uses latest measurement for each kind', () => {
      const rows = [
        { date: '2026-01-01', kind: 'waist', cm: 85 },
        { date: '2026-01-10', kind: 'waist', cm: 82 },
        { date: '2026-01-05', kind: 'neck', cm: 38 },
      ];
      const result = bodyFatFromRows('male', 180, rows);
      expect(result.missing).toEqual([]);
      // Should use waist=82 (latest) and neck=38
      expect(result.pct).not.toBeNull();
    });

    it('ignores non-body-fat kinds', () => {
      const rows = [
        { date: '2026-01-01', kind: 'weight', cm: 80 },
        { date: '2026-01-01', kind: 'waist', cm: 85 },
        { date: '2026-01-01', kind: 'neck', cm: 38 },
      ];
      const result = bodyFatFromRows('male', 180, rows);
      expect(result.missing).toEqual([]);
    });
  });
});