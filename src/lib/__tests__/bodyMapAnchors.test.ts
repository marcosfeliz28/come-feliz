import { BODY_MAP_HEIGHT, BODY_MAP_WIDTH, BODY_ZONES } from '../bodyMap21';
import { SW15_REGIONS } from '../../data/sw15Atlas';

type Pt = readonly [number, number];

function polygons(d: string): Pt[][] {
  return d.split('Z').map((s) => (s.match(/-?\d+/g) ?? []).map(Number)).filter((n) => n.length >= 6).map((n) => {
    const poly: Pt[] = [];
    for (let i = 0; i < n.length; i += 2) poly.push([n[i], n[i + 1]]);
    return poly;
  });
}

/** Horizontal ray (even-odd), same plane as the artwork (1440x2560). */
function inside(p: Pt, poly: readonly Pt[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[j];
    if ((y1 > p[1]) !== (y2 > p[1]) && p[0] < ((x2 - x1) * (p[1] - y1)) / (y2 - y1) + x1) c = !c;
  }
  return c;
}

function edgeDistance(p: Pt, poly: readonly Pt[]): number {
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const t = Math.max(0, Math.min(1, ((p[0] - x1) * dx + (p[1] - y1) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(p[0] - x1 - t * dx, p[1] - y1 - t * dy));
  }
  return best;
}

const anchor = (z: { x: number; y: number }): Pt => [(z.x / 1000) * BODY_MAP_WIDTH, (z.y / 1000) * BODY_MAP_HEIGHT];
const regionsAt = (side: 'front' | 'back', p: Pt) => BODY_ZONES.filter((z) => z.side === side && z.paths.some((d) => polygons(d).some((poly) => inside(p, poly)))).map((z) => z.id);

describe('exclusive ownership of the 21 anchors (plane 1440x2560)', () => {
  it.each(BODY_ZONES.map((z) => [z.id, z] as const))('%s: its anchor falls in its own region and in no other', (id, zone) => {
    expect(regionsAt(zone.side, anchor(zone))).toEqual([id]);
  });

  it.each(BODY_ZONES.map((z) => [z.id, z] as const))('%s: the anchor keeps a margin of at least 20 plane units to the edges of every region', (_id, zone) => {
    const p = anchor(zone);
    for (const other of BODY_ZONES.filter((z) => z.side === zone.side)) {
      for (const d of other.paths) for (const poly of polygons(d)) {
        if (other.id !== zone.id) expect(edgeDistance(p, poly)).toBeGreaterThanOrEqual(20);
      }
    }
  });

  it.each(BODY_ZONES.map((z) => [z.id, z] as const))('%s: the touch surface rendered by the map (SW15 region path) contains its marker anchor', (_id, zone) => {
    const region = SW15_REGIONS[zone.side].find((r) => r.id === zone.regionId)!;
    expect(region.path).toBe(zone.paths.join(' '));
    expect(polygons(region.path!).some((poly) => inside(anchor(region as { x: number; y: number }), poly))).toBe(true);
  });
});
