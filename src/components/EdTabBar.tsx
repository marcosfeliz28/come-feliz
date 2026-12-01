import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { B7_TAB_BAR_HEIGHT, B7_TAB_MIN_CELL_WIDTH, B7_TAB_ROUTES, b7TabLabel } from '../lib/bottomTabs';
import { useColors } from '../theme';
import { TabIcon } from './TabIcon';
import { TAB_PHOTOS } from './tabPhotos';
import { Text } from './typography';

/**
 * SW-16 B7 (approved by Marcos, 1 Dec 2026): seven fixed, equal destinations.
 * Full names remain as accessibility labels; the compact visible labels keep all seven readable at 320 dp.
 * The current destination has a terracotta/peach surface and border, so selection never relies on colour alone.
 */
export function EdTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const c = useColors();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const routes = B7_TAB_ROUTES.flatMap((name) => {
    const route = state.routes.find((candidate) => candidate.name === name);
    return route ? [route] : [];
  });
  const current = state.routes[state.index];

  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        minHeight: B7_TAB_BAR_HEIGHT + insets.bottom,
        backgroundColor: c.edTabBar,
        borderTopWidth: 1,
        borderTopColor: c.edBorder,
        paddingBottom: insets.bottom,
      }}
    >
      {routes.map((route) => {
        const focused = route.key === current?.key;
        const options = descriptors[route.key].options;
        const fullTitle = String(options.title ?? route.name);
        const visibleTitle = b7TabLabel(route.name as (typeof B7_TAB_ROUTES)[number], i18n.resolvedLanguage ?? i18n.language ?? 'es');
        const press = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (route.key !== current?.key && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        };
        const isLog = route.name === 'log';

        return (
          <Pressable
            key={route.key}
            onPress={press}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={String(options.tabBarAccessibilityLabel ?? fullTitle)}
            style={({ pressed }) => ({
              flex: 1,
              minWidth: B7_TAB_MIN_CELL_WIDTH,
              height: B7_TAB_BAR_HEIGHT,
              marginHorizontal: 0,
              marginVertical: 2,
              paddingHorizontal: 1,
              borderRadius: 14,
              borderWidth: focused ? 1 : 0,
              borderColor: focused ? c.edPeach : 'transparent',
              backgroundColor: focused ? c.edPeach : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              opacity: pressed ? 0.78 : 1,
            })}
          >
            {isLog ? (
              <View style={{ width: 38, height: 34, alignItems: 'center', justifyContent: 'center' }}>
                <Image source={TAB_PHOTOS.log} accessible={false} style={{ position: 'absolute', width: 34, height: 34 }} />
                <View
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    backgroundColor: focused ? c.edOnPeach : c.edPeach,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <TabIcon name="registrar" size={14} color={focused ? c.edPeach : c.edOnPeach} focused />
                </View>
              </View>
            ) : (
              <Image source={TAB_PHOTOS[route.name]} accessible={false} style={{ width: 30, height: 30 }} />
            )}
            <Text
              numberOfLines={2}
              maxFontSizeMultiplier={1.5}
              style={{
                color: focused ? c.edOnPeach : c.text,
                fontSize: 11,
                lineHeight: 14,
                fontWeight: focused ? '700' : '600',
                letterSpacing: -0.2,
                textAlign: 'center',
              }}
            >
              {visibleTitle}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
