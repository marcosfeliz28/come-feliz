/// <reference types="jest" />
import { LOCAL_FOODS } from '../../data/foods-latam';
import { addDays, daysBetween, fromDateKey, isValidDateKey, lastNDays, toDateKey } from '../dates';
import {
  bmr,
  calculateGoals,
  highProteinGrams,
  MAX_PROTEIN_G,
  macroEnergyShare,
  macroPercents,
  nutrientsForGrams,
  per100gFromTotals,
  proteinCap,
  proteinCeilingApplies,
  sumTotals,
  targetCalories,
} from '../nutrition';
import { mapOffNutrients, mapOffProduct } from '../openfoodfacts';
import { matchScore, normalizeText, searchLocalFoods } from '../search';
import { buildSummary, whatsappUrl, type SummaryLabels } from '../summary';
import { canUseAiPhotos, coachTimeActive, coachUntilFrom, hasFeature, maxTier, resolveTier, tierFromEntitlements } from '../access';
import type { Profile } from '../types';
import { calculatedGoalsProblem, GOAL_LIMITS, goalOutOfRange, sanitizeGoals } from '../validate';
import { cmToFtIn, displayWeight, ftInToCm, inputWeightToKg, kgToLb, parseDecimal } from '../units';

const NOW = new Date(2026, 8, 30, 12, 0, 0);

const profile: Profile = {
  sex: 'male',
  birthYear: 1990,
  heightCm: 175,
  weightKg: 80,
  activity: 'moderate',
  goal: 'lose',
  weeklyRateKg: 0.5,
  units: 'imperial',
};

describe('dates', () => {
  it('formats and parses local date keys', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(toDateKey(fromDateKey('2026-02-28'))).toBe('2026-02-28');
  });
  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(daysBetween('2026-09-24', '2026-09-30')).toBe(6);
  });
  it('lists the last N days oldest first', () => {
    expect(lastNDays('2026-09-30', 3)).toEqual(['2026-09-28', '2026-09-29', '2026-09-30']);
  });
  it('validates keys', () => {
    expect(isValidDateKey('2026-02-30')).toBe(false);
    expect(isValidDateKey('2026-02-28')).toBe(true);
  });
});

