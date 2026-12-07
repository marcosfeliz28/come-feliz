import { Ionicons } from '@expo/vector-icons';
import { Children, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View, type ImageSourcePropType, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '../config';
import { keepGroups } from '../lib/supplementDisplay';
import { CONTENT_MAX_WIDTH, font, useColors, useIsLight } from '../theme';
import { DisplayText } from './editorial';
import { useStackedHeader } from './useStackedHeader';
import { Text } from './typography';
import { ScreenImage } from './ScreenImage';

/*
 * Building blocks of the supplements screens (catalog and entry), built to Marcos's approved designs of 27 Nov 2026
 * (assets/ui/revision-editorial-2026-11-26/aprobados/sesion-2-62-pantallas-27/, 01-20, 37-42, 52, 54, 62) and their
 * editable sources (sesion-2-v2/editorial.css, sesion-2-anexo-suplementos/anexo.css). The look is flat: hairline rules,
 * no cards. Sizes follow the CSS (title 36, section 25, body 16/23, 48 pt touch rows); colors come from the `ed*` tokens.
 */

/** Phones of 350 px or less use the narrow variant of the design (16 side margin, title 32). */
export const NARROW = 350;

/** Scales a size in the design with the app's text size setting. */
export const sz = (n: number): number => Math.round((n * font.body) / 16);

/** True when the text size setting is above normal; the category grid then uses one column, as the design does at 200 %. */
export function useLargeText(): boolean {
  return font.body > 16.5;
}

export type SuppMetrics = { pad: number; narrow: boolean };

export function useSuppMetrics(): SuppMetrics {
  const { width } = useWindowDimensions();
  const narrow = width <= NARROW;
  return { pad: narrow ? 16 : 20, narrow };
}

/** The «control» border of the design (fields, the amount rules): stronger than the hairline. */
export function useControlColor(): string {
  return useIsLight() ? '#827564' : '#8EAA98';
}

/**
 * The top bar over a hairline. Entry: «Atrás» on the left and COME FELIZ on the right, as designs 39-42 and 54. Catalog (designs
 * 37, 38, 52; the bar is 60 tall there, so the 48 touch row gets 11 of padding): COME FELIZ stays on the left, where the design puts it; «Atrás» (a deliberate navigation exception, the design has
 * none there) takes the right side with the same style.
 */
export function SuppHeader({ onBack, backSide = 'left' }: { onBack?: () => void; backSide?: 'left' | 'right' }) {
  const { t } = useTranslation();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { pad, narrow } = useSuppMetrics();
  // Without a back link there is nothing to stack the brand under.
  const stacked = useStackedHeader() && !!onBack;
  const words = BRAND.appName.split(' ');
  const brandSize = sz(narrow ? 18 : 19);
  const brand: TextStyle = { fontSize: brandSize, lineHeight: Math.round(brandSize * 1.1), fontWeight: '700', letterSpacing: brandSize * 0.025, textTransform: 'uppercase' };
  const back = onBack ? (
    <Pressable
      onPress={onBack}
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      hitSlop={4}
      style={({ pressed }) => ({ minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 3, opacity: pressed ? 0.6 : 1 })}
    >
      <Ionicons name="chevron-back" size={22} color={c.text} />
      <Text style={{ color: c.text, fontSize: sz(16), fontWeight: '500' }}>{t('common.back')}</Text>
    </Pressable>
  ) : null;
  const logo = (
    <View accessible accessibilityLabel={BRAND.appName} style={stacked ? { flexShrink: 1, minHeight: 48, justifyContent: 'center', marginTop: 8 } : { flexShrink: 0 }}>
      <DisplayText style={[{ color: c.text }, brand]}>
        {words[0]}
        <DisplayText style={[{ color: c.edPeach }, brand]}>{` ${words.slice(1).join(' ')}`}</DisplayText>
      </DisplayText>
    </View>
  );
  const brandFirst = backSide === 'right';
  return (
    <View style={{ backgroundColor: c.edBackground, borderBottomWidth: 1, borderBottomColor: c.edBorder, paddingTop: insets.top + (onBack && brandFirst ? 6 : 7), paddingBottom: onBack && brandFirst ? 5 : 7, paddingHorizontal: pad }}>
      {stacked ? (
        // Large text: «Atrás» on top, the brand on a second row, both flush left.
        <View style={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', alignItems: 'flex-start' }}>
          {back}
          {logo}
        </View>
      ) : (
        <View style={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: onBack ? 'space-between' : 'flex-start', minHeight: 46, gap: 10 }}>
          {brandFirst ? logo : back}
          {brandFirst ? back : logo}
        </View>
      )}
    </View>
  );
}

/** Eyebrow, title and lede of a page (the design's `page-heading`). */
export function SuppHeading({ eyebrow, title, lede }: { eyebrow?: string; title: string; lede?: ReactNode }) {
  const c = useColors();
  const { narrow } = useSuppMetrics();
  const size = sz(narrow ? 32 : 36);
  return (
    <View style={{ marginBottom: 22 }}>
      {eyebrow ? (
        <Text style={{ color: c.edPeach, fontSize: sz(16), lineHeight: sz(21), fontWeight: '600', letterSpacing: sz(16) * 0.035, marginBottom: 9 }}>{eyebrow}</Text>
      ) : null}
      <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: size, lineHeight: Math.round(size * 1.1), fontWeight: '700', letterSpacing: -size * 0.025 }}>
        {title}
      </DisplayText>
      {lede ? <View style={{ marginTop: 7 }}>{lede}</View> : null}
    </View>
  );
}

