import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  useWindowDimensions,
  View,
  type ImageSourcePropType,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { BRAND } from '../config';
import { NATIVE_DRIVER, useReducedMotion } from '../lib/motion';
import { CONTENT_MAX_WIDTH, font, screenPadding, spacing } from '../theme';
import { ACCENTS, galaxy, galaxyRadius, type GalaxyAccent } from '../theme/galaxy';
import { Text } from './typography';
import { SWITCH_THUMB, type IconName } from './ui';

/*
 * The pieces of the «Retos y planes» style (src/theme/galaxy.ts): a dark, quiet galaxy behind solid
 * cards, materials instead of neon, and the meaning of the colors kept. No blur, video or particles:
 * it must stay smooth on modest Android phones, and still when the system asks for reduced motion.
 */

/**
 * Fixed, faint stars (positions in %), drawn once and never animated. Only near the sides: a star over
 * text would read as a dot or an accent.
 */
const STARS: [number, number, number, number][] = [
  [2, 6, 1, 0.6], [97, 4, 1.1, 0.6], [3, 19, 0.8, 0.45], [98, 15, 0.8, 0.5], [1.5, 33, 1, 0.5], [96.5, 29, 0.9, 0.45],
  [3, 46, 0.8, 0.4], [98, 43, 1, 0.5], [2, 58, 0.9, 0.45], [97, 57, 0.8, 0.4], [3, 71, 0.8, 0.4], [98.5, 69, 1, 0.45],
  [1.5, 83, 0.9, 0.4], [96.5, 81, 0.8, 0.4], [2.5, 95, 0.8, 0.35], [97.5, 93, 0.9, 0.35],
];

export function GalaxyBackground() {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: galaxy.bg }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="glowTop" cx="75%" cy="0%" r="75%">
            <Stop offset="0" stopColor={galaxy.glowTop} stopOpacity="0.95" />
            <Stop offset="1" stopColor={galaxy.glowTop} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="glowSide" cx="0%" cy="55%" r="65%">
            <Stop offset="0" stopColor={galaxy.glowSide} stopOpacity="0.9" />
            <Stop offset="1" stopColor={galaxy.glowSide} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#glowTop)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#glowSide)" />
        {STARS.map(([x, y, r, o], i) => (
          <Circle key={i} cx={`${x}%`} cy={`${y}%`} r={r} fill="#FFFFFF" opacity={o} />
        ))}
      </Svg>
    </View>
  );
}

/**
 * A screen of the area: the galaxy behind, light status bar, its own top bar (the stack's header is
 * hidden for these screens) and the content scrolling with the page's margins.
 */
export function GalaxyScreen({
  children,
  header = true,
  contentStyle,
  onScroll,
}: {
  children: ReactNode;
  header?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  /** For a screen that must know what is on view (the guide pauses a video that scrolls away). */
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pad = screenPadding(width);
  return (
    <View style={{ flex: 1, backgroundColor: galaxy.bg }}>
      <StatusBar style="light" />
      <GalaxyBackground />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={onScroll ? 100 : undefined}
        contentContainerStyle={[
          {
            paddingTop: insets.top + spacing.sm,
            paddingHorizontal: pad,
            paddingBottom: insets.bottom + spacing.xxl * 2,
            gap: spacing.lg,
            width: '100%',
            maxWidth: CONTENT_MAX_WIDTH + pad * 2,
            alignSelf: 'center',
          },
          contentStyle,
        ]}
      >
        {header && <GalaxyHeader />}
        {children}
      </ScrollView>
    </View>
  );
}

const TOUCH = 48;

/** «Come Feliz» with the back arrow (or the brand's smile when there is nowhere to go back to) and the profile. */
export function GalaxyHeader() {
  const { t } = useTranslation();
  const back = router.canGoBack();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: TOUCH }}>
      <Pressable
        onPress={back ? () => router.back() : undefined}
        disabled={!back}
        accessibilityRole={back ? 'button' : 'header'}
        accessibilityLabel={back ? t('common.back') : BRAND.appName}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, opacity: pressed ? 0.7 : 1 })}
      >
        <View style={squareButton}>
          <Ionicons name={back ? 'arrow-back' : 'happy-outline'} size={22} color={galaxy.food} />
        </View>
        <Text style={{ color: galaxy.text, fontSize: font.large, fontWeight: '700' }}>{BRAND.appName}</Text>
      </Pressable>
      <Pressable
        onPress={() => router.push('/profile')}
        accessibilityRole="button"
        accessibilityLabel={t('diary.openProfile')}
        style={({ pressed }) => [squareButton, { opacity: pressed ? 0.7 : 1 }]}
      >
        <Ionicons name="person-outline" size={22} color={galaxy.food} />
      </Pressable>
    </View>
  );
}

