import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
import { sumMicros } from '../lib/nutrition';
import type { LogEntry } from '../lib/types';
import { font, radius, spacing, useColors } from '../theme';
import { useTextScale } from './ui';

/**
 * Improvement 31 (Avanzado): fiber, sugars and sodium of some entries. Only foods that have each
 * value count, and the card says how many do: a food without the value is never counted as zero.
 * There are no goals for these (no new nutrition targets); it only shows what was logged.
 */
export function MicrosCard({ entries, title }: { entries: readonly LogEntry[]; title: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const scale = useTextScale();
  const m = sumMicros(entries);
  if (m.total === 0) return null;
  const items = [
    { key: 'fiber', label: t('macros.fiber'), value: m.fiber, unit: 'g', decimals: 1 },
    { key: 'sugar', label: t('macros.sugar'), value: m.sugar, unit: 'g', decimals: 1 },
    { key: 'sodium', label: t('macros.sodium'), value: m.sodium, unit: 'mg', decimals: 0 },
  ] as const;
  return (
    <View
      style={{
        backgroundColor: c.surface,
        borderRadius: radius.xl,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.border,
        padding: spacing.lg + 4,
        gap: spacing.md,
      }}
    >
      <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '800' }}>
        {title}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
        {items.map((i) => {
          const amount = i.value.withData > 0 ? `${formatNumber(i.value.amount, locale, i.decimals)} ${i.unit}` : t('micros.noData');
          const coverage = t('micros.coverage', { n: i.value.withData, total: m.total });
          return (
            <View
              key={i.key}
              accessible
              accessibilityLabel={`${i.label}: ${amount}. ${coverage}`}
              style={{ flexGrow: 1, flexBasis: Math.round(90 * scale), gap: 2 }}
            >
              <Text style={{ color: c.textMuted, fontSize: font.small }}>{i.label}</Text>
              <Text style={{ color: c.text, fontSize: font.large, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{amount}</Text>
              <Text style={{ color: c.textMuted, fontSize: font.small - 1 }}>{coverage}</Text>
            </View>
          );
        })}
      </View>
      <Text style={{ color: c.textMuted, fontSize: font.small }}>{t('micros.note')}</Text>
    </View>
  );
}
