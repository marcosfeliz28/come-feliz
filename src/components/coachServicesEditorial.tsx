import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View, useWindowDimensions, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { DENSITY, edType, type, useColors, useScheme } from '../theme';
import { DisplayText, ED, EdBrand, EdScreen } from './editorial';
import { useStackedHeader } from './useStackedHeader';
import { Text } from './typography';
import { useDense } from './ui';
import { ScreenImage } from './ScreenImage';

/**
 * Building blocks of «Retos y planes», «Reto de 28 días» and «Plan personalizado» (Sesión 2 designs 23 to 28, 56 to 58):
 * a plain editorial page with a back bar, an eyebrow, a serif title, hairline-separated rows, bullet lists, a collapsible
 * block and the expected price. Colors are the `ed*` tokens, so light and dark share one layout.
 */

/** «‹ Atrás» on the left, the brand on the right, a hairline under the bar. */
export function ServiceBackBar() {
  const { t } = useTranslation();
  const c = useColors();
  const stacked = useStackedHeader();
  return (
    <View
      style={
        stacked
          ? { alignItems: 'flex-start', borderBottomWidth: 1, borderBottomColor: c.edBorder }
          : { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, borderBottomWidth: 1, borderBottomColor: c.edBorder }
      }
    >
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/coach'))}
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        style={({ pressed }) => ({ minHeight: 48, minWidth: 48, paddingLeft: ED.inset, flexDirection: 'row', alignItems: 'center', gap: 4, opacity: pressed ? 0.6 : 1 })}
      >
        <MaterialCommunityIcons name="chevron-left" size={28} color={c.text} />
        <Text style={[{ color: c.text }, edType('label')]}>{t('common.back')}</Text>
      </Pressable>
      {stacked ? (
        // Large text: the brand goes on a second row under «Atrás».
        <View style={{ minHeight: 48, justifyContent: 'center', marginTop: 8 }}>
          <EdBrand look="split" />
        </View>
      ) : (
        <EdBrand look="split" />
      )}
    </View>
  );
}

/** The scrolling page: back bar first, then the content in the 20 pt column. */
export function ServicePage({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <EdScreen contentStyle={{ paddingTop: insets.top, gap: 0, paddingBottom: ED.group + insets.bottom }}>
      <ServiceBackBar />
      <View style={{ paddingHorizontal: ED.margin, paddingTop: 22, gap: 22 }}>{children}</View>
    </EdScreen>
  );
}

/** Eyebrow in capitals, serif title and the subtitle in the secondary ink. */
export function ServiceHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  const c = useColors();
  const { width } = useWindowDimensions();
  const narrow = width < 340;
  // On a dense screen (owner, Dec 2026) the title is one step smaller (36 → 30) and the gaps 4.
  const dense = useDense();
  const size = dense ? (narrow ? 27 : 30) : narrow ? 31 : 36;
  return (
    <View style={{ gap: dense ? DENSITY.header : 6 }}>
      <Text style={[{ color: c.edPeach, textTransform: 'uppercase' }, edType('overline')]}>{eyebrow}</Text>
      <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('screenTitle'), { fontSize: size, lineHeight: size + 4 }]}>
        {title}
      </DisplayText>
      <Text style={[{ color: c.edMuted }, edType('body')]}>{subtitle}</Text>
    </View>
  );
}

/** «Vista previa» in the action color, then «Compra no disponible» (no purchase in this build). */
export function PreviewLine() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <Text accessible style={[{ color: c.edMuted }, edType('label')]}>
      <Text style={{ color: c.edPeach, fontWeight: '600' }}>{`${t('plans.hub.previewChip')}  `}</Text>
      {t('coachS2.buyOff')}
    </Text>
  );
}

/** The heading of a block (Objetivo, Qué incluye): serif 26, bold in the heading color, apart from the choices under it. */
export function BlockTitle({ children }: { children: string }) {
  const c = useColors();
  return (
    <DisplayText accessibilityRole="header" style={[{ color: c.heading }, type.h2, { fontWeight: '700' }]}>
      {children}
    </DisplayText>
  );
}

/** A block: heading, then its content. */
export function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 12 }}>
      <BlockTitle>{title}</BlockTitle>
      {children}
    </View>
  );
}

/** Bullet list, 16 on 24. */
export function Bullets({ items }: { items: string[] }) {
  const c = useColors();
  return (
    <View style={{ gap: 10 }}>
      {items.map((text) => (
        <View key={text} style={{ flexDirection: 'row', gap: 12, paddingLeft: 8 }}>
          <Text accessibilityElementsHidden importantForAccessibility="no" style={[{ color: c.text }, edType('body')]}>
            •
          </Text>
          <Text style={[{ color: c.text, flex: 1 }, edType('body')]}>{text}</Text>
        </View>
      ))}
    </View>
  );
}

