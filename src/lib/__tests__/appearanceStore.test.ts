/// <reference types="jest" />
const mockKv = new Map<string, unknown>();
jest.mock('../../db/repo', () => ({
  kvGet: async (key: string) => (mockKv.has(key) ? JSON.parse(JSON.stringify(mockKv.get(key))) : null),
  kvSet: async (key: string, value: unknown) => {
    mockKv.set(key, JSON.parse(JSON.stringify(value)));
  },
  kvSetMany: async (values: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(values)) mockKv.set(k, JSON.parse(JSON.stringify(v)));
  },
}));
jest.mock('../deviceBinding', () => ({ checkDeviceBinding: async () => undefined }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { useApp } from '../../store/app';
import { getAppearance } from '../../theme';
/* eslint-enable import/first */

beforeEach(() => {
  mockKv.clear();
  useApp.setState({ appearance: 'system', reduceMotion: 'system' });
});

describe('appearance and reduced motion persistence', () => {
  it('default to system for a user with nothing stored', async () => {
    await useApp.getState().load();
    expect(useApp.getState().appearance).toBe('system');
    expect(useApp.getState().reduceMotion).toBe('system');
    expect(getAppearance()).toBe('system');
  });

  it('round-trips through storage', async () => {
    await useApp.getState().setAppearance('dark');
    await useApp.getState().setReduceMotion('off');
    expect(mockKv.get('appearance')).toBe('dark');
    expect(mockKv.get('reduceMotion')).toBe('off');
    expect(getAppearance()).toBe('dark');

    useApp.setState({ appearance: 'system', reduceMotion: 'system' });
    await useApp.getState().load();
    expect(useApp.getState().appearance).toBe('dark');
    expect(useApp.getState().reduceMotion).toBe('off');
    expect(getAppearance()).toBe('dark');
  });

  it('falls back to system when the stored value is unknown', async () => {
    mockKv.set('appearance', 'sepia');
    mockKv.set('reduceMotion', 42);
    await useApp.getState().load();
    expect(useApp.getState().appearance).toBe('system');
    expect(useApp.getState().reduceMotion).toBe('system');
  });
});
