import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, View } from 'react-native';
import { Text } from '../components/typography';

import { LineChart } from '../components/charts';
import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
import { EdCard } from '../components/editorial';
import { EdSubScreen } from '../components/edSubScreen';
import { Button, EmptyState, ErrorNote, Field, IconButton, SectionTitle, Small } from '../components/ui';
import { deleteMeasurementsOfDay, listMeasurements, type MeasurementRow, setMeasurements } from '../db/repo';
import { currentLocale } from '../i18n';
import { loadKeepingData } from '../lib/loadGuard';
import { bodyFatFromRows } from '../lib/bodyFat';
import { fromDateKey, todayKey } from '../lib/dates';
import { formatDateLong, formatDateShort, formatNumber } from '../lib/format';
import { MEASUREMENT_KINDS, type MeasurementKind } from '../lib/types';
import { CM_PER_IN, parseDecimal } from '../lib/units';
import { webPressed } from '../lib/webA11y';
import { MEASUREMENT_LIMITS_CM } from '../lib/validate';
import { useApp } from '../store/app';
import { radius, spacing, type, useColors } from '../theme';

/** Improvement 5 (Avanzado): waist, hip, chest, arm, thigh and neck over time, on the phone only. */
export default function MeasurementsScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const profile = useApp((s) => s.profile);
  const units = useApp((s) => s.profile?.units ?? 'metric');
  const imperial = units === 'imperial';
  const unit = imperial ? 'in' : 'cm';
  const toShown = (cm: number) => (imperial ? cm / CM_PER_IN : cm);
  const [rows, setRows] = useState<MeasurementRow[]>([]);
  const [form, setForm] = useState<Partial<Record<MeasurementKind, string>>>({});
  const [kind, setKind] = useState<MeasurementKind>('waist');
  const [saving, setSaving] = useState(false);

  /** Reading the measurements failed: say so instead of showing «nothing yet», and keep what is on screen. */
  const [loadError, setLoadError] = useState(false);
  const reload = useCallback(() => {
    void loadKeepingData(listMeasurements, setRows, setLoadError);
  }, []);
  useFocusEffect(reload);

  // Each typed value in cm, or 'invalid'.
  const parsed = MEASUREMENT_KINDS.map((k) => {
    const text = form[k]?.trim() ?? '';
    if (!text) return { kind: k, cm: undefined as number | undefined, invalid: false };
    const v = parseDecimal(text);
    const cm = imperial ? v * CM_PER_IN : v;
    const ok = Number.isFinite(cm) && cm >= MEASUREMENT_LIMITS_CM.min && cm <= MEASUREMENT_LIMITS_CM.max;
    return { kind: k, cm: ok ? Math.round(cm * 10) / 10 : undefined, invalid: !ok };
  });
  const anyInvalid = parsed.some((p) => p.invalid);
  const filled = parsed.filter((p) => p.cm !== undefined);

  const save = async () => {
    if (anyInvalid || filled.length === 0 || saving) return;
    setSaving(true);
    try {
      await setMeasurements(todayKey(), Object.fromEntries(filled.map((p) => [p.kind, p.cm])));
      setForm({});
      reload();
    } finally {
      setSaving(false);
    }
  };

  const series = useMemo(() => rows.filter((r) => r.kind === kind), [rows, kind]);
  const byDay = useMemo(() => {
    const map = new Map<string, MeasurementRow[]>();
    for (const r of rows) map.set(r.date, [...(map.get(r.date) ?? []), r]);
    return [...map.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [rows]);
  // Estimate from the latest waist, neck and hip (and the profile's sex and height). An estimate only.
  const body = useMemo(() => (profile ? bodyFatFromRows(profile.sex, profile.heightCm, rows) : { pct: null, missing: [] }), [profile, rows]);
  const first = series[0];
  const last = series[series.length - 1];
  const change = first && last && series.length > 1 ? toShown(last.cm) - toShown(first.cm) : null;
  const show = (cm: number) => `${formatNumber(toShown(cm), locale, 1)} ${unit}`;

  const removeDay = (date: string) =>
    Alert.alert(t('measurements.deleteConfirm', { date: formatDateLong(date, locale) }), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteMeasurementsOfDay(date);
          reload();
        },
      },
    ]);

  return (
    <EdSubScreen title={t('measurements.title')}>
      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={reload} />}
      <EdCard style={{ backgroundColor: c.edTile }}>
        <Text style={{ color: c.text, ...type.body }}>{t('measurements.hint')}</Text>
      </EdCard>
      {profile && (
        <EdCard style={{ borderLeftWidth: 4, borderLeftColor: c.brand, gap: spacing.sm }}>
          <Text accessibilityRole="header" style={{ color: c.text, ...type.title }}>
            {body.pct !== null
              ? t('measurements.fatTitle', { value: formatNumber(body.pct, locale) })
              : t(body.missing.length > 0 ? 'measurements.fatMissing' : 'measurements.fatNoResult', {
                  list: body.missing.map((k) => t(`measurements.kind.${k}`).toLowerCase()).join(', '),
                })}
          </Text>
          <Small>{t('measurements.fatNote')}</Small>
        </EdCard>
      )}
      <EdCard style={{ gap: spacing.md }}>
        <SectionTitle>{t('measurements.today')}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
          {parsed.map((p) => (
            <Field
              key={p.kind}
              label={t(`measurements.kind.${p.kind}`)}
              value={form[p.kind] ?? ''}
              onChangeText={(v) => setForm((f) => ({ ...f, [p.kind]: v }))}
              keyboardType="decimal-pad"
              suffix={unit}
              containerStyle={{ width: '47%' }}
              error={p.invalid ? t('common.invalidNumber') : null}
            />
          ))}
        </View>
        <Button title={t('common.save')} icon="checkmark" onPress={save} loading={saving} disabled={anyInvalid || filled.length === 0} />
      </EdCard>

      {rows.length === 0 ? (
        loadError ? null : <EmptyState icon="body-outline" object={HIGGSFIELD_EMPTY.measurements} text={t('measurements.empty')} />
      ) : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {MEASUREMENT_KINDS.map((k) => (
              <Pressable
                key={k}
                onPress={() => setKind(k)}
                accessibilityRole="button"
                accessibilityState={{ selected: k === kind }}
                {...webPressed(k === kind)}
                style={{
                  minHeight: 48,
                  justifyContent: 'center',
                  paddingHorizontal: spacing.md,
                  paddingVertical: 6,
                  borderRadius: radius.pill,
                  backgroundColor: k === kind ? c.primary : c.primarySoft,
                }}
              >
                <Text style={{ color: k === kind ? c.onPrimary : c.text, ...type.label }}>{t(`measurements.kind.${k}`)}</Text>
              </Pressable>
            ))}
          </View>
          <EdCard style={{ gap: spacing.md }}>
            <SectionTitle
              right={
                change !== null ? (
                  <Small>{t('measurements.change', { value: `${change > 0 ? '+' : change < 0 ? '−' : ''}${formatNumber(Math.abs(change), locale, 1)} ${unit}` })}</Small>
                ) : undefined
              }
            >
              {t(`measurements.kind.${kind}`)}
            </SectionTitle>
            {series.length === 0 ? (
              <Small>{t('measurements.noneOfKind')}</Small>
            ) : series.length === 1 ? (
              <Text style={{ color: c.text, ...type.title }}>{show(series[0].cm)}</Text>
            ) : (
              <LineChart
                points={series.map((r) => ({ x: fromDateKey(r.date).getTime(), value: toShown(r.cm), label: formatDateShort(r.date, locale) }))}
                formatValue={(v) => `${formatNumber(v, locale, 1)} ${unit}`}
                accessibilityLabel={t(`measurements.kind.${kind}`)}
              />
            )}
          </EdCard>
          <SectionTitle>{t('measurements.history')}</SectionTitle>
          {byDay.map(([date, list]) => (
            <EdCard key={date} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Ionicons name="body-outline" size={22} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: c.text, ...type.bodyStrong }}>{formatDateLong(date, locale)}</Text>
                <Text style={{ color: c.textMuted, ...type.caption }}>
                  {list.map((r) => `${t(`measurements.kind.${r.kind}`)} ${show(r.cm)}`).join(' · ')}
                </Text>
              </View>
              <IconButton icon="trash-outline" label={t('measurements.deleteDay', { date: formatDateLong(date, locale) })} color={c.textMuted} size={20} onPress={() => removeDay(date)} />
            </EdCard>
          ))}
        </>
      )}
    </EdSubScreen>
  );
}
