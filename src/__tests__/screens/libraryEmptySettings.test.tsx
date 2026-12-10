/*
 * Store build (RepDB data stubbed to { exercises: [] }): Ajustes must not credit or link RepDB, since no RepDB content ships.
 * With content (dev and preview builds), the credit is still shown.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import SettingsScreen from '../../app/(tabs)/settings';
import { ListRow, Segmented } from '../../components/ui';
import { addEntry, getEntriesInRange, kvGet, kvSet } from '../../db/repo';
import { createBackup, restoreBackup } from '../../lib/backup';
import { useApp } from '../../store/app';
import i18n from '../../i18n';
import { REPDB_CREDIT } from '../../lib/exerciseLibrary';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';

jest.setTimeout(30000);
// The reanimated Babel plugin guards `style={{ flex: p.value }}` with a call into reanimated, which needs a native module; the app does not animate with it.
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));

const mockParams: Record<string, string> = {};
jest.mock('../../data/exercises.json', () => ({ exercises: [] }));
jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => mockParams,
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});


let r: ReactTestRenderer | null = null;
beforeEach(async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  await openTestDb();
  await i18n.changeLanguage('es');
});
afterEach(async () => {
  await act(async () => r?.unmount());
  r = null;
  closeTestDb();
  jest.restoreAllMocks();
});

it('Ajustes does not show the RepDB credit or its link when the Library is empty', async () => {
  const fixture = {
    date: '2026-12-01',
    meal: 'lunch' as const,
    foodKey: 'fixture:arroz',
    name: 'Arroz de prueba',
    brand: null,
    grams: 72.5,
    servingLabel: 'g',
    quantity: 1,
    kcal: 95,
    protein: 2,
    carbs: 21,
    fat: 0.2,
    fiber: null,
    sugar: null,
    sodium: null,
  };
  await addEntry(fixture);
  const historicalMarker = '2026-12-01T12:00:00.000Z';
  await kvSet('lastAutoBackup', historicalMarker);
  await act(async () => {
    r = create(<SettingsScreen />);
  });
  await act(async () => { await new Promise((res) => setTimeout(res, 0)); });
  const json = JSON.stringify(r!.toJSON());
  expect(json).toContain(i18n.t('settings.fontCredit'));
  // QA 55 item 12: the typefaces' credit sits with the letter-size control, not in the footer (legal links, sources, version).
  const at = (key: string) => json.indexOf(JSON.stringify(i18n.t(key)).slice(1, -1));
  expect(at('settings.fontCredit')).toBeGreaterThan(at('settings.textSizeHint'));
  expect(at('settings.fontCredit')).toBeLessThan(at('settings.legal'));
  // A copy kept by an earlier restore is offered again for «Deshacer la restauración»; the marker is left as it was.
  expect(r!.root.findAllByType(ListRow).some((row) => row.props.title === i18n.t('settings.undoRestore'))).toBe(true);
  expect(await kvGet('lastAutoBackup')).toBe(historicalMarker);
  // The device data tools are available on the phone; the person confirms at each one.
  const toolTitles = [i18n.t('settings.exportBackup'), i18n.t('settings.importBackup'), i18n.t('settings.exportCsv')];
  const toolRows = r!.root.findAllByType(ListRow).filter((row) => toolTitles.includes(row.props.title as string));
  expect(toolRows).toHaveLength(3);
  for (const row of toolRows) {
    expect(typeof row.props.onPress).toBe('function');
    expect(row.props.subtitle).toBeUndefined();
  }
  expect(json).not.toContain(i18n.t('settings.deviceDataToolsUnavailable'));
  expect(json).toContain(i18n.t('settings.deviceBackupScope'));
  expect(json).toContain(i18n.t('settings.backupSetsRoutines'));
  expect(json).not.toContain(REPDB_CREDIT);
  expect(json).not.toContain('repdb.co');
  expect(await getEntriesInRange('2026-12-01', '2026-12-01')).toMatchObject([{ ...fixture, grams: 72.5 }]);
});

it('does not offer an obsolete startup selector in either mode even after restoring the legacy preference', async () => {
  const initial = useApp.getState();
  try {
    await kvSet('startTab', 'plans');
    const legacyBackup = await createBackup();
    await kvSet('startTab', 'today');
    await restoreBackup(legacyBackup);
    expect(await kvGet('startTab')).toBe('plans');

    await act(async () => { r = create(<SettingsScreen />); });
    for (const mode of ['simple', 'advanced'] as const) {
      await act(async () => { useApp.setState({ mode, startTab: 'plans' }); });
      expect(JSON.stringify(r!.toJSON())).not.toContain(i18n.t('settings.startTitle'));
      const controls = r!.root.findAllByType(Segmented);
      expect(controls.some((control) => control.props.options.some((option: { value: unknown }) => option.value === 'plans'))).toBe(false);
      expect(controls.some((control) => control.props.value === mode)).toBe(true);
      expect(await kvGet('startTab')).toBe('plans');
    }
  } finally {
    await act(async () => { useApp.setState(initial); });
  }
});

it('says, with the real count, how many routines of a backup could not be kept in «Rutinas de antes»', async () => {
  const previousLanguage = i18n.language;
  try {
    await i18n.changeLanguage('es');
    expect(i18n.t('settings.importRoutinesNotKept', { count: 1, max: 300 }))
      .toBe('1 rutina del respaldo no cabe en «Rutinas de antes» (máximo 300) y no se guardará. Las que ya están ahí no se tocan.');
    expect(i18n.t('settings.importRoutinesNotKept', { count: 4, max: 300 }))
      .toBe('4 rutinas del respaldo no caben en «Rutinas de antes» (máximo 300) y no se guardarán. Las que ya están ahí no se tocan.');
    await i18n.changeLanguage('en');
    expect(i18n.t('settings.importRoutinesNotKept', { count: 1, max: 300 }))
      .toBe('1 routine from the backup doesn’t fit in “Earlier routines” (up to 300) and won’t be kept. The ones already there are not touched.');
    expect(i18n.t('settings.importRoutinesNotKept', { count: 4, max: 300 }))
      .toBe('4 routines from the backup don’t fit in “Earlier routines” (up to 300) and won’t be kept. The ones already there are not touched.');
  } finally {
    await i18n.changeLanguage(previousLanguage);
  }
});
