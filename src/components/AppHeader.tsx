import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND } from '../config';
import { backOrHome, goHome } from '../lib/navigation';
import { useApp } from '../store/app';
import { CONTENT_MAX_WIDTH, font, radius, screenPadding, spacing, useColors } from '../theme';
import { Text } from './typography';

const TOUCH = 48;

/**
 * The bar at the top of every screen in the redesign boards: the leaf and «Come Feliz» on the left,
 * the profile on the right. The brand is always the stable Inicio action; when history exists,
 * a separate back arrow appears before it. A screen may put its own button on the right (a favourite).
 */
export function BrandBar({ back, onBack, right }: { back?: boolean; onBack?: () => void; right?: ReactNode }) {
  const { t } = useTranslation();
  const c = useColors();
  const name = useApp((s) => s.profile?.name);
  const initials = (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: TOUCH }}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', minWidth: 0 }}>
        {back ? (
          <Pressable
            onPress={
              onBack ??
              (() =>
                backOrHome({
                  canGoBack: () => router.canGoBack(),
                  back: () => router.back(),
                  replace: () => router.replace('/'),
                }))
            }
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            hitSlop={4}
            style={({ pressed }) => ({ width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
          >
            <Ionicons name="arrow-back" size={24} color={c.primary} />
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => goHome({ dismissTo: () => router.dismissTo('/') })}
          accessibilityRole="button"
          accessibilityLabel={t('common.home', { defaultValue: 'Inicio' })}
          style={({ pressed }) => ({ flex: 1, minWidth: 0, minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="leaf-outline" size={22} color={c.primary} />
          <Text numberOfLines={1} accessibilityRole="header" style={{ flexShrink: 1, color: c.text, fontSize: font.large, fontWeight: '700' }}>
            {BRAND.appName}
          </Text>
        </Pressable>
      </View>
      {right ?? (
        <Pressable
          onPress={() => router.push('/profile')}
          accessibilityRole="button"
          accessibilityLabel={t('diary.openProfile')}
          style={({ pressed }) => ({
            width: TOUCH,
            height: TOUCH,
            borderRadius: radius.lg,
            backgroundColor: c.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.7 : 1,
          })}
        >
          {initials ? (
            <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '700' }}>{initials}</Text>
          ) : (
            <Ionicons name="person-outline" size={22} color={c.primary} />
          )}
        </Pressable>
      )}
    </View>
  );
}

/**
 * The same bar as the stack screens' header (src/app/_layout.tsx): below the safe area, with the
 * page's side margins. A screen that is not one of the boards may still give a title, shown big
 * under the bar; the screens of the boards show their own title in the page, so it scrolls.
 */
export function AppHeader({ back, right, title }: { back?: boolean; right?: ReactNode; title?: string }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pad = screenPadding(width);
  return (
    <View style={{ backgroundColor: c.background, paddingTop: insets.top + spacing.sm, paddingBottom: spacing.xs, paddingHorizontal: pad }}>
      <View style={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', gap: spacing.xs }}>
        <BrandBar back={back} right={right} />
        {title ? (
          <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.page, fontWeight: '700', letterSpacing: -0.4, paddingTop: spacing.xs }}>
            {title}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
