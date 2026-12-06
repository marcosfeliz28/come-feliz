import { awaitActivityReturn, type AppStateLike } from '../activityReturn';

function fakeAppState() {
  const listeners = new Set<(s: string) => void>();
  const remove = jest.fn();
  const appState: AppStateLike & { emit: (s: string) => void; listeners: Set<(s: string) => void> } = {
    currentState: 'active',
    listeners,
    addEventListener: (_type, listener) => {
      listeners.add(listener);
      return { remove: () => { remove(); listeners.delete(listener); } };
    },
    emit(state) {
      this.currentState = state;
      listeners.forEach((l) => l(state));
    },
  };
  return { appState, remove };
}

const never = () => new Promise<never>(() => undefined);

describe('awaitActivityReturn (viewer that never returns a result)', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('settles with the launch result and cleans up the listener and timers', async () => {
    const { appState, remove } = fakeAppState();
    await expect(awaitActivityReturn(async () => ({ resultCode: 0 }), { appState })).resolves.toBe('result');
    expect(remove).toHaveBeenCalledTimes(1);
    expect(appState.listeners.size).toBe(0);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('attaches the listener before launching', async () => {
    const { appState } = fakeAppState();
    const launch = jest.fn(() => { expect(appState.listeners.size).toBe(1); return Promise.resolve(); });
    await awaitActivityReturn(launch, { appState });
    expect(launch).toHaveBeenCalledTimes(1);
  });

  it('keeps a fast rejection (no viewer) as a rejection', async () => {
    const { appState } = fakeAppState();
    await expect(awaitActivityReturn(async () => { throw new Error('ActivityNotFoundException'); }, { appState })).rejects.toThrow('ActivityNotFoundException');
    expect(appState.listeners.size).toBe(0);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('settles on a confirmed return to the foreground after leaving it', async () => {
    const { appState } = fakeAppState();
    let outcome: string | null = null;
    void awaitActivityReturn(never, { appState, confirmMs: 700 }).then((o) => { outcome = o; });
    appState.emit('active'); // Never left: not a return.
    await jest.advanceTimersByTimeAsync(1000);
    expect(outcome).toBeNull();
    appState.emit('background');
    appState.emit('active');
    await jest.advanceTimersByTimeAsync(699);
    expect(outcome).toBeNull();
    await jest.advanceTimersByTimeAsync(1);
    expect(outcome).toBe('foreground');
    expect(appState.listeners.size).toBe(0);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('ignores a transient resume between the chooser and the viewer', async () => {
    const { appState } = fakeAppState();
    let outcome: string | null = null;
    void awaitActivityReturn(never, { appState, confirmMs: 700, timeoutMs: 60_000 }).then((o) => { outcome = o; });
    appState.emit('background');
    appState.emit('active');
    await jest.advanceTimersByTimeAsync(200);
    appState.emit('background'); // The viewer came up.
    await jest.advanceTimersByTimeAsync(5_000);
    expect(outcome).toBeNull();
  });

  it('times out while the app stays in front', async () => {
    const { appState } = fakeAppState();
    let outcome: string | null = null;
    void awaitActivityReturn(never, { appState, timeoutMs: 10_000 }).then((o) => { outcome = o; });
    await jest.advanceTimersByTimeAsync(9_999);
    expect(outcome).toBeNull();
    await jest.advanceTimersByTimeAsync(1);
    expect(outcome).toBe('timeout');
    expect(appState.listeners.size).toBe(0);
  });

  it('does not time out under a viewer that is still in front; waits for the return', async () => {
    const { appState } = fakeAppState();
    let outcome: string | null = null;
    void awaitActivityReturn(never, { appState, timeoutMs: 10_000, confirmMs: 700 }).then((o) => { outcome = o; });
    appState.emit('background');
    await jest.advanceTimersByTimeAsync(60_000);
    expect(outcome).toBeNull();
    appState.emit('active');
    await jest.advanceTimersByTimeAsync(700);
    expect(outcome).toBe('foreground');
  });

  it('ignores a late result and swallows a late rejection', async () => {
    const { appState } = fakeAppState();
    let fail!: (e: Error) => void;
    const settled = awaitActivityReturn(() => new Promise((_r, reject) => { fail = reject; }), { appState, timeoutMs: 1_000 });
    await jest.advanceTimersByTimeAsync(1_000);
    await expect(settled).resolves.toBe('timeout');
    fail(new Error('late'));
    await Promise.resolve();
    await expect(settled).resolves.toBe('timeout');
  });
});
