import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, View, type ImageSourcePropType } from 'react-native';

import { REPDB_CREDIT, REPDB_URL } from '../lib/exerciseLibrary';
import { openPage } from '../lib/links';
import { NATIVE_DRIVER } from '../lib/motion';
import { font } from '../theme';
import { galaxy } from '../theme/galaxy';
import { Text } from './typography';
import { ScreenImage } from './ScreenImage';

/** The drawings' own light background, so the frame and the drawing meet without a seam. */
export const DRAWING_BG = '#D8F0FC';

type Drawings = { EXERCISE_IMAGES: Record<string, readonly ImageSourcePropType[]>; MUSCLE_IMAGES: Record<string, ImageSourcePropType> };
let drawings: Drawings | null = null;

/** Loaded the first time a drawing is shown, not when the app starts (there are more than a thousand). */
function load(): Drawings {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  if (!drawings) drawings = require('../data/exerciseImages') as Drawings;
  return drawings;
}

/** An exercise's drawings: start and end of the movement, or a single one. */
export function exerciseDrawings(id: string): readonly ImageSourcePropType[] {
  return load().EXERCISE_IMAGES[id] ?? [];
}

/** A muscle's map (the muscle in orange on a grey body, transparent background), if RepDB has one. */
export function muscleImage(muscle: string): ImageSourcePropType | undefined {
  return load().MUSCLE_IMAGES[muscle];
}

/** The owner's own poster for a Library entry that one shows exactly (src/data/libraryPosters.ts), or undefined (the drawing stays). */
export function libraryPoster(id: string): ImageSourcePropType | undefined {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return (require('../data/libraryPosters') as { LIBRARY_POSTERS: Record<string, ImageSourcePropType> }).LIBRARY_POSTERS[id];
}

const POSTER_RATIO = 16 / 9;
const HOLD_MS = 800;
const FADE_MS = 240;

/**
 * An exercise of the library drawn by RepDB (owner's request, 4 October 2026: something better than
 * the little figures). `playing`: start and end take turns in a loop, as in the exercise; otherwise it
 * shows one drawing, `frame` 0 the start, 1 the end (the default). Decorative: the screen around it
 * says what it shows.
 */
export function ExerciseImage({ id, size, playing = false, frame = 1, radius = 16 }: { id: string; size: number; playing?: boolean; frame?: 0 | 1; radius?: number }) {
  const poster = libraryPoster(id);
  const frames = exerciseDrawings(id);
  const moving = playing && frames.length > 1;
  const [fade] = useState(() => new Animated.Value(0));

  useEffect(() => {
    fade.setValue(0);
    if (!moving) return;
    const step = (toValue: number) => Animated.timing(fade, { toValue, duration: FADE_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE_DRIVER });
    const loop = Animated.loop(Animated.sequence([Animated.delay(HOLD_MS), step(1), Animated.delay(HOLD_MS), step(0)]));
    loop.start();
    return () => loop.stop();
  }, [moving, fade]);

  const box = { width: size, height: size };
  if (poster) {
    // The whole 16:9 frame, no crop of head, feet or equipment. Android needs height: 'auto' with aspectRatio.
    return (
      <View style={{ width: size, borderRadius: radius, overflow: 'hidden', backgroundColor: DRAWING_BG }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <ScreenImage resizeMethod="resize" source={poster} resizeMode="contain" accessible={false} style={{ width: '100%', height: 'auto', aspectRatio: POSTER_RATIO }} />
      </View>
    );
  }
  return (
    <View
      style={{ ...box, borderRadius: radius, overflow: 'hidden', backgroundColor: DRAWING_BG, alignItems: 'center', justifyContent: 'center' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {frames.length === 0 ? (
        <Ionicons name="body-outline" size={size * 0.45} color={galaxy.card} />
      ) : moving ? (
        <>
          <ScreenImage resizeMethod="resize" source={frames[0]} style={box} accessible={false} />
          <Animated.Image source={frames[1]} style={{ ...box, position: 'absolute', opacity: fade }} accessible={false} />
        </>
      ) : (
        <ScreenImage resizeMethod="resize" source={frames[Math.min(frame, frames.length - 1)]} style={box} accessible={false} />
      )}
    </View>
  );
}

/** The credit RepDB's licence asks for, visible and linked (word for word, in both languages). */
export function RepdbCredit() {
  return (
    <Pressable onPress={() => void openPage(REPDB_URL)} accessibilityRole="link" hitSlop={8} style={{ alignSelf: 'center', minHeight: 48, justifyContent: 'center' }}>
      <Text style={{ color: galaxy.textMuted, fontSize: font.small, textDecorationLine: 'underline' }}>{REPDB_CREDIT}</Text>
    </Pressable>
  );
}
