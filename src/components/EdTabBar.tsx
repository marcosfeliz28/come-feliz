import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AccessibilityInfo,
  findNodeHandle,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  DIRECT_TAB_ROUTES,
  MORE_TAB_ROUTES,
  SW16_TAB_BAR_HEIGHT,
  SW16_TAB_LABEL_SIZE,
  sw16BarLabelSize,
  sw16Layout,
} from '../lib/bottomTabs';
import { useReducedMotion } from '../lib/motion';
import { edType, useColors } from '../theme';
import { TabIcon } from './TabIcon';
import { TAB_PHOTOS } from './tabPhotos';
import { Text } from './typography';

/**
 * SW-16 option 2 (selected by Marcos, 1 Dec 2026): five direct destinations plus More.
 * Every direct destination keeps a one-line visible name at 16 dp or more.
 * The direct rail scrolls when needed while More remains fixed and exposes Progress and Settings.
 */
export function EdTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const c = useColors();
  const { i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { fontScale, width } = useWindowDimensions();
  const [moreOpen, setMoreOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const moreRef = useRef<React.ElementRef<typeof Pressable> | null>(null);
  const firstMenuRef = useRef<React.ElementRef<typeof Pressable> | null>(null);
  const language = i18n.resolvedLanguage ?? i18n.language ?? 'es';
  const spanish = !language.toLowerCase().startsWith('en');
  const moreLabel = spanish ? 'Más opciones' : 'More options';
  const moreVisibleLabel = spanish ? 'Más' : 'More';

  const directRoutes = DIRECT_TAB_ROUTES.flatMap((name) => {
    const route = state.routes.find((candidate) => candidate.name === name);
    return route ? [route] : [];
  });
  const moreRoutes = MORE_TAB_ROUTES.flatMap((name) => {
    const route = state.routes.find((candidate) => candidate.name === name);
    return route ? [route] : [];
  });
  const current = state.routes[state.index];
  const moreSelected = moreRoutes.some((route) => route.key === current?.key);
  const labelSize = Math.max(SW16_TAB_LABEL_SIZE, edType('tab').fontSize ?? SW16_TAB_LABEL_SIZE);
  const labelLineHeight = Math.ceil(labelSize * 1.3);
  const systemScale = Math.min(Math.max(Number.isFinite(fontScale) ? fontScale : 1, 1), 2);
  const directLabels = directRoutes.map((route) => String(descriptors[route.key]?.options.title ?? route.name));
  // The bar follows the app text preference only while all destinations still fit (16 at Normal, so unchanged there);
  // the More menu below keeps the full preferred size.
  const barLabelSize = sw16BarLabelSize(directLabels, width, systemScale, moreVisibleLabel, labelSize);
  const barLabelLineHeight = Math.ceil(barLabelSize * 1.3);
  const layout = sw16Layout(directLabels, width, systemScale, moreVisibleLabel, barLabelSize);
  const barHeight = Math.max(SW16_TAB_BAR_HEIGHT, Math.ceil(54 + barLabelLineHeight * systemScale));

  const accessibilityFocus = (ref: React.RefObject<React.ElementRef<typeof Pressable> | null>) => {
    const node = findNodeHandle(ref.current);
    if (node) AccessibilityInfo.setAccessibilityFocus(node);
  };
  const closeMore = () => {
    setMoreOpen(false);
    requestAnimationFrame(() => accessibilityFocus(moreRef));
  };
  const openMore = () => setMoreOpen(true);
  const pressRoute = (route: (typeof state.routes)[number], fromMenu = false) => {
    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (!event.defaultPrevented && route.key !== current?.key) {
      const params = route.name === 'settings' ? { ...(route.params ?? {}), fromTabMenu: '1' } : route.params;
      navigation.navigate(route.name, params);
    }
    if (fromMenu) {
      if (route.key === current?.key) closeMore();
      else setMoreOpen(false);
    }
  };

  return (
    <>
      <View
        accessibilityRole="tablist"
        style={{
          minHeight: barHeight + insets.bottom,
          backgroundColor: c.edTabBar,
          borderTopWidth: 1,
          borderTopColor: c.edBorder,
          paddingBottom: insets.bottom,
        }}
      >
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'stretch' }}>
          <ScrollView
            horizontal
            scrollEnabled={layout.scrollDirect}
            showsHorizontalScrollIndicator={false}
            bounces={false}
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: layout.scrollDirect ? 0 : 1, alignItems: 'stretch' }}
          >
            {directRoutes.map((route, index) => {
              const focused = route.key === current?.key;
              const options = descriptors[route.key].options;
              const fullTitle = String(options.title ?? route.name);
              const isLog = route.name === 'log';

              return (
                <Pressable
                  key={route.key}
                  onPress={() => pressRoute(route)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: focused }}
                  accessibilityLabel={String(options.tabBarAccessibilityLabel ?? fullTitle)}
                  style={({ pressed }) => ({
                    flexGrow: layout.scrollDirect ? 0 : 1,
                    flexShrink: 0,
                    flexBasis: layout.directWidths[index],
                    minWidth: layout.directWidths[index],
                    minHeight: 48,
                    marginHorizontal: 1,
                    marginVertical: 2,
                    paddingHorizontal: 8,
                    borderRadius: 14,
                    borderWidth: focused ? 2 : 0,
                    borderColor: focused ? c.edPeach : 'transparent',
                    backgroundColor: focused ? c.edPeach : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: pressed ? 0.76 : 1,
                    transform: [{ scale: pressed ? 0.96 : 1 }],
                  })}
                >
                  {isLog ? (
                    <View style={{ width: 38, height: 38, alignItems: 'center', justifyContent: 'center' }}>
                      <Image source={TAB_PHOTOS.log} accessible={false} style={{ position: 'absolute', width: 36, height: 36 }} />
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
                        <TabIcon name="registrar" size={13} color={focused ? c.edPeach : c.edOnPeach} focused />
                      </View>
                    </View>
                  ) : (
                    <Image source={TAB_PHOTOS[route.name]} accessible={false} style={{ width: 36, height: 36 }} />
                  )}
                  <Text
                    numberOfLines={1}
                    maxFontSizeMultiplier={2}
                    style={{
                      color: focused ? c.edOnPeach : c.text,
                      fontSize: barLabelSize,
                      lineHeight: barLabelLineHeight,
                      fontWeight: '700',
                    }}
                  >
                    {fullTitle}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <Pressable
            ref={moreRef}
            onPress={moreOpen ? closeMore : openMore}
            accessibilityRole="button"
            accessibilityState={{ expanded: moreOpen, selected: moreSelected }}
            accessibilityLabel={moreLabel}
            style={({ pressed }) => ({
              width: layout.moreWidth,
              minWidth: layout.moreWidth,
              minHeight: 48,
              marginHorizontal: 1,
              marginVertical: 2,
              // The highlighted state draws a 2 dp border inside the fixed width: the padding gives those 2 dp back so
              // «Más» keeps the same 32 dp of text room as the plain state (QA 41: «M…» on Ajustes at Normal).
              paddingHorizontal: moreSelected || moreOpen ? 6 : 8,
              borderRadius: 14,
              borderWidth: moreSelected || moreOpen ? 2 : 0,
              borderColor: moreSelected || moreOpen ? c.edPeach : 'transparent',
              backgroundColor: moreSelected || moreOpen ? c.edPeach : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.76 : 1,
              transform: [{ scale: pressed ? 0.96 : 1 }],
            })}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: moreSelected || moreOpen ? c.edOnPeach : c.surfaceAlt,
              }}
            >
              <Ionicons
                name="ellipsis-horizontal"
                size={24}
                color={moreSelected || moreOpen ? c.edPeach : c.text}
                accessibilityElementsHidden
                importantForAccessibility="no"
              />
            </View>
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={2}
              style={{
                color: moreSelected || moreOpen ? c.edOnPeach : c.text,
                fontSize: barLabelSize,
                lineHeight: barLabelLineHeight,
                fontWeight: '700',
              }}
            >
              {moreVisibleLabel}
            </Text>
          </Pressable>
        </View>
      </View>

      <Modal
        visible={moreOpen}
        transparent
        animationType={reducedMotion ? 'none' : 'fade'}
        onRequestClose={closeMore}
        onShow={() => accessibilityFocus(firstMenuRef)}
        statusBarTranslucent
      >
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={spanish ? 'Cerrar Más opciones' : 'Close More options'}
            onPress={closeMore}
            style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8, 20, 16, 0.42)' }]}
          />
          <View
            accessibilityViewIsModal
            style={{
              marginHorizontal: 12,
              marginBottom: barHeight + insets.bottom + 8,
              padding: 8,
              gap: 4,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: c.edBorder,
              backgroundColor: c.surface,
              shadowColor: '#000',
              shadowOpacity: 0.2,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 8 },
              elevation: 12,
            }}
          >
            {moreRoutes.map((route, index) => {
              const focused = route.key === current?.key;
              const options = descriptors[route.key].options;
              const fullTitle = String(options.title ?? route.name);
              return (
                <Pressable
                  key={route.key}
                  ref={index === 0 ? firstMenuRef : undefined}
                  onPress={() => pressRoute(route, true)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: focused }}
                  accessibilityLabel={String(options.tabBarAccessibilityLabel ?? fullTitle)}
                  style={({ pressed }) => ({
                    minHeight: Math.max(56, Math.ceil(labelLineHeight * systemScale + 12)),
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    paddingHorizontal: 12,
                    borderRadius: 14,
                    borderWidth: focused ? 2 : 0,
                    borderColor: focused ? c.edPeach : 'transparent',
                    backgroundColor: focused ? c.edPeach : pressed ? c.surfaceAlt : 'transparent',
                    opacity: pressed ? 0.78 : 1,
                  })}
                >
                  <Image source={TAB_PHOTOS[route.name]} accessible={false} style={{ width: 40, height: 40 }} />
                  <Text
                    numberOfLines={1}
                    maxFontSizeMultiplier={2}
                    style={{
                      flex: 1,
                      color: focused ? c.edOnPeach : c.text,
                      fontSize: labelSize,
                      lineHeight: labelLineHeight,
                      fontWeight: '700',
                    }}
                  >
                    {fullTitle}
                  </Text>
                  {focused && (
                    <Ionicons
                      name="checkmark-circle"
                      size={22}
                      color={c.edOnPeach}
                      accessibilityElementsHidden
                      importantForAccessibility="no"
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>
    </>
  );
}
