import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, useWindowDimensions, View, type FlatList, type FlatListProps, type ScrollView, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '../config';
import { backBarBrandFit } from '../lib/backBarLayout';
import { backOrHome, goHome } from '../lib/navigation';
import { DENSITY, edType, isWide, spacing, type, typeSize, useColors } from '../theme';
import { DisplayText, ED, EdScreen } from './editorial';
import { ListScreen } from './ListScreen';
import { TopInsetCover } from './TopInsetCover';
import { Text } from './typography';
import { useStackedHeader } from './useStackedHeader';

/**
 * The top of an editorial sub-screen of the food and progress areas (UI audit of 8 Dec 2026, §4.6): «‹ Atrás» on the left and the
 * «COME FELIZ» brand on the right (it goes to Inicio, as the old «Come Feliz» bar did), on a fine line, like the forms and
 * Suplementos. With large text on a narrow phone the two go on two rows. `right`: a button of the screen (a favourite). The brand
 * keeps to one line: its size and largest text multiplier come from the room left on the row (src/lib/backBarLayout.ts).
 */
export function EdBackBar({ right }: { right?: ReactNode }) {
  const { t } = useTranslation();
  const c = useColors();
  const stacked = useStackedHeader();
  const { width, fontScale } = useWindowDimensions();
  const base = edType('brand');
  const fit = backBarBrandFit({ width, fontScale, brandSize: Number(base.fontSize), labelSize: typeSize('label'), backLabel: t('common.back'), right: !!right, stacked });
  const brand = { ...base, fontSize: fit.fontSize, lineHeight: Math.round((Number(base.lineHeight) * fit.fontSize) / Number(base.fontSize)) };
  const words = BRAND.appName.split(' ');
  const back = (
    <Pressable
      onPress={() => backOrHome({ canGoBack: () => router.canGoBack(), back: () => router.back(), replace: () => router.replace('/') })}
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      hitSlop={4}
      style={({ pressed }) => ({ minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 4, opacity: pressed ? 0.6 : 1 })}
    >
      <Ionicons name="chevron-back" size={22} color={c.text} />
      <Text style={[{ color: c.text }, edType('label')]}>{t('common.back')}</Text>
    </Pressable>
  );
  const logo = (
    <Pressable
      onPress={() => goHome({ dismissTo: () => router.dismissTo('/') })}
      accessibilityRole="button"
      accessibilityLabel={t('common.home')}
      style={({ pressed }) => ({ minHeight: 48, flexShrink: 1, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
    >
      <DisplayText numberOfLines={1} maxFontSizeMultiplier={fit.maxScale} style={{ color: c.text, ...brand, textTransform: 'uppercase' }}>
        {words[0]}
        <DisplayText maxFontSizeMultiplier={fit.maxScale} style={{ color: c.edPeach, ...brand, textTransform: 'uppercase' }}>{` ${words.slice(1).join(' ')}`}</DisplayText>
      </DisplayText>
    </Pressable>
  );
  return (
    <View
      style={[
        { paddingHorizontal: ED.margin, borderBottomWidth: 1, borderBottomColor: c.edBorder, paddingBottom: 4 },
        stacked ? { alignItems: 'flex-start' } : { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', columnGap: 12 },
      ]}
    >
      {back}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 }}>
        {logo}
        {right}
      </View>
    </View>
  );
}

/**
 * An editorial sub-screen: the page color, the back bar, the serif title (with an optional small line over it and a button
 * beside it) and the content in the 20 pt column, 24 between blocks. One structure in light and dark: only the colors change.
 * The focused field stays above the keyboard (EdScreen); the end of the page clears the phone's navigation bar.
 */
export function EdSubScreen({
  title,
  subtitle,
  eyebrow,
  right,
  titleRight,
  children,
  scrollRef,
  columnStyle,
  dense,
  contentStyle,
  ...rest
}: ScrollViewProps & {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  /** A button in the back bar (a favourite). */
  right?: ReactNode;
  /** A control beside the title (the old PageHeader's `right`). */
  titleRight?: ReactNode;
  children: ReactNode;
  scrollRef?: Ref<ScrollView>;
  columnStyle?: StyleProp<ViewStyle>;
  /** Compact spacing (Macros): DENSITY between blocks and in the cards. */
  dense?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  // The old Screen ended 64 below the last block; the system bar's height comes on top (Inicio and the forms do the same).
  const bottom = (dense ? DENSITY.bottom : spacing.xxl * 2) + insets.bottom;
  return (
    <EdScreen scrollRef={scrollRef} dense={dense} contentStyle={[{ paddingBottom: bottom }, contentStyle]} {...rest}>
      <EdBackBar right={right} />
      <EdHeading title={title} subtitle={subtitle} eyebrow={eyebrow} right={titleRight} />
      <View style={[{ paddingHorizontal: ED.margin, gap: dense ? DENSITY.section : spacing.xl }, columnStyle]}>{children}</View>
    </EdScreen>
  );
}

/** The title block of an editorial sub-screen: an optional small capital line, the serif title and a control beside it. */
export function EdHeading({ title, subtitle, eyebrow, right }: { title?: string; subtitle?: string; eyebrow?: string; right?: ReactNode }) {
  const c = useColors();
  if (!title && !eyebrow && !right) return null;
  return (
    <View style={{ paddingTop: 8 }}>
      {eyebrow ? <Text style={[{ color: c.edMuted, paddingHorizontal: ED.inset }, type.overline]}>{eyebrow}</Text> : null}
      {title ? <HeadingTitle title={title} subtitle={subtitle} /> : null}
      {right ? <View style={{ paddingHorizontal: ED.inset, paddingBottom: 8, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>{right}</View> : null}
    </View>
  );
}

/**
 * The serif page title (EdTitle's size: h1, one step down on the narrowest phones) and its subtitle, with no line limit: a long
 * title («Copiar desayuno de otro día», a food's name) wraps whole at large text instead of ending in «…».
 */
function HeadingTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  const c = useColors();
  const { width } = useWindowDimensions();
  const base = edType('screenTitle', { wide: isWide(width) });
  const narrow = width < 340 ? { fontSize: Math.round(Number(base.fontSize) * (38 / 42)), lineHeight: Math.round(Number(base.lineHeight) * (43 / 46)) } : null;
  return (
    <View style={{ paddingHorizontal: ED.inset, gap: 4, paddingBottom: 8 }}>
      <DisplayText accessibilityRole="header" style={[{ color: c.text }, base, narrow]}>
        {title}
      </DisplayText>
      {subtitle ? <Text style={[{ color: c.text }, edType('body')]}>{subtitle}</Text> : null}
    </View>
  );
}

/** An editorial sub-screen while its data loads: the back bar stays, so the person can always leave. */
export function EdLoading({ title }: { title?: string }) {
  const c = useColors();
  return (
    <EdSubScreen title={title}>
      <View style={{ paddingVertical: 48, alignItems: 'center' }}>
        <ActivityIndicator color={c.primary} size="large" />
      </View>
    </EdSubScreen>
  );
}

/**
 * The virtualized counterpart of EdSubScreen (long histories, search results): the page color, the status bar strip, and the
 * rows in the 20 pt column. Its list header starts with EdListHeader (back bar and title). Never nested in a ScrollView.
 */
export function EdListScreen<T>({ contentStyle, ref, ...rest }: FlatListProps<T> & { contentStyle?: StyleProp<ViewStyle>; ref?: Ref<FlatList<T>> }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.edBackground }}>
      <TopInsetCover color={c.edBackground} />
      <ListScreen<T> ref={ref} style={{ flex: 1, backgroundColor: c.edBackground }} contentStyle={[{ paddingTop: insets.top + 8, paddingHorizontal: ED.margin, paddingBottom: spacing.xxl * 2 + insets.bottom }, contentStyle]} {...rest} />
    </View>
  );
}

/** The top of an EdListScreen: the back bar and the title across the whole width, then the screen's own header blocks. */
export function EdListHeader({ title, subtitle, eyebrow, right, titleRight, children, gap = spacing.lg }: { title?: string; subtitle?: string; eyebrow?: string; right?: ReactNode; titleRight?: ReactNode; children?: ReactNode; gap?: number }) {
  return (
    <View style={{ gap, paddingBottom: gap }}>
      <View style={{ marginHorizontal: -ED.margin, gap: ED.gap }}>
        <EdBackBar right={right} />
        <EdHeading title={title} subtitle={subtitle} eyebrow={eyebrow} right={titleRight} />
      </View>
      {children}
    </View>
  );
}