const squareButton: ViewStyle = {
  width: TOUCH,
  height: TOUCH,
  borderRadius: 15,
  borderWidth: 1,
  borderColor: galaxy.border,
  backgroundColor: galaxy.card,
  alignItems: 'center',
  justifyContent: 'center',
};

/* ---------- text ---------- */

export function GEyebrow({ children, color = galaxy.food }: { children: ReactNode; color?: string }) {
  return <Text style={{ color, fontSize: font.meta, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase' }}>{children}</Text>;
}

export function GTitle({ children, size = font.page, center }: { children: ReactNode; size?: number; center?: boolean }) {
  return (
    <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: size, fontWeight: '700', letterSpacing: -0.4, textAlign: center ? 'center' : 'left' }}>
      {children}
    </Text>
  );
}

export function GBody({ children, muted, center, size = font.body }: { children: ReactNode; muted?: boolean; center?: boolean; size?: number }) {
  return <Text style={{ color: muted ? galaxy.textMuted : galaxy.text, fontSize: size, lineHeight: Math.round(size * 1.45), textAlign: center ? 'center' : 'left' }}>{children}</Text>;
}

/* ---------- surfaces and controls ---------- */

/**
 * A card: solid, with a thin border; an accent adds its color to the border and a bar on the left.
 * With `onPress` the whole card is the button.
 */
export function GCard({
  children,
  accent,
  onPress,
  disabled,
  accessibilityLabel,
  style,
}: {
  children: ReactNode;
  accent?: GalaxyAccent;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const line = accent ? ACCENTS[accent].line : null;
  const base: ViewStyle = {
    backgroundColor: galaxy.card,
    borderRadius: galaxyRadius.card,
    borderWidth: 1,
    borderColor: line ? `${line}66` : galaxy.border,
    padding: spacing.lg,
    gap: spacing.md,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOpacity: 0.3,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  };
  const bar = line ? <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: line }} /> : null;
  if (!onPress) {
    return (
      <View style={[base, style]}>
        {bar}
        {children}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [base, style, { opacity: pressed ? 0.85 : 1 }]}
    >
      {bar}
      {children}
    </Pressable>
  );
}

