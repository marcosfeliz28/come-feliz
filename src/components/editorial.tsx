import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useId, useState, type ReactNode, type Ref } from 'react';
import { Pressable, type ScrollView, StyleSheet, useWindowDimensions, View, type ScrollViewProps, type ViewProps, type ImageSourcePropType, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { router } from 'expo-router';
import { BRAND } from '../config';
import { brandCaps, brandSplit } from '../lib/brandText';
import { BRAND_EM, fitMultiplier } from '../lib/headerLayout';
import { useReducedMotion } from '../lib/motion';
import { goHome } from '../lib/navigation';
import { relief } from '../lib/relief';
import { CONTENT_MAX_WIDTH, DENSITY, ED_RADIUS, edType, font, isWide, useColors, useIsLight, WIDE_CONTENT_MAX_WIDTH } from '../theme';
import { Text } from './typography';
import { TopInsetCover } from './TopInsetCover';
import { DenseContext } from './ui';
import { KeyboardRevealScrollView } from './keyboardReveal';
import { ScreenImage } from './ScreenImage';

/**
 * Building blocks of the five editorial screens (Hoy, Registrar, Progreso, Coach, Ajustes), built to match
 * ChatGPT's approved dark designs of 26 Nov 2026 (assets/ui/revision-editorial-2026-11-26/*.png). Sizes, radii, spacing and
 * touch areas are ChatGPT's ficha editorial 390 (assets/ui/FICHA-EDITORIAL-390.md); it supersedes the earlier measurements
 * (docs/DISENO_PANTALLAS_MEDIDAS.md). Colors come from the theme's `ed*` tokens; type from `edType`.
 */
export const ED = {
  /** Side margin: 390 wide screen, 350 usable column. */
  margin: 20,
  /** Space between a card and its neighbour (12-16). */
  gap: 12,
  /** Space between groups of a screen. */
  group: 32,
  /** Left inset of the header texts (title, subtitle): the same column as the cards. */
  inset: 20,
  /** Photo cards, and cards with data. */
  photoRadius: ED_RADIUS.photo,
  cardRadius: ED_RADIUS.card,
  /** Padding inside a card (16 when compact). */
  pad: 20,
  padCompact: 16,
} as const;

/** Text with the display serif (titles), Source Serif 4 semibold; the size comes from the caller (`edType`). */
export function DisplayText({ style, ...props }: React.ComponentProps<typeof Text>) {
  return <Text {...props} style={[{ fontFamily: font.display, fontWeight: '600' }, style]} />;
}

/** A scrolling editorial screen: deep page color, side margins of 8, content kept to a phone-like column. */
export function EdScreen({ children, contentStyle, scrollRef, dense, wide, ...rest }: ScrollViewProps & { contentStyle?: StyleProp<ViewStyle>; scrollRef?: Ref<ScrollView>; dense?: boolean; wide?: boolean }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <View style={{ flex: 1, backgroundColor: c.edBackground }}>
      <TopInsetCover color={c.edBackground} />
      {/* The focused field stays above the keyboard (Inicio and Hoy's water, Ajustes): keyboardReveal.tsx. */}
      <KeyboardRevealScrollView
        scrollRef={scrollRef}
        style={{ flex: 1, backgroundColor: c.edBackground }}
        contentContainerStyle={[
          { paddingTop: insets.top + 8, paddingBottom: ED.group, gap: ED.gap, width: '100%', maxWidth: wide && isWide(width) ? WIDE_CONTENT_MAX_WIDTH : CONTENT_MAX_WIDTH, alignSelf: 'center' },
          // Dense (owner, Dec 2026): 4 on top, 32 at the bottom and 8 between blocks; its ui.tsx cards take the DENSITY paddings.
          dense ? { paddingTop: insets.top + 4, paddingBottom: DENSITY.bottom, gap: DENSITY.item } : null,
          contentStyle,
        ]}
        {...rest}
      >
        {dense ? <DenseContext.Provider value>{children}</DenseContext.Provider> : children}
      </KeyboardRevealScrollView>
    </View>
  );
}

/**
 * «COME FELIZ» in the display serif. `default`: capitals with the leaf (before or after the name). `plain`: «Come Feliz» as
 * written (light «Hoy»). `split`: COME in ink and FELIZ in terracotta (light «Progreso»). An optional button goes on the right.
 */
