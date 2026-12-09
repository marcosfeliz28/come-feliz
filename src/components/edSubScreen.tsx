import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, View, type FlatList, type FlatListProps, type ScrollView, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '../config';
import { backOrHome, goHome } from '../lib/navigation';
import { DENSITY, edType, spacing, type, useColors } from '../theme';
import { DisplayText, ED, EdScreen, EdTitle } from './editorial';
import { ListScreen } from './ListScreen';
import { TopInsetCover } from './TopInsetCover';
import { Text } from './typography';
import { useStackedHeader } from './useStackedHeader';

/**
 * The top of an editorial sub-screen of the food and progress areas (UI audit of 8 Dec 2026, §4.6): «‹ Atrás» on the left and the
 * «COME FELIZ» brand on the right (it goes to Inicio, as the old «Come Feliz» bar did), on a fine line, like the forms and
 * Suplementos. With large text on a narrow phone the two go on two rows. `right`: a button of the screen (a favourite).
 */
export function EdBackBar({ right }: { right?: ReactNode }) {
  const { t } = useTranslation();
  const c = useColors();
  const stacked = useStackedHeader();
  const brand = edType('brand');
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
      <DisplayText style={{ color: c.text, ...brand, textTransform: 'uppercase' }}>
        {words[0]}
        <DisplayText style={{ color: c.edPeach, ...brand, textTransform: 'uppercase' }}>{` ${words.slice(1).join(' ')}`}</DisplayText>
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
 * The focused field stays above the keyboard (EdScreen).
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
}) {
  return (
    <EdScreen scrollRef={scrollRef} dense={dense} {...rest}>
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
      {title ? <EdTitle title={title} subtitle={subtitle} /> : null}
      {right ? <View style={{ paddingHorizontal: ED.inset, paddingBottom: 8, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>{right}</View> : null}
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
      <ListScreen<T> ref={ref} style={{ flex: 1, backgroundColor: c.edBackground }} contentStyle={[{ paddingTop: insets.top + 8, paddingHorizontal: ED.margin }, contentStyle]} {...rest} />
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
