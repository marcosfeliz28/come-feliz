/*
 * UI audit of 8 Dec 2026 (D1): in feet and inches the two height fields said «Altura» twice; each now names its unit.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../../i18n';
import { Field, Segmented } from '../../ui';
import { MacrosSimple } from '../MacrosSimple';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

it.each(['es', 'en'] as const)('the feet and inches fields have different labels that name their unit (%s)', async (lang) => {
  await i18n.changeLanguage(lang);
  let renderer!: ReactTestRenderer;
  await act(async () => {
    renderer = create(<MacrosSimple baseProfile={null} initialGoals={null} onResult={jest.fn()} />);
  });
  try {
    const units = renderer.root.findAllByType(Segmented).find((item) => item.props.options[0].value === 'metric')!;
    await act(async () => units.props.onChange('imperial'));
    const labels = renderer.root.findAllByType(Field).map((f) => f.props.label as string);
    expect(labels).toContain(i18n.t('macrosArea.heightFeet'));
    expect(labels).toContain(i18n.t('macrosArea.heightInches'));
    expect(labels.filter((l) => l === i18n.t('macrosArea.height'))).toHaveLength(0);
    expect(i18n.t('macrosArea.heightFeet')).not.toBe(i18n.t('macrosArea.heightInches'));
  } finally {
    await act(async () => renderer.unmount());
    await i18n.changeLanguage('es');
  }
});