export function EdBrand({ leafFirst = false, right, spaced = false, look = 'default', maxFontMultiplier, linkHome = true }: { leafFirst?: boolean; right?: ReactNode; spaced?: boolean; look?: 'default' | 'plain' | 'split' | 'caps'; maxFontMultiplier?: number; /** false on Inicio itself, where a logo to Inicio would do nothing. */ linkHome?: boolean }) {
  const c = useColors();
  const { t } = useTranslation();
  const light = useIsLight();
  const leaf = <Ionicons name="leaf" size={24} color={c.edMint} />;
  // Premium V1 brand: Source Serif 4 25/25, tracking -0.035em, the same in every look (only the case and the color change).
  const type = edType('brand');
  // One line always (320 wide, large text): room left by the margins, up to two header buttons and the leaf.
  const { width } = useWindowDimensions();
  const room = width - 2 * ED.inset - (right ? 96 : 0) - (look === 'default' ? 32 : 0);
  // BRAND_EM runs about 4 % short of the web measure (5.18 em): 10 % of margin.
  const em = BRAND_EM * 1.1;
  const base = { ...type, fontSize: Math.min(Number(type.fontSize), Math.floor(room / em)) };
  const maxScale = maxFontMultiplier ?? fitMultiplier(base.fontSize, em, room);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: look === 'split' ? 28 : 48, paddingHorizontal: ED.inset }}>
      {/* The key re-mounts the text on a theme change (Android did not re-measure it); flexShrink lets it wrap instead of clipping. */}
      {/* The logo goes to Inicio, as the «Come Feliz» header logo does (AppHeader; UI audit of 8 Dec 2026, A2). */}
      <Pressable
        key={light ? 'light' : 'dark'}
        accessibilityRole={linkHome ? 'button' : undefined}
        accessibilityLabel={linkHome ? t('common.home') : undefined}
        disabled={!linkHome}
        onPress={linkHome ? () => goHome({ dismissTo: () => router.dismissTo('/') }) : undefined}
        // No minHeight: the split header stays 28 tall; the slop gives the 48 touch target.
        hitSlop={{ top: 10, bottom: 10 }}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1, opacity: pressed ? 0.6 : 1 })}
      >
        {look === 'default' && leafFirst && leaf}
        {look === 'caps' ? (
          <DisplayText numberOfLines={1} maxFontSizeMultiplier={maxScale} style={{ color: c.text, ...base }}>{brandCaps(BRAND.appName)}</DisplayText>
        ) : look === 'split' ? (
          <DisplayText numberOfLines={1} maxFontSizeMultiplier={maxScale} style={{ color: c.text, ...base }}>
            {brandSplit(BRAND.appName).first}
            <DisplayText numberOfLines={1} maxFontSizeMultiplier={maxScale} style={{ color: c.edPeach, ...base }}>{brandSplit(BRAND.appName).rest}</DisplayText>
          </DisplayText>
        ) : (
          <DisplayText numberOfLines={1} maxFontSizeMultiplier={maxScale} style={{ color: c.text, ...base, ...(spaced ? { letterSpacing: 3 } : null) }}>{look === 'plain' ? BRAND.appName : brandCaps(BRAND.appName)}</DisplayText>
        )}
        {look === 'default' && !leafFirst && leaf}
      </Pressable>
      {right}
    </View>
  );
}

/** Round 48 pt icon button used in the header (bell). */
export function EdIconButton({ icon, label, onPress, image }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; image?: ImageSourcePropType }) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
    >
      {image ? (
        <ScreenImage resizeMethod="resize" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" source={image} style={{ width: 40, height: 40 }} />
      ) : (
        <Ionicons name={icon} size={28} color={c.text} />
      )}
    </Pressable>
  );
}

