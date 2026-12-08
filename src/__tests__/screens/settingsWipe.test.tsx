/*
 * Ajustes: «Borrar todos mis datos de este teléfono» (double confirmation: the alert, then the typed word; a backup can
 * be saved first) and «Ya no necesito deshacer» (deletes the copy kept before a restore). Security point 66.
 */
import { Alert, type AlertButton } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import SettingsScreen from '../../app/(tabs)/settings';
import { Button, Field, ListRow } from '../../components/ui';
import { DeleteAllDataModal } from '../../components/DeleteAllDataModal';
import { addEntry, kvGet, kvSet } from '../../db/repo';
import * as wipeModule from '../../lib/deleteAllData';
import * as pendingModule from '../../lib/pendingServerDelete';
import { router } from 'expo-router';
import i18n from '../../i18n';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';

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
  failDelete: false,
  deleted: 0,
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
  deleteAutoBackup: () => {
    if (mockFiles.failDelete) throw new Error('busy');
    mockFiles.committed = null;
    mockFiles.deleted += 1;
  },
}));


let r: ReactTestRenderer | null = null;
let alerts: { title: string; message?: string; buttons?: AlertButton[] }[] = [];
let wipe: jest.SpyInstance;
beforeEach(async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(Alert, 'alert').mockImplementation((title, message, buttons) => { alerts.push({ title, message, buttons }); });
  wipe = jest.spyOn(wipeModule, 'deleteAllLocalData').mockResolvedValue({ ok: true, failed: [] });
  alerts = [];
  Object.assign(mockFiles, { shared: [], picked: null, staged: null, committed: null, entriesWhenStaged: -1, failDelete: false, deleted: 0 });
  (router.replace as jest.Mock).mockClear();
  await openTestDb();
  await i18n.changeLanguage('es');
});
afterEach(async () => {
  await act(async () => r?.unmount());
  r = null;
  closeTestDb();
  jest.restoreAllMocks();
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
const modal = () => r!.root.findByType(DeleteAllDataModal);
const typeWord = async (text: string) => {
  const field = r!.root.findAllByType(Field).find((x) => String(x.props.label).includes(i18n.t('settings.wipeWord')));
  await act(async () => { field!.props.onChangeText(text); });
};
const confirmButton = () => r!.root.findAllByType(Button).find((b) => b.props.title === i18n.t('settings.wipeConfirm'));

it('says what goes and what stays, offers a backup, and deletes nothing until the word is typed', async () => {
  await addEntry({ date: '2026-12-01', meal: 'lunch', foodKey: 'local:x', name: 'Mangú', brand: null, grams: 100, servingLabel: 'g', quantity: 1, kcal: 100, protein: 1, carbs: 10, fat: 1, fiber: null, sugar: null, sodium: null });
  await mount();
  expect(modal().props.visible).toBe(false);
  await pressRow(i18n.t('settings.wipeRow'));
  expect(alerts).toHaveLength(1);
  expect(alerts[0].message).toContain(i18n.t('settings.wipeWhat'));
  expect(alerts[0].message).toContain(i18n.t('settings.wipeServer'));
  expect(alerts[0].buttons?.map((b) => b.text)).toEqual([i18n.t('common.cancel'), i18n.t('settings.wipeBackupFirst'), i18n.t('settings.wipeContinue')]);

  await pressButton(0, i18n.t('settings.wipeContinue'));
  expect(modal().props.visible).toBe(true);
  expect(confirmButton()!.props.disabled).toBe(true);
  await typeWord('borra');
  expect(confirmButton()!.props.disabled).toBe(true);
  await act(async () => { confirmButton()!.props.onPress(); });
  expect(wipe).not.toHaveBeenCalled();

  await typeWord(' borrar ');
  expect(confirmButton()!.props.disabled).toBe(false);
  await act(async () => { confirmButton()!.props.onPress(); await new Promise((res) => setTimeout(res, 0)); });
  expect(wipe).toHaveBeenCalledTimes(1);
  expect(modal().props.visible).toBe(false);
  expect([i18n.t('settings.wipeDone', { lng: 'es' }), i18n.t('settings.wipeDone', { lng: 'en' })]).toContain(alerts[alerts.length - 1].title);
  expect(router.replace).toHaveBeenCalledWith('/onboarding');
});

it('cancelling at either step deletes nothing', async () => {
  await mount();
  await pressRow(i18n.t('settings.wipeRow'));
  await pressButton(0, i18n.t('common.cancel'));
  expect(modal().props.visible).toBe(false);
  await pressRow(i18n.t('settings.wipeRow'));
  await pressButton(1, i18n.t('settings.wipeContinue'));
  await act(async () => { modal().props.onCancel(); });
  expect(modal().props.visible).toBe(false);
  expect(wipe).not.toHaveBeenCalled();
  expect(router.replace).not.toHaveBeenCalled();
});

it('«Guardar copia primero» saves the backup file and only then asks for the word', async () => {
  await addEntry({ date: '2026-12-01', meal: 'lunch', foodKey: 'local:x', name: 'Mangú', brand: null, grams: 100, servingLabel: 'g', quantity: 1, kcal: 100, protein: 1, carbs: 10, fat: 1, fiber: null, sugar: null, sodium: null });
  await mount();
  await pressRow(i18n.t('settings.wipeRow'));
  await pressButton(0, i18n.t('settings.wipeBackupFirst'));
  expect(mockFiles.shared).toHaveLength(1);
  expect(mockFiles.shared[0].content).toContain('Mangú');
  expect(modal().props.visible).toBe(true);
  expect(wipe).not.toHaveBeenCalled();
});

it('says which steps failed and still returns to the start', async () => {
  wipe.mockResolvedValue({ ok: false, failed: ['files'] });
  // Reloading the session after the wipe resets the language to the phone's: the texts are taken now.
  const filesStep = [i18n.t('settings.wipeStep_files', { lng: 'es' }), i18n.t('settings.wipeStep_files', { lng: 'en' })];
  await mount();
  await pressRow(i18n.t('settings.wipeRow'));
  await pressButton(0, i18n.t('settings.wipeContinue'));
  await typeWord('BORRAR');
  await act(async () => { confirmButton()!.props.onPress(); await new Promise((res) => setTimeout(res, 0)); });
  const last = alerts[alerts.length - 1];
  expect(filesStep.some((step) => last.message?.includes(step))).toBe(true);
  expect(router.replace).toHaveBeenCalledWith('/onboarding');
});

it('a server step that could not run is said plainly: the app retries by itself (GPT-C03)', async () => {
  wipe.mockResolvedValue({ ok: false, failed: ['server'] });
  const pending = jest.spyOn(pendingModule, 'readPendingServerDelete').mockResolvedValue({ since: 1, attempts: 0, nextAt: 1 });
  const texts = ['es', 'en'].map((lng) => i18n.t('settings.wipeServerPending', { lng }));
  await mount();
  await pressRow(i18n.t('settings.wipeRow'));
  await pressButton(0, i18n.t('settings.wipeContinue'));
  await typeWord('BORRAR');
  await act(async () => { confirmButton()!.props.onPress(); await new Promise((res) => setTimeout(res, 0)); });
  const last = alerts[alerts.length - 1];
  expect(texts.some((text) => last.message?.includes(text))).toBe(true);
  expect(router.replace).toHaveBeenCalledWith('/onboarding');
  pending.mockRestore();
});

it('in English the word to type is DELETE', async () => {
  await i18n.changeLanguage('en');
  await mount();
  await pressRow(i18n.t('settings.wipeRow'));
  await pressButton(0, i18n.t('settings.wipeContinue'));
  await typeWord('BORRAR');
  expect(confirmButton()!.props.disabled).toBe(true);
  await typeWord('delete');
  expect(confirmButton()!.props.disabled).toBe(false);
});

it('links the account deletion page and keeps the wipe row next to it', async () => {
  await mount();
  const titles = r!.root.findAllByType(ListRow).map((x) => x.props.title);
  expect(titles).toEqual(expect.arrayContaining([i18n.t('settings.wipeRow'), i18n.t('settings.wipeAccountRow')]));
});

it('«Ya no necesito deshacer» deletes the undo copy and its marker only after confirming; if the file stays, «Deshacer» stays', async () => {
  await kvSet('lastAutoBackup', new Date().toISOString());
  mockFiles.committed = '{"copy":true}';
  await mount();
  expect(r!.root.findAllByType(ListRow).map((x) => x.props.title)).toContain(i18n.t('settings.undoRestore'));
  await pressRow(i18n.t('settings.undoDismiss'));
  expect(alerts[0].message).toBe(i18n.t('settings.undoDismissBody'));
  await pressButton(0, i18n.t('common.cancel'));
  expect(mockFiles.deleted).toBe(0);

  mockFiles.failDelete = true;
  await pressButton(0, i18n.t('settings.undoDismissConfirm'));
  expect(alerts[alerts.length - 1].title).toBe(i18n.t('settings.undoDismissFailed'));
  expect(await kvGet('lastAutoBackup')).not.toBeNull();

  mockFiles.failDelete = false;
  await pressButton(0, i18n.t('settings.undoDismissConfirm'));
  expect(mockFiles.deleted).toBe(1);
  expect(await kvGet('lastAutoBackup')).toBeNull();
  expect(alerts[alerts.length - 1].title).toBe(i18n.t('settings.undoDismissDone'));
  expect(r!.root.findAllByType(ListRow).map((x) => x.props.title)).not.toContain(i18n.t('settings.undoRestore'));
});
