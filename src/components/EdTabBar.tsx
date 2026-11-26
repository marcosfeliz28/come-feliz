import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tabBarSidePadding } from '../lib/webLayout';
import { edType, useColors, useIsLight } from '../theme';
import { TabIcon, type TabIconName } from './TabIcon';
import { Text } from './typography';

const ICON: Record<string, TabIconName> = { index: 'hoy', progress: 'progreso', coach: 'coach', settings: 'ajustes' };

/**
 * The bottom bar of the approved designs (26 Nov 2026): Hoy, Progreso, the central «Registrar» button, Coach and Ajustes.
 * The current tab is mint (icon, label and a short bar under it); «Registrar» is a raised round button, and a mint
 * rounded block with its label when it is the current tab. Labels stay at 16 and every item is at least 64 tall.
 * (In design 05 the current Ajustes is terracotta while the others are mint: this bar uses mint for all, pending ChatGPT.)
 * Light bar (approved light designs): the current tab is terracotta (icon, label and the bar under it) and «Registrar» is a
 * terracotta button, a rounded square when it is the current tab. (In the light Progreso design the current tab is deep
 * green; the other three are terracotta, so terracotta is used for all.)
 */
export function EdTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const c = useColors();
  const light = useIsLight();
  const active = light ? c.edPeach : c.edMint;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: c.edTabBar,
        borderTopWidth: 1,
        borderTopColor: c.edBorder,
        paddingBottom: insets.bottom,
        paddingHorizontal: tabBarSidePadding(width),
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
        const common = {
          onPress: press,
          accessibilityRole: 'tab' as const,
          accessibilityState: { selected: focused },
          accessibilityLabel: options.tabBarAccessibilityLabel ?? title,
        };
        if (route.name === 'log') {
          return (
            <Pressable key={route.key} {...common} accessibilityRole="tab" style={({ pressed }) => ({ flex: 1, minHeight: 68, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}>
              {focused && light ? (
                <>
                  <View style={{ position: 'absolute', top: -18, width: 54, height: 54, borderRadius: 16, backgroundColor: c.edPeach, borderWidth: 3, borderColor: c.edTabBar, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="add" size={32} color={c.edOnPeach} />
                  </View>
                  <View style={{ height: 30 }} />
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[{ color: c.edPeach }, edType('tab'), { fontWeight: '700' }]}>
                    {title}
                  </Text>
                </>
              ) : focused ? (
                <View style={{ alignItems: 'center', justifyContent: 'center', gap: 2, minWidth: 84, minHeight: 60, paddingHorizontal: 6, borderRadius: 16, backgroundColor: c.edMint }}>
                  <Ionicons name="add-circle-outline" size={26} color={c.edOnMint} />
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[{ color: c.edOnMint }, edType('tab')]}>
                    {title}
                  </Text>
                </View>
              ) : (
                <>
                  <View
                    style={{ position: 'absolute', top: -18, width: 54, height: 54, borderRadius: 27, backgroundColor: c.edPeach, borderWidth: 3, borderColor: c.edTabBar, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Ionicons name="add" size={32} color={c.edOnPeach} />
                  </View>
                  <View style={{ height: 30 }} />
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[{ color: c.text }, edType('tab')]}>
                    {title}
                  </Text>
                </>
              )}
            </Pressable>
          );
        }
        const color = focused ? active : c.text;
        return (
          <Pressable key={route.key} {...common} accessibilityRole="tab" style={({ pressed }) => ({ flex: 1, minHeight: 68, alignItems: 'center', justifyContent: 'center', gap: 2, opacity: pressed ? 0.8 : 1 })}>
            <TabIcon name={ICON[route.name] ?? 'hoy'} size={26} color={color} focused={focused} />
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[{ color }, edType('tab')]}>
              {title}
            </Text>
            {focused && <View style={{ position: 'absolute', bottom: 3, width: 36, height: 3, borderRadius: 2, backgroundColor: active }} />}
          </Pressable>
        );
      })}
    </View>
  );
}
