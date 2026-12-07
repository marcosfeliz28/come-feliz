import { useTranslation } from 'react-i18next';
import { Image, View } from 'react-native';

import { OWN_EXERCISE_STILLS } from '../data/ownExerciseStills';
import { DEFAULT_CHARACTER, ownExerciseVideo } from '../lib/exerciseVideos';
import { useReducedMotion } from '../lib/motion';
import { canonicalOwnId, CHALLENGE_EQUIVALENTS } from '../lib/ownExercises';
import { spacing, useColors } from '../theme';
import { ExerciseDemo, useDemoSlot } from './ExerciseDemo';
import { Card, Small } from './ui';

/** The still (start and end of the movement) of an own exercise, or null. */
export function ownStills(id: string) {
  const canonicalId = canonicalOwnId(id);
  const exactAlias = CHALLENGE_EQUIVALENTS[canonicalId];
  return OWN_EXERCISE_STILLS[canonicalId] ?? (exactAlias ? OWN_EXERCISE_STILLS[exactAlias] : undefined) ?? null;
}

/**
 * The demonstration of an exercise of the app's own library: its video (the delivered package; muted,
 * looping, played only when the person asks and never with «reduce motion» on) or, with no video
 * (or in a store build, which carries none), its own still. Nothing at all if it has neither. The
 * written steps stay on the screen as text. RepDB media is never used here.
 * Images need height: 'auto': on Android a bundled image keeps its pixel height and aspectRatio then widens it.
 */
export function OwnExerciseMedia({ id, label }: { id: string; label: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const reduced = useReducedMotion();
  const demo = useDemoSlot();
  const media = ownExerciseVideo(canonicalOwnId(id), DEFAULT_CHARACTER);
  const stills = ownStills(id);

  if (media && !reduced) {
    return (
      <Card style={{ gap: spacing.sm }}>
        <ExerciseDemo media={media} label={label} active={demo.active === id} onPlay={() => demo.play(id)} onStop={demo.stop} />
        <Small>{t('plans.demo.note')}</Small>
      </Card>
    );
  }
  if (media) {
    // Reduce motion: only the still of the video, no player.
    return (
      <Card style={{ gap: spacing.sm }}>
        <Image source={media.poster} resizeMode="contain" accessible={false} style={{ width: '100%', height: 'auto', aspectRatio: 16 / 9, borderRadius: 12, backgroundColor: c.surfaceAlt }} />
      </Card>
    );
  }
  if (!stills) return null;
  return (
    <Card style={{ flexDirection: 'row', gap: spacing.sm }}>
      {stills.map((source, i) => (
        <View key={i} style={{ flex: 1 }}>
          <Image source={source} resizeMode="contain" accessible={false} style={{ width: '100%', height: 'auto', aspectRatio: 1, borderRadius: 12, backgroundColor: c.surfaceAlt }} />
        </View>
      ))}
    </Card>
  );
}
