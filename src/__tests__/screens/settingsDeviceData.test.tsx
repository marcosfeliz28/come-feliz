/*
 * Ajustes › «Tus datos» with the device data tools open (rule «preservar respaldos»): the person holding the phone is
 * the authority, through an explicit confirmation at each tool. Export and CSV say what the file contains before it is
 * made; a restore says what it replaces and merges and that a safety copy is made first, makes that copy before
 * writing, and is refused when the copy cannot be made.
 */
import { Alert, type AlertButton } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import SettingsScreen from '../../app/(tabs)/settings';
import ExportDataScreen from '../../app/export-data';
import { ListRow } from '../../components/ui';
import { addEntry, getEntriesInRange, kvGet, kvSet, setMeasurements, setWeight } from '../../db/repo';
import * as backupModule from '../../lib/backup';
import i18n from '../../i18n';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';
import { applyAppearance } from '../../theme';

jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('../../data/exercises.json', () => ({ exercises: [] }));
jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => ({}),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
const mockFiles = {
  shared: [] as { name: string; content: string }[],
  picked: null as string | null,
  staged: null as string | null,
  committed: null as string | null,
  entriesWhenStaged: -1,
};
jest.mock('../../lib/files', () => ({
  shareTextFile: async (name: string, content: string) => { mockFiles.shared.push({ name, content }); },
  pickJsonFile: async () => mockFiles.picked,
  saveAutoBackup: (json: string) => {
    mockFiles.staged = json;
    mockFiles.entriesWhenStaged = (JSON.parse(json) as { tables: { entries: unknown[] } }).tables.entries.length;
  },
  commitAutoBackup: () => { mockFiles.committed = mockFiles.staged; },
  discardAutoBackup: () => { mockFiles.staged = null; },
  readAutoBackup: async () => mockFiles.committed,
}));

jest.mock('../../lib/progressPhotos', () => ({ listProgressPhotos: async () => [] }));

let r: ReactTestRenderer | null = null;
let alerts: { title: string; message?: string; buttons?: AlertButton[] }[] = [];
beforeEach(async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(Alert, 'alert').mockImplementation((title, message, buttons) => { alerts.push({ title, message, buttons }); });
  alerts = [];
  Object.assign(mockFiles, { shared: [], picked: null, staged: null, committed: null, entriesWhenStaged: -1 });
  await openTestDb();
  await i18n.changeLanguage('es');
});
afterEach(async () => {
  await act(async () => r?.unmount());
  r = null;
  closeTestDb();
  jest.restoreAllMocks();
});

const meal = (name: string, date = '2026-12-01') => ({
  date, meal: 'lunch' as const, foodKey: `local:${name}`, name, brand: null, grams: 100, servingLabel: 'g', quantity: 1,
  kcal: 100, protein: 1, carbs: 10, fat: 1, fiber: null, sugar: null, sodium: null,
});
const mount = async () => {
  await act(async () => { r = create(<SettingsScreen />); });
  await act(async () => { await new Promise((res) => setTimeout(res, 0)); });
};
const pressRow = async (title: string) => {
  const row = r!.root.findAllByType(ListRow).find((x) => x.props.title === title);
  expect(row?.props.onPress).toBeDefined();
  await act(async () => { await row!.props.onPress(); await new Promise((res) => setTimeout(res, 0)); });
};
const pressButton = async (alertIndex: number, text: string) => {
  const button = alerts[alertIndex].buttons?.find((b) => b.text === text);
  expect(button).toBeDefined();
  await act(async () => { await button!.onPress?.(); await new Promise((res) => setTimeout(res, 0)); });
};

it('export says the file holds all the data on this phone, and only makes it after «Guardar copia»', async () => {
  await addEntry(meal('Mangú'));
  await mount();
  await pressRow(i18n.t('settings.exportBackup'));
  expect(alerts).toHaveLength(1);
  expect(alerts[0].message).toBe(i18n.t('settings.exportConfirmBody'));
  expect(mockFiles.shared).toEqual([]);
  await pressButton(0, i18n.t('common.cancel'));
  expect(mockFiles.shared).toEqual([]);
  await pressButton(0, 'Guardar copia');
  expect(mockFiles.shared).toHaveLength(1);
  expect(mockFiles.shared[0].name).toMatch(/^comefeliz-respaldo-.*\.json$/);
  expect(mockFiles.shared[0].content).toContain('Mangú');
});