/** Page title: Source Serif 4 semibold 42/46 (38/43 on the narrowest phones), at most two lines, with an optional subtitle. */
export function EdTitle({ title, subtitle, italicSubtitle = false }: { title: string; subtitle?: string; italicSubtitle?: boolean }) {
  const c = useColors();
  const { width } = useWindowDimensions();
  // One step up on a laptop or tablet (h1 42/44 at Normal), as the type system says.
  const base = edType('screenTitle', { wide: isWide(width) });
  const narrow = width < 340 ? { fontSize: Math.round(Number(base.fontSize) * (38 / 42)), lineHeight: Math.round(Number(base.lineHeight) * (43 / 46)) } : null;
  return (
    <View style={{ paddingHorizontal: ED.inset, gap: 4, paddingBottom: 8 }}>
      <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, base, narrow]}>
        {title}
      </DisplayText>
      {subtitle ? (
        <Text style={[{ color: c.text }, italicSubtitle ? { ...edType('cardTitle'), fontStyle: 'italic', fontWeight: '400' } : edType('body')] as StyleProp<TextStyle>}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

/** A vertical or horizontal fade of one color (the dark veil over photos). Decorative. */
export function Fade({ color, from = 0, to = 1, direction = 'down', style }: { color: string; from?: number; to?: number; direction?: 'down' | 'right' | 'left'; style?: StyleProp<ViewStyle> }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const vertical = direction === 'down';
  const x1 = direction === 'left' ? 1 : 0;
  const x2 = direction === 'left' ? 0 : vertical ? 0 : 1;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1={x1} y1="0" x2={x2} y2={vertical ? 1 : 0}>
            <Stop offset="0" stopColor={color} stopOpacity={from} />
            <Stop offset="1" stopColor={color} stopOpacity={to} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/**
 * One of ChatGPT's approved photos, filling its box like `cover` but with a chosen focus (0 to 1 on each axis; 0.5 is the
 * center), so the subject stays in view at any card shape. Decorative: hidden from screen readers. Never retouched.
 */
export function CoverPhoto({ source, ratio, focusX = 0.5, focusY = 0.5, style }: { source: ImageSourcePropType; ratio: number; focusX?: number; focusY?: number; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const safeRatio = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
  let img: { width: number; height: number; left: number; top: number } | null = null;
  if (box.w > 0 && box.h > 0) {
    // Displayed size: the smallest one that covers the box at the photo's own proportions.
    const width = Math.max(box.w, box.h * safeRatio);
    const height = width / safeRatio;
    img = { width, height, left: -(width - box.w) * focusX, top: -(height - box.h) * focusY };
  }
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={[StyleSheet.absoluteFill, { backgroundColor: c.edTile, overflow: 'hidden' }, style]}
    >
      {img && <ScreenImage resizeMethod="resize" source={source} accessible={false} resizeMode="stretch" style={{ position: 'absolute', ...img }} />}
    </View>
  );
}

/** A card of the editorial screens. */
export function EdCard({ children, style, radiusValue = ED.cardRadius, ...a11y }: ViewProps & { children: ReactNode; style?: StyleProp<ViewStyle>; radiusValue?: number }) {
  const c = useColors();
  return (
    <View
      {...a11y}
      style={[
        { backgroundColor: c.edCard, borderRadius: radiusValue, borderWidth: 1, borderColor: c.edBorder, padding: ED.pad, overflow: 'hidden' },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/**
 * Relief of the primary (terracotta / peach) button, from ChatGPT's editorial premium V1 specimen
 * (assets/ui/editorial-premium-v1/preview.html): a 1 px bevel, an inner light along the top edge and a short contact shadow
 * (a 3 px lip under the face plus a soft blur). Pressed, the face moves down 2 px so the lip shortens to 1 px.
 */
const RELIEF = {
  light: { edge: '#953A25', lip: '#87331E', shine: 'rgba(255,255,255,0.28)', blur: 'rgba(110,47,35,0.17)', focus: '#296D58' },
  dark: { edge: '#E99880', lip: '#B97C68', shine: 'rgba(255,255,255,0.55)', blur: 'rgba(0,0,0,0.33)', focus: '#F7F5F1' },
} as const;
const LIP = 3;
const PRESS = 2;

/** True when a focus event came from the keyboard (web: `:focus-visible`); elsewhere every focus counts. */
function focusIsVisible(e: { target?: unknown }): boolean {
  const el = e.target as { matches?: (q: string) => boolean } | null | undefined;
  if (el && typeof el.matches === 'function') {
    try {
      return el.matches(':focus-visible');
    } catch {
      return true;
    }
  }
  return true;
}

/**
 * A button at least 52 tall (ficha editorial 390), radius 16, label 16/22 semibold (mint, peach, cream or outlined).
 * The peach tone (the action color) has the relief of the premium V1 specimen: bevel, inner light, contact shadow, a 2 px
 * press, a visible focus ring and a flat disabled state. With reduced motion nothing moves: pressed shows an inner shadow only.
 */
export function EdButton({
  title,
  onPress,
  tone = 'mint',
  icon,
  accessibilityLabel,
  accessibilityHint,
  style,
  height = 52,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  tone?: 'mint' | 'peach' | 'outline' | 'cream' | 'ink';
  icon?: keyof typeof Ionicons.glyphMap;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  height?: number;
  disabled?: boolean;
}) {
  const c = useColors();
  const light = useIsLight();
  const reduced = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const bg = tone === 'mint' ? c.edMint : tone === 'peach' ? c.edPeach : tone === 'cream' ? c.edCream : tone === 'ink' ? c.text : 'transparent';
  const fg = tone === 'mint' ? c.edOnMint : tone === 'peach' ? c.edOnPeach : tone === 'cream' ? c.edOnCream : tone === 'ink' ? c.edBackground : c.text;
  const minHeight = Math.max(height, 52);
  const content = (color: string) => (
    <>
      {icon && <Ionicons name={icon} size={24} color={color} />}
      <Text style={[{ color, textAlign: 'center', flexShrink: 1 }, edType('button')]}>{title}</Text>
    </>
  );
  const a11y = {
    accessibilityHint,
    accessibilityState: { disabled },
    disabled,
  };

  if (tone !== 'peach') {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? title}
        {...a11y}
        style={({ pressed }) => [
          {
            minHeight,
            paddingHorizontal: 16,
            borderRadius: ED_RADIUS.button,
            backgroundColor: bg,
            borderWidth: tone === 'outline' ? 1.5 : 0,
            borderColor: c.edMint,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            opacity: disabled ? 0.45 : 1,
          },
          disabled ? null : relief(tone === 'mint' || tone === 'ink' ? 'forest' : 'neutral', pressed && !reduced, light),
          style,
        ]}
      >
        {content(fg)}
      </Pressable>
    );
  }

  const r = light ? RELIEF.light : RELIEF.dark;
  const radiusValue = ED_RADIUS.button;
  return (
    <Pressable
      onPress={onPress}
      onFocus={(e) => setFocused(focusIsVisible(e))}
      onBlur={() => setFocused(false)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      {...a11y}
      style={[{ paddingBottom: disabled ? 0 : LIP, outlineWidth: 0 }, style]}
    >
      {({ pressed }) => {
        const down = pressed && !disabled;
        const moves = down && !reduced;
        return (
          <>
            {!disabled && <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: LIP, bottom: 0, borderRadius: radiusValue, backgroundColor: r.lip, boxShadow: `0 7px 12px ${r.blur}` }} />}
            <View
              style={{
                minHeight,
                paddingHorizontal: 16,
                borderRadius: radiusValue,
                backgroundColor: disabled ? c.edTile : bg,
                borderWidth: 1,
                borderColor: disabled ? c.edBorder : r.edge,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                transform: [{ translateY: moves ? PRESS : 0 }],
              }}
            >
              {!disabled && <View pointerEvents="none" style={{ position: 'absolute', left: radiusValue, right: radiusValue, top: 0, height: 1, backgroundColor: r.shine }} />}
              {down && reduced && <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: radiusValue - 1, boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)' }} />}
              {content(disabled ? c.edMuted : fg)}
            </View>
            {focused && !disabled && <View pointerEvents="none" style={{ position: 'absolute', left: -5, right: -5, top: -5, bottom: LIP - 5, borderRadius: radiusValue + 5, borderWidth: 3, borderColor: r.focus }} />}
          </>
        );
      }}
    </Pressable>
  );
}

/** «Escena ilustrativa» label on a photo that is an illustration, not a real person or place (v2 designs 25 to 28). */
export function SceneChip() {
  const { t } = useTranslation();
  return (
    <View style={{ position: 'absolute', left: 10, bottom: 10, minHeight: 32, paddingHorizontal: 10, borderRadius: 8, justifyContent: 'center', backgroundColor: 'rgba(255,254,250,0.93)' }}>
      <Text style={[{ color: '#183E33' }, edType('label')]}>{t('editorial.coachScene')}</Text>
    </View>
  );
}

/** Available width of the content column. */
export function useColumnWidth(): number {
  const { width } = useWindowDimensions();
  return Math.min(width, CONTENT_MAX_WIDTH) - ED.margin * 2;
}

/** The display title of a card («Agua», «Nutrición»): Source Serif 4 semibold 22/27. */
export function CardTitle({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return (
    <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('cardTitle'), style]}>
      {children}
    </DisplayText>
  );
}

/** The heading of a section of a screen: Source Serif 4 semibold 28/33. */
export function EdSectionTitle({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return (
    <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('sectionTitle'), style]}>
      {children}
    </DisplayText>
  );
}