/**
 * The drawn text with its short groups («600 UI», «30 grams a day», «tu médico») joined by no-break spaces. Only the strings
 * among the children are touched; accessibility labels are built apart from them and keep their normal spaces.
 */
function grouped(children: ReactNode): ReactNode {
  return Children.map(children, (ch) => (typeof ch === 'string' ? keepGroups(ch) : ch));
}

/** Secondary text: 16/1.45 in the muted ink. */
export function Meta({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Text style={[{ color: c.edMuted, fontSize: sz(16), lineHeight: sz(23) }, style]}>{grouped(children)}</Text>;
}

/** Body text: 16/1.45 in the ink. */
export function BodyText({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Text style={[{ color: c.text, fontSize: sz(16), lineHeight: sz(23) }, style]}>{grouped(children)}</Text>;
}

/** Heading of a section: the display serif, 25/1.18. */
export function SuppH2({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return (
    <DisplayText accessibilityRole="header" style={[{ color: c.text, fontSize: sz(25), lineHeight: Math.round(sz(25) * 1.18), fontWeight: '600', letterSpacing: -sz(25) * 0.025 }, style]}>
      {children}
    </DisplayText>
  );
}

/** A section: heading and body 12 apart. `rules` draws the amount's two lines; `accent` the caution's left bar. */
export function SuppSection({ title, children, rules, accent, hideTitle }: { title: string; children: ReactNode; rules?: boolean; accent?: boolean; hideTitle?: boolean }) {
  const c = useColors();
  const control = useControlColor();
  const style: ViewStyle = { gap: 12, minWidth: 0 };
  if (rules) Object.assign(style, { borderTopWidth: 1, borderBottomWidth: 1, borderColor: control, paddingVertical: 20 });
  if (accent) Object.assign(style, { borderLeftWidth: 2, borderLeftColor: c.edPeach, paddingLeft: 14 });
  return (
    <View style={style}>
      {hideTitle ? null : <SuppH2>{title}</SuppH2>}
      {children}
    </View>
  );
}

/** A bulleted list: 21 indent, 10 between the items. */
export function SuppList({ items }: { items: readonly string[] }) {
  const c = useColors();
  return (
    <View style={{ gap: 10 }}>
      {items.map((item, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          <Text accessibilityElementsHidden importantForAccessibility="no" style={{ width: 21, color: c.text, fontSize: sz(16), lineHeight: sz(23) }}>
            •
          </Text>
          <BodyText style={{ flex: 1, minWidth: 0 }}>{item}</BodyText>
        </View>
      ))}
    </View>
  );
}

/** An underlined link with an arrow, at least 48 tall. */
export function SuppLink({ label, onPress, accessibilityLabel }: { label: string; onPress: () => void; accessibilityLabel: string }) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, opacity: pressed ? 0.6 : 1 })}
    >
      <Text style={{ flexShrink: 1, color: c.text, fontSize: sz(16), lineHeight: sz(22), fontWeight: '600', textDecorationLine: 'underline' }}>{label}</Text>
      <Ionicons name="arrow-forward" size={22} color={c.text} accessibilityElementsHidden importantForAccessibility="no" />
    </Pressable>
  );
}

