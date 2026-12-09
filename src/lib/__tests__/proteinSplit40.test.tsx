/**
 * Owner decision of 9 Dec 2026 («decisión de Marcos», CLAUDE.md decision 6): «Alta en proteína» goes from 50 % to 40 % of the
 * calories (range 35–45 %). With carbohydrates at 23 % fat would be 37 %, above its 35 % maximum, so carbohydrates go up:
 * protein 40 %, carbohydrates 25 %, fat 35 %. The ceilings stay (3.75 g/kg of lean mass, 3 g/kg of weight, 500 g).
 * «Equilibrado» (≤ 1.6 g/kg of weight, ≤ 35 %) does not change. The person sees and chooses both in Perfil and the welcome.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { MacroStyleFields, useProfileForm, type ProfileFormState } from '../../components/ProfileForm';
import i18n from '../../i18n';
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { goalNotes } from '../goalNotes';
import {
  calculateGoals,
  HIGH_PROTEIN_SPLIT,
  isCurrentCalculation,
  leanBodyMassKg,
  macroPercents,
  MAX_FAT_SHARE,
  MAX_PROTEIN_G_PER_KG,
  MAX_PROTEIN_G_PER_KG_LEAN,
  proteinCap,
} from '../nutrition';
import type { Goals, Profile } from '../types';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));
jest.mock('@expo/vector-icons', () => {
  const { Text } = jest.requireActual('react-native');
  return { Ionicons: (props: { name: string }) => <Text>{props.name}</Text> };
});

const NOW = new Date('2026-12-09T12:00:00');
// 78 kg, 176 cm, 28 years, moderate activity: 2700 kcal to maintain; estimated lean mass 62 kg.
const P78: Profile = { sex: 'male', birthYear: 1998, heightCm: 176, weightKg: 78, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric', macroStyle: 'high_protein' };
const sums = (g: Goals) => g.protein * 4 + g.carbs * 4 + g.fat * 9;

describe('the new split constants', () => {
  it('protein 40 % (35–45 %), carbohydrates 25 %, fat the rest (35 %, its maximum)', () => {
    expect(HIGH_PROTEIN_SPLIT.protein).toEqual({ min: 0.35, max: 0.45, target: 0.4 });
    expect(HIGH_PROTEIN_SPLIT.carbs.target).toBe(0.25);
    expect(1 - HIGH_PROTEIN_SPLIT.protein.target - HIGH_PROTEIN_SPLIT.carbs.target).toBeCloseTo(MAX_FAT_SHARE, 10);
    // With his 23 % carbohydrates fat would be 37 %: above the 35 % maximum, so carbohydrates take the difference.
    expect(1 - 0.4 - 0.23).toBeGreaterThan(MAX_FAT_SHARE);
  });
});

describe('78 kg, both styles', () => {
  it('«Alta en proteína», sedentary (2090 kcal): exactly 40 / 25 / 35, no ceiling', () => {
    const p = { ...P78, activity: 'sedentary' as const };
    const g = calculateGoals(p, NOW);
    expect(g).toMatchObject({ kcal: 2090, protein: 209, carbs: 131, fat: 81 });
    expect(macroPercents(g)).toEqual({ protein: 40, carbs: 25, fat: 35 });
    expect(proteinCap(p, NOW)).toBeNull();
  });

  it('«Alta en proteína», losing 0.5 kg a week (2150 kcal): exactly 40 / 25 / 35', () => {
    const g = calculateGoals({ ...P78, goal: 'lose', weeklyRateKg: 0.5 }, NOW);
    expect(g).toMatchObject({ kcal: 2150, protein: 215, carbs: 134, fat: 84 });
    expect(macroPercents(g)).toEqual({ protein: 40, carbs: 25, fat: 35 });
  });

  it('«Alta en proteína», moderate (2700 kcal): 40 % would be 270 g, the lean-mass ceiling keeps 233 g; carbohydrates take the rest', () => {
    const g = calculateGoals(P78, NOW);
    expect(g).toMatchObject({ kcal: 2700, protein: 233, carbs: 206, fat: 105 });
    expect(macroPercents(g)).toEqual({ protein: 34, carbs: 31, fat: 35 });
    expect(proteinCap(P78, NOW)).toBe('per_kg');
    expect(goalNotes(P78, NOW)).toContainEqual({ kind: 'proteinCeiling', protein: 34, carbs: 31, fat: 35 });
  });

  it('«Equilibrado» does not change: 124 g (≤ 1.6 g/kg, ≤ 35 %), fat 27 %, carbohydrates the rest', () => {
    const g = calculateGoals({ ...P78, macroStyle: 'balanced' }, NOW);
    expect(g).toMatchObject({ kcal: 2700, protein: 124, carbs: 369, fat: 81 });
    expect(g.protein).toBeLessThanOrEqual(78 * 1.6);
    expect(macroPercents(g)).toEqual({ protein: 18, carbs: 55, fat: 27 });
    expect(proteinCap({ ...P78, macroStyle: 'balanced' }, NOW)).toBeNull();
  });
});

describe('the ceilings still apply and the split always adds up', () => {
  it('3.75 g/kg of lean mass, 3 g/kg of weight (very lean person), fat never above 35 %, macros match the calories', () => {
    for (const weightKg of [50, 62, 78, 95, 130])
      for (const activity of ['sedentary', 'moderate', 'very_active'] as const)
        for (const [goal, weeklyRateKg] of [['lose', 0.5], ['maintain', 0], ['gain', 0.25]] as const)
          for (const bodyFatPct of [undefined, 5, 20, 35]) {
            const p: Profile = { ...P78, weightKg, activity, goal, weeklyRateKg, ...(bodyFatPct ? { bodyFatPct } : {}) };
            const g = calculateGoals(p, NOW);
            expect(g.protein).toBeLessThanOrEqual(Math.round(leanBodyMassKg(p, NOW) * MAX_PROTEIN_G_PER_KG_LEAN));
            expect(g.protein).toBeLessThanOrEqual(Math.round(weightKg * MAX_PROTEIN_G_PER_KG));
            expect(g.protein * 4).toBeLessThanOrEqual(g.kcal * 0.4 + 2);
            expect(g.fat * 9).toBeLessThanOrEqual(g.kcal * MAX_FAT_SHARE + 5);
            expect(Math.abs(sums(g) - g.kcal)).toBeLessThanOrEqual(10);
            const pc = macroPercents(g);
            expect(pc.protein + pc.carbs + pc.fat).toBe(100);
          }
  });

  it('a very lean person: 3 g per kg of weight binds before 3.75 g per kg of lean mass', () => {
    const p: Profile = { ...P78, bodyFatPct: 5, activity: 'very_active', goal: 'gain', weeklyRateKg: 0.5 };
    expect(calculateGoals(p, NOW).protein).toBe(78 * MAX_PROTEIN_G_PER_KG);
    expect(proteinCap(p, NOW)).toBe('per_kg');
  });
});

describe('existing goals are not overwritten', () => {
  it('hand-set goals are never «the current calculation», so nothing replaces them', () => {
    const custom: Goals = { kcal: 2700, protein: 300, carbs: 200, fat: 80, waterMl: 2750, custom: true };
    expect(isCurrentCalculation(custom, P78, NOW)).toBe(false);
  });

  it('auto goals saved with the old 50 % split stay as saved; the notes do not describe them with the new numbers', () => {
    // 78 kg sedentary under the former formula: 2090 kcal, 50 % would be 261 g, held by the lean-mass ceiling at 233 g.
    const p = { ...P78, activity: 'sedentary' as const };
    const old: Goals = { kcal: 2090, protein: 233, carbs: 136, fat: 68, waterMl: 2750, custom: false };
    expect(isCurrentCalculation(old, p, NOW)).toBe(false);
    expect(isCurrentCalculation(calculateGoals(p, NOW), p, NOW)).toBe(true);
    const notes = goalNotes(p, NOW, { calculated: isCurrentCalculation(old, p, NOW) });
    expect(notes.some((n) => n.kind === 'proteinCeiling' || n.kind === 'proteinAppMax')).toBe(false);
  });
});

describe('texts: both styles described with their numbers, in ES and EN', () => {
  it('names and short descriptions', () => {
    expect(es.profile.macroStyle).toEqual({ high_protein: 'Alta en proteína (método de Marcos)', balanced: 'Equilibrado (guías oficiales)' });
    expect(en.profile.macroStyle).toEqual({ high_protein: 'High protein (Marcos’s method)', balanced: 'Balanced (official guidelines)' });
    expect(es.profile.macroStyleDesc.high_protein).toMatch(/^40 % de las calorías en proteína, 25 % en carbohidratos y 35 % en grasa/);
    expect(en.profile.macroStyleDesc.high_protein).toMatch(/^40% of your calories from protein, 25% from carbohydrates and 35% from fat/);
    expect(es.profile.macroStyleDesc.balanced).toMatch(/^Proteína hasta 1,6 g por kilo de peso y nunca más del 35 % de las calorías/);
    expect(en.profile.macroStyleDesc.balanced).toMatch(/^Protein up to 1\.6 g per kg of body weight and never more than 35% of your calories/);
    expect(es.profile.macroStyleDesc.balanced).toContain('no una recomendación personal');
    expect(en.profile.macroStyleDesc.balanced).toContain('not personal advice');
    expect(es.onboarding.proteinCeiling).toContain('y no en el 40 %');
    expect(en.onboarding.proteinCeiling).toContain('instead of 40%');
    for (const text of [es.profile.macroStyleDesc, en.profile.macroStyleDesc, es.profile.macroStyle, en.profile.macroStyle].flatMap(Object.values)) {
      expect(text).not.toMatch(/50\s? ?%|45|55|mitad|half of|garantiz|guarantee/i);
    }
  });
});

describe('Perfil and the welcome: both options shown, the chosen one obvious', () => {
  const latest: { form?: ProfileFormState } = {};
  function Harness({ initial }: { initial: Profile | null }) {
    const state = useProfileForm(initial);
    latest.form = state;
    return <MacroStyleFields form={state} />;
  }
  // One entry per option: the outermost node that carries the radio role and the press handler.
  const radios = (r: ReactTestRenderer) => {
    const all = r.root.findAll((n) => n.props.accessibilityRole === 'radio' && typeof n.props.onPress === 'function');
    return all.filter((n, i) => all.findIndex((m) => m.props.onPress === n.props.onPress) === i);
  };
  const texts = (r: ReactTestRenderer) =>
    r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);

  it.each(['es', 'en'] as const)('%s: two radio options with title and description; choosing «Equilibrado» selects it', async (lng) => {
    await i18n.changeLanguage(lng);
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<Harness initial={P78} />);
    });
    const t = lng === 'es' ? es : en;
    const all = texts(r);
    for (const s of ['high_protein', 'balanced'] as const) {
      expect(all).toContain(t.profile.macroStyle[s]);
      expect(all).toContain(t.profile.macroStyleDesc[s]);
    }
    expect(radios(r).map((n) => n.props.accessibilityState.checked)).toEqual([true, false]);
    expect(all).toContain(t.profile.highProteinNote);
    act(() => radios(r)[1]!.props.onPress());
    expect(latest.form!.values.macroStyle).toBe('balanced');
    expect(radios(r).map((n) => n.props.accessibilityState.checked)).toEqual([false, true]);
    expect(texts(r)).not.toContain(t.profile.highProteinNote);
    act(() => r.unmount());
  });
});
