import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { ExerciseDemo, useDemoSlot } from '../components/ExerciseDemo';
import { exerciseDrawings, ExerciseImage, libraryPoster, muscleImage, RepdbCredit } from '../components/ExerciseImage';
import { GBody, GButton, GCard, GEyebrow, GPill, GTitle, GalaxyScreen } from '../components/Galaxy';
import { Text } from '../components/typography';
import { FEATURES } from '../config';
import { currentLocale } from '../i18n';
import { libraryExercise } from '../lib/exerciseLibrary';
import { DEFAULT_CHARACTER, guideVideo, isCharacter } from '../lib/exerciseVideos';
import { exercise } from '../lib/guideExample';
import { useReducedMotion } from '../lib/motion';
import { ownExercise } from '../lib/ownExercises';
import { font, screenPadding, spacing } from '../theme';
import { ACCENTS, galaxy } from '../theme/galaxy';
import { ScreenImage } from '../components/ScreenImage';

/**
 * One exercise (owner's requests of 4 October 2026): RepDB's drawing doing it, start and end taking
 * turns in a loop, the muscles it works, the steps and tips. Opened from the guide (`guide`: the
 * guide's exercise, with `rx`, what the routine asks) or from the library (`id`). With «reduce
 * motion» it does not start by itself; the person can still play it. It stops when the screen is left.
 */
