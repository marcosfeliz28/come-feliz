import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, ScrollView, View, useWindowDimensions, type ImageSourcePropType, type TextStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { ESPALDA_V21_THUMBS, ESPALDA_V21_ZONES } from '../data/espaldaV21Thumbs';
import { OWN_EXERCISE_STILLS } from '../data/ownExerciseStills';
import { currentLocale } from '../i18n';
import { ownExerciseVideo, DEFAULT_CHARACTER } from '../lib/exerciseVideos';
import { MUSCLE_INFO } from '../lib/muscles';
import { canonicalOwnId, ownExercises, type OwnExercise, type OwnZone } from '../lib/ownExercises';
import { type DetailZone, exercisesForDetail } from '../lib/trainingZones';
import { brandMultiplier, eyebrowMultiplier, titleMultiplier } from '../lib/headerLayout';
import { MEDALLION_SPOTS, medallionBox } from '../lib/zoneMedallion';
import { ZONE_TILE_BOX, ZONE_TILE_TEXT } from '../lib/zoneTileLayout';
import { CONTENT_MAX_WIDTH, edType, font, useColors } from '../theme';
import { BodyMap, type BodyCrop } from './BodyMap';
import { CoverPhoto, DisplayText, ED, EdBrand, EdButton, EdCard, EdScreen } from './editorial';
import { useStackedHeader } from './useStackedHeader';
import { useTextScale } from './ui';
import { ED_PHOTOS } from './editorialPhotos';
import { Text } from './typography';

/*
 * Zone detail of «Entrenar», built to ChatGPT's approved designs 12 to 17 (aprobados/12-pectorales.png and 13 to 17 in
 * assets/ui/revision-editorial-2026-11-26/): Pectorales, Glúteos, Isquiotibiales, Pantorrillas, Dorsales and Abdomen, plus Deltoides, Bíceps, Tríceps, Antebrazos, Oblicuos, Lumbares and Cuádriceps (lote 40). One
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
  /** The hero box's proportions when the photo is cropped to it at render time (Lumbares, a portrait photo): 3 / 2 like the others. */
  boxRatio?: number;
  /** Vertical focus of that crop, 0 to 1 (preview.html: `object-position: center 43%`). */
  focusY?: number;
  /** The anatomy medallion: a loose approved image, or (fallback) the 2D map cropped to the body part. */
  medallion?: ImageSourcePropType;
  map?: { side: 'front' | 'back'; zone: OwnZone; crop: BodyCrop };
  /** The second anatomy of the zone card, only where a loose approved piece exists. */
  cardArt?: ImageSourcePropType;
  /** i18n key of the zone's subtitle. */
  sub: string;
  /** The design words the button and the list title as «related» exercises (Antebrazos). */
  related?: boolean;
};

