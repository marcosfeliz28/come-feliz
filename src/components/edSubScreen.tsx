import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, Stack, type Href } from 'expo-router';
import type { ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, useWindowDimensions, View, type ScrollView, type ScrollViewProps, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { edType, useColors } from '../theme';
import { DisplayText, ED, EdBrand, EdCard, EdScreen } from './editorial';
import { Text } from './typography';
import { LeadCellContext } from './ui';
import { useStackedHeader } from './useStackedHeader';

/**
 * The editorial shell of the sub-screens of Entrenar, Ajustes and Coach (UI audit of 8 Dec 2026, §4.6): the same pieces as
 * Inicio, Hoy, Suplementos and Ajustes. The stack's «Come Feliz» bar is hidden; the page draws «‹ Atrás» and the brand, a serif
 * title and the content in the 20 pt column. One layout in light and dark: only the `ed*` colors change.
 */

/** «‹ Atrás» on the left and the brand on the right (two rows with large text). Without history it opens `fallback`. */
export function EdBackBar({ fallback = '/', onBack }: { fallback?: Href; onBack?: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const stacked = useStackedHeader();
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace(fallback)));
  return (
    <View
      style={
        stacked
          ? { alignItems: 'flex-start', borderBottomWidth: 1, borderBottomColor: c.edBorder }
          : { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, borderBottomWidth: 1, borderBottomColor: c.edBorder }
      }
    >
      <Pressable
        onPress={back}
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        style={({ pressed }) => ({ minHeight: 48, minWidth: 48, paddingLeft: ED.inset - 4, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 4, opacity: pressed ? 0.6 : 1 })}
      >
        <MaterialCommunityIcons name="chevron-left" size={28} color={c.text} />
        <Text style={[{ color: c.text }, edType('label')]}>{t('common.back')}</Text>
      </Pressable>
      {stacked ? (
        <View style={{ minHeight: 48, justifyContent: 'center', marginTop: 4 }}>
          <EdBrand look="split" />
        </View>
      ) : (
        <EdBrand look="split" />
      )}
    </View>
  );
}

/**
 * Optional eyebrow in capitals (action color), the serif title and the subtitle in the secondary ink. 30/34 (27 on the narrowest
 * phones) with no line cap, so a long Spanish title wraps whole on a 360 dp phone with large text.
 */
export function EdSubTitle({ eyebrow, title, subtitle, right }: { eyebrow?: string; title: string; subtitle?: string; right?: ReactNode }) {
  const c = useColors();
  const { width } = useWindowDimensions();
  const size = width < 340 ? 27 : 30;
  return (
    <View style={{ gap: 4 }}>
      {eyebrow ? <Text style={[{ color: c.edPeach, textTransform: 'uppercase' }, edType('overline')]}>{eyebrow}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <DisplayText accessibilityRole="header" style={[{ color: c.text, flexShrink: 1 }, edType('screenTitle'), { fontSize: size, lineHeight: size + 4 }]}>
          {title}
        </DisplayText>
        {right}
      </View>
      {subtitle ? <Text style={[{ color: c.edMuted }, edType('body')]}>{subtitle}</Text> : null}
    </View>
  );
}

type SubScreenProps = ScrollViewProps & {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  /** Next to the title (a small action of the screen). */
  titleRight?: ReactNode;
  /** Where «Atrás» goes when there is no history (a deep link). */
  fallback?: Href;
  onBack?: () => void;
  scrollRef?: Ref<ScrollView>;
  /** Space between the blocks of the column (16 by default). */
  gap?: number;
  children?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  /** The working screens' density: ui.tsx cards, rows and headers inside take the DENSITY paddings. */
  dense?: boolean;
  /** A card-list screen that may use the wider column on a laptop or tablet. */
  wide?: boolean;
};

/**
 * The scrolling page of a sub-screen: hides the stack bar, then the back bar, the title and the content in the 20 pt column.
 * The focused field stays above the keyboard (EdScreen's KeyboardRevealScrollView).
 */
export function EdSubScreen({ title, subtitle, eyebrow, titleRight, fallback, onBack, scrollRef, gap = 16, children, contentStyle, dense, wide, ...rest }: SubScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <EdScreen scrollRef={scrollRef} dense={dense} wide={wide} contentStyle={{ paddingTop: insets.top, gap: 0, paddingBottom: ED.group + insets.bottom }} {...rest}>
        <EdBackBar fallback={fallback} onBack={onBack} />
        <View style={[{ paddingHorizontal: ED.margin, paddingTop: 20, gap }, contentStyle]}>
          {title ? <EdSubTitle eyebrow={eyebrow} title={title} subtitle={subtitle} right={titleRight} /> : null}
          {children}
        </View>
      </EdScreen>
    </>
  );
}

/** The waiting state of a sub-screen: the same back bar and page color, a spinner in the action color. */
export function EdSubLoading({ fallback }: { fallback?: Href }) {
  const c = useColors();
  return (
    <EdSubScreen fallback={fallback}>
      <View style={{ minHeight: 200, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={c.edPeach} size="large" />
      </View>
    </EdSubScreen>
  );
}

/**
 * A content card of a sub-screen: the editorial card with the compact padding and 12 between its lines. `leadCell`: as on
 * ui.tsx's Card, every ListRow inside keeps its mark in the same 56 dp cell, so rows with and without a picture line up.
 */
export function EdPanel({ children, style, leadCell, ...a11y }: ViewProps & { children: ReactNode; style?: StyleProp<ViewStyle>; leadCell?: boolean }) {
  const body = (
    <EdCard {...a11y} style={[{ padding: ED.padCompact, gap: 12 }, style]}>
      {children}
    </EdCard>
  );
  return leadCell ? <LeadCellContext.Provider value>{body}</LeadCellContext.Provider> : body;
}
