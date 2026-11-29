import { loadKeepingData } from '../loadGuard';

test('success applies the data and clears the error', async () => {
  const apply = jest.fn();
  const setError = jest.fn();
  await loadKeepingData(() => Promise.resolve([1, 2]), apply, setError);
  expect(apply).toHaveBeenCalledWith([1, 2]);
  expect(setError).toHaveBeenLastCalledWith(false);
});

test('failure keeps the data (apply never called) and raises the error', async () => {
  const apply = jest.fn();
  const setError = jest.fn();
  await loadKeepingData(() => Promise.reject(new Error('db')), apply, setError);
  expect(apply).not.toHaveBeenCalled();
  expect(setError).toHaveBeenCalledTimes(1);
  expect(setError).toHaveBeenCalledWith(true);
});

test('a retry after a failure recovers and clears the error', async () => {
  const apply = jest.fn();
  const setError = jest.fn();
  let fail = true;
  const read = () => (fail ? Promise.reject(new Error('db')) : Promise.resolve('ok'));
  await loadKeepingData(read, apply, setError);
  fail = false;
  await loadKeepingData(read, apply, setError);
  expect(apply).toHaveBeenCalledWith('ok');
  expect(setError).toHaveBeenLastCalledWith(false);
});

test('an empty result is applied as empty and is not an error', async () => {
  const apply = jest.fn();
  const setError = jest.fn();
  await loadKeepingData(() => Promise.resolve([]), apply, setError);
  expect(apply).toHaveBeenCalledWith([]);
  expect(setError).toHaveBeenLastCalledWith(false);
});

test('a stale read changes nothing', async () => {
  const apply = jest.fn();
  const setError = jest.fn();
  await loadKeepingData(() => Promise.reject(new Error('db')), apply, setError, () => false);
  await loadKeepingData(() => Promise.resolve(1), apply, setError, () => false);
  expect(apply).not.toHaveBeenCalled();
  expect(setError).not.toHaveBeenCalled();
});

describe('runGuarded', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded here to keep the file's imports as they were
  const { runGuarded } = require('../loadGuard') as typeof import('../loadGuard');
  it('a failed write raises the error flag and returns false; the next success clears it', async () => {
    const flags: boolean[] = [];
    expect(await runGuarded(async () => { throw new Error('disk full'); }, (f) => flags.push(f))).toBe(false);
    expect(await runGuarded(async () => undefined, (f) => flags.push(f))).toBe(true);
    expect(flags).toEqual([true, false]);
  });
});
