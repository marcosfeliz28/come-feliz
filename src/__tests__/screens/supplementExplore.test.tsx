// The navigation behaviour itself is covered with the real expo-router in supplementNavReal.test.tsx; this file only
// covers the pure stack arithmetic.
import { entriesAboveList, entriesAtTop, openSupplementList } from '../../lib/supplementNav';

const st = (...names: string[]) => ({ routes: names.map((name) => ({ name })) });

test('entriesAboveList counts the entries above the last list below the top, 0 when there is none', () => {
  expect(entriesAboveList(null)).toBe(0);
  expect(entriesAboveList(st('supplement'))).toBe(0);
  expect(entriesAboveList(st('(tabs)', 'supplements', 'supplement'))).toBe(1);
  expect(entriesAboveList(st('(tabs)', 'supplements', 'supplement', 'supplement'))).toBe(2);
  expect(entriesAboveList(st('(tabs)', 'supplements', 'supplement', 'supplements', 'supplement'))).toBe(1);
  expect(entriesAboveList({ index: 1, routes: [{ name: 'supplements' }, { name: 'supplement' }, { name: 'x' }] })).toBe(1);
});

test('entriesAtTop counts consecutive entries at the top', () => {
  expect(entriesAtTop(st('other', 'supplement', 'supplement'))).toBe(2);
  expect(entriesAtTop(st('supplement', 'other'))).toBe(0);
});

test('openSupplementList: dismiss(n) with a list below; with none, drop extra entries then replace', () => {
  const nav = { dismiss: jest.fn(), replace: jest.fn() };
  openSupplementList(nav, st('(tabs)', 'supplements', 'supplement', 'supplement'));
  expect(nav.dismiss).toHaveBeenCalledWith(2);
  expect(nav.replace).not.toHaveBeenCalled();
  nav.dismiss.mockClear();
  openSupplementList(nav, st('other', 'supplement', 'supplement'));
  expect(nav.dismiss).toHaveBeenCalledWith(1);
  expect(nav.replace).toHaveBeenCalledWith('/supplements');
  nav.dismiss.mockClear();
  nav.replace.mockClear();
  openSupplementList(nav, st('supplement'));
  expect(nav.dismiss).not.toHaveBeenCalled();
  expect(nav.replace).toHaveBeenCalledWith('/supplements');
});
