/*
 * The little figures that do each exercise (owner's request, 4 October 2026: tap the figure and it
 * performs the movement). Our own drawings, made in code: no animation pack, no AI and nothing copied.
 * Each exercise is a few key poses of a stick figure on a 120 × 120 grid (ground at y = 110) that the
 * figure moves between, with a soft ease. The technique is pending Marcos's review.
 *
 * Side view, facing right: «near» limbs in front, «far» limbs behind (drawn fainter). Front view
 * (jumping jacks): «near» is the left side of the screen.
 */

export type Pt = readonly [number, number];
export type Pose = {
  head: Pt;
  neck: Pt;
  hip: Pt;
  /** Shoulder, elbow, hand. */
  armNear: readonly [Pt, Pt, Pt];
  armFar: readonly [Pt, Pt, Pt];
  /** Hip, knee, ankle, toe. */
  legNear: readonly [Pt, Pt, Pt, Pt];
  legFar: readonly [Pt, Pt, Pt, Pt];
};
export type Motion = {
  view: 'side' | 'front';
  /** Key poses; the second is the movement's «end» (the deepest or highest point). */
  poses: readonly Pose[];
  /** Milliseconds from each pose to the next (the last one goes back to the first). */
  ms: readonly number[];
  /**
   * Optional poses passed through halfway from each pose to the next, without stopping: a limb that
   * turns a lot (the thighs of a squat) keeps its length instead of cutting the corner.
   */
  via?: readonly (Pose | null)[];
};

export const GROUND_Y = 110;

const STAND: Pose = {
  head: [60, 19],
  neck: [60, 28],
  hip: [60, 60],
  armNear: [[60, 31], [62, 45], [63, 58]],
  armFar: [[58, 31], [57, 45], [57, 58]],
  legNear: [[60, 60], [62, 82], [61, 104], [69, 105]],
  legFar: [[58, 60], [57, 82], [57, 104], [65, 105]],
};

/** Standing with the arms already reaching forward, so they do not swing through the body. */
const SQUAT_START: Pose = {
  ...STAND,
  armNear: [[60, 31], [70, 41], [79, 51]],
  armFar: [[58, 31], [67, 42], [76, 52]],
};

/** Halfway down a squat. */
const SQUAT_HALF: Pose = {
  head: [66, 34],
  neck: [63, 42],
  hip: [52, 72],
  armNear: [[62, 45], [75, 51], [87, 55]],
  armFar: [[60, 45], [73, 51], [85, 55]],
  legNear: [[52, 72], [70, 84], [61, 104], [69, 105]],
  legFar: [[50, 72], [68, 85], [57, 104], [65, 105]],
};

/** Halfway into a lunge: the front foot on its way forward, the back knee on its way down. */
const LUNGE_HALF: Pose = {
  head: [59, 26],
  neck: [59, 35],
  hip: [59, 67],
  armNear: [[59, 38], [64, 51], [62, 64]],
  armFar: [[58, 38], [53, 51], [56, 64]],
  legNear: [[59, 67], [74, 83], [68, 104], [76, 105]],
  legFar: [[58, 67], [56, 89], [42, 103], [49, 107]],
};

/** Jumping jacks halfway: arms out to the sides, feet halfway apart. */
const JACK_HALF: Pose = {
  head: [60, 18],
  neck: [60, 27],
  hip: [60, 60],
  armNear: [[55, 30], [41, 31], [28, 33]],
  armFar: [[65, 30], [79, 31], [92, 33]],
  legNear: [[57, 60], [51, 82], [46, 103], [41, 105]],
  legFar: [[63, 60], [69, 82], [74, 103], [79, 105]],
};

