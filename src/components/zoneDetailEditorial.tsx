import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, ScrollView, View, useWindowDimensions, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { OWN_EXERCISE_STILLS } from '../data/ownExerciseStills';
import { currentLocale } from '../i18n';
import { ownExerciseVideo, DEFAULT_CHARACTER } from '../lib/exerciseVideos';
import { MUSCLE_INFO } from '../lib/muscles';
import { canonicalOwnId, ownExercises, type OwnExercise, type OwnZone } from '../lib/ownExercises';
import { type DetailZone, exercisesForDetail } from '../lib/trainingZones';
import { CONTENT_MAX_WIDTH, edType, useColors } from '../theme';
import { BodyMap, type BodyCrop } from './BodyMap';
import { CoverPhoto, ED, EdBrand, EdButton, EdCard, EdScreen, EdTitle } from './editorial';
import { Text } from './typography';

/*
 * Zone detail of «Entrenar», built to ChatGPT's approved designs 12 to 17 (aprobados/12-pectorales.png and 13 to 17 in
 * assets/ui/revision-editorial-2026-11-26/): Pectorales, Glúteos, Isquiotibiales, Pantorrillas, Dorsales and Abdomen. One
 * component for all of them, keyed by muscle (DETAIL_ZONES in lib/trainingZones.ts). Texts, the atlas and the controls are
 * code. Photos exist as loose approved files only for Pectorales (18 hero, 19 medallion, 20 card anatomy); the other zones
 * use the app's own frame of an exercise video (assets/zones) and the 2D body map as medallion until ChatGPT delivers
 * their loose pieces (none is cropped out of the composite PNGs).
 */
type ZoneArt = {
  /** Hero photo and its proportions (width / height). */
  photo: ImageSourcePropType;
  photoRatio: number;
  /** The hero shows the whole loose photo at its own proportions (the approved composition); the app's own frames fill a square. */
  wholePhoto?: boolean;
  /** The anatomy medallion: a loose approved image, or (fallback) the 2D map cropped to the body part. */
  medallion?: ImageSourcePropType;
  map?: { side: 'front' | 'back'; zone: OwnZone; crop: BodyCrop };
  /** Where the medallion sits on the hero, as in the approved design (fractions of the column). */
  medallionAt: { right?: boolean; top: number; size: number };
  /** The second anatomy of the zone card, only where a loose approved piece exists. */
  cardArt?: ImageSourcePropType;
  /** i18n key of the zone's subtitle. */
  sub: string;
};

const ART: Record<DetailZone, ZoneArt> = {
  pectorals: {
    photo: require('../../assets/ui/fotos/pectorales-flexion-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/pectoral-frontal-512.webp'),
    medallionAt: { top: 0.045, size: 0.36 },
    cardArt: require('../../assets/ui/fotos/pectoral-tres-cuartos-512.webp'),
    sub: 'workout.zoneChestSub',
  },
  glutes: {
    photo: require('../../assets/zones/glutes.webp'),
    photoRatio: 4 / 3,
    map: { side: 'back', zone: 'glutes', crop: { x: 50, y: 170, w: 100, h: 100 } },
    medallionAt: { top: 0.05, size: 0.33 },
    sub: 'workout.zoneGlutesSub',
  },
  hamstrings: {
    photo: require('../../assets/zones/legs.webp'),
    photoRatio: 4 / 3,
    map: { side: 'back', zone: 'legs', crop: { x: 50, y: 205, w: 100, h: 100 } },
    medallionAt: { right: true, top: 0.3, size: 0.39 },
    sub: 'workout.zoneHamstringsSub',
  },
  calves: {
    photo: require('../../assets/zones/legs.webp'),
    photoRatio: 4 / 3,
    map: { side: 'back', zone: 'calves', crop: { x: 50, y: 305, w: 100, h: 100 } },
    medallionAt: { right: true, top: 0.05, size: 0.33 },
    sub: 'workout.zoneCalvesSub',
  },
  lats: {
    photo: require('../../assets/zones/back.webp'),
    photoRatio: 4 / 3,
    map: { side: 'back', zone: 'back', crop: { x: 50, y: 70, w: 100, h: 100 } },
    medallionAt: { right: true, top: 0.05, size: 0.32 },
    sub: 'workout.zoneLatsSub',
  },
  abs: {
    photo: require('../../assets/zones/core.webp'),
    photoRatio: 4 / 3,
    map: { side: 'front', zone: 'core', crop: { x: 50, y: 100, w: 100, h: 100 } },
    medallionAt: { right: true, top: 0.05, size: 0.32 },
    sub: 'workout.zoneAbsSub',
  },
};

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

/** «Entrenar → <zona>»: header, hero with the anatomy medallion, the zone card and the exercises of the zone's muscles. */
export function ZoneDetailScreen({ zone, onBack }: { zone: DetailZone; onBack: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const scroll = useRef<ScrollView>(null);
  const listY = useRef(0);
  const column = Math.min(width, CONTENT_MAX_WIDTH);
  const art = ART[zone];
  const exercises = exercisesForDetail(ownExercises(), zone);
  const title = zone === 'abs' ? t('workout.zone.core') : MUSCLE_INFO[zone].technical[locale];
  const size = Math.round(column * art.medallionAt.size);
  const edge = art.medallionAt.right ? { right: 20 } : { left: 24 };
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

      <View style={{ height: Math.round(art.wholePhoto ? column / art.photoRatio : column), backgroundColor: c.edTile }}>
        <CoverPhoto source={art.photo} ratio={art.photoRatio} focusX={0.5} focusY={0.5} />
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('workout.zoneAtlas', { zone: title })}
          style={{ position: 'absolute', top: Math.round(column * art.medallionAt.top), ...edge, width: size, height: size, borderRadius: size / 2, overflow: 'hidden', borderWidth: 2, borderColor: c.edBorder, backgroundColor: c.edCard, alignItems: 'center', justifyContent: 'center' }}
        >
          {art.medallion ? (
            <Image source={art.medallion} accessible={false} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
          ) : art.map ? (
            <View pointerEvents="none">
              <BodyMap side={art.map.side} selected={art.map.zone} width={size} crop={art.map.crop} showControls={false} />
            </View>
          ) : null}
        </View>
      </View>

      <EdCard style={{ marginHorizontal: ED.margin, gap: 12 }}>
        {art.cardArt && (
          <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, right: 0, width: '30%', height: Math.round(column * 0.25) }}>
            <CoverPhoto source={art.cardArt} ratio={1} focusX={0.5} focusY={0.35} />
            {/* Fades into the card on its left and bottom edges, as the approved design does. */}
            <Svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }}>
              <Defs>
                <LinearGradient id="fadeX" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor={c.edCard} stopOpacity={1} />
                  <Stop offset="0.35" stopColor={c.edCard} stopOpacity={0} />
                </LinearGradient>
                <LinearGradient id="fadeY" x1="0" y1="1" x2="0" y2="0">
                  <Stop offset="0" stopColor={c.edCard} stopOpacity={1} />
                  <Stop offset="0.3" stopColor={c.edCard} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeX)" />
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeY)" />
            </Svg>
          </View>
        )}
        <View style={{ gap: 4, paddingRight: art.cardArt ? '28%' : 0 }}>
          <Text accessibilityRole="header" style={[{ color: c.text }, edType('screenTitle')]}>
            {title}
          </Text>
          <Text style={[{ color: c.text }, edType('body')]}>{t(art.sub)}</Text>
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