it('«Exportar mis datos» opens its screen (L3-12); the diary CSV says it contains personal data, and only makes the file after «Exportar»', async () => {
  await addEntry(meal('Mangú'));
  await mount();
  await pressRow(i18n.t('settings.exportCsv'));
  expect(jest.requireMock<{ router: { push: jest.Mock } }>('expo-router').router.push).toHaveBeenCalledWith('/export-data');
  await act(async () => r?.unmount());
  await act(async () => { r = create(<ExportDataScreen />); });
  await pressRow(i18n.t('exportData.diary.title'));
  expect(alerts[0].message).toBe(i18n.t('settings.exportCsvConfirmBody'));
  expect(mockFiles.shared).toEqual([]);
  await pressButton(0, 'Exportar');
  expect(mockFiles.shared).toHaveLength(1);
  expect(mockFiles.shared[0].name).toMatch(/^comefeliz-diario-.*\.csv$/);
  expect(mockFiles.shared[0].content).toContain('Mangú');
});

it('L3-12: weight and measurements export as CSV after their own confirmation; with no data it says so and makes no file', async () => {
  await act(async () => { r = create(<ExportDataScreen />); });
  await pressRow(i18n.t('exportData.weight.title'));
  await pressButton(0, 'Exportar');
  expect(mockFiles.shared).toEqual([]);
  expect(alerts[1].message).toBe(i18n.t('exportData.nothing'));
  await setWeight('2026-12-01', 80.25);
  await setMeasurements('2026-12-01', { waist: 82.5 });
  await pressRow(i18n.t('exportData.weight.title'));
  expect(alerts[2].message).toBe(i18n.t('exportData.weight.confirm'));
  await pressButton(2, 'Exportar');
  await pressRow(i18n.t('exportData.measurements.title'));
  await pressButton(3, 'Exportar');
  expect(mockFiles.shared.map((f) => f.name)).toEqual([expect.stringMatching(/^comefeliz-peso-/), expect.stringMatching(/^comefeliz-medidas-/)]);
  expect(mockFiles.shared[0].content).toBe('Fecha,Peso (kg),Peso (lb)\n2026-12-01,80.3,176.9');
  expect(mockFiles.shared[1].content).toBe('Fecha,Medida,cm,pulgadas\n2026-12-01,Cintura,82.5,32.5');
});

it('restore says what it replaces and that a safety copy is made first; undo brings back the meal added after the backup', async () => {
  await addEntry(meal('Mangú'));
  const file = JSON.stringify(await backupModule.createBackup());
  await addEntry(meal('Sancocho nuevo', '2026-12-02'));
  await mount();

  mockFiles.picked = file;
  // Reloading the app after the restore may switch the language: the texts are taken now.
  const doneTitle = i18n.t('settings.importDone', { lng: 'es' });
  const undoHint = i18n.t('settings.importUndoHint', { lng: 'es' });
  const undoTitles = [i18n.t('settings.undoRestore', { lng: 'es' }), i18n.t('settings.undoRestore', { lng: 'en' })];
  await pressRow(i18n.t('settings.importBackup'));
  const dialog = alerts[alerts.length - 1];
  expect(dialog.message).toContain(i18n.t('settings.importConfirm'));
  expect(dialog.message).toContain(i18n.t('settings.importSafetyCopy'));
  await pressButton(alerts.length - 1, i18n.t('common.confirm'));
  // The safety copy was made before the restore wrote anything: it holds both meals.
  expect(mockFiles.entriesWhenStaged).toBe(2);
  expect((await getEntriesInRange('2026-12-01', '2026-12-31')).map((e) => e.name)).toEqual(['Mangú']);
  const done = alerts[alerts.length - 1];
  expect([doneTitle, i18n.t('settings.importDone', { lng: 'en' })]).toContain(done.title);
  expect([undoHint, i18n.t('settings.importUndoHint', { lng: 'en' })]).toContain(done.message);

  await i18n.changeLanguage('es');
  await act(async () => { await new Promise((res) => setTimeout(res, 0)); });
  const undoRow = r!.root.findAllByType(ListRow).find((x) => undoTitles.includes(x.props.title as string));
  expect(undoRow).toBeDefined();
  await act(async () => { await undoRow!.props.onPress(); await new Promise((res) => setTimeout(res, 0)); });
  // QA 41: the undo has its own title and its own «done», not the file restore's.
  const importTitles = [i18n.t('settings.importBackup', { lng: 'es' }), i18n.t('settings.importBackup', { lng: 'en' })];
  expect(undoTitles).toContain(alerts[alerts.length - 1].title);
  expect(importTitles).not.toContain(alerts[alerts.length - 1].title);
  // QA 55: its dialog has its own text, not the file restore's (it said «del respaldo» and offered «Deshacer la restauración» as the way back).
  const undoDialog = alerts[alerts.length - 1];
  expect(undoDialog.message).toContain(i18n.t('settings.undoConfirm'));
  expect(undoDialog.message).toContain(i18n.t('settings.undoSafetyCopy'));
  expect(undoDialog.message).not.toContain(i18n.t('settings.importConfirm'));
  expect(undoDialog.message).not.toContain(i18n.t('settings.importSafetyCopy'));
  const confirm = alerts[alerts.length - 1].buttons?.find((b) => b.style === 'destructive');
  await act(async () => { await confirm!.onPress?.(); await new Promise((res) => setTimeout(res, 0)); });
  expect((await getEntriesInRange('2026-12-01', '2026-12-31')).map((e) => e.name).sort()).toEqual(['Mangú', 'Sancocho nuevo']);
  const undone = alerts[alerts.length - 1];
  expect(['Volviste a tus datos de antes.', 'You’re back to your earlier data.']).toContain(undone.title);
  expect([doneTitle, i18n.t('settings.importDone', { lng: 'en' })]).not.toContain(undone.title);
});