export const MOTIONS: Record<string, Motion> = {
  squat: {
    view: 'side',
    via: [SQUAT_HALF, SQUAT_HALF],
    poses: [
      SQUAT_START,
      {
        head: [71, 49],
        neck: [65, 56],
        hip: [44, 80],
        armNear: [[63, 58], [77, 57], [90, 56]],
        armFar: [[61, 58], [75, 58], [88, 57]],
        legNear: [[44, 80], [66, 82], [61, 104], [69, 105]],
        legFar: [[42, 80], [64, 83], [57, 104], [65, 105]],
      },
    ],
    ms: [1200, 1200],
  },
  glute_bridge: {
    view: 'side',
    poses: [
      {
        head: [22, 100],
        neck: [30, 102],
        hip: [62, 103],
        armNear: [[33, 102], [46, 104], [59, 105]],
        armFar: [[31, 102], [44, 104], [57, 105]],
        legNear: [[62, 103], [78, 87], [86, 105], [94, 106]],
        legFar: [[60, 103], [76, 87], [84, 105], [92, 106]],
      },
      {
        head: [22, 100],
        neck: [30, 102],
        hip: [60, 91],
        armNear: [[33, 102], [46, 104], [59, 105]],
        armFar: [[31, 102], [44, 104], [57, 105]],
        legNear: [[60, 91], [79, 85], [86, 105], [94, 106]],
        legFar: [[58, 91], [77, 85], [84, 105], [92, 106]],
      },
    ],
    ms: [1100, 1100],
  },
  lunge: {
    view: 'side',
    via: [LUNGE_HALF, LUNGE_HALF],
    poses: [
      STAND,
      {
        head: [58, 33],
        neck: [58, 42],
        hip: [58, 74],
        armNear: [[58, 45], [66, 56], [60, 70]],
        armFar: [[57, 45], [49, 56], [55, 70]],
        legNear: [[58, 74], [78, 82], [74, 104], [82, 105]],
        legFar: [[57, 74], [54, 95], [34, 99], [40, 106]],
      },
    ],
    ms: [1300, 1300],
  },
  pushup: {
    view: 'side',
    poses: [
      {
        head: [101, 82],
        neck: [93, 85],
        hip: [62, 94],
        armNear: [[90, 86], [90, 98], [90, 109]],
        armFar: [[88, 86], [88, 98], [88, 109]],
        legNear: [[62, 94], [41, 99], [20, 104], [16, 109]],
        legFar: [[60, 94], [39, 99], [18, 104], [14, 109]],
      },
      {
        head: [102, 96],
        neck: [93, 97],
        hip: [62, 100],
        armNear: [[90, 97], [80, 102], [90, 109]],
        armFar: [[88, 97], [78, 102], [88, 109]],
        legNear: [[62, 100], [41, 102], [20, 104], [16, 109]],
        legFar: [[60, 100], [39, 102], [18, 104], [14, 109]],
      },
    ],
    ms: [1100, 1100],
  },
  superman: {
    view: 'side',
    poses: [
      {
        head: [97, 102],
        neck: [88, 104],
        hip: [56, 105],
        armNear: [[85, 104], [98, 107], [111, 108]],
        armFar: [[83, 104], [96, 107], [109, 108]],
        legNear: [[56, 105], [34, 106], [12, 106], [6, 108]],
        legFar: [[54, 105], [32, 106], [10, 106], [4, 108]],
      },
      {
        head: [96, 96],
        neck: [87, 99],
        hip: [56, 105],
        armNear: [[84, 100], [97, 98], [110, 95]],
        armFar: [[82, 100], [95, 98], [108, 95]],
        legNear: [[56, 105], [34, 102], [13, 98], [7, 96]],
        legFar: [[54, 105], [32, 102], [11, 98], [5, 96]],
      },
    ],
    ms: [1200, 1200],
  },
  plank: {
    view: 'side',
    poses: [
      {
        head: [98, 87],
        neck: [89, 89],
        hip: [58, 95],
        armNear: [[86, 90], [86, 104], [99, 105]],
        armFar: [[84, 90], [84, 104], [97, 105]],
        legNear: [[58, 95], [37, 99], [16, 103], [12, 108]],
        legFar: [[56, 95], [35, 99], [14, 103], [10, 108]],
      },
      // Holding still: only a breath.
      {
        head: [98, 86],
        neck: [89, 88],
        hip: [58, 94],
        armNear: [[86, 89], [86, 104], [99, 105]],
        armFar: [[84, 89], [84, 104], [97, 105]],
        legNear: [[58, 94], [37, 99], [16, 103], [12, 108]],
        legFar: [[56, 94], [35, 99], [14, 103], [10, 108]],
      },
    ],
    ms: [2000, 2000],
  },
  jumping_jack: {
    view: 'front',
    via: [JACK_HALF, JACK_HALF],
    poses: [
      {
        head: [60, 18],
        neck: [60, 27],
        hip: [60, 60],
        armNear: [[55, 30], [50, 43], [48, 56]],
        armFar: [[65, 30], [70, 43], [72, 56]],
        legNear: [[57, 60], [56, 82], [55, 104], [50, 106]],
        legFar: [[63, 60], [64, 82], [65, 104], [70, 106]],
      },
      {
        head: [60, 18],
        neck: [60, 27],
        hip: [60, 60],
        armNear: [[55, 30], [45, 20], [40, 8]],
        armFar: [[65, 30], [75, 20], [80, 8]],
        legNear: [[57, 60], [47, 81], [38, 102], [33, 104]],
        legFar: [[63, 60], [73, 81], [82, 102], [87, 104]],
      },
    ],
    ms: [450, 450],
  },
  walk: {
    view: 'side',
    poses: [
      {
        head: [60, 19],
        neck: [60, 28],
        hip: [60, 60],
        armNear: [[60, 31], [55, 44], [52, 57]],
        armFar: [[60, 31], [66, 44], [72, 55]],
        legNear: [[60, 60], [67, 81], [70, 103], [78, 104]],
        legFar: [[60, 60], [55, 82], [46, 102], [53, 106]],
      },
      {
        head: [60, 19],
        neck: [60, 28],
        hip: [60, 60],
        armNear: [[60, 31], [66, 44], [72, 55]],
        armFar: [[60, 31], [55, 44], [52, 57]],
        legNear: [[60, 60], [55, 82], [46, 102], [53, 106]],
        legFar: [[60, 60], [67, 81], [70, 103], [78, 104]],
      },
    ],
    ms: [600, 600],
  },
};

