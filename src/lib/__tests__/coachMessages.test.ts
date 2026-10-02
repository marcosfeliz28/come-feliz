/// <reference types="jest" />
import { COACH_TIPS } from '../../data/coachTips';
import { addDays } from '../dates';
import { interleaveTips, sanitizeLiveMessage, tipOfDay, TIP_EPOCH } from '../coachTips';

describe('the 200 reserve messages of the coach', () => {
  it('200 messages in both languages, short, none repeated', () => {
    expect(COACH_TIPS).toHaveLength(200);
    for (const tip of COACH_TIPS) {
      expect(tip.es.trim().length).toBeGreaterThan(20);
      expect(tip.en.trim().length).toBeGreaterThan(20);
      expect(tip.es.length).toBeLessThanOrEqual(140);
      expect(tip.en.length).toBeLessThanOrEqual(140);
    }
    expect(new Set(COACH_TIPS.map((t) => t.es)).size).toBe(200);
    expect(new Set(COACH_TIPS.map((t) => t.en)).size).toBe(200);
  });

  it('no promises of results, no medical advice words', () => {
    const banned = /garantiz|milagro|detox|desintoxic|quema grasa|adelgaza rápido|cura |medicamento|guaranteed|miracle|burns fat/i;
    expect(COACH_TIPS.filter((t) => banned.test(t.es) || banned.test(t.en))).toEqual([]);
  });

  it('one per day, the same for everybody, going through the topics in turn; after 200 days they start again', () => {
    const ordered = interleaveTips(COACH_TIPS);
    expect(ordered).toHaveLength(200);
    expect(new Set(ordered).size).toBe(200);
    // Ten days in a row: ten different topics.
    expect(new Set(Array.from({ length: 10 }, (_, i) => tipOfDay(addDays(TIP_EPOCH, i)).topic)).size).toBe(10);
    expect(tipOfDay('2026-10-02')).toBe(tipOfDay('2026-10-02'));
    expect(tipOfDay(addDays('2026-10-02', 200))).toBe(tipOfDay('2026-10-02'));
    expect(tipOfDay('2025-12-25')).toBeDefined();
  });
});

describe('a message from the coach', () => {
  it('only well-formed messages are shown', () => {
    const ok = { id: 'm1', text: ' Hoy toma agua ', createdAt: '2026-10-02T14:00:00Z', audience: 'coach' };
    expect(sanitizeLiveMessage(ok)).toEqual({ id: 'm1', text: 'Hoy toma agua', createdAt: '2026-10-02T14:00:00Z', audience: 'coach' });
    expect(sanitizeLiveMessage({ ...ok, audience: 'x' })?.audience).toBe('all');
    expect(sanitizeLiveMessage({ ...ok, text: '' })).toBeNull();
    expect(sanitizeLiveMessage({ ...ok, createdAt: 'ayer' })).toBeNull();
    expect(sanitizeLiveMessage(null)).toBeNull();
  });
});
