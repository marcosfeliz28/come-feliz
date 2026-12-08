/*
 * The 16-week plans were removed (owner, 7 Dec 2026: PLAN_WEEKS is 4, 8 and 12). No user-visible string, in either language,
 * may still offer them («4, 8, 12 o 16 semanas», «16 weeks», «4 meses»).
 */
import { en } from '../en';
import { es } from '../es';
import { PLAN_WEEKS } from '../../lib/plans';

function strings(node: unknown, path = ''): [string, string][] {
  if (typeof node === 'string') return [[path, node]];
  if (Array.isArray(node)) return node.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (node && typeof node === 'object') return Object.entries(node).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  return [];
}

describe('no user-visible string offers a 16-week plan', () => {
  it('the plan lengths are 4, 8 and 12 weeks', () => {
    expect([...PLAN_WEEKS]).toEqual([4, 8, 12]);
  });

  it.each([
    ['es', es],
    ['en', en],
  ])('%s', (_lang, dict) => {
    const offenders = strings(dict).filter(([, text]) => /\b16\s*(semanas|weeks)\b|\b4 meses\b|\b4 months\b|o 16\b|or 16\b/i.test(text));
    expect(offenders).toEqual([]);
  });

  it('the plan rows say 1, 2 or 3 months (4, 8 or 12 weeks)', () => {
    expect(es.coachS2.planRow).toContain('1, 2 o 3 meses (4, 8 o 12 semanas)');
    expect(en.coachS2.planRow).toContain('1, 2 or 3 months (4, 8 or 12 weeks)');
    expect(es.plans.planCard).toContain('(4, 8 o 12 semanas)');
    expect(en.plans.planCard).toContain('(4, 8 or 12 weeks)');
  });
});
