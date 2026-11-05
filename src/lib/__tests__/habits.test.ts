import { addHabit, emptyHabits, isDone, removeHabit, sanitizeHabits, toggleHabit, weekCount } from '../habits';

describe('daily habits', () => {
  const base = addHabit(addHabit(emptyHabits(), { id: 'a', preset: 'veg' }), { id: 'b', name: '  Caminar con mi perro ' });

  it('keeps presets and own names, drops invalid ones', () => {
    expect(base.habits).toEqual([{ id: 'a', preset: 'veg' }, { id: 'b', name: 'Caminar con mi perro' }]);
    expect(sanitizeHabits({ habits: [{ id: 'x' }, { id: 'a', preset: 'nope' }, { id: 'c', name: 'ok' }, { id: 'c', name: 'dup' }] }).habits).toEqual([{ id: 'c', name: 'ok' }]);
    expect(sanitizeHabits('x')).toEqual(emptyHabits());
  });

  it('limits to 8 habits', () => {
    let s = emptyHabits();
    for (let i = 0; i < 12; i++) s = addHabit(s, { id: `h${i}`, name: `h${i}` });
    expect(s.habits).toHaveLength(8);
  });

  it('ticks and unticks a day, and counts the last 7 days', () => {
    let s = toggleHabit(base, 'a', '2026-11-05');
    s = toggleHabit(s, 'a', '2026-11-03');
    s = toggleHabit(s, 'a', '2026-10-20');
    expect(isDone(s, 'a', '2026-11-05')).toBe(true);
    expect(weekCount(s, 'a', '2026-11-05')).toBe(2);
    s = toggleHabit(s, 'a', '2026-11-05');
    expect(isDone(s, 'a', '2026-11-05')).toBe(false);
    expect(toggleHabit(s, 'zzz', '2026-11-05')).toBe(s);
  });

  it('removing a habit removes its ticks', () => {
    const s = removeHabit(toggleHabit(base, 'a', '2026-11-05'), 'a');
    expect(s.habits.map((h) => h.id)).toEqual(['b']);
    expect(s.done).toEqual({});
  });
});
