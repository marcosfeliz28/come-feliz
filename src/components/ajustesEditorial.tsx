import { Ionicons } from '@expo/vector-icons';
import { createContext, useContext, type ReactNode } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { edType, FONT_FAMILY, font, isWide, useColors } from '../theme';
import { EdBackBar } from './edSubScreen';
import { CoverPhoto, DisplayText, ED, EdBrand, EdCard } from './editorial';
import { ED_PHOTOS } from './editorialPhotos';
import { Text } from './typography';
import { WordFitText } from './ui';
import { ScreenImage } from './ScreenImage';

/**
 * The top of «Ajustes», in light and dark, like Progreso and Entrenar and the sub-screens (QA 59 N2): the brand, with «‹ Atrás»
 * when the screen was opened from the gear, on the page background; then the title and subtitle; the approved photo below.
 */
export function SettingsHero({ title, subtitle, back = true }: { title: string; subtitle: string; back?: boolean }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <View style={{ gap: 4 }}>
      <View style={{ paddingTop: insets.top }}>
        {back ? (
          <EdBackBar fallback="/" />
        ) : (
          <View style={{ minHeight: 56, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: c.edBorder, alignItems: 'flex-end' }}>
            <EdBrand look="split" />
          </View>
        )}
      </View>
      <View style={{ paddingHorizontal: ED.inset, paddingTop: 20, gap: 4 }}>
        <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, edType('screenTitle', { wide: isWide(width) })]}>
          {title}
        </DisplayText>
        <Text style={[{ color: c.textMuted }, edType('body')]}>{subtitle}</Text>
      </View>
      <View style={{ height: 190, marginTop: 12, backgroundColor: c.edTile }}>
        <CoverPhoto source={ED_PHOTOS.settings.large} ratio={ED_PHOTOS.settings.ratio} focusX={0.5} focusY={0.3} />
      </View>
    </View>
  );
}

/** With `leadCell` every row of the section keeps its mark in a 56 dp wide cell, so a row with an object picture lines up with the others. */
const SectionLeadCell = createContext(false);

/**
 * A section: its heading (bold, in the heading color, owner 8 Dec 2026) and a card with its rows. The same in light and dark
 * (audit of 8 Dec 2026, §4.1); only the colors change.
 */
export function SettingsSection({ title, children, leadCell }: { title: string; children: ReactNode; leadCell?: boolean }) {
  const inner = <SettingsSectionBody title={title}>{children}</SettingsSectionBody>;
  return leadCell ? <SectionLeadCell.Provider value>{inner}</SectionLeadCell.Provider> : inner;
}

function SettingsSectionBody({ title, children }: { title: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ gap: ED.gap }}>
      <Text accessibilityRole="header" style={[{ color: c.heading }, edType('cardTitle'), { fontFamily: FONT_FAMILY, fontWeight: '700' }]}>
        {title}
      </Text>
      <EdCard style={{ paddingVertical: 4, paddingHorizontal: ED.padCompact }}>{children}</EdCard>
    </View>
  );
}

/** A row that opens something: icon, title, chevron (48+ tall). */
export function SettingsRow({
  icon,
  title,
  onPress,
  last = false,
  image,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  onPress: () => void;
  last?: boolean;
  /** An approved object picture (decorative) in the 56 dp leading cell, instead of the icon (kept as the fallback). */
  image?: ImageSourcePropType;
}) {
  const c = useColors();
  const cell = useContext(SectionLeadCell) || !!image;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => ({
        minHeight: 56,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
        borderBottomColor: c.edBorder,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      {cell ? (
        <View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}>
          {image ? (
            <ScreenImage resizeMethod="resize" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" source={image} style={{ width: 56, height: 56 }} />
          ) : (
            <Ionicons name={icon} size={28} color={c.text} />
          )}
        </View>
      ) : (
        <Ionicons name={icon} size={28} color={c.text} />
      )}
      <Text style={[{ flex: 1, color: c.text }, edType('label')]}>{title}</Text>
      <Ionicons name="chevron-forward" size={24} color={c.text} />
    </Pressable>
  );
}

/**
 * A row that shows the state of «Reducir movimiento» / «Modo oscuro» (QA 52 item 22). It used to draw a disabled switch,
 * which read as broken: nothing happened on a tap. The state is now said in words with a chevron, and a tap takes the person
 * to the control that changes it (Apariencia / Reducir movimiento, under «Más ajustes»), where they can follow the phone or
 * choose in the app. Without `onPress` the row is only shown (no chevron, no button role).
 */
export function SystemSettingRow({
  icon,
  title,
  hint,
  on,
  stateLabel,
  last = false,
  image,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  /** An approved object picture (decorative) in the 56 dp leading cell, instead of the icon. */
  image?: ImageSourcePropType;
  title: string;
  hint: string;
  on: boolean;
  /** The state in words («activado» / «desactivado»), shown at the end of the row and said by screen readers. */
  stateLabel: string;
  last?: boolean;
  /** Takes the person to the control that changes the setting. */
  onPress?: () => void;
}) {
  const c = useColors();
  const { fontScale } = useWindowDimensions();
  // Phone size or the app's own «Muy grande» (QA 61/oscuro: only the phone's was counted, so «movimiento» still broke).
  const large = font.body * Math.min(Math.max(1, fontScale), 1.3) >= 14.5;
  // As in the editorial design: the label line (mark, name, state, chevron) and, under it, the description across the whole
  // row. Beside the name it used to sit in a column a few words wide (QA 55 item 10).
  const content = (
    <View style={{ flex: 1, gap: 2 }}>
      {/* At a large letter size the name takes the whole line and the state (with the chevron) drops under it, so the name wraps
          at its spaces and keeps a readable size (QA 61: «Reducir movimiento» broke as «movimient / o» at «Muy grande»). */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 16, rowGap: 4 }} testID="system-setting-label">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexGrow: 1, flexShrink: 1, flexBasis: large ? '100%' : 0, minWidth: 0 }}>
          {image ? (
            <View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}>
              <ScreenImage resizeMethod="resize" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" source={image} style={{ width: 56, height: 56 }} />
            </View>
          ) : (
            <Ionicons name={icon} size={28} color={c.text} accessible={false} importantForAccessibility="no" />
          )}
          <View style={{ flex: 1 }}>
            <WordFitText text={title} style={{ color: c.text, ...edType('label') }} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginLeft: 'auto' }}>
          <Text style={[{ color: on ? c.heading : c.textMuted }, edType('label')]}>{stateLabel.charAt(0).toUpperCase() + stateLabel.slice(1)}</Text>
          {onPress ? <Ionicons name="chevron-forward" size={24} color={c.text} accessible={false} importantForAccessibility="no" /> : null}
        </View>
      </View>
      <Text testID="system-setting-hint" style={[{ color: c.textMuted }, edType('note')]}>
        {hint}
      </Text>
    </View>
  );
  const rowStyle = { minHeight: 56, paddingVertical: 8, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderBottomColor: c.edBorder } as const;
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={`${title}, ${stateLabel}`} accessibilityHint={hint} style={rowStyle}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      // One stop for TalkBack: the name with the state, the hint says where it is changed.
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${stateLabel}`}
      accessibilityHint={hint}
      style={({ pressed }) => [rowStyle, { opacity: pressed ? 0.7 : 1 }]}
    >
      {content}
    </Pressable>
  );
}
