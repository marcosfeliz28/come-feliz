/**
 * Optional body-fat % in «Sobre ti» (owner, 7 Dec 2026: protein «a su peso de músculo, no de grasa total»): the form keeps
 * a stored figure when another field changes, accepts 3–60 %, drops an empty field and refuses anything else.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import type { Profile } from '../../lib/types';
import { AboutYouFields, useProfileForm, type ProfileFormState } from '../ProfileForm';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));
jest.mock('@expo/vector-icons', () => {
  const { Text } = jest.requireActual('react-native');
  return { Ionicons: (props: { name: string }) => <Text>{props.name}</Text> };
});

const base: Profile = { sex: 'male', birthYear: 1990, heightCm: 180, weightKg: 80, activity: 'light', goal: 'maintain', weeklyRateKg: 0, units: 'metric', macroStyle: 'high_protein' };

const latest: { form?: ProfileFormState } = {};
function Harness({ initial, onForm }: { initial: Profile | null; onForm: (f: ProfileFormState) => void }) {
  const state = useProfileForm(initial);
  onForm(state);
  return <AboutYouFields form={state} />;
}
const form = new Proxy({} as ProfileFormState, { get: (_t, key) => latest.form![key as keyof ProfileFormState] });

function mount(initial: Profile | null): ReactTestRenderer {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(<Harness initial={initial} onForm={(f) => (latest.form = f)} />);
  });
  return r;
}

const texts = (r: ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);

beforeAll(async () => {
  await i18n.changeLanguage('es');
});

describe('profile: optional body-fat %', () => {
  it('shows the optional field with its short explanation', () => {
    const r = mount(base);
    expect(texts(r).join(' ')).toContain(i18n.t('profile.bodyFatHint'));
    expect(texts(r).join(' ')).toContain(`${i18n.t('profile.bodyFat')} (${i18n.t('common.optional')})`);
  });

  it('empty: the profile has no figure (the estimate stays)', () => {
    mount(base);
    expect(form.toProfile()).not.toHaveProperty('bodyFatPct');
  });

  it('a stored figure survives editing another field', () => {
    mount({ ...base, bodyFatPct: 22.5 });
    act(() => form.set('weight', '82'));
    expect(form.toProfile()).toMatchObject({ weightKg: 82, bodyFatPct: 22.5 });
  });

  it('accepts 3 to 60 % (comma or point), refuses the rest, and clearing it removes it', () => {
    mount(base);
    act(() => form.set('bodyFat', '18,5'));
    expect(form.toProfile()).toMatchObject({ bodyFatPct: 18.5 });
    for (const bad of ['2', '61', '.']) {
      act(() => form.set('bodyFat', bad));
      expect(form.errors.bodyFat).toBe('bodyFat');
      expect(form.toProfile()).toBeNull();
    }
    act(() => form.set('bodyFat', ''));
    expect(form.errors.bodyFat).toBeNull();
    expect(form.toProfile()).not.toHaveProperty('bodyFatPct');
  });

  it('the error message says the range', () => {
    const r = mount(base);
    act(() => {
      form.set('bodyFat', '70');
      form.setShowErrors(true);
    });
    expect(texts(r)).toContain(i18n.t('profile.bodyFatError', { min: 3, max: 60 }));
  });
});

describe('height: Perfil rounds it like Macros (QA encargo 52)', () => {
  it('cm and ft/in show one decimal, the same as the Macros form, and saving keeps the stored height', () => {
    const { initialMacrosDraft } = jest.requireActual<typeof import('../macros/guestMacros')>('../macros/guestMacros');
    const { roundMacrosDraft } = jest.requireActual<typeof import('../macros/macrosDraftDisplay')>('../macros/macrosDraftDisplay');
    for (const heightCm of [174.6, 162.6, 182.9, 180]) {
      for (const units of ['metric', 'imperial'] as const) {
        const p: Profile = { ...base, heightCm, units };
        mount(p);
        const macros = roundMacrosDraft(initialMacrosDraft(p));
        if (units === 'metric') expect(form.values.heightCm).toBe(macros.heightCm);
        else expect([form.values.heightFt, form.values.heightIn]).toEqual([macros.heightFt, macros.heightIn]);
        expect(Math.abs(form.toProfile()!.heightCm - heightCm)).toBeLessThanOrEqual(0.15);
      }
    }
    mount({ ...base, heightCm: 174.6 });
    expect(form.values.heightCm).toBe('174.6');
    expect(form.toProfile()!.heightCm).toBe(174.6);
  });
});
