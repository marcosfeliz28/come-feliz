/*
 * QA 61 (B-11): the end-of-challenge summary showed «Series hechas: 0 de 314». The line now appears only once a set was done, and
 * «Elige tu día 1» says what to choose.
 */
import { act, create } from 'react-test-renderer';

import { SummaryCard } from '../../app/guide';
import i18n from '../../i18n';
import { setTarget } from '../../lib/guideExample';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true }, Stack: { Screen: () => null }, useFocusEffect: () => undefined, useLocalSearchParams: () => ({}) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../db/repo', () => ({ ...jest.requireActual('../../db/repo'), listWeights: jest.fn(async () => []) }));

const lines = async (marks: Record<string, { done: boolean }>) => {
  let r!: ReturnType<typeof create>;
  await act(async () => {
    r = create(<SummaryCard goal="cut" marks={marks as never} startDate="2026-10-01" finished onRepeat={() => undefined} busy={false} />);
  });
  const out = r.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => [n.props.children].flat().join(''));
  await act(async () => r.unmount());
  return out;
};

describe('Repetir el reto', () => {
  beforeAll(() => i18n.changeLanguage('es'));

  it('without a completed set, the series line is not shown', async () => {
    const shown = await lines({});
    expect(shown.some((t) => t.startsWith('Series hechas'))).toBe(false);
    expect(shown).toContain(i18n.t('plans.guide.summaryDays', { done: 0, total: 28 }));
  });

  it('with a completed set, it is shown with the real count', async () => {
    const shown = await lines({ [setTarget(1, 0, 1)]: { done: true } });
    expect(shown.some((t) => /^Series hechas: 1 de \d+$/.test(t))).toBe(true);
  });

  it('«Elige tu día 1» is worded as a choice, in both languages', async () => {
    expect(i18n.t('plans.guide.coachStart')).toBe('Elige cuándo empezar');
    expect(i18n.t('plans.guide.pickStart')).toContain('hoy o mañana');
    await i18n.changeLanguage('en');
    expect(i18n.t('plans.guide.coachStart')).toBe('Choose when to start');
    expect(i18n.t('plans.guide.pickStart')).toContain('today or tomorrow');
    await i18n.changeLanguage('es');
  });
});
