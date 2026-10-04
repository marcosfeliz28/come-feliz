import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { ExerciseFigure } from '../components/ExerciseFigure';
import { GBody, GButton, GCard, GEyebrow, GPill, GTitle, GalaxyScreen } from '../components/Galaxy';
import { Text } from '../components/typography';
import { FEATURES } from '../config';
import { currentLocale } from '../i18n';
import { exercise } from '../lib/guideExample';
import { useReducedMotion } from '../lib/motion';
import { font, screenPadding, spacing } from '../theme';
import { galaxy } from '../theme/galaxy';

/**
 * One exercise, as the owner asked (4 October 2026): the little figure doing it, in a loop, with the
 * start and end positions beside it and how to do it. With «reduce motion» it does not start by itself;
 * the person can still play it. It stops when the screen is left.
 */
export default function ExerciseScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ id?: string; rx?: string }>();
  const ex = typeof params.id === 'string' ? exercise(params.id) : undefined;
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null);
  const [focused, setFocused] = useState(true);
  const { width } = useWindowDimensions();

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  if (!FEATURES.plansPreview) return null;
  if (!ex) {
    return (
      <GalaxyScreen>
        <GBody muted>{t('plans.exercise.missing')}</GBody>
      </GalaxyScreen>
    );
  }

  const playing = focused && (choice ?? !reduced);
  const name = ex.name[locale];
  const big = Math.min(width - screenPadding(width) * 2 - spacing.lg * 2, 320);
  const small = Math.min((width - screenPadding(width) * 2 - spacing.md) / 2 - spacing.lg * 2, 150);
  const toggle = () => setChoice(!playing);

  return (
    <GalaxyScreen>
      <View style={{ gap: spacing.xs }}>
        <GEyebrow color={galaxy.moveText}>{t('plans.exercise.eyebrow')}</GEyebrow>
        <GTitle>{name}</GTitle>
      </View>
      {typeof params.rx === 'string' && params.rx.length > 0 && <GPill accent="move" icon="repeat-outline" label={params.rx} />}

      <GCard accent="move" style={{ alignItems: 'center' }}>
        <Pressable
          onPress={toggle}
          accessibilityRole="button"
          accessibilityLabel={t(playing ? 'plans.exercise.pauseLabel' : 'plans.exercise.playLabel', { exercise: name })}
          style={{ alignItems: 'center', justifyContent: 'center' }}
        >
          <ExerciseFigure exercise={ex.id} size={big} playing={playing} />
          {!playing && (
            <View style={{ position: 'absolute', width: 64, height: 64, borderRadius: 32, backgroundColor: galaxy.button, alignItems: 'center', justifyContent: 'center', opacity: 0.92 }}>
              <Ionicons name="play" size={30} color={galaxy.onButton} style={{ marginLeft: 4 }} />
            </View>
          )}
        </Pressable>
        <GButton variant="secondary" small icon={playing ? 'pause' : 'play'} title={t(playing ? 'plans.exercise.pause' : 'plans.exercise.play')} onPress={toggle} />
        {reduced && <GBody muted size={font.small}>{t('plans.exercise.reducedNote')}</GBody>}
      </GCard>

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        {([0, 1] as const).map((still) => (
          <GCard key={still} style={{ flex: 1, alignItems: 'center', gap: spacing.sm }}>
            <ExerciseFigure exercise={ex.id} size={small} still={still} />
            <Text style={{ color: galaxy.text, fontSize: font.small, fontWeight: '700' }}>{t(still === 0 ? 'plans.exercise.start' : 'plans.exercise.end')}</Text>
          </GCard>
        ))}
      </View>

      <GCard>
        <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.large, fontWeight: '700' }}>
          {t('plans.exercise.how')}
        </Text>
        <GBody>{ex.how[locale]}</GBody>
      </GCard>
      <GPill accent="food" icon="hand-left-outline" label={t('plans.guide.painStop')} />
      <GBody muted size={font.small}>
        {t('plans.exercise.note')}
      </GBody>
    </GalaxyScreen>
  );
}
