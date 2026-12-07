import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View, useWindowDimensions } from 'react-native';

import { sw15ApprovedPoses, sw15ExercisePoses } from '../lib/sw15ExerciseDetail';
import { DEFAULT_CHARACTER, ownExerciseVideo, videoUnderReview } from '../lib/exerciseVideos';
import { useReducedMotion } from '../lib/motion';
import type { Locale } from '../lib/types';
import { spacing, useColors } from '../theme';
import { ExerciseDemo, useDemoSlot } from './ExerciseDemo';
import { Card, SectionTitle, Small } from './ui';
import { ScreenImage } from './ScreenImage';

export function Sw15ExerciseMedia({ id, label, locale }: { id: string; label: string; locale: Locale }) {
  const { t } = useTranslation();
  const colors = useColors();
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 350 || fontScale >= 1.45;
  const motionReduced = useReducedMotion();
  const demo = useDemoSlot();
  // A clip under review (src/data/videosUnderReview.ts) is held back on every screen; its photos show instead.
  const underReview = videoUnderReview(id, DEFAULT_CHARACTER);
  const media = ownExerciseVideo(id, DEFAULT_CHARACTER);
  // Real photos (approved pairs, found through the canonical alias: puente-de-gluteos → glute_bridge, …) always show. The
  // app's drawn mannequin stills are only a fallback: with a real video they are left out (QA 41, 12 own exercises still
  // showed the mannequin), and they stay only when there is no other real media.
  const pair = sw15ApprovedPoses(id) ?? (media ? null : sw15ExercisePoses(id));
  // With no photos at all, two «image unavailable» boxes next to a good video say nothing: the video stands alone.
  const showPoses = pair !== null || media === null;
  const [failed, setFailed] = useState<Partial<Record<'start' | 'end', boolean>>>({});
  const unavailable = t('trainingCopy.imageUnavailable');

  return (
    <View style={{ gap: spacing.md }}>
      {showPoses && <View style={{ flexDirection: compact ? 'column' : 'row', gap: spacing.sm }}>
        {(['start', 'end'] as const).map((position) => {
          const title = t(position === 'start' ? 'plans.exercise.start' : 'plans.exercise.end');
          const pose = pair?.[position];
          return (
            <Card key={position} style={{ flex: 1, minWidth: 0, gap: spacing.sm }}>
              <SectionTitle>{title}</SectionTitle>
              {pose && !failed[position] ? (
                <ScreenImage resizeMethod="resize" source={pose.source} onError={() => setFailed((old) => ({ ...old, [position]: true }))} accessible accessibilityLabel={pose.alt[locale]} resizeMode="contain" style={{ width: '100%', height: 'auto', aspectRatio: pose.aspectRatio, borderRadius: 10, backgroundColor: colors.surfaceAlt }} />
              ) : (
                <View style={{ minHeight: 56, justifyContent: 'center', padding: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: colors.surfaceAlt }}>
                  <Small>{unavailable}</Small>
                </View>
              )}
            </Card>
          );
        })}
      </View>}
      {underReview && <Small>{t('workout.videoUnderReview')}</Small>}
      {media && !motionReduced && (
        <Card style={{ gap: spacing.sm }}>
          <ExerciseDemo media={media} label={label} active={demo.active === id} onPlay={() => demo.play(id)} onStop={demo.stop} />
          <Small>{t('plans.demo.note')}</Small>
        </Card>
      )}
      {media && motionReduced && (
        // Reduce motion: the video's still, no player (as in the routine in progress).
        <Card style={{ gap: spacing.sm }}>
          <ScreenImage resizeMethod="resize" source={media.poster} resizeMode="contain" accessible={false} style={{ width: '100%', height: 'auto', aspectRatio: 16 / 9, borderRadius: 12, backgroundColor: colors.surfaceAlt }} />
        </Card>
      )}
    </View>
  );
}
