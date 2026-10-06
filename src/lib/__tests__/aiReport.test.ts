/// <reference types="jest" />
/*
 * «Reportar un problema con este resultado»: what the app sends stays within the server's limits
 * (server/src/routes/aiReport.ts) and never carries the photo.
 */
import { AI_REPORT_NOTE_MAX, AI_REPORT_REASONS, aiReportPayload } from '../aiReport';

const item = (name: string, grams: number, calories: number) => ({ name, grams, calories });

describe('the AI report payload', () => {
  it('the reason, the trimmed note, the key and what the AI answered, rounded', () => {
    expect(aiReportPayload('wrong_food', '  Era moro, no arroz  ', 'abcd-1234-efgh', [item('Arroz blanco', 180.4, 233.6)])).toEqual({
      reason: 'wrong_food',
      note: 'Era moro, no arroz',
      requestKey: 'abcd-1234-efgh',
      items: [{ name: 'Arroz blanco', grams: 180, kcal: 234 }],
    });
  });

  it('an empty note and a bad key are left out', () => {
    const p = aiReportPayload('other', '   ', 'no spaces here', []);
    expect(p).toEqual({ reason: 'other', items: [] });
    expect(aiReportPayload('other', '', null, []).requestKey).toBeUndefined();
  });

  it('within the server limits: note, number of foods, name length and amounts', () => {
    const p = aiReportPayload(
      'wrong_amount',
      'ñ'.repeat(AI_REPORT_NOTE_MAX + 50),
      'key-12345678',
      [item('x'.repeat(300), 9999, -5), item('', 10, 10), item('Pan', Number.NaN, 10), ...Array.from({ length: 30 }, (_, i) => item(`Comida ${i}`, 10, 20))],
    );
    expect([...p.note!]).toHaveLength(AI_REPORT_NOTE_MAX);
    expect(p.items).toHaveLength(20);
    expect(p.items[0]).toEqual({ name: 'x'.repeat(120), grams: 5000, kcal: 0 });
    expect(p.items.some((i) => i.name === '' || i.name === 'Pan')).toBe(false);
  });

  it('the same reasons as the server', () => {
    expect(AI_REPORT_REASONS).toEqual(['wrong_food', 'wrong_amount', 'offensive', 'other']);
  });
});