export function motionFor(id: string): Motion | undefined {
  return MOTIONS[id];
}

export function cycleMs(m: Motion): number {
  return m.ms.reduce((a, b) => a + b, 0);
}

/** Soft start and stop. */
const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const mixPt = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
function mixChain<T extends readonly Pt[]>(a: T, b: T, k: number): T {
  return a.map((p, i) => mixPt(p, b[i], k)) as unknown as T;
}

export function mixPose(a: Pose, b: Pose, k: number): Pose {
  return {
    head: mixPt(a.head, b.head, k),
    neck: mixPt(a.neck, b.neck, k),
    hip: mixPt(a.hip, b.hip, k),
    armNear: mixChain(a.armNear, b.armNear, k),
    armFar: mixChain(a.armFar, b.armFar, k),
    legNear: mixChain(a.legNear, b.legNear, k),
    legFar: mixChain(a.legFar, b.legFar, k),
  };
}

/** The figure `t` milliseconds into the movement (it loops). */
export function poseAt(m: Motion, t: number): Pose {
  const cycle = cycleMs(m);
  let rest = ((t % cycle) + cycle) % cycle;
  for (let i = 0; i < m.poses.length; i++) {
    if (rest <= m.ms[i]) {
      const from = m.poses[i];
      const to = m.poses[(i + 1) % m.poses.length];
      const k = ease(rest / m.ms[i]);
      const via = m.via?.[i];
      if (!via) return mixPose(from, to, k);
      return k < 0.5 ? mixPose(from, via, k * 2) : mixPose(via, to, (k - 0.5) * 2);
    }
    rest -= m.ms[i];
  }
  return m.poses[0];
}

/** The lines of a figure: limbs as point chains, and the torso. */
export function chains(p: Pose): { far: Pt[][]; near: Pt[][]; torso: Pt[] } {
  return {
    far: [[...p.legFar], [...p.armFar]],
    near: [[...p.legNear], [...p.armNear]],
    torso: [p.neck, p.hip],
  };
}

export const svgPath = (points: readonly Pt[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
