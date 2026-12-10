/*
 * QA 59 N2: Ajustes opens like Progreso and Entrenar: the brand and «‹ Atrás» row on the page background, the title, and the
 * photo below it (not behind a floating «Atrás»). Light and dark show the same texts and controls.
 */
import { SettingsHero } from '../../components/ajustesEditorial';
import i18n from '../../i18n';
import { bothThemes } from '../../testSupport/themeOutline';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
  Stack: { Screen: () => null },
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 24, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

beforeAll(async () => {
  await i18n.changeLanguage('es');
});

it('with «Atrás»: back button, title and subtitle, the same in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <SettingsHero title="Ajustes" subtitle="Sub" />);
  expect(light.controls).toContain(`button:${i18n.t('common.back')}`);
  expect(light.texts).toEqual(expect.arrayContaining(['Ajustes', 'Sub']));
  expect(dark).toEqual(light);
});

it('opened from the tab menu: no «Atrás», still the title', async () => {
  const { light, dark } = await bothThemes(() => <SettingsHero title="Ajustes" subtitle="Sub" back={false} />);
  expect(light.controls).not.toContain(`button:${i18n.t('common.back')}`);
  expect(light.texts).toContain('Ajustes');
  expect(dark).toEqual(light);
});
