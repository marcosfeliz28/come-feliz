import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import CheckInScreen from '../../app/checkin';
import { FEATURES } from '../../config';
import { countCheckInLoggedDays, latestWeight } from '../../db/repo';

jest.mock('../../config', () => ({ FEATURES: { chat: false }, BRAND: { coachName: 'QA' } }));
jest.mock('../../db/repo', () => ({ countCheckInLoggedDays: jest.fn(), latestWeight: jest.fn() }));
jest.mock('../../store/app', () => ({ useApp: () => 'metric' }));
jest.mock('../../lib/chatDeps', () => ({ chatDeps: {} }));
jest.mock('../../lib/chatClient', () => ({}));
jest.mock('../../lib/accountState', () => ({}));
jest.mock('expo-router', () => ({ router: {} }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock('../../i18n', () => ({ currentLocale: () => 'es' }));
jest.mock('../../lib/dates', () => ({
  ...jest.requireActual('../../lib/dates'),
  todayKey: () => '2026-12-04',
}));

let screen: ReactTestRenderer;
afterEach(async () => {
  await act(async () => screen?.unmount());
  jest.clearAllMocks();
});

it('does not read the diary or weight when Chat is disabled', async () => {
  await act(async () => { screen = create(<CheckInScreen />); });
  expect(screen.toJSON()).toBeNull();
  expect(countCheckInLoggedDays).not.toHaveBeenCalled();
  expect(latestWeight).not.toHaveBeenCalled();
});

it('requests the seven-day diary count and still reads weight when Chat is enabled', async () => {
  Object.assign(FEATURES, { chat: true });
  jest.mocked(latestWeight).mockResolvedValue(null);
  jest.mocked(countCheckInLoggedDays).mockResolvedValue(3);
  await act(async () => { screen = create(<CheckInScreen />); });
  expect(countCheckInLoggedDays).toHaveBeenCalledWith('2026-12-04');
  expect(latestWeight).toHaveBeenCalledTimes(1);
}, 30000);