describe('nutrition', () => {
  it('computes BMR with Mifflin-St Jeor', () => {
    // 10*80 + 6.25*175 - 5*36 + 5 = 1718.75
    expect(bmr(profile, NOW)).toBeCloseTo(1718.75);
    expect(bmr({ ...profile, sex: 'female' }, NOW)).toBeCloseTo(1552.75);
  });
  it('applies activity and goal', () => {
    const maintain = targetCalories({ ...profile, goal: 'maintain' }, NOW);
    const lose = targetCalories(profile, NOW);
    const gain = targetCalories({ ...profile, goal: 'gain', weeklyRateKg: 0.25 }, NOW);
    expect(maintain).toBe(2660); // 1718.75 * 1.55 = 2664 → rounded to 10
    expect(lose).toBe(2110); // − 550/day
    expect(gain).toBeGreaterThan(maintain);
  });
  it('never goes below the safe minimum', () => {
    const tiny: Profile = { ...profile, sex: 'female', weightKg: 45, heightCm: 150, activity: 'sedentary', weeklyRateKg: 0.75 };
    expect(targetCalories(tiny, NOW)).toBe(1200);
  });
  it('builds consistent macro goals', () => {
    for (const macroStyle of ['high_protein', 'balanced'] as const) {
      const g = calculateGoals({ ...profile, macroStyle }, NOW);
      const macroKcal = g.protein * 4 + g.carbs * 4 + g.fat * 9;
      expect(Math.abs(macroKcal - g.kcal)).toBeLessThan(20);
      expect(g.waterMl).toBe(2800);
      expect(g.custom).toBe(false);
    }
  });
  it('by default (owner, 9 Dec 2026): protein at 40 % of calories (35–45 %), carbohydrates 25 %, fat 35 %', () => {
    const cases: Profile[] = [
      { ...profile, weightKg: 95, heightCm: 178, birthYear: 1985, activity: 'sedentary' },
      { ...profile, weightKg: 95, heightCm: 178, birthYear: 1985 },
      { ...profile, sex: 'female', weightKg: 62, heightCm: 160, activity: 'light' },
      { ...profile, weightKg: 120, activity: 'light', weeklyRateKg: 0.75 },
    ];
    // 95 kg, 178 cm, moderate (BMI 30): with 40 % the ceiling on lean mass no longer acts (it did at 50 %); fat at most 35 %.
    expect(proteinCeilingApplies(cases[1], NOW)).toBe(false);
    expect(macroEnergyShare(calculateGoals(cases[1], NOW)).fat).toBeLessThanOrEqual(0.351);
    for (const p of cases) {
      if (proteinCeilingApplies(p, NOW)) continue;
      const g = calculateGoals(p, NOW); // no macroStyle saved → high protein
      const share = macroEnergyShare(g);
      expect(share.protein).toBeGreaterThanOrEqual(0.395);
      expect(share.protein).toBeLessThanOrEqual(0.405);
      expect(share.carbs).toBeGreaterThanOrEqual(0.245);
      expect(share.carbs).toBeLessThanOrEqual(0.255);
      expect(share.fat).toBeLessThanOrEqual(0.351);
      expect(macroPercents(g)).toEqual({ protein: 40, carbs: 25, fat: 35 });
      expect(g.protein).toBeGreaterThan(g.carbs);
    }
    // 95 kg, sedentary, losing 0.5 kg a week: 1,690 kcal → 169 g protein, 106 g carbohydrates, 66 g fat.
    expect(calculateGoals(cases[0], NOW)).toMatchObject({ kcal: 1690, protein: 169, carbs: 106, fat: 66 });
  });
  it('never more than 3.75 g of protein per kg of lean mass nor 3 g per kg of weight: the freed calories go to carbohydrates (fat is already at its 35 % maximum)', () => {
    const active: Profile = { ...profile, goal: 'maintain', weeklyRateKg: 0, activity: 'active' };
    const g = calculateGoals(active, NOW);
    expect(g.protein).toBe(230); // 40 % would be 296 g; 3.75 g × 61.3 kg of estimated lean mass (80 kg, 175 cm, 36 years)
    expect(proteinCeilingApplies(active, NOW)).toBe(true);
    const share = macroEnergyShare(g);
    expect(share.carbs).toBeGreaterThanOrEqual(0.2);
    expect(share.fat).toBeLessThanOrEqual(0.351); // point 72: fat never above 35 %, carbohydrates take the rest
    // The resolution's example: 60 kg and 2,400 kcal → 180 g protein (30 %), not 40 %: a very lean person, so 3 g per kg of
    // total weight (180 g) binds before 3.75 g per kg of lean mass (193 g).
    const light: Profile = { ...profile, weightKg: 60, heightCm: 175, birthYear: 1996, goal: 'maintain', weeklyRateKg: 0, activity: 'moderate' };
    const l = calculateGoals(light, NOW);
    // Point 72: fat stops at 35 % (93 g); carbohydrates take the rest.
    expect(l).toMatchObject({ kcal: 2400, protein: 180, carbs: 211, fat: 93 });
    expect(macroPercents(l)).toEqual({ protein: 30, carbs: 35, fat: 35 });
    expect(proteinCeilingApplies({ ...profile, weightKg: 95, activity: 'sedentary' }, NOW)).toBe(false);
  });
  describe('D05: the 500 g protein maximum is the app\'s storage limit, not a clinical one', () => {
    it('comes from GOAL_LIMITS (storage, editing and backups), and the formula stops at the same value', () => {
      expect(MAX_PROTEIN_G).toBe(GOAL_LIMITS.protein.max);
    });

    it('just below, at and just above the limit (4,990 / 5,000 / 5,010 kcal, 200 kg)', () => {
      // 40 % of the calories in protein: 499, 500 and 501 g wanted; 3.75 g/kg of lean mass allows 750 g.
      expect(highProteinGrams(4990, 200)).toEqual({ protein: 499, wanted: 499, cap: null });
      expect(highProteinGrams(5000, 200)).toEqual({ protein: 500, wanted: 500, cap: null });
      expect(highProteinGrams(5010, 200)).toEqual({ protein: 500, wanted: 501, cap: 'app_max' });
    });

    it('the per-kg ceiling binds first for lighter people; when both land on 500 g, the app maximum is the one named', () => {
      expect(highProteinGrams(5010, 128)).toEqual({ protein: 480, wanted: 501, cap: 'per_kg' }); // 3.75 g × 128 kg of lean mass
      expect(highProteinGrams(5010, 133.4)).toEqual({ protein: 500, wanted: 501, cap: 'app_max' }); // 500.25 → 500
      expect(highProteinGrams(5010, 134)).toEqual({ protein: 500, wanted: 501, cap: 'app_max' }); // 502.5
      // The ceiling on total weight (3 g/kg) also counts: 160 kg of lean mass but 160 kg of weight → 480 g.
      expect(highProteinGrams(5010, 160, 160)).toEqual({ protein: 480, wanted: 501, cap: 'per_kg' });
    });

    it('stored, edited and restored goals: 499 and 500 g are accepted, 501 g is refused', () => {
      const goals = { kcal: 4000, protein: 500, carbs: 260, fat: 120, waterMl: 4500, custom: true };
      expect(goalOutOfRange({ ...goals, protein: 499 })).toBeNull();
      expect(goalOutOfRange(goals)).toBeNull();
      expect(goalOutOfRange({ ...goals, protein: 501 })).toBe('protein');
      expect(sanitizeGoals({ ...goals, protein: 501 })).toBeNull();
      expect(sanitizeGoals(goals)).toMatchObject({ protein: 500 });
    });

    it('a real profile that reaches it: the goal stays at 500 g, can be saved, and the app names the reason', () => {
      // 190 kg and 250 cm (BMI 30.4): protein is calculated on about 140 kg of estimated lean mass, and 3.75 g/kg is still above 500 g.
      const big: Profile = { ...profile, sex: 'male', birthYear: 2000, heightCm: 250, weightKg: 190, activity: 'very_active', goal: 'gain', weeklyRateKg: 0.5, macroStyle: 'high_protein' };
      const g = calculateGoals(big, NOW);
      expect(g.kcal).toBeGreaterThan(4008);
      expect(g.protein).toBe(500);
      expect(proteinCap(big, NOW)).toBe('app_max');
      expect(proteinCeilingApplies(big, NOW)).toBe(true);
      expect(calculatedGoalsProblem(big, NOW)).toBeNull();
      // The freed calories go to carbohydrates (fat is already at 35 %); the split still adds up.
      expect(Math.abs(g.protein * 4 + g.carbs * 4 + g.fat * 9 - g.kcal)).toBeLessThanOrEqual(10);
      // Balanced split: no ceiling message.
      expect(proteinCap({ ...big, macroStyle: 'balanced' }, NOW)).toBeNull();
    });
  });

  it('every valid profile gives finite, non-negative goals whose split adds up to the calories', () => {
    const sexes = ['male', 'female'] as const;
    const activities = ['sedentary', 'light', 'moderate', 'active', 'very_active'] as const;
    const goals = [['lose', 0.75], ['maintain', 0], ['gain', 0.5]] as const;
    for (const sex of sexes)
      for (const activity of activities)
        for (const [goal, rate] of goals)
          for (const weightKg of [30, 45, 70, 110, 180, 300])
            for (const heightCm of [100, 150, 175, 250])
              for (const birthYear of [1926, 1980, 2008])
                for (const macroStyle of ['high_protein', 'balanced'] as const) {
                  const g = calculateGoals({ ...profile, sex, activity, goal, weeklyRateKg: rate, weightKg, heightCm, birthYear, macroStyle }, NOW);
                  for (const v of [g.kcal, g.protein, g.carbs, g.fat]) {
                    expect(Number.isFinite(v)).toBe(true);
                    expect(v).toBeGreaterThanOrEqual(0);
                  }
                  expect(Math.abs(g.protein * 4 + g.carbs * 4 + g.fat * 9 - g.kcal)).toBeLessThanOrEqual(10);
                  // With the default split, anyone whose calories are within the app's range can finish
                  // onboarding: protein stops at 500 g (it used to block people of about 167 kg and more).
                  if (macroStyle === 'high_protein' && g.kcal >= 800 && g.kcal <= 7500) expect(goalOutOfRange(g)).toBeNull();
                }
  });
  it('balanced: protein 2 g/kg of lean mass (never above 1.6 g/kg of weight), fat at 27 % and carbohydrates for the rest', () => {
    const g = calculateGoals({ ...profile, macroStyle: 'balanced' }, NOW);
    expect(g).toMatchObject({ kcal: 2110, protein: 123, fat: 63, carbs: 263 }); // 2 g × 61.3 kg of estimated lean mass
    // A very lean person: 1.6 g per kg of weight binds first (60 kg, 190 cm, 20 years → 96 g, not 2 g × 55 kg = 110 g).
    expect(calculateGoals({ ...profile, macroStyle: 'balanced', weightKg: 60, heightCm: 190, birthYear: 2006, goal: 'maintain', weeklyRateKg: 0 }, NOW).protein).toBe(96);
    const heavy: Profile = { ...profile, macroStyle: 'balanced', weightKg: 160, activity: 'sedentary', weeklyRateKg: 0.75 };
    const h = calculateGoals(heavy, NOW);
    expect(h.protein * 4).toBeLessThanOrEqual(h.kcal * 0.35 + 4);
  });
  it('scales nutrients and totals', () => {
    const n = nutrientsForGrams({ kcal: 130, protein: 2.7, carbs: 28, fat: 0.3 }, 150);
    expect(n.kcal).toBeCloseTo(195);
    const total = sumTotals([n, n]);
    expect(total.carbs).toBeCloseTo(84);
    expect(per100gFromTotals(total, 300).kcal).toBeCloseTo(130);
    const share = macroEnergyShare({ kcal: 0, protein: 25, carbs: 50, fat: 0 });
    expect(share.carbs).toBeCloseTo(2 / 3);
  });
});

