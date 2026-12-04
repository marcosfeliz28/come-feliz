import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import DiagnosticsScreen from '../../app/diagnostics';
import { Button } from '../../components/ui';
import i18n from '../../i18n';

const mockRunDiagnostics = jest.fn(async () => [
  { id: 'migrations', ok: true, detail: 'user_version=11' },
  { id: 'your_data_integrity', ok: false, skipped: true as const, detail: 'device_owner_unverified' },
  { id: 'your_backup_is_valid', ok: false, skipped: true as const, detail: 'device_owner_unverified' },
]);

jest.mock('../../lib/diagnostics', () => ({
  ...jest.requireActual('../../lib/diagnostics'),
  runDatabaseDiagnostics: () => mockRunDiagnostics(),
}));
jest.mock('../../lib/ads', () => ({ adsDiagnostics: async () => ['ads: local'], adsEvents: () => [] }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  return { Ionicons: () => React.createElement('Icon'), MaterialCommunityIcons: () => React.createElement('Icon') };
});

let renderer: ReactTestRenderer | null = null;

afterEach(async () => {
  await act(async () => renderer?.unmount());
  renderer = null;
  jest.clearAllMocks();
});

it('shows device-wide checks as not run, never as passed', async () => {
  await i18n.changeLanguage('es');
  await act(async () => {
    renderer = create(<DiagnosticsScreen />);
  });
  const run = renderer!.root.findAllByType(Button).find((button) => button.props.title === i18n.t('diagnostics.run'));
  expect(run).toBeDefined();
  await act(async () => {
    await run!.props.onPress();
  });
  const json = JSON.stringify(renderer!.toJSON());
  expect(json).toContain(i18n.t('diagnostics.checkSkipped', { id: 'your_data_integrity' }));
  expect(json).toContain(i18n.t('diagnostics.skippedOwner'));
  expect(json).not.toContain(i18n.t('diagnostics.checkOk', { id: 'your_data_integrity' }));
  expect(json).not.toContain('rows=');
});
