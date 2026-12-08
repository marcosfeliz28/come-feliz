import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from './typography';

import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
import { sumMicros } from '../lib/nutrition';
import type { LogEntry } from '../lib/types';
import { font, radius, spacing, useColors } from '../theme';
import { MacrosLocked, useMacrosAdvanced } from './MacrosLock';
import { useTextScale } from './ui';

/**
 * Improvement 31 (Macros Avanzada): fiber, sugars and sodium of some entries. Only foods that have each
 * value count, and the card says how many do: a food without the value is never counted as zero.
 * There are no goals for these (no new nutrition targets); it only shows what was logged.
 */
export function MicrosCard({ entries, title }: { entries: readonly LogEntry[]; title: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const scale = useTextScale();
  const allowed = useMacrosAdvanced();
  const m = sumMicros(entries);
  if (m.total === 0) return null;
  // Macros Avanzada (audit E4), checked by the card itself wherever it is shown (Hoy, a meal); «Vista completa» stays free.
  if (!allowed) return <MacrosLocked feature="micros" compact />;
  const items = [
    { key: 'fiber', label: t('macros.fiber'), value: m.fiber, unit: 'g', decimals: 1 },
    { key: 'sugar', label: t('macros.sugar'), value: m.sugar, unit: 'g', decimals: 1 },
    { key: 'sodium', label: t('macros.sodium'), value: m.sodium, unit: 'mg', decimals: 0 },
  ] as const;
  // None of the foods has any of the three: one plain sentence instead of three «no data».
  const none = items.every((i) => i.value.withData === 0);
  if (none) {
    return (
      <View style={{ backgroundColor: c.surface, borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border, padding: spacing.lg + 4, gap: spacing.sm }}>
        <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
          {title}
        </Text>
        <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('micros.none', { count: m.total })}</Text>
      </View>
    );
  }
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
      <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
        {title}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
        {items.map((i) => {
          const amount = i.value.withData > 0 ? `${formatNumber(i.value.amount, locale, i.decimals)} ${i.unit}` : t('micros.noData');
          // Say plainly when the amount only adds up some of the foods (e.g. sodium of 3 of 7).
          const coverage =
            i.value.withData === 0
              ? ''
              : i.value.withData === m.total
                ? t('micros.coverageAll', { count: m.total })
                : t('micros.coveragePartial', { count: i.value.withData, total: m.total });
          return (
            <View
              key={i.key}
              accessible
              accessibilityLabel={coverage ? `${i.label}: ${amount}. ${coverage}` : `${i.label}: ${amount}`}
              style={{ flexGrow: 1, flexBasis: Math.round(90 * scale), gap: 2 }}
            >
              <Text style={{ color: c.textMuted, fontSize: font.meta }}>{i.label}</Text>
              <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{amount}</Text>
              {coverage ? <Text style={{ color: c.textMuted, fontSize: font.meta }}>{coverage}</Text> : null}
            </View>
          );
        })}
      </View>
      <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('micros.note')}</Text>
    </View>
  );
}