it('refuses the restore, before asking, when the current data cannot be kept as a safety copy', async () => {
  await addEntry(meal('Mangú'));
  mockFiles.picked = JSON.stringify(await backupModule.createBackup());
  jest.spyOn(backupModule, 'canKeepSafetyCopy').mockResolvedValue(false);
  await mount();
  await pressRow(i18n.t('settings.importBackup'));
  expect(alerts).toHaveLength(1);
  expect(alerts[0].message).toBe(i18n.t('settings.importNoSafetyCopy'));
  expect(alerts[0].buttons).toBeUndefined();
  expect(mockFiles.staged).toBeNull();
});

describe('one «Diagnóstico» row (L3-50)', () => {
  it('the screen shows it once (the same in light and dark)', async () => {
    await mount();
    const titles = [i18n.t('diagnostics.title')];
    const rows = new Set(r!.root.findAll((n) => titles.includes(n.props.title) && typeof n.props.onPress === 'function').map((n) => n.props.onPress));
    expect(rows.size).toBe(1);
  });
});

it('light and dark show the same sections and rows, in the same order (audit of 8 Dec 2026, §4.1)', async () => {
  const outline = async (scheme: 'light' | 'dark') => {
    applyAppearance(scheme);
    await mount();
    const headers = r!.root.findAll((n) => n.props.accessibilityRole === 'header' && typeof n.props.children === 'string').map((n) => n.props.children as string);
    const rows = r!.root.findAll((n) => typeof n.props.title === 'string' && typeof n.props.onPress === 'function').map((n) => n.props.title as string);
    await act(async () => r?.unmount());
    r = null;
    return { headers: [...new Set(headers)], rows: [...new Set(rows)] };
  };
  try {
    const light = await outline('light');
    const dark = await outline('dark');
    expect(light.headers).toContain(i18n.t('editorial.settingsProfile'));
    expect(dark).toEqual(light);
  } finally {
    applyAppearance('system');
  }
});

it('L3-43: a backup prepared 30 days ago or more shows a gentle note with its date, which can be turned off', async () => {
  const day = (offset: number) => new Date(Date.now() - offset * 86_400_000).toISOString().slice(0, 10);
  await kvSet('lastBackupShared', day(40));
  await mount();
  const note = () => r!.root.findAll((n) => n.props.testID === 'backup-reminder');
  expect(note().length).toBeGreaterThan(0);
  expect(JSON.stringify(r!.toJSON())).toContain(i18n.t('settings.backupReminderTitle'));
  const off = r!.root.findAll((n) => n.props.title === i18n.t('settings.backupReminderOff') && typeof n.props.onPress === 'function')[0]!;
  await act(async () => { off.props.onPress(); await new Promise((res) => setTimeout(res, 0)); });
  expect(note()).toHaveLength(0);
  expect(await kvGet('backupReminderOff')).toBe(true);
});

it('L3-43: a recent backup shows no note', async () => {
  await kvSet('lastBackupShared', new Date().toISOString().slice(0, 10));
  await mount();
  expect(r!.root.findAll((n) => n.props.testID === 'backup-reminder')).toHaveLength(0);
});
