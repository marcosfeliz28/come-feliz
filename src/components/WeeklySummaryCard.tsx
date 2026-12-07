import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from './typography';

import { currentLocale } from '../i18n';
import { formatDateShort, formatNumber } from '../lib/format';
import { type PeriodStats, weeklyAchievements } from '../lib/periods';
import type { Goals, UnitSystem } from '../lib/types';
import { displayWeight, weightUnit } from '../lib/units';
import { font, radius, spacing, useColors } from '../theme';
import { Card, SectionTitle, Small } from './ui';

/**
 * Improvement 6: last week (Monday to Sunday) in one card: days logged and complete, days on target,
 * protein and water, average calories, the weight trend's change, and what went well.
 */
export function WeeklySummaryCard({ stats, goals, units }: { stats: PeriodStats; goals: Goals; units: UnitSystem }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const achievements = weeklyAchievements(stats);
  const unit = weightUnit(units);
  const change = stats.weightChange === null ? null : displayWeight(stats.weightChange, units);
  const range = `${formatDateShort(stats.from, locale)}\u00A0–\u00A0${formatDateShort(stats.to, locale)}`;
  const rows: { label: string; value: string }[] = [
    { label: t('weekly.logged'), value: `${stats.logged}/${stats.days}` },
    { label: t('weekly.complete'), value: `${stats.complete}/${stats.days}` },
    { label: t('weekly.onTarget'), value: `${stats.onTarget}/${stats.logged}` },
    { label: t('weekly.protein'), value: `${stats.proteinDays}/${stats.logged}` },
    { label: t('weekly.water'), value: `${stats.waterDays}/${stats.days}` },
    { label: t('weekly.avgKcal'), value: stats.avg ? `${formatNumber(stats.avg.kcal, locale)} / ${formatNumber(goals.kcal, locale)}` : '—' },
    {
      label: t('weekly.weight'),
      value: change === null ? '—' : `${change > 0 ? '+' : change < 0 ? '−' : ''}${formatNumber(Math.abs(change), locale, 1)} ${unit}`,
    },
  ];
  return (
    <Card style={{ gap: spacing.md }}>
      <SectionTitle right={<Small>{range}</Small>}>{t('weekly.title')}</SectionTitle>
      <View style={{ gap: spacing.xs }}>
        {rows.map((r) => (
          <View key={r.label} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
            <Text style={{ color: c.textMuted, fontSize: font.body, flex: 1 }}>{r.label}</Text>
            <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{r.value}</Text>
          </View>
        ))}
      </View>
      {achievements.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {achievements.map((a) => (
            <View
              key={a}
              style={{ maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.lg, backgroundColor: c.primarySoft }}
            >
              <Ionicons name="ribbon-outline" size={16} color={c.primary} />
              <Text style={{ flexShrink: 1, color: c.text, fontSize: font.small, fontWeight: '600' }}>{t(`weekly.achievement.${a}`)}</Text>
            </View>
          ))}
        </View>
      )}
      {stats.logged === 0 && <Small>{t('weekly.empty')}</Small>}
    </Card>
  );
}
