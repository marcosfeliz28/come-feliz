import React from 'react';
import { Alert, AppState } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { DailyHistoryControl } from '../DailyHistoryControl';
import { Button, ListRow } from '../ui';
import { clearDailyHistory } from '../../db/dailyHistory';
import { getAccountTransitionVersion } from '../../lib/accountState';
import { useApp } from '../../store/app';

jest.mock('expo-router', () => ({ useFocusEffect: (focus: () => void) => jest.requireActual('react').useEffect(focus, [focus]) }));
jest.mock('../ui', () => ({ Button: () => null, Divider: () => null, ListRow: () => null, Small: () => null }));
jest.mock('../../theme', () => ({ spacing: {}, useColors: () => ({}) }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: String }) }));
jest.mock('../../db/dailyHistory', () => ({ clearDailyHistory: jest.fn(async () => {}) }));
jest.mock('../../lib/workoutJournalOwner', () => ({ getWorkoutJournalOwner: async () => 'fixture' }));
jest.mock('../../lib/accountState', () => ({
  getAccountTransitionVersion: jest.fn(() => 1), isAccountTransitioning: () => false,
  subscribeAccountTransition: () => () => {},
}));
jest.mock('../../store/app', () => {
  const state = { load: jest.fn(async () => {}), touchData: jest.fn() };
  return { useApp: { getState: () => state } };
});

let screen: ReactTestRenderer;
const previous = AppState.currentState;
beforeEach(async () => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  AppState.currentState = 'active';
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await act(async () => { screen = create(<DailyHistoryControl />); });
  await act(async () => { await screen.root.findByType(ListRow).props.onPress(); });
  expect(clearDailyHistory).not.toHaveBeenCalled();
});
afterEach(() => {
  act(() => screen.unmount());
  AppState.currentState = previous;
  jest.restoreAllMocks();
  jest.useRealTimers();
});

function confirm() {
  const buttons = jest.mocked(Alert.alert).mock.calls[0][2]!;
  act(() => buttons.find(b => b.style === 'destructive')!.onPress!());
}

test('undo prevents the write, even after the entire grace period', async () => {
  confirm();
  act(() => screen.root.findByType(Button).props.onPress());
  await act(async () => { jest.advanceTimersByTime(12000); });
  expect(clearDailyHistory).not.toHaveBeenCalled();
});

test('only a confirmed deletion refreshes the diary after ten seconds', async () => {
  confirm();
  act(() => { jest.advanceTimersByTime(9999); });
  expect(clearDailyHistory).not.toHaveBeenCalled();
  await act(async () => { jest.advanceTimersByTime(1); });
  expect(clearDailyHistory).toHaveBeenCalledWith('fixture');
  expect(useApp.getState().touchData).toHaveBeenCalledTimes(1);
});

test('account changes invalidate confirmation', async () => {
  confirm();
  jest.mocked(getAccountTransitionVersion).mockReturnValueOnce(2);
  await act(async () => { jest.advanceTimersByTime(10000); });
  expect(clearDailyHistory).not.toHaveBeenCalled();
});
