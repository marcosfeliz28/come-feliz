import { missingForBodyFat, navyBodyFat } from '../bodyFat';

describe('estimated body fat (Navy formula)', () => {
  it('gives whole percentages in the expected range', () => {
    // Reference values computed separately with the published formula (20.1 and 29.4).
    expect(navyBodyFat({ sex: 'male', heightCm: 178, waistCm: 90, neckCm: 38 })).toBe(20);
    expect(navyBodyFat({ sex: 'female', heightCm: 165, waistCm: 75, hipCm: 100, neckCm: 33 })).toBe(29);
  });
  it('refuses missing or impossible measures', () => {
    expect(navyBodyFat({ sex: 'female', heightCm: 165, waistCm: 75, neckCm: 33 })).toBeNull();
    expect(navyBodyFat({ sex: 'male', heightCm: 178, waistCm: 30, neckCm: 38 })).toBeNull();
    expect(navyBodyFat({ sex: 'male', heightCm: 90, waistCm: 90, neckCm: 38 })).toBeNull();
    expect(navyBodyFat({ sex: 'male', heightCm: 178, waistCm: 41, neckCm: 40 })).toBeNull();
  });
  it('says which measures are missing', () => {
    expect(missingForBodyFat('female', { waist: 70 })).toEqual(['neck', 'hip']);
    expect(missingForBodyFat('male', { waist: 80, neck: 38 })).toEqual([]);
  });
});