const ART: Record<DetailZone, ZoneArt> = {
  pectorals: {
    photo: require('../../assets/ui/fotos/pectorales-flexion-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/pectoral-frontal-512.webp'),
    cardArt: require('../../assets/ui/fotos/pectoral-tres-cuartos-512.webp'),
    sub: 'workout.zoneChestSub',
  },
  glutes: {
    // Approved 25 (hero), 26 (medallion), 27 (card anatomy).
    photo: require('../../assets/ui/fotos/gluteos-puente-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/gluteos-anatomia-512.webp'),
    cardArt: require('../../assets/ui/fotos/gluteos-tarjeta-512.webp'),
    sub: 'workout.zoneGlutesSub',
  },
  hamstrings: {
    // Approved 28b (posterior Romanian deadlift hero; never the frontal 28), 29 (medallion), 30 (card anatomy).
    photo: require('../../assets/ui/fotos/isquiotibiales-rumano-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/isquiotibiales-anatomia-512.webp'),
    cardArt: require('../../assets/ui/fotos/isquiotibiales-tarjeta-512.webp'),
    sub: 'workout.zoneHamstringsSub',
  },
  calves: {
    // Approved 31 (hero), 32 (medallion), 33b (card anatomy; never the original 33).
    photo: require('../../assets/ui/fotos/pantorrillas-talones-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/pantorrillas-anatomia-512.webp'),
    cardArt: require('../../assets/ui/fotos/pantorrillas-tarjeta-512.webp'),
    sub: 'workout.zoneCalvesSub',
  },
  lats: {
    // Approved 21 (hero, v2), 35 (medallion), 36 (card anatomy). Never the rejected 34.
    photo: ED_PHOTOS.lats.large,
    photoRatio: ED_PHOTOS.lats.ratio,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/dorsales-anatomia-512.webp'),
    cardArt: require('../../assets/ui/fotos/dorsales-tarjeta-512.webp'),
    sub: 'workout.zoneLatsSub',
  },
  abs: {
    // Approved 37 (hero), 38 (medallion), 39 (card anatomy).
    photo: require('../../assets/ui/fotos/abdomen-plancha-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/abdomen-anatomia-512.webp'),
    cardArt: require('../../assets/ui/fotos/abdomen-tarjeta-512.webp'),
    sub: 'workout.zoneAbsSub',
  },
  deltoids: {
    // Approved 01 (hero), 02 (medallion), 03 (card anatomy). The medallion sits low on the right, clear of the dumbbell (zoneMedallion.ts).
    photo: require('../../assets/ui/fotos/deltoides-hero-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/deltoides-anatomia-512.webp'),
    cardArt: require('../../assets/ui/fotos/deltoides-tarjeta-512.webp'),
    sub: 'workout.zoneDeltoidsSub',
  },
  biceps: {
    // Approved 05 (hero), 06 (medallion), 07 (card anatomy).
    photo: require('../../assets/ui/fotos/biceps-hero-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/biceps-anatomia-512.webp'),
    cardArt: require('../../assets/ui/fotos/biceps-tarjeta-512.webp'),
    sub: 'workout.zoneBicepsSub',
  },
  triceps: {
    // Approved 09 (hero), 10 (medallion), 11 (card anatomy).
    photo: require('../../assets/ui/fotos/triceps-hero-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/triceps-anatomia-512.webp'),
    cardArt: require('../../assets/ui/fotos/triceps-tarjeta-512.webp'),
    sub: 'workout.zoneTricepsSub',
  },
  forearms: {
    // Approved 13 (hero), 14 (medallion), 15 (card anatomy). The design words this one «Ver relacionados» / «Trabajan antebrazos».
    photo: require('../../assets/ui/fotos/antebrazos-hero-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/antebrazos-anatomia-512.webp'),
    cardArt: require('../../assets/ui/fotos/antebrazos-tarjeta-512.webp'),
    sub: 'workout.zoneForearmsSub',
    related: true,
  },
  obliques: {
    // Approved 22 (hero, short side plank; never the extended-leg 17), 18 (medallion), 19 (card anatomy). Medallion on the right, clear of the face.
    photo: require('../../assets/ui/fotos/oblicuos-hero-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/oblicuos-anatomia-512.webp'),
    cardArt: require('../../assets/ui/fotos/oblicuos-tarjeta-512.webp'),
    sub: 'workout.zoneObliquesSub',
  },
  lowerBack: {
    // Approved 21 (portrait hero 1024 x 1536, cropped at render time to the 3:2 box at 43%, as preview.html does), 22 (medallion), 23 (card anatomy).
    photo: require('../../assets/ui/fotos/lumbares-hero-1280.webp'),
    photoRatio: 2 / 3,
    wholePhoto: true,
    boxRatio: 3 / 2,
    focusY: 0.43,
    medallion: require('../../assets/ui/fotos/lumbares-anatomia-512.webp'),
    cardArt: require('../../assets/ui/fotos/lumbares-tarjeta-512.webp'),
    sub: 'workout.zoneLowerBackSub',
  },
  quads: {
    // Approved 40 (hero), 40a (medallion), 40b (card anatomy).
    photo: require('../../assets/ui/fotos/cuadriceps-hero-1280.webp'),
    photoRatio: 3 / 2,
    wholePhoto: true,
    medallion: require('../../assets/ui/fotos/cuadriceps-anatomia-512.webp'),
    cardArt: require('../../assets/ui/fotos/cuadriceps-tarjeta-512.webp'),
    sub: 'workout.zoneQuadsSub',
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
        ...ZONE_TILE_BOX,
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
      <Text {...({ lang: locale } as object)} style={[{ color: c.text }, ZONE_TILE_TEXT, edType('label')]}>{name}</Text>
    </Pressable>
  );
}