export default function ExerciseScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ id?: string; guide?: string; rx?: string; character?: string; easier?: string }>();
  const fromGuide = typeof params.guide === 'string' ? exercise(params.guide) : undefined;
  // From the guide: the video of the character and version the card showed (the easier version only
  // where the guide names one).
  const easier = params.easier === '1' && fromGuide?.easierLibrary !== undefined;
  const character = isCharacter(params.character) ? params.character : DEFAULT_CHARACTER;
  const video = fromGuide ? guideVideo(fromGuide.id, character, easier) : null;
  const item = libraryExercise((easier ? fromGuide?.easierLibrary : fromGuide?.library) ?? (typeof params.id === 'string' ? params.id : ''));
  const demo = useDemoSlot();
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

  // Never a blank screen (QA 35: the QA build has plans off and no RepDB): say why, and offer the app's own exercise
  // page when the same movement exists there.
  if (!FEATURES.plansPreview || !item) {
    const own = ownExercise(fromGuide?.id ?? (typeof params.id === 'string' ? params.id : ''));
    return (
      <GalaxyScreen>
        <GBody muted>{t(FEATURES.plansPreview ? 'plans.exercise.missing' : 'plans.exercise.plansOff')}</GBody>
        {own && (
          <GButton
            variant="secondary"
            icon="barbell-outline"
            title={t('plans.exercise.openOwn', { exercise: own.name[locale] })}
            onPress={() => router.replace({ pathname: '/workout-exercise', params: { id: own.id } })}
          />
        )}
      </GalaxyScreen>
    );
  }

  // With a video, the video shows the movement and RepDB's drawings stay out; with the owner's own poster, the poster replaces them.
  const twoFrames = !video && !libraryPoster(item.id) && exerciseDrawings(item.id).length > 1;
  const playing = twoFrames && focused && (choice ?? !reduced);
  const guideName = fromGuide?.name[locale];
  const name = guideName ? (easier ? t('plans.demo.easierName', { exercise: guideName }) : guideName) : item.name[locale];
  const inner = width - screenPadding(width) * 2 - spacing.lg * 2;
  const big = Math.min(inner, 360);
  const small = Math.min((inner - spacing.md) / 2 - spacing.lg, 160);
  const toggle = () => setChoice(!playing);
  const rx = typeof params.rx === 'string' && params.rx.length > 0 ? params.rx : null;
  const label = (group: string, key: string) => t(`plans.library.${group}.${key}`, { defaultValue: key.replace(/_/g, ' ') });
  const mapped = item.primary.filter((m) => muscleImage(m));

  return (
    <GalaxyScreen>
      <View style={{ gap: spacing.xs }}>
        <GEyebrow color={galaxy.moveText}>{t('plans.exercise.eyebrow')}</GEyebrow>
        <GTitle>{name}</GTitle>
        {fromGuide && item.name[locale].toLowerCase() !== name.toLowerCase() && <GBody muted size={font.small}>{item.name[locale]}</GBody>}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {rx && <GPill accent="move" icon="repeat-outline" label={rx} />}
        <GPill accent="health" icon="barbell-outline" label={label('equipment', item.equipment)} />
        <GPill accent="gold" icon="speedometer-outline" label={label('levels', item.level)} />
        {item.unilateral && <GPill accent="food" icon="swap-horizontal-outline" label={t('plans.library.unilateral')} />}
      </View>

      {video ? (
        <GCard accent="move">
          <ExerciseDemo media={video} label={name} active={demo.active === 'page'} onPlay={() => demo.play('page')} onStop={demo.stop} />
          <GBody muted size={font.small}>
            {t('plans.demo.note')}
          </GBody>
        </GCard>
      ) : (
        <GCard accent="move" style={{ alignItems: 'center' }}>
          {twoFrames ? (
            <Pressable
              onPress={toggle}
              accessibilityRole="button"
              accessibilityLabel={t(playing ? 'plans.exercise.pauseLabel' : 'plans.exercise.playLabel', { exercise: name })}
              style={{ alignItems: 'center', justifyContent: 'center' }}
            >
              <ExerciseImage id={item.id} size={big} playing={playing} radius={20} />
              {!playing && (
                <View style={{ position: 'absolute', width: 64, height: 64, borderRadius: 32, backgroundColor: galaxy.button, alignItems: 'center', justifyContent: 'center', opacity: 0.92 }}>
                  <Ionicons name="play" size={30} color={galaxy.onButton} style={{ marginLeft: 4 }} accessibilityElementsHidden importantForAccessibility="no" />
                </View>
              )}
            </Pressable>
          ) : (
            <ExerciseImage id={item.id} size={big} radius={20} />
          )}
          {twoFrames && (
            <GButton variant="secondary" small icon={playing ? 'pause' : 'play'} title={t(playing ? 'plans.exercise.pause' : 'plans.exercise.play')} onPress={toggle} />
          )}
          {twoFrames && reduced && <GBody muted size={font.small}>{t('plans.exercise.reducedNote')}</GBody>}
        </GCard>
      )}

      {twoFrames && (
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          {([0, 1] as const).map((frame) => (
            <GCard key={frame} style={{ flex: 1, alignItems: 'center', gap: spacing.sm }}>
              <ExerciseImage id={item.id} size={small} frame={frame} />
              <Text style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600' }}>{t(frame === 0 ? 'plans.exercise.start' : 'plans.exercise.end')}</Text>
            </GCard>
          ))}
        </View>
      )}

      <GCard>
        <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.large, fontWeight: '600' }}>
          {t('plans.exercise.muscles')}
        </Text>
        {mapped.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
            {mapped.map((m) => (
              <View key={m} style={{ width: 96, alignItems: 'center', gap: 4 }}>
                <ScreenImage resizeMethod="resize" source={muscleImage(m)} style={{ width: 88, height: 88 }} resizeMode="contain" accessible={false} />
                <Text style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600', textAlign: 'center' }}>{label('muscles', m)}</Text>
              </View>
            ))}
          </View>
        )}
        {item.primary.length > mapped.length && (
          <GBody>{item.primary.filter((m) => !muscleImage(m)).map((m) => label('muscles', m)).join(', ')}</GBody>
        )}
        {item.secondary.length > 0 && (
          <GBody muted size={font.small}>
            {t('plans.exercise.alsoWorks', { list: item.secondary.map((m) => label('muscles', m)).join(', ') })}
          </GBody>
        )}
      </GCard>

      <GCard>
        <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.large, fontWeight: '600' }}>
          {t('plans.exercise.how')}
        </Text>
        {item.steps[locale].map((step, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: ACCENTS.move.soft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: ACCENTS.move.text, fontSize: font.small, fontWeight: '600' }}>{i + 1}</Text>
            </View>
            <Text style={{ flex: 1, color: galaxy.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.4) }}>{step}</Text>
          </View>
        ))}
      </GCard>

      {item.tips[locale].length > 0 && (
        <GCard>
          <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.large, fontWeight: '600' }}>
            {t('plans.exercise.tips')}
          </Text>
          {item.tips[locale].map((tip, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
              <Ionicons name="bulb-outline" size={20} color={galaxy.gold} style={{ marginTop: 1 }} accessibilityElementsHidden importantForAccessibility="no" />
              <Text style={{ flex: 1, color: galaxy.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.4) }}>{tip}</Text>
            </View>
          ))}
        </GCard>
      )}

      <GPill accent="food" icon="hand-left-outline" label={t('plans.guide.painStop')} />
      <GBody muted size={font.small}>
        {t('plans.exercise.note')}
      </GBody>
      <RepdbCredit />
    </GalaxyScreen>
  );
}
