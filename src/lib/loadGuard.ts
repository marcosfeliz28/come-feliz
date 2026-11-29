/**
 * Reads local data for a screen without ever turning a failed read into "no data".
 * On success the data is applied and the error is cleared; on failure the data already on screen is left
 * untouched and the error is raised, so the screen can say so and offer to try again.
 * `live` lets a screen drop the result of a read it no longer cares about.
 */
export async function loadKeepingData<T>(
  read: () => Promise<T>,
  apply: (value: T) => void,
  setError: (failed: boolean) => void,
  live: () => boolean = () => true,
): Promise<void> {
  try {
    const value = await read();
    if (!live()) return;
    apply(value);
    setError(false);
  } catch {
    if (live()) setError(true);
  }
}

/**
 * Runs a write for a screen: a failure is never silent. The error flag is raised (the screen shows a
 * message and the person can try again) and cleared by the next attempt that succeeds. Returns whether
 * the write went through.
 */
export async function runGuarded(task: () => Promise<void>, setError: (failed: boolean) => void): Promise<boolean> {
  try {
    await task();
    setError(false);
    return true;
  } catch {
    setError(true);
    return false;
  }
}
