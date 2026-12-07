import { Ionicons } from '@expo/vector-icons';
import { useId, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { font } from '../theme';
import { Text } from './typography';
import { useTextScale } from './ui';
import { ScreenImage } from './ScreenImage';

/**
 * G1 «Tu día, de un vistazo» (ChatGPT, paquete único 30 Nov 2026, G/G1-tu-dia-final.css + SPEC-G.md): Hoy opens with the G2 photo of a
 * Dominican plate, «Come Feliz», the profile/settings buttons and the day selector over it, and the summary card (ring + macros)
 * overlapping the photo. Marcos wants to compare it with the current Hoy («cual quede mejor y de mejor calidad se queda»).
 *
 * REVERSIBLE: set `HOY_G1 = false` and Hoy is exactly what it was (the TuDiaCard goes back to its place in the detail section).
 */
export const HOY_G1 = true;

/**
 * G2 photo, the 800 × 800 crop of the package (G/G2-plato-dominicano-800x800.png, 1.2 MB) as a WebP of the same 800 × 800 (98 KB,
 * ImageMagick `-quality 82`, no resize): large PNGs must not enter the bundle (see paqueteUnico.ts). The G1 sheet uses this same crop.
 */
export const G2_PHOTO = require('../../assets/ui/hoy-g1/G2-plato-800x800.webp') as ImageSourcePropType;

/** Colors of the G1 sheet (SPEC-G.md and G1-tu-dia-final.css), in hex. `bg` is the sheet's page color; the app keeps its own page background. */
export const G1_PALETTE = {
  light: { bg: '#F7F5F1', card: '#FFFEFB', ink: '#183E33', muted: '#617269', line: '#D9D9CF', accent: '#B74426', protein: '#B74426', carbs: '#78916F', fat: '#BD9161' },
  dark: { bg: '#10201B', card: '#192C25', ink: '#F7F5F1', muted: '#BAC8BF', line: '#3B5147', accent: '#FFB39F', protein: '#FF9D83', carbs: '#A6C995', fat: '#E0BB8A' },
} as const;

/** Measures of the sheet: 390 (card margin 14, radius 28, ring 142, hero 215) and the real reflow at 320 (10, 24, 116, 174). The hero here is 28 taller than the sheet so the whole day pill stays above the card (in the sheet the card covers its lower third). */
// Density (owner, Dec 2026): the hero photo is 180 / 150 tall (was 215 / 174).
export const G1_SIZES = { ring: 142, ringCompact: 116, radius: 28, radiusCompact: 24, hero: 180, heroCompact: 150, margin: 14, marginCompact: 10, overlap: 34 } as const;

const HERO_GREEN = '#183E33';
const SHADE = '#08130E';
const SHADE_END = '#10201B';

/** The sheet's `.hero-shade`: 180° from #08130E at 50 % to clear at 48 % and to #10201B at 87 % at the bottom. Decorative. */
function HeroShade({ width, height }: { width: number; height: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width={width} height={height} preserveAspectRatio="none" style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.5} />
          <Stop offset="0.48" stopColor={SHADE} stopOpacity={0.07} />
          <Stop offset="1" stopColor={SHADE_END} stopOpacity={0.87} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

/** Round 48 button of the sheet's `.profile` (light disc, dark ink) for the header buttons over the photo. */
export function HeroButton({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        width: 48,
        height: 48,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.47)',
        backgroundColor: 'rgba(247,245,241,0.91)',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Ionicons name={icon} size={26} color={HERO_GREEN} />
    </Pressable>
  );
}

/** The day selector pill of the sheet («‹ Hoy ›»), 48 high; both arrows are 48 × 48 targets. */
function DayPill({ label, onPrev, onNext, nextDisabled }: { label: string; onPrev: () => void; onNext: () => void; nextDisabled: boolean }) {
  const { t } = useTranslation();
  // The pill grows with the text size (the app's setting times the phone's): box sizes do not scale by themselves, font sizes do once (k).
  const scale = Math.min(Math.max(useTextScale(), 1), 1.6);
  const k = font.body / 16;
  const box = Math.round(48 * scale);
  return (
    <View
      style={{
        alignSelf: 'center',
        minWidth: Math.round(170 * scale),
        maxWidth: '100%',
        minHeight: box,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.4)',
        backgroundColor: 'rgba(24,62,51,0.85)',
      }}
    >
      <Pressable onPress={onPrev} accessibilityRole="button" accessibilityLabel={t('diary.prevDay')} style={{ width: 48, minHeight: box, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="chevron-back" size={Math.round(22 * scale)} color="#FFFAF1" />
      </Pressable>
      <Text accessibilityRole="header" style={{ color: '#FFFAF1', fontSize: Math.round(17 * k), lineHeight: Math.round(22 * k), fontWeight: '600', textAlign: 'center', flexShrink: 1, paddingVertical: 4 }}>
        {label}
      </Text>
      <Pressable
        onPress={onNext}
        disabled={nextDisabled}
        accessibilityRole="button"
        accessibilityLabel={t('diary.nextDay')}
        accessibilityState={{ disabled: nextDisabled }}
        style={{ width: 48, minHeight: box, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', opacity: nextDisabled ? 0.4 : 1 }}
      >
        <Ionicons name="chevron-forward" size={Math.round(22 * scale)} color="#FFFAF1" />
      </Pressable>
    </View>
  );
}

/**
 * The top of Hoy in G1: photo with «Come Feliz» and the buttons (`right`), the day pill at its foot, and `children` (the summary card)
 * pulled up over the photo. Full width of the page: it takes the status bar inset into its own padding.
 */
export function HoyG1Top({
  dayLabel,
  right,
  onPrev,
  onNext,
  nextDisabled,
  children,
}: {
  dayLabel: string;
  right?: ReactNode;
  onPrev: () => void;
  onNext: () => void;
  nextDisabled: boolean;
  children?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compact = width < 375;
  const m = compact ? G1_SIZES.marginCompact : G1_SIZES.margin;
  const height = compact ? G1_SIZES.heroCompact : G1_SIZES.hero;
  const k = font.body / 16;
  const minHeight = height + 28 + insets.top;
  // The photo gets the container's real height in dp (measured), not '100%': on Android an absolute image inside a box that only has
  // minHeight and padding stops at about two thirds. Until measured it uses the minimum; the box grows with the text and the photo follows.
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  return (
    <View>
      <View
        onLayout={(e) => {
          const { width: w, height: h } = e.nativeEvent.layout;
          setBox((b) => (b && b.w === w && b.h === h ? b : { w, h }));
        }}
        style={{ minHeight, backgroundColor: HERO_GREEN, overflow: 'hidden', justifyContent: 'space-between', paddingTop: insets.top + (compact ? 12 : 16), paddingBottom: G1_SIZES.overlap + 12 }}>
        <ScreenImage resizeMethod="resize" source={G2_PHOTO} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: box?.w ?? '100%', height: box?.h ?? minHeight }} />
        <HeroShade width={box?.w ?? width} height={box?.h ?? minHeight} />
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingLeft: compact ? 16 : 20, paddingRight: compact ? 12 : 16, columnGap: 8 }}>
          <Text
            accessibilityRole="header"
            style={{ flex: 1, color: '#FFF8EC', fontFamily: font.display, fontSize: Math.round((compact ? 27 : 31) * k), lineHeight: Math.round((compact ? 32 : 36) * k), fontWeight: '600', letterSpacing: -0.6, textShadowColor: 'rgba(0,0,0,0.53)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 }}
          >
            Come Feliz
          </Text>
          <View style={{ flexDirection: 'row' }}>{right}</View>
        </View>
        <View style={{ paddingHorizontal: 12, marginTop: 16 }}>
          <DayPill label={dayLabel} onPrev={onPrev} onNext={onNext} nextDisabled={nextDisabled} />
        </View>
      </View>
      {children ? <View style={{ marginTop: -G1_SIZES.overlap, paddingHorizontal: m }}>{children}</View> : null}
    </View>
  );
}
