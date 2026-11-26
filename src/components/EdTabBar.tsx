import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tabBarSidePadding } from '../lib/webLayout';
import { edType, useColors } from '../theme';
import { TabIcon, type TabIconName } from './TabIcon';
import { Text } from './typography';

const ICON: Record<string, TabIconName> = { index: 'hoy', progress: 'progreso', coach: 'coach', settings: 'ajustes' };

/**
 * The bottom bar, v2 (approved 26 Nov 2026; designs 29/30, tipo-nav-v2): Hoy, Progreso, the round «Registrar» button, Coach and
 * Ajustes in five equal zones. The tab bar sits on the card color with a fine top border; inactive tabs are ink, the current one
 * is the action color (terracotta in light, peach in dark) with a heavier icon (2.3 against 1.8) and a short bar under it, so
 * the state does not rely on color alone. «Registrar» is a 40 round action button with a plus. Labels stay at 16 and every
 * zone is at least 70 tall.
 */
export function EdTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const c = useColors();
  const active = c.edPeach;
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
        paddingTop: 3,
        paddingBottom: 7 + insets.bottom,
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
        const isLog = route.name === 'log';
        const color = focused ? active : c.text;
        return (
          <Pressable
            key={route.key}
            onPress={press}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? title}
            style={({ pressed }) => ({ flex: 1, minHeight: 70, alignItems: 'center', justifyContent: 'center', gap: isLog ? 1 : 5, opacity: pressed ? 0.8 : 1 })}
          >
            {isLog ? (
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.edPeach, alignItems: 'center', justifyContent: 'center' }}>
                <TabIcon name="registrar" size={24} color={c.edOnPeach} focused />
              </View>
            ) : (
              <TabIcon name={ICON[route.name] ?? 'hoy'} size={26} color={color} focused={focused} />
            )}
            <Text numberOfLines={2} maxFontSizeMultiplier={1.5} style={[{ color, textAlign: 'center' }, edType('tab')]}>
              {title}
            </Text>
            {focused && <View style={{ position: 'absolute', bottom: 0, width: 24, height: 3, borderRadius: 3, backgroundColor: active }} />}
          </Pressable>
        );
      })}
    </View>
  );
}
