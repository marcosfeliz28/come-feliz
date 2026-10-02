import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from './typography';
import { Ionicons } from '@expo/vector-icons';

import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatNumber } from '../lib/format';
import { trendDirection, type TrendPoint, weeklyRate } from '../lib/trend';
import type { UnitSystem } from '../lib/types';
import { displayWeight, weightUnit } from '../lib/units';
import { font, spacing, useColors } from '../theme';
import { Card, Small } from './ui';

/**
 * Improvement 1: where the weight trend is going ("bajando 0,4 kg por semana"), or why it can't say
 * yet. The trend smooths the day-to-day noise; it can't tell water from fat.
 */
export function WeightTrendNote({ points, units }: { points: readonly TrendPoint[]; units: UnitSystem }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  if (points.length === 0) return null;
  const rate = weeklyRate(points, todayKey());
  const last = points[points.length - 1];
  const unit = weightUnit(units);
  const direction = rate === null ? null : trendDirection(rate);
  const icon = direction === 'down' ? 'trending-down' : direction === 'up' ? 'trending-up' : 'remove';
  const perWeek = rate === null ? '' : `${formatNumber(Math.abs(displayWeight(rate, units)), locale, 1)} ${unit}`;
  return (
    <Card style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Ionicons name={icon} size={26} color={c.primary} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>
            {t('trend.value', { value: `${formatNumber(displayWeight(last.trend, units), locale, 1)} ${unit}` })}
          </Text>
          <Text style={{ color: c.textMuted, fontSize: font.small }}>
            {direction === null ? t('trend.notEnough') : t(`trend.${direction}`, { perWeek })}
          </Text>
        </View>
      </View>
      <Small>{t('trend.explain')}</Small>
    </Card>
  );
}
