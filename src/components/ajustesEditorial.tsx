import { Ionicons } from '@expo/vector-icons';
import { createContext, useContext, type ReactNode } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { Image, Pressable, StyleSheet, Switch, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { edType, FONT_FAMILY, isWide, useColors, useIsLight } from '../theme';
import { CoverPhoto, DisplayText, ED, EdCard, EdSectionTitle } from './editorial';
import { ED_PHOTOS } from './editorialPhotos';
import { Text } from './typography';
import { ScreenImage } from './ScreenImage';

/** The band that holds ChatGPT's approved photo of «Ajustes» (10: phone, glass and notebook), in the dark design. */
export function SettingsPhotoBand() {
  const c = useColors();
  return (
    <View style={{ height: 190, borderRadius: ED.photoRadius, overflow: 'hidden', borderWidth: 1, borderColor: c.edBorder }}>
      <CoverPhoto source={ED_PHOTOS.settings.large} ratio={ED_PHOTOS.settings.ratio} focusX={0.5} focusY={0.5} />
    </View>
  );
}

/** The top of the light «Ajustes»: the same photo across the full width (under the status bar), then the title and subtitle. */
export function SettingsHeroLight({ title, subtitle }: { title: string; subtitle: string }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <View style={{ gap: 4 }}>
      <View style={{ height: 190 + insets.top, backgroundColor: c.edTile }}>
        <CoverPhoto source={ED_PHOTOS.settings.large} ratio={ED_PHOTOS.settings.ratio} focusX={0.5} focusY={0.3} />
      </View>
      <View style={{ paddingHorizontal: ED.inset, paddingTop: 12, gap: 4 }}>
        <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, edType('screenTitle', { wide: isWide(width) })]}>
          {title}
        </DisplayText>
        <Text style={[{ color: c.textMuted }, edType('body')]}>{subtitle}</Text>
      </View>
    </View>
  );
}

/**
 * A section. Dark: its serif title in mint and a card with its rows. Light: a bold sans title and the rows on the page,
 * separated by fine lines, as in the approved light design.
 */
/** With `leadCell` every row of the section keeps its mark in a 56 dp wide cell, so a row with an object picture lines up with the others. */
const SectionLeadCell = createContext(false);

export function SettingsSection({ title, children, leadCell }: { title: string; children: ReactNode; leadCell?: boolean }) {
  const inner = <SettingsSectionBody title={title}>{children}</SettingsSectionBody>;
  return leadCell ? <SectionLeadCell.Provider value>{inner}</SectionLeadCell.Provider> : inner;
}

function SettingsSectionBody({ title, children }: { title: string; children: ReactNode }) {
  const c = useColors();
  const light = useIsLight();
  if (light) {
    return (
      <View style={{ gap: 4 }}>
        <Text accessibilityRole="header" style={[{ color: c.text }, edType('cardTitle'), { fontFamily: FONT_FAMILY, fontWeight: '600' }]}>
          {title}
        </Text>
        <View style={{ borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.edBorder }}>{children}</View>
      </View>
    );
  }
  return (
    <View style={{ gap: ED.gap }}>
      <EdSectionTitle style={{ color: c.edMint }}>{title}</EdSectionTitle>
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
 * A row with a switch that only shows a setting the phone owns (reduce motion, dark appearance): the app follows the phone,
 * so the switch is read-only and the row says where it is changed. The state is also said in words for screen readers.
 */
export function SystemSettingRow({
  icon,
  title,
  hint,
  on,
  stateLabel,
  last = false,
  image,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  /** An approved object picture (decorative) in the 56 dp leading cell, instead of the icon. */
  image?: ImageSourcePropType;
  title: string;
  hint: string;
  on: boolean;
  stateLabel: string;
  last?: boolean;
}) {
  const c = useColors();
  const light = useIsLight();
  return (
    <View
      // One stop for TalkBack (QA 39/41 D3): the row is the switch, named by its text, with its state; the native Switch
      // below is hidden and carries no name of its own, so the name is not heard twice.
      accessible
      accessibilityLabel={title}
      accessibilityHint={`${stateLabel}. ${hint}`}
      accessibilityRole="switch"
      accessibilityState={{ checked: on, disabled: true }}
      style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 8, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderBottomColor: c.edBorder }}
    >
      {image ? (
        <View style={{ width: 56, height: 56, alignItems: 'center', justifyContent: 'center' }}>
          <ScreenImage resizeMethod="resize" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" source={image} style={{ width: 56, height: 56 }} />
        </View>
      ) : (
        <Ionicons name={icon} size={28} color={c.text} accessible={false} importantForAccessibility="no" />
      )}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[{ color: c.text }, edType('label')]}>{title}</Text>
        <Text style={[{ color: c.textMuted }, edType('note')]}>{hint}</Text>
      </View>
      <Switch
        value={on}
        disabled
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        trackColor={{ true: c.edMint, false: light ? c.edBorder : c.edTile }}
        thumbColor={light ? '#FFFFFF' : c.edCream}
      />
    </View>
  );
}
