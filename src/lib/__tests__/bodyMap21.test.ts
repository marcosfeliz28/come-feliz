import { BODY_MAP_HEIGHT, BODY_MAP_WIDTH, BODY_ZONES } from '../bodyMap21';
import { OWN_ZONES } from '../ownExercises';
import { SW15_REGIONS } from '../../data/sw15Atlas';

const FRONT = ['neck', 'frontDelts', 'pecs', 'biceps', 'forearms', 'obliques', 'abs', 'quads', 'shins', 'soleus'];
const BACK = ['traps', 'sideDelts', 'rearDelts', 'triceps', 'lats', 'lowerBack', 'glutes', 'hipAbductors', 'innerThigh', 'hamstrings', 'calves'];

describe('body map of 21 zones', () => {
  it('has exactly 10 front and 11 rear zones', () => {
    expect(BODY_ZONES.filter((z) => z.side === 'front').map((z) => z.id)).toEqual(FRONT);
    expect(BODY_ZONES.filter((z) => z.side === 'back').map((z) => z.id)).toEqual(BACK);
    expect(new Set(BODY_ZONES.map((z) => z.id)).size).toBe(21);
  });

  it.each(BODY_ZONES.map((z) => [z.id, z] as const))('%s has ES/EN labels, two paths inside the image and an existing category', (_id, zone) => {
    expect(zone.es.trim()).not.toBe('');
    expect(zone.en.trim()).not.toBe('');
    expect(zone.paths).toHaveLength(2);
    for (const d of zone.paths) {
      expect(d).toMatch(/^M-?\d+ -?\d+( L-?\d+ -?\d+){2,} Z$/);
      const nums = (d.match(/-?\d+/g) ?? []).map(Number);
      nums.forEach((n, i) => {
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThanOrEqual(i % 2 === 0 ? BODY_MAP_WIDTH : BODY_MAP_HEIGHT);
      });
    }
    expect(OWN_ZONES).toContain(zone.ownZone);
    expect(['stretch', 'full_body']).not.toContain(zone.ownZone);
    expect(SW15_REGIONS[zone.side].some((r) => r.id === zone.regionId)).toBe(true);
    expect(zone.x).toBeGreaterThan(0);
    expect(zone.x).toBeLessThan(1000);
  });

  it('keeps the agreed mapping to the strength categories', () => {
    const own = Object.fromEntries(BODY_ZONES.map((z) => [z.id, z.ownZone]));
    expect(own).toEqual({
      neck: 'back', frontDelts: 'shoulders', pecs: 'chest', biceps: 'arms', forearms: 'arms', obliques: 'core', abs: 'core',
      quads: 'legs', shins: 'calves', soleus: 'calves', traps: 'back', sideDelts: 'shoulders', rearDelts: 'shoulders',
      triceps: 'arms', lats: 'back', lowerBack: 'back', glutes: 'glutes', hipAbductors: 'glutes', innerThigh: 'legs',
      hamstrings: 'legs', calves: 'calves',
    });
  });
});
