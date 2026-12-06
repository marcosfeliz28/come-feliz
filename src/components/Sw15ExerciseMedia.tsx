import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, View, useWindowDimensions } from 'react-native';

import { sw15ApprovedPoses } from '../lib/sw15ExerciseDetail';
import { DEFAULT_CHARACTER, ownExerciseVideo } from '../lib/exerciseVideos';
import { useReducedMotion } from '../lib/motion';
import type { Locale } from '../lib/types';
import { spacing, useColors } from '../theme';
import { ExerciseDemo, useDemoSlot } from './ExerciseDemo';
import { Card, SectionTitle, Small } from './ui';

export function Sw15ExerciseMedia({ id, label, locale }: { id: string; label: string; locale: Locale }) {
  const { t } = useTranslation();
  const colors = useColors();
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 350 || fontScale >= 1.45;
  const motionReduced = useReducedMotion();
  const demo = useDemoSlot();
  // The historical clip does not match the approved dumbbell demonstration.
  const videoUnderReview = id === 'peso-muerto-rumano-con-mancuernas';
  const media = videoUnderReview ? null : ownExerciseVideo(id, DEFAULT_CHARACTER);
  const pair = sw15ApprovedPoses(id);
  const [failed, setFailed] = useState<Partial<Record<'start' | 'end', boolean>>>({});
  const unavailable = locale === 'es' ? 'Imagen no disponible' : 'Image unavailable';

  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ flexDirection: compact ? 'column' : 'row', gap: spacing.sm }}>
        {(['start', 'end'] as const).map((position) => {
          const title = t(position === 'start' ? 'plans.exercise.start' : 'plans.exercise.end');
          const pose = pair?.[position];
          return (
            <Card key={position} style={{ flex: 1, minWidth: 0, gap: spacing.sm }}>
              <SectionTitle>{title}</SectionTitle>
              {pose && !failed[position] ? (
                <Image source={pose.source} onError={() => setFailed((old) => ({ ...old, [position]: true }))} accessible accessibilityLabel={pose.alt[locale]} resizeMode="contain" style={{ width: '100%', height: 'auto', aspectRatio: pose.aspectRatio, borderRadius: 10, backgroundColor: colors.surfaceAlt }} />
              ) : (
                <View style={{ minHeight: 56, justifyContent: 'center', padding: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: colors.surfaceAlt }}>
                  <Small>{unavailable}</Small>
                </View>
              )}
            </Card>
          );
        })}
      </View>
      {videoUnderReview && <Small>{locale === 'es' ? 'Video en revisión' : 'Video under review'}</Small>}
      {media && !motionReduced && (
        <Card style={{ gap: spacing.sm }}>
          <ExerciseDemo media={media} label={label} active={demo.active === id} onPlay={() => demo.play(id)} onStop={demo.stop} />
          <Small>{t('plans.demo.note')}</Small>
        </Card>
      )}
    </View>
  );
}
