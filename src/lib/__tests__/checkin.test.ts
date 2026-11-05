import { checkInDisplayText, checkInText, parseCheckIn, sanitizeCheckIn, weekStart, type CheckInWords } from '../checkin';

const words: CheckInWords = {
  title: (w) => `📋 Revisión semanal (semana del ${w})`,
  feeling: (n) => `Cómo me sentí: ${n} de 5`,
  weight: (kg) => `Peso: ${kg} kg`,
  days: (n) => `Días anotados: ${n} de 7`,
  hardest: 'Lo que más me costó',
  proud: 'Lo que me salió bien',
  question: 'Mi pregunta',
};

describe('weekly check-in', () => {
  it('round-trips through the chat text and reads like a message', () => {
    const text = checkInText({ v: 1, week: '2026-11-02', feeling: 4, weightKg: 72.44, daysLogged: 5, hardest: ' La cena\n del viernes ', proud: 'Caminé 3 días' }, words);
    expect(text.split('\n').slice(0, 6)).toEqual([
      '📋 Revisión semanal (semana del 2026-11-02)',
      'Cómo me sentí: 4 de 5',
      'Peso: 72.4 kg',
      'Días anotados: 5 de 7',
      'Lo que más me costó: La cena del viernes',
      'Lo que me salió bien: Caminé 3 días',
    ]);
    expect(parseCheckIn(text)).toEqual({ v: 1, week: '2026-11-02', feeling: 4, weightKg: 72.4, daysLogged: 5, hardest: 'La cena del viernes', proud: 'Caminé 3 días' });
    expect(checkInDisplayText(text)).not.toContain('cf-checkin');
    expect(checkInDisplayText(text).split('\n')).toHaveLength(6);
  });

  it('leaves out what the client did not share', () => {
    const text = checkInText({ v: 1, week: '2026-11-02', feeling: 2 }, words);
    expect(text).not.toContain('Peso');
    expect(parseCheckIn(text)).toEqual({ v: 1, week: '2026-11-02', feeling: 2 });
  });

  it('rejects broken or made-up data', () => {
    expect(sanitizeCheckIn({ v: 1, week: '2026-11-02', feeling: 6 })).toBeNull();
    expect(sanitizeCheckIn({ v: 2, week: '2026-11-02', feeling: 3 })).toBeNull();
    expect(sanitizeCheckIn({ v: 1, week: 'ayer', feeling: 3 })).toBeNull();
    expect(sanitizeCheckIn({ v: 1, week: '2026-11-02', feeling: 3, weightKg: 9999, daysLogged: 9 })).toEqual({ v: 1, week: '2026-11-02', feeling: 3 });
    expect(parseCheckIn('Hola Marcos')).toBeNull();
    expect(parseCheckIn('[cf-checkin-v1 {roto}]')).toBeNull();
    expect(() => checkInText({ v: 1, week: 'x', feeling: 3 }, words)).toThrow('bad_checkin');
  });

  it('only reads the data line at the very end', () => {
    expect(parseCheckIn('[cf-checkin-v1 {"v":1,"week":"2026-11-02","feeling":3}] y algo más')).toBeNull();
  });

  it('finds the Monday of the week', () => {
    expect(weekStart('2026-11-05')).toBe('2026-11-02');
    expect(weekStart('2026-11-02')).toBe('2026-11-02');
    expect(weekStart('2026-11-08')).toBe('2026-11-02');
    expect(weekStart('2027-01-01')).toBe('2026-12-28');
  });
});
