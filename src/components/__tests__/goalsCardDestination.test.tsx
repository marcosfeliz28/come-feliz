/*
 * QA encargo 51: Progreso › Metas said «Define tu próxima meta» / «Crear meta» (a new weight goal, by the words) but opens
 * Metas diarias (calories and macros). The card now says what it opens.
 */
import { Text } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import i18n from '../../i18n';
import { GoalsCard } from '../progresoEditorial';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));

describe('Progreso › Metas card', () => {
  it.each(['es', 'en'])('names Metas diarias, the screen its button opens (%s)', async (lang) => {
    await i18n.changeLanguage(lang);
    const onPress = jest.fn();
    let r!: ReactTestRenderer;
    act(() => {
      r = create(<GoalsCard onPress={onPress} />);
    });
    const words = r.root.findAllByType(Text).map((n) => [n.props.children].flat().join('')).join(' | ');
    expect(words).not.toMatch(/próxima meta|Crear meta|next goal|Create goal/);
    const button = r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function')[0];
    expect(button.props.accessibilityHint).toContain(i18n.t('settings.goals'));
    act(() => button.props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);
    act(() => r.unmount());
  });
});
