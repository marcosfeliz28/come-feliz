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
