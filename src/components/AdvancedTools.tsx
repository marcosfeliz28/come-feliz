import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './typography';

import { currentLocale } from '../i18n';
import { fastStatus, splitDuration, windowLabel, type Fast } from '../lib/fasting';
import { splitTotal, type ProteinSplit } from '../lib/proteinSplit';
import { useNow } from '../lib/useNow';
import { useApp } from '../store/app';
import { font, radius, spacing, useColors } from '../theme';
import { Card, SectionTitle, type IconName } from './ui';

/**
 * Hoy avanzado: the tools that only Avanzado shows, each a row that opens its screen. The fast's
 * time moves once a minute (no animation).
 */
export function AdvancedTools({
  fast,
  proteinSplit,
  review,
}: {
  fast: Fast | null;
  proteinSplit: ProteinSplit | null;
  /** The weekly review: ready this week, paused, or the day it will be ready. */
  review: { due: boolean; paused: boolean; day: number; ready: boolean };
}) {
  const { t } = useTranslation();
  // «Ocultar calorías y números»: the protein split is said without its grams.
  const hideNumbers = useApp((s) => s.hideNumbers);
  // Weekday names are capitalized on their own (chips) but not inside a Spanish sentence.
  const weekday = currentLocale() === 'es' ? t(`review.weekday.${review.day}`).toLowerCase() : t(`review.weekday.${review.day}`);
  const now = useNow(60000, !!fast, fast?.startedAt);

  let fastLine = t('fasting.todayIdle');
  if (fast) {
    const s = fastStatus(fast, now);
    const { hours: h, minutes: m } = splitDuration(s.elapsedMs);
    fastLine = s.reached
      ? t('fasting.reached', { count: fast.targetHours })
      : t('fasting.todayRunning', { elapsed: t('fasting.duration', { h, m }), window: windowLabel(fast.targetHours) });
  }

  return (
    <View style={{ gap: spacing.md }}>
      <SectionTitle>{t('tools.title')}</SectionTitle>
      <Card style={{ paddingVertical: spacing.xs }}>
        <ToolRow
          icon="analytics-outline"
          title={t('review.title')}
          subtitle={
            review.paused
              ? t('review.todayPaused')
              : !review.ready
                ? t('review.todayNeedsData')
                : review.due
                  ? t('review.todayDue')
                  : t('review.todayNext', { day: weekday })
          }
          active={review.due}
          onPress={() => router.push('/weekly-review')}
          first
        />
        <ToolRow icon="timer-outline" title={t('fasting.title')} subtitle={fastLine} active={!!fast} onPress={() => router.push('/fasting')} />
        <ToolRow
          icon="barbell-outline"
          title={t('proteinSplit.title')}
          subtitle={proteinSplit ? (hideNumbers ? t('proteinSplit.subtitle') : t('proteinSplit.todaySet', { total: splitTotal(proteinSplit) })) : t('proteinSplit.todayOff')}
          onPress={() => router.push('/protein-split')}
        />
      </Card>
    </View>
  );
}

function ToolRow({
  icon,
  title,
  subtitle,
  onPress,
  active,
  first,
}: {
  icon: IconName;
  title: string;
  subtitle: string;
  onPress: () => void;
  active?: boolean;
  first?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: 64,
        paddingVertical: spacing.sm,
        borderTopWidth: first ? 0 : StyleSheet.hairlineWidth,
        borderTopColor: c.border,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View style={{ width: 44, height: 44, borderRadius: radius.lg, backgroundColor: active ? c.primary : c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={22} color={active ? c.onPrimary : c.primary} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{title}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.small }}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
    </Pressable>
  );
}
