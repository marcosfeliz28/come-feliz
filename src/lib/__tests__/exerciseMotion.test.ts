/// <reference types="jest" />
/*
 * The little figures that do each exercise: every exercise of the guide has one, they stay on the grid
 * and above the ground, and no limb stretches or shrinks as they move (a stretched arm looks wrong).
 */
import { EXERCISES } from '../guideExample';
import { cycleMs, GROUND_Y, MOTIONS, poseAt, type Pose, type Pt } from '../exerciseMotion';

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Each segment's length: torso, upper arms, forearms, thighs, shins. */
function segments(p: Pose): Record<string, number> {
  return {
    torso: dist(p.neck, p.hip),
    upperArmNear: dist(p.armNear[0], p.armNear[1]),
    foreArmNear: dist(p.armNear[1], p.armNear[2]),
    upperArmFar: dist(p.armFar[0], p.armFar[1]),
    foreArmFar: dist(p.armFar[1], p.armFar[2]),
    thighNear: dist(p.legNear[0], p.legNear[1]),
    shinNear: dist(p.legNear[1], p.legNear[2]),
    thighFar: dist(p.legFar[0], p.legFar[1]),
    shinFar: dist(p.legFar[1], p.legFar[2]),
  };
}

const allPoints = (p: Pose): Pt[] => [p.head, p.neck, p.hip, ...p.armNear, ...p.armFar, ...p.legNear, ...p.legFar];

describe('exercise figures', () => {
  it('every exercise of the guide has its figure', () => {
    for (const e of EXERCISES) expect(MOTIONS[e.id]).toBeDefined();
  });

  it('each figure has its key poses and a time for each move', () => {
    for (const m of Object.values(MOTIONS)) {
      expect(m.poses.length).toBeGreaterThanOrEqual(2);
      expect(m.ms).toHaveLength(m.poses.length);
      expect(cycleMs(m)).toBeGreaterThan(500);
    }
  });

  it('limbs keep their length within 25 % all through the movement', () => {
    for (const [id, m] of Object.entries(MOTIONS)) {
      const base = segments(m.poses[0]);
      const cycle = cycleMs(m);
      const poses = Array.from({ length: 60 }, (_, i) => poseAt(m, (cycle * i) / 60));
      for (const p of poses) {
        for (const [name, length] of Object.entries(segments(p))) {
          expect([id, name, Math.abs(length / base[name] - 1) <= 0.25]).toEqual([id, name, true]);
        }
      }
    }
  });

  it('every point stays on the grid and nothing goes below the ground', () => {
    for (const [id, m] of Object.entries(MOTIONS)) {
      for (const p of m.poses) {
        for (const [x, y] of allPoints(p)) {
          expect([id, x >= 0 && x <= 120 && y >= 0 && y <= GROUND_Y]).toEqual([id, true]);
        }
      }
    }
  });

  it('the movement starts at the first pose, reaches the second, and loops', () => {
    const m = MOTIONS.squat;
    expect(poseAt(m, 0)).toEqual(m.poses[0]);
    expect(poseAt(m, m.ms[0]).hip[1]).toBeCloseTo(m.poses[1].hip[1], 5);
    expect(poseAt(m, cycleMs(m)).hip[1]).toBeCloseTo(m.poses[0].hip[1], 5);
    expect(poseAt(m, -100).hip[1]).toBeCloseTo(poseAt(m, cycleMs(m) - 100).hip[1], 5);
  });
});
