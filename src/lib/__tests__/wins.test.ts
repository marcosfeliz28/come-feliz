import { addWin, removeWin, sanitizeWins, winCounts, WIN_LIMITS, type Win } from '../wins';

const w = (id: string, kind: Win['kind'], date: string, text?: string): Win => (text ? { id, kind, date, text } : { id, kind, date });

describe('wins («Logros sin báscula»)', () => {
  it('keeps only valid stored wins, newest first', () => {
    const list = sanitizeWins([
      w('1', 'sleep', '2026-11-01'),
      { id: '2', kind: 'flying', date: '2026-11-02' },
      { id: '3', kind: 'energy', date: '2026-13-40' },
      w('4', 'other', '2026-11-03'),
      w('5', 'other', '2026-11-04', '  Corrí con mi hija  '),
      w('1', 'mood', '2026-11-05'),
      null,
      w('6', 'clothes', '2026-11-03', 'x'.repeat(500)),
    ]);
    expect(list.map((x) => x.id)).toEqual(['5', '6', '1']);
    expect(list[0]!.text).toBe('Corrí con mi hija');
    expect(list[1]!.text).toHaveLength(WIN_LIMITS.textChars);
    expect(sanitizeWins('nope')).toEqual([]);
  });

  it('does not double the same kind on the same day, but keeps ones with own words', () => {
    let list = addWin([], w('a', 'sleep', '2026-11-05'));
    list = addWin(list, w('b', 'sleep', '2026-11-05'));
    expect(list).toHaveLength(1);
    list = addWin(list, w('c', 'sleep', '2026-11-05', 'Dormí 8 horas'));
    list = addWin(list, w('d', 'sleep', '2026-11-06'));
    expect(list.map((x) => x.id)).toEqual(['d', 'c', 'a']);
  });

  it('ignores invalid wins and removes by id', () => {
    const list = [w('a', 'water', '2026-11-05')];
    expect(addWin(list, w('b', 'other', '2026-11-05'))).toEqual(list);
    expect(removeWin(list, 'a')).toEqual([]);
  });

  it('counts by kind, most frequent first', () => {
    const list = [w('1', 'energy', '2026-11-01'), w('2', 'sleep', '2026-11-02'), w('3', 'sleep', '2026-11-03'), w('4', 'clothes', '2026-11-03')];
    expect(winCounts(list)).toEqual([
      { kind: 'sleep', count: 2 },
      { kind: 'energy', count: 1 },
      { kind: 'clothes', count: 1 },
    ]);
  });
});
