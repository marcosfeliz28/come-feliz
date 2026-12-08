/// <reference types="jest" />
/*
 * src/lib/wallClock.ts (QA 54 step 11). Jest runs with TZ=America/New_York (jest.global-setup.js), which plays the zone the
 * JS engine cached at launch; the zone the phone reports NOW is passed explicitly, as after a trip.
 */
import { currentTimeZone, toZoneWallClock, zoneOffsetMinutes } from '../wallClock';

const mockCalendars: { value: { timeZone: string | null }[] | (() => never) } = { value: [{ timeZone: null }] };
jest.mock('expo-localization', () => ({
  getCalendars: () => (typeof mockCalendars.value === 'function' ? mockCalendars.value() : mockCalendars.value),
}));

const iso = (d: Date) => d.toISOString();

describe('currentTimeZone', () => {
  afterEach(() => {
    mockCalendars.value = [{ timeZone: null }];
  });

  it('reads the zone from the native side first (fresh after a change)', () => {
    mockCalendars.value = [{ timeZone: 'America/Santo_Domingo' }];
    expect(currentTimeZone()).toBe('America/Santo_Domingo');
  });

  it('falls back to Intl, then UTC', () => {
    expect(currentTimeZone()).toBe('America/New_York');
    mockCalendars.value = () => {
      throw new Error('no native module');
    };
    expect(currentTimeZone()).toBe('America/New_York');
    const spy = jest.spyOn(Intl, 'DateTimeFormat').mockImplementationOnce(() => {
      throw new Error('no Intl');
    });
    expect(currentTimeZone()).toBe('UTC');
    spy.mockRestore();
  });
});

describe('zoneOffsetMinutes', () => {
  it('reads the offset of a zone at an instant, DST included', () => {
    expect(zoneOffsetMinutes('America/Santo_Domingo', new Date('2026-12-09T12:00:00Z'))).toBe(-240);
    expect(zoneOffsetMinutes('America/New_York', new Date('2026-12-09T12:00:00Z'))).toBe(-300);
    expect(zoneOffsetMinutes('America/New_York', new Date('2026-07-09T12:00:00Z'))).toBe(-240);
    expect(zoneOffsetMinutes('Asia/Kolkata', new Date('2026-12-09T12:00:00Z'))).toBe(330);
    expect(zoneOffsetMinutes('UTC', new Date('2026-12-09T12:00:30.500Z'))).toBe(0);
  });

  it('is null for a zone it cannot read', () => {
    expect(zoneOffsetMinutes('Not/AZone', new Date())).toBeNull();
  });
});

describe('toZoneWallClock', () => {
  it('leaves the date alone when the engine and the phone agree', () => {
    const at = new Date(2026, 11, 9, 7, 55);
    expect(toZoneWallClock(at, 'America/New_York')).toBe(at);
  });

  it('QA 54: a 7:55 planned with the cached New York offset rings at 7:55 in Santo Domingo, not 8:55', () => {
    const at = new Date(2026, 11, 9, 7, 55); // 07:55 New York = 12:55Z
    expect(iso(at)).toBe('2026-12-09T12:55:00.000Z');
    expect(iso(toZoneWallClock(at, 'America/Santo_Domingo'))).toBe('2026-12-09T11:55:00.000Z'); // 07:55 UTC−4
  });

  it('and westwards: a phone now one hour behind the cached zone rings one hour later in absolute time', () => {
    const at = new Date(2026, 11, 9, 19, 12);
    expect(iso(toZoneWallClock(at, 'America/Chicago'))).toBe('2026-12-10T01:12:00.000Z'); // 19:12 UTC−6
  });

  it('follows DST in the target zone (summer and winter)', () => {
    expect(iso(toZoneWallClock(new Date(2026, 6, 9, 8, 0), 'Europe/Madrid'))).toBe('2026-07-09T06:00:00.000Z');
    expect(iso(toZoneWallClock(new Date(2026, 11, 9, 8, 0), 'Europe/Madrid'))).toBe('2026-12-09T07:00:00.000Z');
  });

  it('a wall clock skipped by the DST jump lands after it; a repeated one on a real instant', () => {
    // Madrid jumps 02:00 → 03:00 on 29 March 2026: 02:30 does not exist.
    expect(iso(toZoneWallClock(new Date(2026, 2, 29, 2, 30), 'Europe/Madrid'))).toBe('2026-03-29T01:30:00.000Z'); // 03:30 CEST
    // Madrid repeats 02:00–03:00 on 25 October 2026.
    const repeated = toZoneWallClock(new Date(2026, 9, 25, 2, 30), 'Europe/Madrid');
    expect(['2026-10-25T00:30:00.000Z', '2026-10-25T01:30:00.000Z']).toContain(iso(repeated));
  });

  it('keeps the date when the zone cannot be read', () => {
    const at = new Date(2026, 11, 9, 7, 55);
    expect(toZoneWallClock(at, 'Not/AZone')).toBe(at);
  });
});
