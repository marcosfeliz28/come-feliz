/*
 * Points 68 and 73 on screen: the Simple result shows the pace cap, high-protein and pregnancy notes, and «Bajar» is
 * disabled with a kind message when the BMI is under 18.5.
 */
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../../i18n';
import { Button, Field, OptionCard, Segmented } from '../../ui';
import { MacrosSimple } from '../MacrosSimple';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

const visibleText = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map(visibleText).join(''));

async function fill(renderer: ReactTestRenderer, values: { weight: string; height: string; goal: string; rate?: string }) {
  const field = (label: string) => renderer.root.findAllByType(Field).find((item) => item.props.label === label)!;
  const option = (title: string) => renderer.root.findAllByType(OptionCard).find((item) => item.props.title === title)!;
  const sex = renderer.root.findAllByType(Segmented).find((item) => item.props.options[0].value === 'female')!;
  await act(async () => {
    sex.props.onChange('female');
    field(i18n.t('macrosArea.birthYear')).props.onChangeText('1990');
    field(i18n.t('macrosArea.height')).props.onChangeText(values.height);
    field(i18n.t('macrosArea.weight')).props.onChangeText(values.weight);
    option(i18n.t('macrosArea.light')).props.onPress();
  });
  await act(async () => option(values.goal).props.onPress());
  if (values.rate !== undefined) await act(async () => field(i18n.t('macrosArea.weeklyRate')).props.onChangeText(values.rate!));
}

describe('Macros Simple safety notes', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('es');
  });

  it('a fast pace is capped and the result carries the cap, high-protein and pregnancy notes', async () => {
    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<MacrosSimple baseProfile={null} initialGoals={null} onResult={jest.fn()} />);
    });
    try {
      await fill(renderer, { weight: '70', height: '165', goal: i18n.t('macrosArea.lose'), rate: '1.5' });
      await act(async () => renderer.root.findAllByType(Button).find((b) => b.props.title === i18n.t('macrosArea.calculate'))!.props.onPress());
      const text = visibleText(renderer.root);
      // The test runtime may format numbers with «.» or «,»; the text is what matters.
      expect(text).toMatch(/Escribiste 1[.,]5 kg por semana\. Calculamos con 0[.,]7 kg/);
      // That pace also reaches the 1200 kcal minimum, so the real pace is shown too (point 67).
      expect(text).toMatch(/Aplicamos un mínimo de 1[.,]?200 kcal al día.*0[.,]65 kg por semana/);
      expect(text).toContain(i18n.t('profile.highProteinNote'));
      expect(text).toContain(i18n.t('goalNotes.pregnancy'));
    } finally {
      await act(async () => renderer.unmount());
    }
  });

  it('with a BMI under 18.5, «Bajar» is disabled and the screen says why', async () => {
    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<MacrosSimple baseProfile={null} initialGoals={null} onResult={jest.fn()} />);
    });
    try {
      await fill(renderer, { weight: '45', height: '170', goal: i18n.t('macrosArea.maintain') });
      const lose = renderer.root.findAllByType(OptionCard).find((item) => item.props.title === i18n.t('macrosArea.lose'))!;
      expect(lose.props.disabled).toBe(true);
      expect(visibleText(renderer.root)).toContain(i18n.t('macrosArea.underweightLose'));
    } finally {
      await act(async () => renderer.unmount());
    }
  });
});