describe('units', () => {
  it('converts weight and height', () => {
    expect(kgToLb(1)).toBeCloseTo(2.2046);
    expect(displayWeight(80, 'imperial')).toBe(176.4);
    expect(inputWeightToKg(176.4, 'imperial')).toBeCloseTo(80, 1);
    expect(cmToFtIn(175)).toEqual({ ft: 5, inches: 9 });
    expect(ftInToCm(5, 9)).toBeCloseTo(175.26);
  });
  it('parses decimals with comma or dot', () => {
    expect(parseDecimal('1,5')).toBe(1.5);
    expect(parseDecimal(' 2.25 ')).toBe(2.25);
    expect(parseDecimal('.5')).toBe(0.5);
    expect(parseDecimal('abc')).toBeNaN();
    expect(parseDecimal('')).toBeNaN();
    expect(parseDecimal('1.2.3')).toBeNaN();
  });
});

describe('tiers', () => {
  it('V12: photos left from packs or Coach months stay usable without Plus/Coach', () => {
    expect(canUseAiPhotos('plus', 0)).toBe(true);
    expect(canUseAiPhotos('coach', null)).toBe(true);
    // A Coach month ended (tier back to basic/free) with 12 photos left.
    expect(canUseAiPhotos('basic', 12)).toBe(true);
    expect(canUseAiPhotos('free', 1)).toBe(true);
    expect(canUseAiPhotos('basic', 0)).toBe(false);
    expect(canUseAiPhotos('free', null)).toBe(false);
    expect(canUseAiPhotos('free', undefined)).toBe(false);
  });

  it('orders features by tier', () => {
    expect(hasFeature('free', 'noAds')).toBe(false);
    expect(hasFeature('basic', 'advancedStats')).toBe(true);
    expect(hasFeature('basic', 'aiPhoto')).toBe(false);
    expect(hasFeature('plus', 'aiPhoto')).toBe(true);
    expect(hasFeature('plus', 'coachAccess')).toBe(false);
    expect(hasFeature('coach', 'coachAccess')).toBe(true);
    expect(maxTier('basic', 'free', 'plus')).toBe('plus');
  });
  it('maps RevenueCat entitlements', () => {
    expect(tierFromEntitlements([])).toBe('free');
    expect(tierFromEntitlements(['basic'])).toBe('basic');
    expect(tierFromEntitlements(['basic', 'plus'])).toBe('plus');
    expect(tierFromEntitlements(['coach'])).toBe('coach');
  });
  it('adds coach access only while the Coach months last', () => {
    const active = '2026-12-31T23:59:59.000Z';
    const expired = '2026-09-01T00:00:00.000Z';
    expect(coachTimeActive(active, NOW)).toBe(true);
    expect(resolveTier('basic', active, NOW)).toBe('coach');
    expect(resolveTier('plus', expired, NOW)).toBe('plus');
    expect(resolveTier('free', null, NOW)).toBe('free');
    expect(coachTimeActive('nope', NOW)).toBe(false);
  });
  it('stacks Coach months from store purchases', () => {
    const day = 86_400_000;
    const buy = (productIdentifier: string, date: string) => ({ productIdentifier, purchaseDate: date });
    expect(coachUntilFrom([], 'coach_1m')).toBeNull();
    // One month: 30 days from the purchase.
    expect(coachUntilFrom([buy('coach_1m', '2026-09-01T00:00:00.000Z')], 'coach_1m')).toBe(
      new Date(Date.parse('2026-09-01T00:00:00.000Z') + 30 * day).toISOString(),
    );
    // Two codes redeemed the same week add up (60 days from the first), other products are ignored.
    const until = coachUntilFrom(
      [buy('coach_1m', '2026-09-05T00:00:00.000Z'), buy('fotos_100', '2026-09-02T00:00:00.000Z'), buy('coach_1m', '2026-09-01T00:00:00.000Z')],
      'coach_1m',
    );
    expect(until).toBe(new Date(Date.parse('2026-09-01T00:00:00.000Z') + 60 * day).toISOString());
    // A month bought after the previous one ended starts again from its own date.
    expect(
      coachUntilFrom([buy('coach_1m', '2026-01-01T00:00:00.000Z'), buy('coach_1m', '2026-06-01T00:00:00.000Z'), buy('coach_1m', 'garbage')], 'coach_1m'),
    ).toBe(new Date(Date.parse('2026-06-01T00:00:00.000Z') + 30 * day).toISOString());
  });
});

