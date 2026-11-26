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
import { CONTENT_MAX_WIDTH, edType, font, useColors } from '../theme';
import { BodyMap, type BodyCrop } from './BodyMap';
import { CoverPhoto, DisplayText, ED, EdBrand, EdButton, EdCard, EdScreen } from './editorial';
import { ED_PHOTOS } from './editorialPhotos';
import { Text } from './typography';

/*
 * Zone detail of «Entrenar», built to ChatGPT's approved designs 12 to 17 (aprobados/12-pectorales.png and 13 to 17 in
 * assets/ui/revision-editorial-2026-11-26/): Pectorales, Glúteos, Isquiotibiales, Pantorrillas, Dorsales and Abdomen. One
 * component for all of them, keyed by muscle (DETAIL_ZONES in lib/trainingZones.ts). Texts and the controls are code. All
 * six zones now use loose approved pieces (hero, medallion, card anatomy; see aprobados/ and ART below). The 2D body map
 * and the app's own exercise frames remain only as fallback for a zone without a loose medallion or photo.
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
    // Approved 25 (hero), 26 (medallion), 27 (card anatomy).
    photo: require('../../assets/ui/fotos/gluteos-puente-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/gluteos-anatomia-512.webp'),
    medallionAt: { top: 0.05, size: 0.33 },
    cardArt: require('../../assets/ui/fotos/gluteos-tarjeta-512.webp'),
    sub: 'workout.zoneGlutesSub',
  },
  hamstrings: {
    // Approved 28b (posterior Romanian deadlift hero; never the frontal 28), 29 (medallion), 30 (card anatomy).
    photo: require('../../assets/ui/fotos/isquiotibiales-rumano-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/isquiotibiales-anatomia-512.webp'),
    medallionAt: { right: true, top: 0.3, size: 0.39 },
    cardArt: require('../../assets/ui/fotos/isquiotibiales-tarjeta-512.webp'),
    sub: 'workout.zoneHamstringsSub',
  },
  calves: {
    // Approved 31 (hero), 32 (medallion), 33b (card anatomy; never the original 33).
    photo: require('../../assets/ui/fotos/pantorrillas-talones-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/pantorrillas-anatomia-512.webp'),
    medallionAt: { right: true, top: 0.05, size: 0.33 },
    cardArt: require('../../assets/ui/fotos/pantorrillas-tarjeta-512.webp'),
    sub: 'workout.zoneCalvesSub',
  },
  lats: {
    // Approved 21 (hero, v2), 35 (medallion), 36 (card anatomy). Never the rejected 34.
    photo: ED_PHOTOS.lats.large,
    photoRatio: ED_PHOTOS.lats.ratio,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/dorsales-anatomia-512.webp'),
    medallionAt: { right: true, top: 17 / 390, size: 106 / 390 },
    cardArt: require('../../assets/ui/fotos/dorsales-tarjeta-512.webp'),
    sub: 'workout.zoneLatsSub',
  },
  abs: {
    // Approved 37 (hero), 38 (medallion), 39 (card anatomy).
    photo: require('../../assets/ui/fotos/abdomen-plancha-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/abdomen-anatomia-512.webp'),
    medallionAt: { right: true, top: 0.05, size: 0.32 },
    cardArt: require('../../assets/ui/fotos/abdomen-tarjeta-512.webp'),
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
        minHeight: 104,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        padding: 10,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: c.edBorder,
        backgroundColor: c.edCard,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View style={{ width: 48, height: 48, borderRadius: 12, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        {thumb ? (
          <Image source={thumb} accessible={false} resizeMode="contain" style={{ width: '100%', height: '100%', backgroundColor: c.edTile }} />
        ) : (
          <Ionicons name="barbell-outline" size={35} color={c.text} />
        )}
      </View>
      <Text style={[{ color: c.text, flex: 1, flexShrink: 1 }, edType('label')]}>{name}</Text>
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
  const edge = art.medallionAt.right ? { right: 18 } : { left: 24 };
  return (
    <EdScreen scrollRef={scroll} contentStyle={{ paddingBottom: ED.group + insets.bottom }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 58, marginHorizontal: ED.inset, borderBottomWidth: 1, borderBottomColor: c.edBorder }}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          style={({ pressed }) => ({ minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="arrow-back" size={24} color={c.text} />
          <Text style={[{ color: c.text }, edType('label'), { fontWeight: '600' }]}>{t('common.back')}</Text>
        </Pressable>
        <View style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }} pointerEvents="none">
          <EdBrand look="caps" />
        </View>
      </View>
      <View style={{ paddingHorizontal: ED.inset + 2, gap: 2, paddingBottom: 2 }}>
        <Text style={[{ color: c.edPeach, textTransform: 'uppercase' }, edType('overline')]}>{t('editorial.zoneKicker')}</Text>
        <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, edType('screenTitle'), { fontSize: Math.round(39 * (font.body / 16)), lineHeight: Math.round(41 * (font.body / 16)) }]}>
          {t('workout.title')}
        </DisplayText>
        <Text style={[{ color: c.edMuted }, edType('body')]}>{t('workout.pickZone')}</Text>
      </View>

      <View style={{ height: Math.round(art.wholePhoto ? column / art.photoRatio : column), backgroundColor: c.edTile }}>
        <CoverPhoto source={art.photo} ratio={art.photoRatio} focusX={0.5} focusY={0.5} />
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('workout.zoneAtlas', { zone: title })}
          style={{ position: 'absolute', top: Math.round(column * art.medallionAt.top), ...edge, width: size, height: size, borderRadius: size / 2, overflow: 'hidden', borderWidth: 2, borderColor: '#F7F5F1', backgroundColor: '#F7F1E7', alignItems: 'center', justifyContent: 'center', shadowColor: '#10201B', shadowOpacity: 0.2, shadowRadius: 13, shadowOffset: { width: 0, height: 3 }, elevation: 3 }}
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

      <EdCard style={{ marginHorizontal: ED.margin, gap: 12, minHeight: 180, paddingTop: 14, paddingHorizontal: ED.padCompact }}>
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
          <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('screenTitle'), { fontSize: Math.round(32 * (font.body / 16)), lineHeight: Math.round(33 * (font.body / 16)) }]}>
            {title}
          </DisplayText>
          <Text style={[{ color: c.edMuted }, edType('body')]}>{t(art.sub)}</Text>
        </View>
        <EdButton tone="ink" title={t('workout.viewExercises')} onPress={() => scroll.current?.scrollTo({ y: Math.max(0, listY.current - 12), animated: true })} />
      </EdCard>

      <View
        onLayout={(e) => {
          listY.current = e.nativeEvent.layout.y;
        }}
        style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, paddingHorizontal: ED.margin + 1, marginTop: 2 }}
      >
        <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('cardTitle'), { fontSize: Math.round(21 * (font.body / 16)), lineHeight: Math.round(24 * (font.body / 16)) }]}>
          {t('editorial.zoneExercises')}
        </DisplayText>
        <Text style={[{ color: c.edMuted, textTransform: 'uppercase' }, edType('label')]}>{t('editorial.zoneVerified')}</Text>
      </View>
      <View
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
