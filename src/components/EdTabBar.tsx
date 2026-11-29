import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useState } from 'react';
import { Image, Pressable, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { estimateLabelEm, fitTabLayout, TAB_BAR_EDGE, TAB_ITEM_MIN_WIDTH, TAB_MAX_FONT_MULTIPLIER } from '../lib/tabLayout';
import { tabBarSidePadding } from '../lib/webLayout';
import { edType, useColors } from '../theme';
import { TabIcon } from './TabIcon';
import { Text } from './typography';

/** Real photographs of objects (owner's approval, 29 Nov 2026, made in Higgsfield). Decorative: the label names the tab. */
const PHOTO: Record<string, ImageSourcePropType> = {
  index: require('../../assets/icons/tabs/hoy.webp'),
  progress: require('../../assets/icons/tabs/progreso.webp'),
  log: require('../../assets/icons/tabs/registrar.webp'),
  coach: require('../../assets/icons/tabs/coach.webp'),
  settings: require('../../assets/icons/tabs/ajustes.webp'),
};

/**
 * The bottom bar (designs 29/30, tipo-nav-v2; photographs since 29 Nov 2026): Hoy, Progreso, «Registrar», Coach and
 * Ajustes in five equal zones. The tab bar sits on the card color with a fine top border; inactive labels are ink, the current one
 * is the action color (terracotta in light, peach in dark) with a short bar under it, so the state does not rely on color alone.
 * «Registrar» is a plate with a round plus on it. Labels stay at 16 and every
 * zone is at least 70 tall. Audit A (28 Nov 2026): items are sized to their labels and a real gap is kept between item boxes
 * (see `lib/tabLayout.ts`); large text lowers the label size toward 16 instead of letting neighbours touch.
 */
export function EdTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const c = useColors();
  const active = c.edPeach;
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const [em, setEm] = useState<number[]>([]);
  const requested = edType('tab').fontSize ?? 16;
  const sidePadding = Math.max(TAB_BAR_EDGE, tabBarSidePadding(width));
  // A label not measured yet counts by its length, so the bar fits from the first frame and a missed measurement cannot leave it wider than the screen.
  const emFor = state.routes.map((route, i) => (em[i] > 0 ? em[i] : estimateLabelEm(descriptors[route.key].options.title ?? route.name) * Math.min(Math.max(fontScale, 1), TAB_MAX_FONT_MULTIPLIER)));
  const fit = fitTabLayout({ em: emFor, available: width - 2 * sidePadding, requested, fontScale });
  const measure = (index: number) => (e: { nativeEvent: { layout: { width: number } } }) => {
    const next = e.nativeEvent.layout.width / fit.size;
    setEm((prev) => {
      if (prev[index] !== undefined && Math.abs(prev[index] - next) < 0.02) return prev;
      const copy = state.routes.map((_, i) => prev[i] ?? 0);
      copy[index] = next;
      return copy;
    });
  };
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        gap: fit.gap,
        backgroundColor: c.edTabBar,
        borderTopWidth: 1,
        borderTopColor: c.edBorder,
        paddingTop: 3,
        paddingBottom: 7 + insets.bottom,
        paddingHorizontal: sidePadding,
      }}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const options = descriptors[route.key].options;
        const title = options.title ?? route.name;
        const press = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        };
        const isLog = route.name === 'log';
        const color = focused ? active : c.text;
        return (
          <Pressable
            key={route.key}
            onPress={press}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? title}
            style={({ pressed }) => ({ flexGrow: 1, flexShrink: 0, flexBasis: 'auto', minWidth: TAB_ITEM_MIN_WIDTH, minHeight: 70, alignItems: 'center', justifyContent: 'center', gap: isLog ? 1 : 3, opacity: pressed ? 0.8 : 1 })}
          >
            {isLog ? (
              <View style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Image source={PHOTO.log} accessible={false} style={{ position: 'absolute', width: 44, height: 44 }} />
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c.edPeach, alignItems: 'center', justifyContent: 'center' }}>
                  <TabIcon name="registrar" size={16} color={c.edOnPeach} focused />
                </View>
              </View>
            ) : (
              <Image source={PHOTO[route.name] ?? PHOTO.index} accessible={false} style={{ width: 34, height: 34 }} />
            )}
            <Text
              numberOfLines={2}
              maxFontSizeMultiplier={TAB_MAX_FONT_MULTIPLIER}
              onLayout={measure(index)}
              style={[{ color, textAlign: 'center' }, edType('tab'), { fontSize: fit.size, lineHeight: Math.round((fit.size * 20) / 16) }]}
            >
              {title}
            </Text>
            {focused && <View style={{ position: 'absolute', bottom: 0, width: 24, height: 3, borderRadius: 3, backgroundColor: active }} />}
          </Pressable>
        );
      })}
    </View>
  );
}
