/*
 * QA 59 N1: the Reto screens (guide, exercise, exercises) no longer draw the old «Come Feliz» bar with the arrow and the
 * profile: their top is the editorial «‹ Atrás» + brand bar of the other sub-screens, in light and dark alike.
 */
import { Text } from 'react-native';

import i18n from '../../i18n';
import { bothThemes } from '../../testSupport/themeOutline';
import { GalaxyScreen } from '../Galaxy';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), replace: jest.fn(), push: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
  Stack: { Screen: () => null },
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));

beforeAll(async () => {
  await i18n.changeLanguage('es');
});

it('has «Atrás» first and no profile button, the same in light and dark', async () => {
  const { light, dark } = await bothThemes(() => (
    <GalaxyScreen>
      <Text>contenido</Text>
    </GalaxyScreen>
  ));
  expect(light.controls[0]).toBe(`button:${i18n.t('common.back')}`);
  expect(light.controls).not.toContain(`button:${i18n.t('diary.openProfile')}`);
  expect(light.texts).toContain('contenido');
  expect(dark).toEqual(light);
});
