import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Text, View } from 'react-native';

import { LineChart } from '../components/charts';
import { Button, Card, Divider, EmptyState, Field, IconButton, ListRow, Screen, SectionTitle } from '../components/ui';
import { deleteWeight, listWeights, setWeight, type WeightRow } from '../db/repo';
import { currentLocale } from '../i18n';
import { fromDateKey, todayKey } from '../lib/dates';
import { formatDateLong, formatDateShort, formatNumber } from '../lib/format';
import { displayWeight, inputWeightToKg, parseDecimal, weightUnit } from '../lib/units';
import { useApp } from '../store/app';
import { font, spacing, useColors } from '../theme';

export default function WeightScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const profile = useApp((s) => s.profile);
  const saveProfile = useApp((s) => s.saveProfile);
  const units = profile?.units ?? 'metric';
  const unit = weightUnit(units);
  const [rows, setRows] = useState<WeightRow[]>([]);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => setRows(await listWeights()), []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const value = parseDecimal(text);
  // Validate in kg with the same limits as the profile, whatever unit was typed.
  const typedKg = inputWeightToKg(value, units);
  const valid = Number.isFinite(typedKg) && typedKg >= 30 && typedKg <= 300;

  const save = async () => {
    if (!valid) return;
    setSaving(true);
    try {
      const kg = Math.round(typedKg * 100) / 100;
      await setWeight(todayKey(), kg);
      // Keep the profile (and calculated goals) in sync with the latest weight.
      if (profile) await saveProfile({ ...profile, weightKg: kg });
      setText('');
      await reload();
    } finally {
      setSaving(false);
    }
  };

  const remove = (row: WeightRow) =>
    Alert.alert(t('weight.deleteConfirm'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteWeight(row.date);
          const remaining = await listWeights();
          // If the latest weight was deleted, the profile (and goals) follow the new latest one.
          const latest = remaining[remaining.length - 1];
          if (profile && latest && rows[rows.length - 1]?.date === row.date) {
            await saveProfile({ ...profile, weightKg: latest.kg });
          }
          setRows(remaining);
        },
      },
    ]);

  const fmt = (kg: number) => `${formatNumber(displayWeight(kg, units), locale, 1)} ${unit}`;
  const first = rows[0];
  const last = rows[rows.length - 1];
  const diff = first && last ? displayWeight(last.kg, units) - displayWeight(first.kg, units) : 0;

  return (
    <Screen>
      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('weight.logTitle')}</SectionTitle>
        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
          <Field
            value={text}
            onChangeText={setText}
            keyboardType="decimal-pad"
            suffix={unit}
            placeholder={last ? String(displayWeight(last.kg, units)) : ''}
            containerStyle={{ flex: 1 }}
            accessibilityLabel={t('weight.logTitle')}
            onSubmitEditing={save}
          />
          <Button title={t('common.save')} onPress={save} loading={saving} disabled={!valid} />
        </View>
      </Card>

      {rows.length === 0 ? (
        <EmptyState icon="scale-outline" text={t('weight.empty')} />
      ) : (
        <>
          <Card style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
            <Stat label={t('weight.start')} value={fmt(first.kg)} />
            <Stat label={t('weight.current')} value={fmt(last.kg)} />
            <Stat
              label={t('weight.change')}
              value={`${diff > 0 ? '+' : diff < 0 ? '−' : ''}${formatNumber(Math.abs(diff), locale, 1)} ${unit}`}
              color={diff < 0 ? c.success : diff > 0 ? c.warning : undefined}
            />
          </Card>
          {rows.length > 1 && (
            <Card>
              <LineChart
                points={rows.map((r) => ({
                  x: fromDateKey(r.date).getTime(),
                  value: displayWeight(r.kg, units),
                  label: formatDateShort(r.date, locale),
                }))}
                formatValue={(v) => `${formatNumber(v, locale, 1)} ${unit}`}
                accessibilityLabel={t('progress.weightChart')}
              />
            </Card>
          )}
          <SectionTitle>{t('weight.history')}</SectionTitle>
          <Card style={{ paddingVertical: spacing.xs }}>
            {[...rows].reverse().map((r, i) => (
              <View key={r.date}>
                {i > 0 && <Divider />}
                <ListRow
                  title={fmt(r.kg)}
                  subtitle={formatDateLong(r.date, locale)}
                  right={
                    <IconButton
                      icon="trash-outline"
                      label={t('common.delete')}
                      color={c.textMuted}
                      size={20}
                      onPress={() => remove(r)}
                    />
                  }
                />
              </View>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  const c = useColors();
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <Text style={{ color: color ?? c.text, fontSize: font.large, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: c.textMuted, fontSize: font.small }}>{label}</Text>
    </View>
  );
}
