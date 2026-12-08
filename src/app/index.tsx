import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '../components/typography';
import { Columns } from '../components/ui';
import { BRAND } from '../config';
import { areaEntry, type AreaId } from '../lib/navigation';
import { useApp } from '../store/app';
import { CONTENT_MAX_WIDTH, DENSITY, font, radius, useColors } from '../theme';

/** The words of each action are in the translations (`homeCompact.actions.<id>`, L3-38). */
type HomeAction = {
  id: AreaId | 'log';
  icon: keyof typeof Ionicons.glyphMap;
};

const PRIMARY: HomeAction[] = [
  { id: 'log', icon: 'restaurant-outline' },
  { id: 'movement', icon: 'barbell-outline' },
  { id: 'macros', icon: 'calculator-outline' },
];
const SECONDARY: HomeAction[] = [
  { id: 'plans', icon: 'map-outline' },
  { id: 'coach', icon: 'chatbubbles-outline' },
  { id: 'progress', icon: 'trending-up-outline' },
  { id: 'settings', icon: 'settings-outline' },
];

export default function HomeScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { t } = useTranslation();
  const hasProfile = useApp((state) => state.profile !== null);
  const horizontal = width < 600 ? 16 : 20;
  const compact = width < 600;

  const open = (area: HomeAction['id']) => {
    if (area === 'log') {
      router.push(hasProfile ? '/log' : { pathname: '/onboarding', params: { returnTo: '/log' } });
      return;
    }
    router.push(areaEntry(area, hasProfile) as Href);
  };

  const actionRow = (action: HomeAction, secondary: boolean) => {
    const copy = { title: t(`homeCompact.actions.${action.id}.title`), body: t(`homeCompact.actions.${action.id}.body`) };
    return (
      <Pressable
        key={action.id}
        onPress={() => open(action.id)}
        accessibilityRole="button"
        accessibilityLabel={copy.title}
        accessibilityHint={copy.body}
        style={({ pressed }) => ({
          // Density (owner, Dec 2026): primary rows 58 → 52 (two short lines), secondary rows stay at the 48 target.
          minHeight: secondary ? 48 : 52,
          paddingHorizontal: 12,
          paddingVertical: secondary ? 6 : 7,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: c.border,
          backgroundColor: pressed ? c.primarySoft : secondary ? c.background : c.surface,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        })}
      >
        <Ionicons name={action.icon} size={secondary ? 19 : 21} color={c.primary} accessible={false} importantForAccessibility="no" />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ color: c.text, fontSize: font.body, lineHeight: font.body + 5, fontWeight: '600' }}>{copy.title}</Text>
          {!secondary && <Text style={{ color: c.textMuted, fontSize: font.meta, lineHeight: font.meta + 5 }}>{copy.body}</Text>}
        </View>
        <Ionicons name="chevron-forward" size={18} color={c.primary} accessible={false} importantForAccessibility="no" />
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }} edges={['top', 'bottom']}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          width: '100%',
          maxWidth: CONTENT_MAX_WIDTH + horizontal * 2,
          alignSelf: 'center',
          paddingHorizontal: horizontal,
          paddingTop: Math.max(8, insets.top ? 4 : 12),
          paddingBottom: Math.max(DENSITY.section, insets.bottom + 8),
          gap: compact ? DENSITY.item + 2 : DENSITY.section,
        }}
      >
        <View style={{ gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 }}>
            <Ionicons name="leaf-outline" size={compact ? 20 : 22} color={c.primary} />
            <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
              {BRAND.appName}
            </Text>
          </View>
          <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.title, lineHeight: font.title + 7, fontWeight: '600' }}>
            {t('homeCompact.question')}
          </Text>
        </View>

        {hasProfile ? (
          <Pressable
            onPress={() => router.push('/today')}
            accessibilityRole="button"
            accessibilityLabel={t('homeCompact.yourDay')}
            accessibilityHint={t('homeCompact.yourDayHint')}
            style={({ pressed }) => ({
              minHeight: 52,
              paddingHorizontal: compact ? 12 : 14,
              paddingVertical: 7,
              borderRadius: radius.lg,
              borderWidth: 1,
              borderColor: c.primary,
              backgroundColor: pressed ? c.primarySoft : c.surface,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              opacity: pressed ? 0.76 : 1,
            })}
          >
            <Ionicons name="today-outline" size={22} color={c.primary} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: c.text, fontSize: font.large, lineHeight: font.large + 5, fontWeight: '600' }}>
                {t('homeCompact.yourDay')}
              </Text>
              <Text style={{ color: c.textMuted, fontSize: font.meta, lineHeight: font.meta + 5 }}>
                {t('homeCompact.yourDayBody')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={c.primary} />
          </Pressable>
        ) : null}

        {/* Two columns from 768 dp (laptop, tablet, web); one on phones. */}
        <Columns gap={DENSITY.item}>{PRIMARY.map((action) => actionRow(action, false))}</Columns>

        <View style={{ gap: 6 }}>
          <Text accessibilityRole="header" style={{ color: c.text, fontWeight: '600', fontSize: font.body }}>
            {t('homeCompact.moreOptions')}
          </Text>
          <Columns gap={6}>{SECONDARY.map((action) => actionRow(action, true))}</Columns>
        </View>

        {!hasProfile ? (
          <Text style={{ color: c.textMuted, fontSize: font.meta, lineHeight: font.meta + 5 }}>
            {t('homeCompact.guestNote')}
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
