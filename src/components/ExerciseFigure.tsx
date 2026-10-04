import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Line, Path } from 'react-native-svg';

import { chains, cycleMs, GROUND_Y, motionFor, poseAt, svgPath, type Pose } from '../lib/exerciseMotion';
import { galaxy } from '../theme/galaxy';

/** About 30 frames a second: smooth enough for a figure, light for a modest phone. */
const FRAME_MS = 33;

const NEAR = '#E6DCFF';
const FAR = '#8E7BC9';

/**
 * The little figure that does an exercise (src/lib/exerciseMotion.ts). `playing`: it moves, in a loop;
 * otherwise it shows a still pose: `still` 0 is the start, 1 the end of the movement. Decorative: the
 * screen around it says what it shows. An exercise without a figure shows a plain icon.
 */
export function ExerciseFigure({ exercise, size, playing = false, still = 1 }: { exercise: string; size: number; playing?: boolean; still?: 0 | 1 }) {
  const motion = motionFor(exercise);
  const [t, setT] = useState(0);

  useEffect(() => {
    if (!playing || !motion) return;
    let frame = 0;
    let last = 0;
    const startedAt = Date.now();
    const tick = () => {
      const now = Date.now();
      if (now - last >= FRAME_MS) {
        last = now;
        setT((now - startedAt) % cycleMs(motion));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, motion]);

  if (!motion) {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Ionicons name="body-outline" size={size * 0.45} color={galaxy.moveText} />
      </View>
    );
  }

  const pose: Pose = playing ? poseAt(motion, t) : motion.poses[still === 0 ? 0 : 1];
  const { far, near, torso } = chains(pose);
  const front = motion.view === 'front';
  // Facing right in side view: a small eye shows which way the figure looks.
  const eye = front ? null : ([pose.head[0] + 3, pose.head[1] - 1] as const);
  const groundX = (pose.legNear[3][0] + pose.legFar[3][0] + pose.hip[0]) / 3;

  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} viewBox="0 0 120 120">
        <Line x1={6} y1={GROUND_Y + 0.5} x2={114} y2={GROUND_Y + 0.5} stroke={galaxy.border} strokeWidth={1.5} strokeLinecap="round" />
        <Ellipse cx={groundX} cy={GROUND_Y} rx={22} ry={2.5} fill="#000000" opacity={0.35} />
        {far.map((c, i) => (
          <Path key={`f${i}`} d={svgPath(c)} stroke={front ? NEAR : FAR} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        ))}
        <Path d={svgPath(torso)} stroke={NEAR} strokeWidth={8} strokeLinecap="round" fill="none" />
        <Circle cx={pose.head[0]} cy={pose.head[1]} r={7} fill={NEAR} />
        {eye && <Circle cx={eye[0]} cy={eye[1]} r={1.2} fill={galaxy.card} />}
        {near.map((c, i) => (
          <Path key={`n${i}`} d={svgPath(c)} stroke={NEAR} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        ))}
      </Svg>
    </View>
  );
}
