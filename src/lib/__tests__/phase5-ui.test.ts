/// <reference types="jest" />
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { easeOut } from '../motion';
import { DEFAULT_SHARE_OPTIONS, shareCardContent, STORY_SIZE } from '../shareCard';
import { portionRange, wavePath } from '../visuals';

const totals = { kcal: 1850, protein: 92, carbs: 210, fat: 61 };

describe('Stories card', () => {
  it('shows no figures until the user turns them on, and keeps the phrase', () => {
    // A neutral phrase by default (redesign COM01); the figures are off until chosen.
    expect(shareCardContent(DEFAULT_SHARE_OPTIONS, totals, 5)).toEqual({ headlineKey: 'share.phrase.logged', numbers: null, streakDays: 5 });
    expect(shareCardContent({ ...DEFAULT_SHARE_OPTIONS, phrase: 'healthy' }, totals, 5).headlineKey).toBe('share.phrase.healthy');
    expect(shareCardContent({ ...DEFAULT_SHARE_OPTIONS, numbers: true }, totals, 5).numbers).toEqual(totals);
  });

  it('can drop the "healthy" claim and the streak; never carries weight or identity', () => {
    const content = shareCardContent({ phrase: 'happy', numbers: true, streak: false }, { ...totals, weightKg: 80, name: 'Ana' } as never, 5);
    expect(content).toEqual({ headlineKey: 'share.phrase.happy', numbers: totals, streakDays: null });
    expect(shareCardContent(DEFAULT_SHARE_OPTIONS, totals, 0).streakDays).toBeNull();
  });

  it('has the requested phrase and a matching English one', () => {
    // The owner's phrase is still there to choose; the default one says nothing about health.
    expect(es.share.phrase.healthy).toBe('Hoy comí feliz y saludable en RD 🇩🇴');
    expect(es.share.phrase.happy).not.toMatch(/saludable/);
    expect(es.share.phrase.logged).toBe('Hoy registré mi alimentación');
    expect(en.share.phrase.healthy).toMatch(/happy and healthy/);
    expect(en.share.phrase.logged).not.toMatch(/healthy|happy/);
  });

  it('is sized for Stories (9:16)', () => {
    expect(STORY_SIZE.height / STORY_SIZE.width).toBeCloseTo(16 / 9);
  });
});

describe('portion slider', () => {
  it('goes from 5 g to three times the estimate, in 5 g steps', () => {
    expect(portionRange(150)).toEqual({ min: 5, max: 450 });
    expect(portionRange(33)).toEqual({ min: 5, max: 100 });
    expect(portionRange(0)).toEqual({ min: 5, max: 50 });
  });
});

describe('water tank', () => {
  it('draws a closed wave between the given level and the bottom', () => {
    const d = wavePath(30, 4, 0);
    expect(d.startsWith('M0,')).toBe(true);
    expect(d.endsWith('L44,60 L0,60 Z')).toBe(true);
    const ys = [...d.matchAll(/L\d+,([\d.]+)/g)].map((m) => Number(m[1])).slice(0, -2);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(26);
    expect(Math.max(...ys)).toBeLessThanOrEqual(34);
    // Still water is flat.
    expect(new Set([...wavePath(30, 0, 0).matchAll(/,([\d.]+)/g)].map((m) => m[1]).slice(0, -2)).size).toBe(1);
  });

  it('eases out and stops exactly at the target', () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    expect(easeOut(2)).toBe(1);
    expect(easeOut(0.5)).toBeGreaterThan(0.5);
  });
});