/** A secondary button of the design: surface fill, control border, radius 13, at least 54 tall. */
export function SuppButton({ title, onPress }: { title: string; onPress: () => void }) {
  const c = useColors();
  const control = useControlColor();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => ({ minHeight: 54, paddingHorizontal: 16, paddingVertical: 13, borderRadius: 13, borderWidth: 1, borderColor: control, backgroundColor: c.edCard, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}
    >
      <Text style={{ color: c.text, fontSize: sz(17), lineHeight: sz(23), fontWeight: '600', textAlign: 'center' }}>{title}</Text>
    </Pressable>
  );
}

/**
 * The medical notice of the entry (design `annex-notice`): one line between two rules and a «+» that unfolds the full text.
 * The full text is the app's notice, never shortened or removed.
 */
export function SuppNotice({ label, flush }: { label?: string; flush?: boolean } = {}) {
  const { t } = useTranslation();
  const c = useColors();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.edBorder, paddingVertical: 4, marginBottom: flush ? 0 : 12 }}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={label ?? t('supplements.ed.noticeLabel')}
        accessibilityHint={open ? t('supplements.noticeLessA11y') : t('supplements.noticeMoreA11y')}
        style={({ pressed }) => ({ minHeight: 52, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 12, opacity: pressed ? 0.7 : 1 })}
      >
        <Text style={{ flex: 1, minWidth: 0, color: c.text, fontSize: sz(16), lineHeight: sz(23), fontWeight: '600' }}>{keepGroups(label ?? t('supplements.ed.noticeLabel'))}</Text>
        <Text accessibilityElementsHidden importantForAccessibility="no" style={{ color: c.text, fontSize: 24, lineHeight: 28, marginRight: 4 }}>
          {open ? '−' : '+'}
        </Text>
      </Pressable>
      {open ? (
        <View style={{ paddingTop: 8, paddingBottom: 12, gap: 8 }} accessibilityLiveRegion="polite">
          <BodyText>{t('supplements.notice')}</BodyText>
          <Meta>{t('supplements.reviewNotice')}</Meta>
        </View>
      ) : null}
    </View>
  );
}

/** The photograph of an entry: a rounded square on the soft fill, with its caption. Decorative; the caption says what it is. */
export function SuppPhoto({ source, caption }: { source: ImageSourcePropType; caption: string }) {
  const c = useColors();
  const { width } = useWindowDimensions();
  const { pad } = useSuppMetrics();
  const side = Math.min(width, CONTENT_MAX_WIDTH) - pad * 2;
  return (
    <View style={{ marginBottom: 22 }}>
      <View style={{ overflow: 'hidden', borderRadius: 17, backgroundColor: c.edChart, width: side, height: side }}>
        <ScreenImage resizeMethod="resize" accessible={false} source={source} resizeMode="contain" style={{ width: side, height: side }} />
      </View>
      <Meta style={{ marginTop: 7, lineHeight: sz(22) }}>{caption}</Meta>
    </View>
  );
}