/**
 * Entrenar V2.1 (Espalda): a one-column row with the approved photo beside the name and the gear (entrenar-lista-v2_1.css).
 * Photo 104 x 100 (90 x 90 at 320), whole image (contain), name 17/20, gear 16/20, row >= 121 (110 at 320), light and dark.
 */
const V21_PHOTO_BG = '#C7AF9A';
/** The mockup wraps a name at word breaks (no hyphenation); a word wider than the column still breaks instead of overflowing. */
const ROW_NAME_WRAP: TextStyle = { ...({ overflowWrap: 'break-word' } as TextStyle) };

function BackPhotoRow({ exercise, locale, first, compact }: { exercise: OwnExercise; locale: 'es' | 'en'; first: boolean; compact: boolean }) {
  const { t } = useTranslation();
  const c = useColors();
  const [focused, setFocused] = useState(false);
  const name = exercise.name[locale];
  const gear = t(`workout.gear.${exercise.gear}`);
  const pose = t(`editorial.backPose.${exercise.id}`);
  const photoW = compact ? 90 : 104;
  const photoH = compact ? 90 : 100;
  const focusRing = focused
    ? ({ outlineStyle: 'solid', outlineWidth: 3, outlineColor: c.edPeach, outlineOffset: -4 } as object)
    : null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}. ${gear}. ${pose}`}
      onPress={() => router.push({ pathname: '/workout-exercise', params: { id: exercise.id } })}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => ({
        ...ZONE_TILE_BOX,
        flexDirection: 'row',
        alignItems: 'center',
        gap: compact ? 9 : 11,
        minHeight: compact ? 110 : 121,
        paddingVertical: compact ? 8 : 9,
        paddingHorizontal: compact ? 10 : 13,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: c.edBorder,
        borderRadius: focused ? 12 : 0,
        backgroundColor: pressed ? c.edTile : 'transparent',
        ...focusRing,
      })}
    >
      <View
        accessible={false}
        style={{ width: photoW, height: photoH, borderRadius: 11, overflow: 'hidden', borderWidth: 1, borderColor: c.edBorder, backgroundColor: V21_PHOTO_BG, alignItems: 'center', justifyContent: 'center' }}
      >
        <Image source={ESPALDA_V21_THUMBS[exercise.id]!} accessible accessibilityLabel={pose} resizeMode="contain" style={{ width: '100%', height: '100%' }} />
      </View>
      <View style={{ flex: 1, flexShrink: 1, minWidth: 0 }}>
        <Text {...({ lang: locale } as object)} style={[{ color: c.text }, edType('label'), { fontSize: 17, lineHeight: 20, fontWeight: '700', flexShrink: 1, minWidth: 0 }, ROW_NAME_WRAP]}>{name}</Text>
        <Text style={[{ color: c.edMuted, marginTop: 5 }, edType('label'), { fontSize: 16, lineHeight: 20 }]}>{gear}</Text>
      </View>
      <Text accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ color: c.edPeach, fontSize: 25, lineHeight: 28 }}>›</Text>
    </Pressable>
  );
}

/** «Entrenar → <zona>»: header, hero with the anatomy medallion, the zone card and the exercises of the zone's muscles. */
export function ZoneDetailScreen({ zone, onBack, onBrowseCatalog }: { zone: DetailZone; onBack: () => void; onBrowseCatalog: () => void }) {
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
  // A zone with no verified specific exercise (Lumbares) shows the catalog status instead of an empty list; nothing is invented.
  const empty = exercises.length === 0;
  // Entrenar V2.1: the back zones (Dorsales, Lumbares) show the exercises that have an approved photo as one-column rows; the others keep their tiles.
  const backList = (ESPALDA_V21_ZONES as readonly string[]).includes(zone);
  const photoRows = backList ? exercises.filter((e) => ESPALDA_V21_THUMBS[e.id]) : [];
  const plainTiles = backList ? exercises.filter((e) => !ESPALDA_V21_THUMBS[e.id]) : exercises;
  const compactList = width <= 340;
  const title = zone === 'abs' ? t('workout.zone.core') : MUSCLE_INFO[zone].technical[locale];
  const stacked = useStackedHeader('centered');
  // Large text (cabecera-grande.html): the header grows, the brand, eyebrow and title are capped so that no word is wider than the column.
  const big = useTextScale() > 1;
  const kicker = t('editorial.zoneKicker');
  const titleSize = Math.round(39 * (font.body / 16));
  const brandMax = stacked ? brandMultiplier(width, Number(edType('brand').fontSize)) : undefined;
  const eyebrowMax = big ? eyebrowMultiplier(width, Number(edType('overline').fontSize), kicker) : undefined;
  const titleMax = big ? titleMultiplier(width, titleSize, t('workout.title')) : undefined;
  const spot = medallionBox(zone, column);
  const edge = spot.side === 'right' ? { right: spot.edge } : { left: spot.edge };
  const size = spot.size;
  const crop = MEDALLION_SPOTS[zone].crop;
  return (
    <EdScreen scrollRef={scroll} contentStyle={{ paddingBottom: ED.group + insets.bottom }}>
      <View
        style={
          stacked
            ? { alignItems: 'flex-start', marginHorizontal: ED.inset, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: c.edBorder }
            : { flexDirection: 'row', alignItems: 'center', minHeight: 58, marginHorizontal: ED.inset, borderBottomWidth: 1, borderBottomColor: c.edBorder }
        }
      >
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          style={({ pressed }) => ({ minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="arrow-back" size={24} color={c.text} />
          <Text style={[{ color: c.text }, edType('label'), { fontWeight: '600' }]}>{t('common.back')}</Text>
        </Pressable>
        {stacked ? (
          // Large text: the brand goes on a second row, flush left with «Atrás» (the brand's own side padding is taken back).
          <View style={{ minHeight: 48, justifyContent: 'center', marginTop: 8, marginHorizontal: -ED.inset }}>
            <EdBrand look="caps" maxFontMultiplier={brandMax} />
          </View>
        ) : (
          <View style={{ position: 'absolute', left: 0, right: 0, alignItems: 'center' }} pointerEvents="none">
            <EdBrand look="caps" />
          </View>
        )}
      </View>
      <View style={{ paddingHorizontal: ED.inset + 2, gap: 2, paddingBottom: 2 }}>
        {big ? (
          // Large text: every word is one unbreakable piece, so the line can only break between words.
          <View accessible accessibilityLabel={kicker} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 2 }}>
            {kicker.split(/\s+/).map((word, i) => (
              <Text key={i} numberOfLines={1} maxFontSizeMultiplier={eyebrowMax} style={[{ color: c.edPeach, textTransform: 'uppercase' }, edType('overline'), { letterSpacing: -0.025 * Number(edType('overline').fontSize) }]}>
                {word}
              </Text>
            ))}
          </View>
        ) : (
          <Text style={[{ color: c.edPeach, textTransform: 'uppercase' }, edType('overline')]}>{kicker}</Text>
        )}
        <DisplayText accessibilityRole="header" numberOfLines={2} maxFontSizeMultiplier={titleMax} style={[{ color: c.text, marginTop: big ? 10 : 0 }, edType('screenTitle'), { fontSize: titleSize, lineHeight: Math.round(41 * (font.body / 16)) }]}>
          {t('workout.title')}
        </DisplayText>
        <Text style={[{ color: c.edMuted }, edType('body')]}>{t('workout.zoneDetailSubtitle')}</Text>
      </View>

      <View style={{ height: Math.round(art.wholePhoto ? column / (art.boxRatio ?? art.photoRatio) : column), backgroundColor: c.edTile }}>
        <CoverPhoto source={art.photo} ratio={art.photoRatio} focusX={0.5} focusY={art.focusY ?? 0.5} />
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t('workout.zoneAtlas', { zone: title })}
          style={{ position: 'absolute', top: spot.top, ...edge, width: size, height: size, borderRadius: size / 2, overflow: 'hidden', borderWidth: 2, borderColor: '#F7F5F1', backgroundColor: '#F7F1E7', alignItems: 'center', justifyContent: 'center' }}
        >
          {art.medallion ? (
            <Image
              source={art.medallion}
              accessible={false}
              resizeMode="cover"
              style={crop ? { position: 'absolute', width: size * crop.scale, height: size * crop.scale, left: size * crop.left, top: size * crop.top } : { width: '100%', height: '100%' }}
            />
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
            {/* Fades into the card on all four edges, so the light background of the picture never shows as a halo on the dark card. */}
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
                <LinearGradient id="fadeR" x1="1" y1="0" x2="0" y2="0">
                  <Stop offset="0" stopColor={c.edCard} stopOpacity={1} />
                  <Stop offset="0.5" stopColor={c.edCard} stopOpacity={0} />
                </LinearGradient>
                <LinearGradient id="fadeT" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={c.edCard} stopOpacity={1} />
                  <Stop offset="0.4" stopColor={c.edCard} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeX)" />
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeY)" />
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeR)" />
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeT)" />
            </Svg>
          </View>
        )}
        <View style={{ gap: 4, paddingRight: art.cardArt ? '28%' : 0 }}>
          <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('screenTitle'), { fontSize: Math.round(32 * (font.body / 16)), lineHeight: Math.round(33 * (font.body / 16)) }]}>
            {title}
          </DisplayText>
          <Text style={[{ color: c.edMuted }, edType('body')]}>{t(art.sub)}</Text>
        </View>
        <EdButton
          tone="ink"
          title={t(empty ? 'editorial.zoneBrowseCatalog' : art.related ? 'workout.viewRelated' : 'workout.viewExercises')}
          onPress={empty ? onBrowseCatalog : () => scroll.current?.scrollTo({ y: Math.max(0, listY.current - 12), animated: true })}
        />
      </EdCard>

      <View
        onLayout={(e) => {
          listY.current = e.nativeEvent.layout.y;
        }}
        style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, paddingHorizontal: ED.margin + 1, marginTop: 2 }}
      >
        <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('cardTitle'), { fontSize: Math.round(21 * (font.body / 16)), lineHeight: Math.round(24 * (font.body / 16)) }]}>
          {t(empty ? 'editorial.zoneCatalogStatus' : art.related ? 'editorial.zoneRelated' : 'editorial.zoneExercises')}
        </DisplayText>
        <Text style={[{ color: c.edMuted, textTransform: 'uppercase' }, edType('label')]}>{t(empty ? 'editorial.zoneZeroVerified' : 'editorial.zoneVerified')}</Text>
      </View>
      {empty ? (
        <View
          style={{ marginHorizontal: ED.margin, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 98, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1, borderColor: c.edBorder, backgroundColor: c.edCard }}
        >
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 31, height: 31, borderRadius: 16, borderWidth: 1.7, borderColor: c.edPeach, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="information" size={20} color={c.edPeach} />
          </View>
          <View style={{ flex: 1, flexShrink: 1 }}>
            <Text style={[{ color: c.text }, edType('label')]}>{t('editorial.zoneNoSpecific')}</Text>
            <Pressable onPress={onBack} accessibilityRole="link" accessibilityLabel={t('editorial.zoneBackToZones')} style={{ minHeight: 44, justifyContent: 'center' }}>
              <Text style={[{ color: c.edPeach, textDecorationLine: 'underline' }, edType('label')]}>{t('editorial.zoneBackToZones')}</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <>
          {photoRows.length > 0 && (
            <View
              accessibilityRole="list"
              style={{ marginHorizontal: compactList ? 16 : ED.margin, marginBottom: plainTiles.length ? 12 : 0, borderRadius: 21, borderWidth: 1, borderColor: c.edBorder, backgroundColor: c.edCard, overflow: 'hidden' }}
            >
              {photoRows.map((e, i) => (
                <BackPhotoRow key={e.id} exercise={e} locale={locale} first={i === 0} compact={compactList} />
              ))}
            </View>
          )}
          {plainTiles.length > 0 && (
            <View accessibilityRole="list" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: ED.margin }}>
              {plainTiles.map((e) => (
                <ExerciseTile key={e.id} exercise={e} locale={locale} />
              ))}
            </View>
          )}
        </>
      )}
    </EdScreen>
  );
}