describe('search', () => {
  it('normalizes accents and punctuation', () => {
    expect(normalizeText('  Plátano   MADURO! ')).toBe('platano maduro');
    expect(normalizeText('Habichuelas-rojas')).toBe('habichuelas rojas');
  });
  it('requires every word and ranks prefixes higher', () => {
    expect(matchScore('arroz pollo', 'Arroz con pollo')).toBeGreaterThan(0);
    expect(matchScore('arroz pescado', 'Arroz con pollo')).toBe(0);
    expect(matchScore('arroz', 'Arroz blanco')).toBeGreaterThan(matchScore('arroz', 'Moro de arroz'));
  });
  it('finds Dominican dishes in both languages and by alias', () => {
    expect(searchLocalFoods(LOCAL_FOODS, 'mangu', 'es')[0].key).toBe('local:do-mangu');
    expect(searchLocalFoods(LOCAL_FOODS, 'plantain', 'en').length).toBeGreaterThan(0);
    const beans = searchLocalFoods(LOCAL_FOODS, 'habichuelas', 'es');
    expect(beans.length).toBeGreaterThan(2);
    const item = beans[0];
    expect(item.servings[item.servings.length - 1]).toEqual({ label: '100 g', grams: 100 });
  });
});

describe('open food facts', () => {
  it('maps nutrients, converting kJ and sodium', () => {
    const n = mapOffNutrients({ 'energy-kj_100g': 418.4, proteins_100g: 3, sodium_100g: 0.2 });
    expect(n?.kcal).toBeCloseTo(100);
    expect(n?.sodium).toBeCloseTo(200);
    expect(n).toMatchObject({ protein: 3, carbs: 0, fat: 0 });
    expect(mapOffNutrients({ proteins_100g: 3 })).toBeNull();
  });
  it('maps a product with serving size', () => {
    const item = mapOffProduct(
      {
        code: '7461234567890',
        product_name: 'Galletas',
        product_name_es: 'Galletas de soda',
        brands: 'Marca X, Otra',
        serving_quantity: '26',
        serving_size: '1 paquete (26 g)',
        nutriments: { 'energy-kcal_100g': 440, proteins_100g: 9, carbohydrates_100g: 70, fat_100g: 14 },
      },
      'es',
      '1 porción',
    );
    expect(item).not.toBeNull();
    expect(item!.key).toBe('off:7461234567890');
    expect(item!.name).toBe('Galletas de soda');
    expect(item!.brand).toBe('Marca X');
    expect(item!.servings[0]).toEqual({ label: '1 porción (1 paquete (26 g))', grams: 26 });
    expect(mapOffProduct({ code: '1', product_name: 'Sin datos' }, 'es', 'x')).toBeNull();
  });
});