/** Two-by-two (or two) selection buttons: the selected one is ink with the page color; the others have an outline and an edge. */
export function Segmented({ options, selected, onSelect, label }: { options: { key: string; label: string }[]; selected: string; onSelect: (key: string) => void; label: string }) {
  const c = useColors();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {options.map((o) => {
        const on = o.key === selected;
        return (
          <Pressable
            key={o.key}
            onPress={() => onSelect(o.key)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            aria-checked={on}
            style={({ pressed }) => ({
              flexGrow: 1,
              flexBasis: '45%',
              minHeight: 52,
              borderRadius: 14,
              borderWidth: 1.5,
              borderBottomWidth: 3,
              borderColor: on ? c.text : c.edBorder,
              backgroundColor: on ? c.text : c.edCard,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 10,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Text style={[{ color: on ? c.edBackground : c.text, textAlign: 'center' }, edType('button')]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A collapsible block between hairlines (Qué necesitas, Devoluciones), closed at first, with a + / − on the right. */
export function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  const c = useColors();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.edBorder }}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, opacity: pressed ? 0.7 : 1 })}
      >
        <DisplayText style={[{ color: c.text, flex: 1 }, edType('cardTitle')]}>{title}</DisplayText>
        <MaterialCommunityIcons name={open ? 'minus' : 'plus'} size={26} color={c.edPeach} />
      </Pressable>
      {open && <View style={{ paddingBottom: 16 }}>{children}</View>}
    </View>
  );
}

/**
 * The expected price: label, big figure, «Verás el precio en la tienda antes de pagar.». Never a real store price. Only in
 * preview builds: the figure comes from src/lib/plansPreviewContent.ts (PREVIEW_CONTENT), which store builds do not carry.
 */
export function PriceBlock({ label, price, note }: { label: string; price: { text: string; a11y: string } | null; note: string }) {
  const c = useColors();
  if (!price) return null;
  return (
    <View style={{ gap: 4 }}>
      <Text style={[{ color: c.edMuted }, edType('label')]}>{label}</Text>
      <Text accessibilityLabel={price.a11y} style={[{ color: c.text }, edType('dataMain')]}>{price.text}</Text>
      <Text style={[{ color: c.edMuted }, edType('body')]}>{note}</Text>
    </View>
  );
}

const ICONS = {
  planes: 'M5 5h17v24H5zM10 5V3h7v2M9 12h8M9 18h9M9 24h6',
  retos: 'M6 5h22v7c0 7-5 11-11 11S6 19 6 12V5ZM6 8H2c0 5 2 8 6 8M28 8h4c0 5-2 8-6 8M17 23v6m-7 2h14',
  mensajes: 'M4 5h28v19H17L9 30v-6H4V5ZM10 14h2m4 0h2m4 0h2',
} as const;
export type ListIcon = keyof typeof ICONS;

/**
 * A row of the plain lists (Coach and Servicios): icon, bold title, helper text, and on the right an arrow, a state word or nothing.
 * Rows share their hairlines: each has a top line, and the list closes with `ListEnd`.
 * A `photo` (decorative, the title sits next to it) takes the place of the line icon.
 */
export function ListRow({ icon, photo, photoTile = false, photoBare = false, title, text, end, onPress, hint, label, first = true }: { icon: ListIcon; photo?: ImageSourcePropType; /** Transparent art (e.g. the approved trophy) sits on a tile: cream in light, as in the approved Servicios V3 mockup; the soft dark surface in dark. */ photoTile?: boolean; /** Art with its own silhouette (the glutes emblem) shows with no tile, a little larger, as in the mockup. */ photoBare?: boolean; title: string; text?: string; end?: 'arrow' | string; onPress?: (() => void) | null; hint?: string; label?: string; first?: boolean }) {
  const c = useColors();
  const dark = useScheme() === 'dark';
  const { fontScale } = useWindowDimensions();
  const state = end && end !== 'arrow' ? end : undefined;
  // With large text the state word goes under the helper text: its narrow right column would break it mid-word.
  const stateBelow = fontScale > 1.3;
  const stateText = state ? <Text style={[{ color: c.edPeach }, stateBelow ? null : { textAlign: 'right', maxWidth: 110 }, edType('button'), { fontWeight: '600' }]}>{state}</Text> : null;
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 74, paddingVertical: 12, borderTopWidth: first ? 1 : 0, borderBottomWidth: 1, borderColor: c.edBorder }}>
      {/* One 56 cell for photos and line icons, so the texts of mixed rows line up. */}
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 56, alignItems: 'center' }}>
        {photo && photoTile ? (
          // Cream tile in light (approved mockup); in dark a cream square read as a white box on the phone (PC, 30 Nov), so it takes the soft dark surface.
          <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: dark ? c.objectChip : '#F7F5F1', borderWidth: 1, borderColor: c.edBorder, alignItems: 'center', justifyContent: 'center' }}>
            <ScreenImage resizeMethod="resize" source={photo} accessible={false} resizeMode="contain" style={{ width: 43, height: 43 }} />
          </View>
        ) : photo && photoBare ? (
          <ScreenImage resizeMethod="resize" source={photo} accessible={false} resizeMode="contain" style={{ width: 52, height: 52 }} />
        ) : photo ? (
          <ScreenImage resizeMethod="resize" source={photo} accessible={false} style={{ width: 56, height: 56, borderRadius: 14 }} />
        ) : (
          <Svg width={30} height={30} viewBox="0 0 34 34">
            <Path d={ICONS[icon]} stroke={c.edPeach} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        )}
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[{ color: c.text }, type.button, { fontWeight: '600' }]}>{title}</Text>
        {text ? <Text style={[{ color: c.edMuted }, edType('body')]}>{text}</Text> : null}
        {stateBelow ? stateText : null}
      </View>
      {end === 'arrow' ? <MaterialCommunityIcons name="arrow-right" size={24} color={c.edPeach} /> : stateBelow ? null : stateText}
    </View>
  );
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label ?? [title, text].filter(Boolean).join('. ')} accessibilityHint={hint} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
      {body}
    </Pressable>
  ) : (
    <View accessible accessibilityLabel={label ?? [title, text, state].filter(Boolean).join('. ')}>
      {body}
    </View>
  );
}