type GButtonProps = {
  title: string;
  onPress?: () => void;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  small?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function GButton({ title, onPress, icon, variant = 'primary', disabled, loading, small, accessibilityLabel, style }: GButtonProps) {
  const off = !!disabled && !loading;
  const bg = off ? galaxy.raised : variant === 'primary' ? galaxy.button : variant === 'secondary' ? galaxy.raised : 'transparent';
  const fg = off ? galaxy.textMuted : variant === 'ghost' ? galaxy.food : galaxy.onButton;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      style={({ pressed }) => [
        {
          minHeight: small ? 44 : 50,
          paddingHorizontal: small ? spacing.lg : spacing.xl,
          borderRadius: galaxyRadius.control,
          backgroundColor: bg,
          borderWidth: variant === 'secondary' || off ? 1 : 0,
          borderColor: galaxy.border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.sm,
          opacity: pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={20} color={fg} />}
          <Text style={{ color: fg, fontSize: small ? font.small + 1 : font.body, fontWeight: '700', textAlign: 'center' }}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

/** A choice among a few (Secado/Aumento, a portion, a set): the chosen one in deep coral, announced. */
export function GChip({
  label,
  selected,
  onPress,
  icon,
  accessibilityLabel,
  grow,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
  accessibilityLabel?: string;
  grow?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel}
      {...(Platform.OS === 'web' ? ({ 'aria-pressed': selected } as object) : null)}
      style={({ pressed }) => ({
        flexGrow: grow ? 1 : 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        minHeight: 48,
        minWidth: 48,
        paddingHorizontal: spacing.lg,
        borderRadius: galaxyRadius.control,
        borderWidth: 1,
        borderColor: selected ? galaxy.food : galaxy.border,
        backgroundColor: selected ? galaxy.chosen : galaxy.raised,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      {icon && <Ionicons name={icon} size={18} color={selected ? galaxy.onButton : galaxy.textMuted} />}
      <Text style={{ color: selected ? galaxy.onButton : galaxy.text, fontSize: font.small + 1, fontWeight: selected ? '700' : '600' }}>{label}</Text>
    </Pressable>
  );
}

/** A small label on a card, in its accent. */
export function GPill({ label, accent = 'food', icon }: { label: string; accent?: GalaxyAccent; icon?: IconName }) {
  const a = ACCENTS[accent];
  return (
    <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: 10, borderWidth: 1, borderColor: `${a.line}66`, backgroundColor: a.soft }}>
      {icon && <Ionicons name={icon} size={14} color={a.text} />}
      <Text style={{ color: a.text, fontSize: font.meta + 1, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

/** An icon in a rounded square of its accent (a card's symbol). */
export function GIconBox({ icon, accent, size = 56 }: { icon: IconName; accent: GalaxyAccent; size?: number }) {
  const a = ACCENTS[accent];
  return (
    <View style={{ width: size, height: size, borderRadius: 16, borderWidth: 1, borderColor: `${a.line}55`, backgroundColor: a.soft, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={Math.round(size * 0.46)} color={a.line} />
    </View>
  );
}

/** A switch row in the area's colors. */
export function GSwitchRow({ title, subtitle, value, onValueChange }: { title: string; subtitle?: string; value: boolean; onValueChange: (v: boolean) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
        {subtitle ? <Text style={{ color: galaxy.textMuted, fontSize: font.small }}>{subtitle}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: galaxy.button, false: galaxy.border }}
        {...SWITCH_THUMB}
        accessibilityLabel={title}
        accessibilityHint={subtitle}
      />
    </View>
  );
}

/* ---------- art ---------- */

/**
 * A decorative illustration that floats gently (± `amplitude`, `period` ms), still with reduced
 * motion. Hidden from screen readers. `framed`: art with its own background goes in a rounded window
 * whose edges fade to dark, instead of showing as a rectangle on the galaxy.
 */
export function FloatingArt({
  source,
  aspectRatio,
  maxHeight,
  amplitude = 3,
  period = 6000,
  framed = false,
}: {
  source: ImageSourcePropType;
  aspectRatio: number;
  maxHeight?: number;
  amplitude?: number;
  period?: number;
  framed?: boolean;
}) {
  const reduced = useReducedMotion();
  const [y] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) {
      y.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: -amplitude, duration: period / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE_DRIVER }),
        Animated.timing(y, { toValue: amplitude, duration: period / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE_DRIVER }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduced, y, amplitude, period]);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        { width: '100%', aspectRatio, maxHeight, alignSelf: 'center' },
        framed && { borderRadius: galaxyRadius.card, borderWidth: 1, borderColor: galaxy.border, overflow: 'hidden', backgroundColor: galaxy.bg },
      ]}
    >
      {/* Framed art has its own background: a little larger, so floating never shows an edge. */}
      <Animated.View style={{ flex: 1, transform: [{ translateY: y }, { scale: framed ? 1.05 : 1 }] }}>
        <Image source={source} accessible={false} style={{ width: '100%', height: '100%' }} resizeMode={framed ? 'cover' : 'contain'} />
      </Animated.View>
      {framed && <EdgeFade />}
    </View>
  );
}

/** Soft edges inside a frame: from the background color to transparent. */
function EdgeFade() {
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <LinearGradient id="fadeX" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={galaxy.bg} stopOpacity="1" />
          <Stop offset="0.12" stopColor={galaxy.bg} stopOpacity="0" />
          <Stop offset="0.88" stopColor={galaxy.bg} stopOpacity="0" />
          <Stop offset="1" stopColor={galaxy.bg} stopOpacity="1" />
        </LinearGradient>
        <LinearGradient id="fadeY" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={galaxy.bg} stopOpacity="0.9" />
          <Stop offset="0.15" stopColor={galaxy.bg} stopOpacity="0" />
          <Stop offset="0.85" stopColor={galaxy.bg} stopOpacity="0" />
          <Stop offset="1" stopColor={galaxy.bg} stopOpacity="1" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeX)" />
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#fadeY)" />
    </Svg>
  );
}

/** The calm heartbeat line under the welcome's title: coral into violet, still. */
export function HeartbeatLine() {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: 28, marginVertical: spacing.xs }}>
      <Svg width="100%" height="28" viewBox="0 0 342 28" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="beat" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={galaxy.food} stopOpacity="0" />
            <Stop offset="0.35" stopColor={galaxy.food} stopOpacity="0.9" />
            <Stop offset="0.65" stopColor={galaxy.move} stopOpacity="0.9" />
            <Stop offset="1" stopColor={galaxy.health} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Path d="M0 15H140l7-9 8 17 7-13 5 5h175" stroke="url(#beat)" strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

/** A round medallion picture (a welcome option). */
export function Medallion({ source, size = 60 }: { source: ImageSourcePropType; size?: number }) {
  return (
    <Image
      source={source}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size / 2 }}
    />
  );
}
