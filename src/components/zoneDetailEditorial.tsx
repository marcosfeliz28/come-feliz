import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OWN_EXERCISE_STILLS } from '../data/ownExerciseStills';
import { currentLocale } from '../i18n';
import { ownExerciseVideo, DEFAULT_CHARACTER } from '../lib/exerciseVideos';
import { MUSCLE_INFO } from '../lib/muscles';
import { canonicalOwnId, ownExercises, type OwnExercise } from '../lib/ownExercises';
import { exercisesForZone } from '../lib/trainingZones';
import { CONTENT_MAX_WIDTH, edType, useColors } from '../theme';
import { BodyMap } from './BodyMap';
import { CoverPhoto, ED, EdBrand, EdButton, EdCard, EdScreen, EdTitle } from './editorial';
import { Text } from './typography';

/*
 * Zone detail of «Entrenar», built to ChatGPT's approved design 12 (Pectorales,
 * assets/ui/revision-editorial-2026-11-26/aprobados/12-pectorales.png). Only the chest uses it for now; the other zones keep
 * their screen until their designs are approved. Texts, the atlas and the controls are code. The hero is the app's own
 * chest still (assets/zones, a frame of an own exercise video); the design's photo is not delivered as a separate file.
 */
const CHEST_PHOTO = require('../../assets/zones/chest.webp');
const TORSO = { x: 38, y: 62, w: 124, h: 124 };

/** The thumbnail of an own exercise: its video's poster, or its own still; nothing (a tinted box) if it has neither. */
function thumbnail(id: string) {
  const media = ownExerciseVideo(canonicalOwnId(id), DEFAULT_CHARACTER);
  return OWN_EXERCISE_STILLS[canonicalOwnId(id)]?.[0] ?? media?.poster ?? null;
}

function ExerciseTile({ exercise, locale }: { exercise: OwnExercise; locale: 'es' | 'en' }) {
  const c = useColors();
  const thumb = thumbnail(exercise.id);
  const name = exercise.name[locale];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={() => router.push({ pathname: '/workout-exercise', params: { id: exercise.id } })}
      style={({ pressed }) => ({
        width: '47%',
        flexGrow: 1,
        minHeight: 48,
        gap: 10,
        padding: 12,
        borderRadius: ED.cardRadius,
        borderWidth: 1,
        borderColor: c.edBorder,
        backgroundColor: c.edCard,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View style={{ width: 64, height: 64, borderRadius: 12, overflow: 'hidden', backgroundColor: c.edTile }}>
        {thumb ? (
          <Image source={thumb} accessible={false} resizeMode="contain" style={{ width: '100%', height: '100%' }} />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="barbell-outline" size={28} color={c.edMint} />
          </View>
        )}
      </View>
      <Text style={[{ color: c.text }, edType('label')]}>
        {name}
      </Text>
    </Pressable>
  );
}

/** «Entrenar → Pectorales»: header, hero with the atlas, the zone card and the exercises of the pectoral muscles. */
export function ChestZoneScreen({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const scroll = useRef<ScrollView>(null);
  const listY = useRef(0);
  const column = Math.min(width, CONTENT_MAX_WIDTH);
  const exercises = exercisesForZone(ownExercises(), 'chest');
  const title = MUSCLE_INFO.pectorals.technical[locale];
  const inset = Math.round(column * 0.31);
  return (
    <EdScreen scrollRef={scroll} contentStyle={{ paddingBottom: ED.group + insets.bottom }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: ED.inset }}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          style={({ pressed }) => ({ minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="arrow-back" size={26} color={c.text} />
          <Text style={[{ color: c.text }, edType('label')]}>{t('common.back')}</Text>
        </Pressable>
        <View style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }} pointerEvents="none">
          <EdBrand look="plain" />
        </View>
      </View>
      <View style={{ height: 1, backgroundColor: c.edBorder, marginHorizontal: ED.inset }} />
      <EdTitle title={t('workout.title')} subtitle={t('workout.pickZone')} />

      <View style={{ height: Math.round(column * 1.0), backgroundColor: c.edTile }}>
        <CoverPhoto source={CHEST_PHOTO} ratio={4 / 3} focusX={0.5} focusY={0.5} />
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('workout.zoneAtlas', { zone: title })}
          style={{ position: 'absolute', top: 16, right: 20, width: inset, height: inset, borderRadius: inset / 2, overflow: 'hidden', borderWidth: 2, borderColor: c.edBorder, backgroundColor: c.edCard, alignItems: 'center', justifyContent: 'center' }}
        >
          <View pointerEvents="none">
            <BodyMap side="front" selected="chest" width={inset} crop={TORSO} showControls={false} />
          </View>
        </View>
      </View>

      <EdCard style={{ marginHorizontal: ED.margin, gap: 12 }}>
        <View style={{ gap: 4, paddingRight: '28%' }}>
          <Text accessibilityRole="header" style={[{ color: c.text }, edType('screenTitle')]}>
            {title}
          </Text>
          <Text style={[{ color: c.text }, edType('body')]}>{t('workout.zoneChestSub')}</Text>
        </View>
        <EdButton title={t('workout.viewExercises')} onPress={() => scroll.current?.scrollTo({ y: Math.max(0, listY.current - 12), animated: true })} />
      </EdCard>

      <View
        onLayout={(e) => {
          listY.current = e.nativeEvent.layout.y;
        }}
        accessibilityRole="list"
        style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: ED.margin }}
      >
        {exercises.map((e) => (
          <ExerciseTile key={e.id} exercise={e} locale={locale} />
        ))}
      </View>
    </EdScreen>
  );
}
