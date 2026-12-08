import { Platform } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import DiagnosticsScreen from '../../app/diagnostics';
import { Button } from '../../components/ui';
import i18n from '../../i18n';

let mockOwnChecks = [
  { id: 'your_data_integrity', ok: true, detail: 'integrity=ok user_version=11 orphans=none' },
  { id: 'your_backup_is_valid', ok: true, detail: 'valid' },
] as { id: string; ok: boolean; detail: string; skipped?: true }[];
const mockRunDiagnostics = jest.fn(async () => [{ id: 'migrations', ok: true, detail: 'user_version=11' }, ...mockOwnChecks]);

jest.mock('../../lib/diagnostics', () => ({
  ...jest.requireActual('../../lib/diagnostics'),
  runDatabaseDiagnostics: () => mockRunDiagnostics(),
}));
jest.mock('../../lib/ads', () => ({
  adsDiagnostics: async () => ['module=missing ready=false nonPersonalized=true epoch=0'],
  adsEvents: () => [],
  adsState: () => ({ ready: false, nonPersonalized: true, epoch: 0 }),
  loadAdsModule: () => null,
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  return { Ionicons: () => React.createElement('Icon'), MaterialCommunityIcons: () => React.createElement('Icon') };
});

let mockApplicationId = 'com.marcosfeliz.comefeliz';
jest.mock('expo-application', () => ({
  get applicationId() { return mockApplicationId; },
}));

let renderer: ReactTestRenderer | null = null;

afterEach(async () => {
  await act(async () => renderer?.unmount());
  renderer = null;
  jest.clearAllMocks();
});

const runChecks = async () => {
  await act(async () => {
    renderer = create(<DiagnosticsScreen />);
  });
  const run = renderer!.root.findAllByType(Button).find((button) => button.props.title === i18n.t('diagnostics.run'));
  expect(run).toBeDefined();
  await act(async () => {
    await run!.props.onPress();
  });
  return JSON.stringify(renderer!.toJSON());
};

it('runs the read-only checks of this phone\'s data again and shows them as passed, with technical states only', async () => {
  await i18n.changeLanguage('es');
  const json = await runChecks();
  expect(json).toContain(i18n.t('diagnostics.checkOk', { name: i18n.t('diagnostics.checks.your_data_integrity.name') }));
  expect(json).toContain(i18n.t('diagnostics.checkOk', { name: i18n.t('diagnostics.checks.your_backup_is_valid.name') }));
  expect(json).not.toContain(i18n.t('diagnostics.skippedWeb'));
  expect(json).not.toContain('rows=');
});

it('on the web shows those checks as not run, never as passed', async () => {
  await i18n.changeLanguage('es');
  mockOwnChecks = [
    { id: 'your_data_integrity', ok: false, skipped: true, detail: 'web_unsupported' },
    { id: 'your_backup_is_valid', ok: false, skipped: true, detail: 'web_unsupported' },
  ];
  const json = await runChecks();
  expect(json).toContain(i18n.t('diagnostics.checkSkipped', { name: i18n.t('diagnostics.checks.your_data_integrity.name') }));
  expect(json).toContain(i18n.t('diagnostics.skippedWeb'));
  expect(json).not.toContain(i18n.t('diagnostics.checkOk', { name: i18n.t('diagnostics.checks.your_data_integrity.name') }));
});

it.each([
  ['com.marcosfeliz.comefeliz', false],
  ['com.marcosfeliz.comefeliz.dev', false],
  ['com.marcosfeliz.comefeliz.qa', true],
])('displays the PDF fixture only on the real Android QA identity: %s', async (id, visible) => {
  const previous = Platform.OS;
  try {
    Platform.OS = 'android';
    mockApplicationId = id;
    await i18n.changeLanguage('en');
    await act(async () => { renderer = create(<DiagnosticsScreen />); });
    const json = JSON.stringify(renderer!.toJSON());
    expect(json.includes(i18n.t('diagnostics.pdfQaOpen'))).toBe(visible);
  } finally {
    Platform.OS = previous;
    mockApplicationId = 'com.marcosfeliz.comefeliz';
  }
});

it('says in plain words what passed; raw ids, «database is locked» and «module=missing» only under the technical details', async () => {
  await i18n.changeLanguage('es');
  mockRunDiagnostics.mockImplementationOnce(async () => [
    { id: 'write_while_exclusive', ok: true, detail: 'failed: database is locked' },
    { id: 'something_new', ok: false, detail: 'error: x' },
    ...mockOwnChecks,
  ]);
  let json = await runChecks();
  expect(json).toContain(i18n.t('diagnostics.checks.write_while_exclusive.name'));
  expect(json).toContain(i18n.t('diagnostics.checks.write_while_exclusive.ok'));
  expect(json).toContain(i18n.t('diagnostics.adsNotIncluded'));
  // An unknown check keeps its id as its name and says it failed in plain words.
  expect(json).toContain(i18n.t('diagnostics.checkFail', { name: 'something_new' }));
  expect(json).toContain(i18n.t('diagnostics.checkFailText'));
  expect(json).not.toContain('database is locked ✓');
  expect(json).not.toContain('module=missing');
  expect(json).not.toContain('failed: database is locked');
  const toggle = renderer!.root.findAllByType(Button).find((b) => b.props.title === i18n.t('diagnostics.showDetails'))!;
  await act(async () => toggle.props.onPress());
  json = JSON.stringify(renderer!.toJSON());
  expect(json).toContain('module=missing');
  expect(json).toContain('failed: database is locked');
});
