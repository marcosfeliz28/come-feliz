/**
 * Real-device QA (ZTE, Firefox as PDF viewer): `startActivityForResult` may settle late or never when the
 * viewer stays alive in its own task (it showed an error page, the user came back via Back/Recents). The UI
 * must not wait on that promise alone. This settles on whichever comes first:
 * - the launch promise itself ('result'; a rejection before anything else stays a rejection = no viewer);
 * - the app coming back to the foreground after having left it, confirmed for a short moment so a transient
 *   resume between the chooser closing and the viewer starting does not count ('foreground');
 * - a timeout while the app is in the foreground ('timeout'). If the timer fires while another app is in
 *   front, it keeps waiting for the confirmed return instead, so the shared file is never deleted under a viewer.
 * A late settlement of the launch promise after that is ignored (and a late rejection is swallowed).
 */
export type AppStateLike = {
  currentState: string | null | undefined;
  addEventListener: (type: 'change', listener: (state: string) => void) => { remove: () => void };
};

export type ActivityReturnDeps = {
  appState: AppStateLike;
  timeoutMs?: number;
  confirmMs?: number;
};

export type ActivityReturnOutcome = 'result' | 'foreground' | 'timeout';

export const ACTIVITY_RETURN_TIMEOUT_MS = 10_000;
export const ACTIVITY_RETURN_CONFIRM_MS = 700;

/** `launch` is called after the foreground listener is attached, so no transition is missed. */
export function awaitActivityReturn(
  launch: () => Promise<unknown>,
  { appState, timeoutMs = ACTIVITY_RETURN_TIMEOUT_MS, confirmMs = ACTIVITY_RETURN_CONFIRM_MS }: ActivityReturnDeps,
): Promise<ActivityReturnOutcome> {
  return new Promise<ActivityReturnOutcome>((resolve, reject) => {
    let done = false;
    let left = false;
    let confirm: ReturnType<typeof setTimeout> | null = null;
    const clearConfirm = () => {
      if (confirm !== null) clearTimeout(confirm);
      confirm = null;
    };
    const finish = (settle: () => void) => {
      if (done) return;
      done = true;
      subscription.remove();
      clearTimeout(timer);
      clearConfirm();
      settle();
    };
    const subscription = appState.addEventListener('change', (state) => {
      if (state !== 'active') {
        left = true;
        clearConfirm();
        return;
      }
      if (left && confirm === null) confirm = setTimeout(() => finish(() => resolve('foreground')), confirmMs);
    });
    const timer = setTimeout(() => {
      // Away (a viewer is in front): keep waiting for the confirmed return above.
      if (appState.currentState === 'active' && confirm === null) finish(() => resolve('timeout'));
    }, timeoutMs);

    let pending: Promise<unknown>;
    try {
      pending = launch();
    } catch (error) {
      finish(() => reject(error));
      return;
    }
    pending.then(
      () => finish(() => resolve('result')),
      (error: unknown) => finish(() => reject(error)),
    );
  });
}
