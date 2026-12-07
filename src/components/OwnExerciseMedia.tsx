import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { MEDIA_PROVISIONAL } from '../data/higgsfieldSelection';
import { OWN_EXERCISE_STILLS } from '../data/ownExerciseStills';
import { DEFAULT_CHARACTER, ownExerciseVideo, videoUnderReview } from '../lib/exerciseVideos';
import { useReducedMotion } from '../lib/motion';
import { canonicalOwnId, CHALLENGE_EQUIVALENTS } from '../lib/ownExercises';
import { sw15ApprovedPoses, sw15ExercisePoses } from '../lib/sw15ExerciseDetail';
import { spacing, useColors } from '../theme';
import { ExerciseDemo, useDemoSlot } from './ExerciseDemo';
import { Card, Small } from './ui';
import { ScreenImage } from './ScreenImage';

/** The still (start and end of the movement) of an own exercise, or null. */
export function ownStills(id: string) {
  const canonicalId = canonicalOwnId(id);
  const exactAlias = CHALLENGE_EQUIVALENTS[canonicalId];
  return OWN_EXERCISE_STILLS[canonicalId] ?? (exactAlias ? OWN_EXERCISE_STILLS[exactAlias] : undefined) ?? null;
}

/**
 * The demonstration of an exercise of the app's own library: its video (the delivered package; muted,
 * looping, played only when the person asks and never with «reduce motion» on) or, with no video
 * (or in a store build, which carries none, or a clip under review), the same start/end pair as the
 * exercise detail (sw15ExercisePoses: the approved photos first, then its own stills). A video listed in
 * MEDIA_PROVISIONAL (approved «con reserva», e.g. the 3D violet render) never plays here when the exercise has an
 * approved photo pair: the photos show instead (the detail keeps the video below its photos). Nothing at all
 * if it has neither. The written steps stay on the screen as text. RepDB media is never used here.
 * Images need height: 'auto': on Android a bundled image keeps its pixel height and aspectRatio then widens it.
 */
export function OwnExerciseMedia({ id, label }: { id: string; label: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const reduced = useReducedMotion();
  const demo = useDemoSlot();
  const canonicalId = canonicalOwnId(id);
  const photosInsteadOfProvisional = MEDIA_PROVISIONAL[canonicalId]?.video !== undefined && sw15ApprovedPoses(id) !== null;
  const media = photosInsteadOfProvisional ? null : ownExerciseVideo(canonicalId, DEFAULT_CHARACTER);
  const underReview = videoUnderReview(canonicalId, DEFAULT_CHARACTER);
  const pair = sw15ExercisePoses(id);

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
        <ScreenImage resizeMethod="resize" source={media.poster} resizeMode="contain" accessible={false} style={{ width: '100%', height: 'auto', aspectRatio: 16 / 9, borderRadius: 12, backgroundColor: c.surfaceAlt }} />
      </Card>
    );
  }
  if (!pair) return null;
  return (
    <Card style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {[pair.start, pair.end].map((pose, i) => (
          <View key={i} style={{ flex: 1 }}>
            <ScreenImage resizeMethod="resize" source={pose.source} resizeMode="contain" accessible={false} style={{ width: '100%', height: 'auto', aspectRatio: pose.aspectRatio, borderRadius: 12, backgroundColor: c.surfaceAlt }} />
          </View>
        ))}
      </View>
      {underReview && <Small>{t('workout.videoUnderReview')}</Small>}
    </Card>
  );
}
