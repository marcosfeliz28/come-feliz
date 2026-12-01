/// <reference types="jest" />
import { en } from '../en';
import { es } from '../es';

type Tree = { [key: string]: unknown };

function flatten(obj: Tree, prefix = ''): Map<string, unknown> {
  const out = new Map<string, unknown>();
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      flatten(v as Tree, key).forEach((val, kk) => out.set(kk, val));
    } else {
      out.set(key, v);
    }
  }
  return out;
}

const placeholders = (s: string) => (s.match(/{{\s*\w+\s*}}/g) ?? []).map((p) => p.replace(/\s/g, '')).sort();

describe('translations', () => {
  const esFlat = flatten(es as unknown as Tree);
  const enFlat = flatten(en as unknown as Tree);

  it('have the same keys', () => {
    expect([...enFlat.keys()].sort()).toEqual([...esFlat.keys()].sort());
  });

  it('use the same placeholders and no empty strings', () => {
    for (const [key, value] of esFlat) {
      const other = enFlat.get(key);
      if (typeof value === 'string') {
        expect(value.trim()).not.toBe('');
        expect({ key, p: placeholders(other as string) }).toEqual({ key, p: placeholders(value) });
      } else if (Array.isArray(value)) {
        expect({ key, n: (other as unknown[]).length }).toEqual({ key, n: value.length });
      }
    }
  });

  it('has the Apariencia and Reducir movimiento labels in both languages', () => {
    const keys = [
      'settings.appearanceTitle', 'settings.appearanceSystem', 'settings.appearanceLight', 'settings.appearanceDark', 'settings.appearanceHint',
      'settings.reduceMotionTitle', 'settings.reduceMotionSystem', 'settings.reduceMotionOn', 'settings.reduceMotionOff', 'settings.reduceMotionHint',
      'editorial.settingsSetInApp',
    ];
    for (const key of keys) {
      expect({ key, es: typeof esFlat.get(key) }).toEqual({ key, es: 'string' });
      expect({ key, en: typeof enFlat.get(key) }).toEqual({ key, en: 'string' });
    }
  });

  it('keeps the new navigation, welcome and Plans copy present in English', () => {
    const keys = [
      'tabs.macros', 'tabs.exercises', 'tabs.log', 'tabs.plans', 'tabs.coach',
      'onboarding.welcomeBodyPlans', 'onboarding.pathTitle', 'onboarding.pathPlans', 'onboarding.pathCounter',
      'plans.sectionTitle', 'plans.previewBadge', 'plans.hub.banner', 'plans.product.includes', 'plans.product.excludes',
      'plans.eligibility.title', 'plans.guide.exampleBadge',
    ];
    const sharedTerms = new Set(['tabs.macros', 'tabs.plans', 'tabs.coach']);
    for (const key of keys) {
      const english = enFlat.get(key);
      const spanish = esFlat.get(key);
      expect({ key, type: typeof english }).toEqual({ key, type: typeof spanish });
      if (!sharedTerms.has(key)) expect(english).not.toEqual(spanish);
      if (typeof english === 'string') expect(english.trim()).not.toBe('');
    }
  });
});