describe('summary', () => {
  const labels: SummaryLabels = {
    title: (name, from, to) => `Resumen de ${name ?? 'mí'} (${from} – ${to})`,
    avgCalories: 'Calorías promedio',
    goal: 'meta',
    protein: 'Proteína',
    carbs: 'Carbohidratos',
    fat: 'Grasa',
    daysLogged: 'Días registrados',
    water: 'Agua',
    weight: 'Peso',
    noWeight: 'sin registro',
    footer: 'Enviado desde Come Feliz',
    formatDate: (k) => k.slice(5),
    formatNumber: (n, d = 0) => n.toFixed(d),
  };
  it('averages logged days only and reports weight change', () => {
    const text = buildSummary(
      {
        name: 'Ana',
        days: [
          { date: '2026-09-28', kcal: 1800, protein: 100, carbs: 200, fat: 60 },
          { date: '2026-09-29', kcal: 2000, protein: 120, carbs: 220, fat: 70 },
        ],
        periodDays: 7,
        from: '2026-09-24',
        to: '2026-09-30',
        goals: { kcal: 1900, protein: 130, carbs: 200, fat: 60, waterMl: 2500, custom: false },
        water: [{ date: '2026-09-28', ml: 2000 }],
        weights: [
          { date: '2026-09-24', kg: 80 },
          { date: '2026-09-30', kg: 79 },
        ],
        units: 'metric',
      },
      labels,
    );
    expect(text).toContain('Resumen de Ana (09-24 – 09-30)');
    expect(text).toContain('1900 kcal (meta 1900)');
    expect(text).toContain('Días registrados: 2/7');
    expect(text).toContain('Agua: 2.0 L');
    expect(text).toContain('Peso: 79.0 kg (−1.0 kg)');
  });
  it('leaves out what the person chose not to share (COA02)', () => {
    const input = {
      name: 'Ana',
      days: [{ date: '2026-09-28', kcal: 1800, protein: 100, carbs: 200, fat: 60 }],
      periodDays: 7,
      from: '2026-09-24',
      to: '2026-09-30',
      goals: { kcal: 1900, protein: 130, carbs: 200, fat: 60, waterMl: 2500, custom: false },
      water: [{ date: '2026-09-28', ml: 2000 }],
      weights: [{ date: '2026-09-30', kg: 79 }],
      units: 'metric' as const,
    };
    const minimal = buildSummary({ ...input, include: { name: false, dates: false, nutrition: false, water: false, weight: false } }, labels);
    expect(minimal).toContain('Resumen de mí (undefined – undefined)');
    expect(minimal).not.toMatch(/Ana|kcal|Proteína|Agua|Peso|09-24/);
    expect(minimal).toContain('Días registrados: 1/7');
    const noWeight = buildSummary({ ...input, include: { weight: false } }, labels);
    expect(noWeight).not.toContain('Peso');
    expect(noWeight).toContain('Ana');
    expect(noWeight).toContain('1800 kcal');
  });
  it('builds WhatsApp links', () => {
    expect(whatsappUrl('18296101655', 'Hola & adiós')).toBe('https://wa.me/18296101655?text=Hola%20%26%20adi%C3%B3s');
  });
});
