import { TANDA3_OBJECTS } from '../components/approvedObjects';
import { useFocusEffect } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View, type ListRenderItemInfo, type TextInput } from 'react-native';
import { Text } from '../components/typography';

import { LineChart } from '../components/charts';
import { revealError } from '../components/formErrorFocus';
import { CardRow } from '../components/ListScreen';
import { ED, EdCard } from '../components/editorial';
import { EdListHeader, EdListScreen } from '../components/edListScreen';
import { WeightTrendNote } from '../components/WeightTrendNote';
import { Button, EmptyState, ErrorNote, Field, IconButton, SectionTitle, Small } from '../components/ui';
import { deleteWeight, kvDelete, kvGet, kvSet, listWeights, moveWeight, setWeight, type WeightRow } from '../db/repo';
import { currentLocale } from '../i18n';
import { addDays, fromDateKey, todayKey } from '../lib/dates';
import { loadKeepingData } from '../lib/loadGuard';
import { formatDateLong, formatDateShort, formatDayMonth, formatNumber } from '../lib/format';
import { type TrendPoint, trendShown, weightTrend } from '../lib/trend';
import type { Locale, UnitSystem } from '../lib/types';
import { displayWeight, editedWeightKg, inputWeightToKg, parseDecimal, weightUnit } from '../lib/units';
import { correctsStart, readWeightStart, startToKeep, startWeighIn, WEIGHT_START_KV, type WeighIn } from '../lib/weightStart';
import { PROFILE_WEIGHT_KG } from '../lib/validate';
import { useApp } from '../store/app';
import { radius, spacing, type, useColors } from '../theme';

const formatWeight = (kg: number, units: UnitSystem, locale: Locale) =>
  `${formatNumber(displayWeight(kg, units), locale, 1)} ${weightUnit(units)}`;

const keyExtractor = (row: WeightRow) => row.date;

/** Limits of a weigh-in, in kg (the same as the profile's, src/lib/validate.ts). */
const MIN_KG = PROFILE_WEIGHT_KG.min;
const MAX_KG = PROFILE_WEIGHT_KG.max;
/** How long «Deshacer» stays after deleting a weigh-in. */
const UNDO_MS = 10_000;

type Edit = { date: string; newDate: string; text: string };

/** «Escribe un peso entre 66 y 661 lb»: the accepted range in the person's unit. */
function weightRangeText(t: (key: string, options?: Record<string, unknown>) => string, units: UnitSystem, locale: Locale): string {
  return t('weight.invalid', {
    min: formatNumber(displayWeight(MIN_KG, units), locale),
    max: formatNumber(displayWeight(MAX_KG, units), locale),
    unit: weightUnit(units),
  });
}

export default function WeightScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const profile = useApp((s) => s.profile);
  const saveProfile = useApp((s) => s.saveProfile);
  const units = profile?.units ?? 'metric';
  const unit = weightUnit(units);
  const [rows, setRows] = useState<WeightRow[]>([]);
  /** What was typed; null until the person types, so the field shows the last weight ready to save. */
  const [typed, setText] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  /** «Guardar» was tapped with a weight out of range (or none): the message stays until the weight is fixed. */
  const [tried, setTried] = useState(false);
  const inputRef = useRef<TextInput | null>(null);

  /** Reading the weigh-ins failed: say so instead of showing an empty list, and keep what is on screen. */
  const [loadError, setLoadError] = useState(false);
  /** The first weigh-in kept apart (src/lib/weightStart.ts): «Inicio» no longer moves when its day is weighed again. */
  const [keptStart, setKeptStart] = useState<WeighIn | null>(null);
  const reload = useCallback(async () => {
    await loadKeepingData(listWeights, setRows, setLoadError);
    try {
      setKeptStart(readWeightStart(await kvGet(WEIGHT_START_KV)));
    } catch {
      // Without the kept start «Inicio» is the first weigh-in, as before.
    }
  }, []);
  /** Deleting the start's day, or moving it to another day, corrects it: the kept value is dropped. */
  const dropStartFor = useCallback(
    async (date: string) => {
      if (!correctsStart(date, keptStart)) return;
      await kvDelete(WEIGHT_START_KV);
      setKeptStart(null);
    },
    [keptStart],
  );

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  // Rows go from the oldest to the newest: the last one is the latest weigh-in.
  const lastShown = rows.length > 0 ? String(Math.round(displayWeight(rows[rows.length - 1].kg, units) * 10) / 10) : '';
  const text = typed ?? lastShown;
  const value = parseDecimal(text);
  // Validate in kg with the same limits as the profile, whatever unit was typed.
  const typedKg = inputWeightToKg(value, units);
  const valid = Number.isFinite(typedKg) && typedKg >= MIN_KG && typedKg <= MAX_KG;
  // QA encargo 51: 9999 turned the button grey and the field red without a word. The range is said, in the person's unit.
  const showInvalid = !valid && (tried || text.trim() !== '');

  const save = async () => {
    if (!valid) {
      setTried(true);
      revealError(null, inputRef.current, weightRangeText(t, units, locale));
      return;
    }
    setSaving(true);
    try {
      const kg = Math.round(typedKg * 100) / 100;
      const today = todayKey();
      // A second weight on the day of the first one replaces that day's row: the start is kept first.
      const keep = startToKeep(rows, today, kg, keptStart);
      if (keep) {
        await kvSet(WEIGHT_START_KV, keep);
        setKeptStart(keep);
      }
      await setWeight(today, kg);
      // Keep the profile (and calculated goals) in sync with the latest weight.
      if (profile) await saveProfile({ ...profile, weightKg: kg });
      setText(null);
      setTried(false);
      await reload();
    } finally {
      setSaving(false);
    }
  };

  /** The weigh-in being edited, the one asking «¿Borrar?», and the last one deleted (for «Deshacer»). */
  const [editing, setEditing] = useState<Edit | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [undo, setUndo] = useState<WeightRow | null>(null);

  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => setUndo(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [undo]);

  /** The profile (and calculated goals) follow the latest weigh-in, whatever changed. */
  const syncProfile = useCallback(
    async (list: WeightRow[]) => {
      const latest = list[list.length - 1];
      if (profile && latest && profile.weightKg !== latest.kg) await saveProfile({ ...profile, weightKg: latest.kg });
    },
    [profile, saveProfile],
  );

  const remove = useCallback(
    async (row: WeightRow) => {
      setConfirming(null);
      await deleteWeight(row.date);
      await dropStartFor(row.date);
      const remaining = await listWeights();
      await syncProfile(remaining);
      setRows(remaining);
      setUndo(row);
    },
    [syncProfile, dropStartFor],
  );

  const restore = async () => {
    if (!undo) return;
    await setWeight(undo.date, undo.kg);
    const list = await listWeights();
    await syncProfile(list);
    setRows(list);
    setUndo(null);
  };

  const saveEdit = useCallback(
    async (edit: Edit) => {
      const original = rows.find((r) => r.date === edit.date);
      if (!original) return;
      // Only the date moved: keep the stored value exactly (no rounding through the shown text).
      const shown = formatNumber(displayWeight(original.kg, units), locale, 1).replace(/,/g, '');
      const kg = editedWeightKg(original.kg, edit.text, shown, units);
      if (!(kg >= MIN_KG && kg <= MAX_KG)) return;
      if (edit.newDate !== edit.date && rows.some((r) => r.date === edit.newDate)) return;
      // One transaction: a failure never loses the weigh-in.
      await moveWeight(edit.date, edit.newDate, kg);
      // Moving the start's weigh-in to another day is correcting the start; a new value for that day is not (after a
      // second weight that day, the row is the latest weight, and «Inicio» must not move with it).
      if (edit.newDate !== edit.date) await dropStartFor(edit.date);
      const list = await listWeights();
      await syncProfile(list);
      setRows(list);
      setEditing(null);
    },
    [rows, units, locale, syncProfile, dropStartFor],
  );

  const history = useMemo(() => [...rows].reverse(), [rows]);
  const trend = useMemo(() => weightTrend(rows), [rows]);
  const lastIndex = history.length - 1;

  const taken = useMemo(() => new Set(rows.map((r) => r.date)), [rows]);
  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<WeightRow>) => (
      <HistoryRow
        row={item}
        first={index === 0}
        last={index === lastIndex}
        units={units}
        locale={locale}
        edit={editing?.date === item.date ? editing : null}
        confirming={confirming === item.date}
        dateTaken={!!editing && editing.date === item.date && editing.newDate !== item.date && taken.has(editing.newDate)}
        onEdit={(row) => {
          setConfirming(null);
          setEditing({ date: row.date, newDate: row.date, text: formatNumber(displayWeight(row.kg, units), locale, 1).replace(/,/g, '') });
        }}
        onEditChange={setEditing}
        onEditSave={saveEdit}
        onEditCancel={() => setEditing(null)}
        onAskDelete={(row) => {
          setEditing(null);
          setConfirming(row.date);
        }}
        onDelete={remove}
        onCancelDelete={() => setConfirming(null)}
      />
    ),
    [lastIndex, units, locale, remove, editing, confirming, taken, saveEdit],
  );

  // «Inicio» and «Cambio» read the same start: the kept first weigh-in, or the first one in the list.
  const first = startWeighIn(rows, keptStart);
  const last = rows[rows.length - 1];
  const diff = first && last ? displayWeight(last.kg, units) - displayWeight(first.kg, units) : 0;

  return (
    <EdListScreen
      data={history}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      initialNumToRender={10}
      ListHeaderComponent={
        <EdListHeader title={t('weight.title')}>
          {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={() => void reload()} />}
          {/* The board's green card to log today's weight, the last one ready in the field. */}
          <View style={{ gap: spacing.md, padding: ED.pad, borderRadius: ED.cardRadius, backgroundColor: c.edTile }}>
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
                error={showInvalid ? weightRangeText(t, units, locale) : null}
                ref={inputRef}
              />
              {/* Never greyed out for a wrong weight: a tap says the range instead of doing nothing. */}
              <Button title={t('common.save')} onPress={save} loading={saving} />
            </View>
          </View>
          {first && last && (
            <>
              <EdCard style={{ flexDirection: 'row' }}>
                <Stat first label={t('weight.start')} value={formatWeight(first.kg, units, locale)} />
                <Stat label={t('weight.current')} value={formatWeight(last.kg, units, locale)} />
                <Stat
                  label={t('weight.change')}
                  value={`${diff > 0 ? '+' : diff < 0 ? '−' : ''}${formatNumber(Math.abs(diff), locale, 1)} ${unit}`}
                />
              </EdCard>
              <WeightTrendNote points={trend} units={units} />
              <WeightChart rows={rows} trend={trend} units={units} locale={locale} />
              <SectionTitle>{t('weight.history')}</SectionTitle>
            </>
          )}
        </EdListHeader>
      }
      ListEmptyComponent={loadError ? null : <EmptyState icon="scale-outline" object={TANDA3_OBJECTS.inv36.empty} text={t('weight.empty')} />}
      ListFooterComponent={
        undo ? (
          <View
            accessibilityLiveRegion="polite"
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg, padding: spacing.md, borderRadius: radius.lg, backgroundColor: c.text }}
          >
            <Text style={{ flex: 1, color: c.background, ...type.body }}>{t('weight.deleted', { date: formatDayMonth(undo.date, locale) })}</Text>
            <Button title={t('common.undo')} small variant="secondary" onPress={restore} />
          </View>
        ) : null
      }
    />
  );
}

// Memoized so typing in the weight field doesn't rebuild the chart (one point per entry).
const WeightChart = memo(function WeightChart({
  rows,
  trend,
  units,
  locale,
}: {
  rows: WeightRow[];
  trend: TrendPoint[];
  units: UnitSystem;
  locale: Locale;
}) {
  const { t } = useTranslation();
  const unit = weightUnit(units);
  return (
    <EdCard style={{ gap: spacing.sm }}>
      <SectionTitle>{t('weight.chartTitle')}</SectionTitle>
      <LineChart
        points={rows.map((r) => ({
          x: fromDateKey(r.date).getTime(),
          value: displayWeight(r.kg, units),
          label: formatDateShort(r.date, locale),
        }))}
        trend={trendShown(rows) ? trend.map((p) => displayWeight(p.trend, units)) : undefined}
        formatValue={(v) => `${formatNumber(v, locale, 1)} ${unit}`}
        accessibilityLabel={trendShown(rows) ? t('trend.chartLabel') : t('trend.chartLabelPoints')}
        legend={{ points: t('trend.legendPoints'), trend: t('trend.legendTrend') }}
      />
    </EdCard>
  );
});

/** One weigh-in: view, edit (weight and day) or «¿Borrar?» in the row itself (works on every platform). */
const HistoryRow = memo(function HistoryRow({
  row,
  first,
  last,
  units,
  locale,
  edit,
  confirming,
  dateTaken,
  onEdit,
  onEditChange,
  onEditSave,
  onEditCancel,
  onAskDelete,
  onDelete,
  onCancelDelete,
}: {
  row: WeightRow;
  first: boolean;
  last: boolean;
  units: UnitSystem;
  locale: Locale;
  edit: Edit | null;
  confirming: boolean;
  dateTaken: boolean;
  onEdit: (row: WeightRow) => void;
  onEditChange: (edit: Edit) => void;
  onEditSave: (edit: Edit) => void;
  onEditCancel: () => void;
  onAskDelete: (row: WeightRow) => void;
  onDelete: (row: WeightRow) => void;
  onCancelDelete: () => void;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const unit = weightUnit(units);
  const date = formatDayMonth(row.date, locale);
  if (edit) {
    const kg = inputWeightToKg(parseDecimal(edit.text), units);
    const valid = Number.isFinite(kg) && kg >= MIN_KG && kg <= MAX_KG;
    const today = todayKey();
    return (
      <CardRow first={first} last={last}>
        <View style={{ gap: spacing.sm, paddingVertical: spacing.md }}>
          <Field
            label={t('weight.logTitle')}
            value={edit.text}
            onChangeText={(text) => onEditChange({ ...edit, text })}
            keyboardType="decimal-pad"
            suffix={unit}
            autoFocus
            error={
              edit.text && !valid
                ? t('weight.invalid', {
                    min: formatNumber(displayWeight(MIN_KG, units), locale),
                    max: formatNumber(displayWeight(MAX_KG, units), locale),
                    unit,
                  })
                : null
            }
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
            <IconButton icon="chevron-back" label={t('weight.prevDay')} onPress={() => onEditChange({ ...edit, newDate: addDays(edit.newDate, -1) })} />
            <Text style={{ flex: 1, textAlign: 'center', color: c.text, ...type.bodyStrong }}>{formatDateLong(edit.newDate, locale)}</Text>
            <IconButton
              icon="chevron-forward"
              label={t('weight.nextDay')}
              disabled={edit.newDate >= today}
              onPress={() => onEditChange({ ...edit, newDate: addDays(edit.newDate, 1) })}
            />
          </View>
          {dateTaken && <Small style={{ color: c.danger }}>{t('weight.dateTaken')}</Small>}
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button title={t('common.cancel')} variant="ghost" small onPress={onEditCancel} style={{ flex: 1 }} />
            <Button title={t('common.save')} small disabled={!valid || dateTaken} onPress={() => onEditSave(edit)} style={{ flex: 1 }} />
          </View>
        </View>
      </CardRow>
    );
  }
  return (
    <CardRow first={first} last={last}>
      <View style={{ paddingVertical: spacing.sm, gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48 }}>
          <View style={{ flex: 1, gap: 2 }} accessible accessibilityLabel={`${formatWeight(row.kg, units, locale)}, ${formatDateLong(row.date, locale)}`}>
            <Text style={{ color: c.text, ...type.bodyStrong }}>{formatWeight(row.kg, units, locale)}</Text>
            <Text style={{ color: c.textMuted, ...type.caption }}>{formatDateLong(row.date, locale)}</Text>
          </View>
          <IconButton icon="create-outline" label={t('weight.editA11y', { date })} color={c.textMuted} size={20} onPress={() => onEdit(row)} />
          <IconButton icon="trash-outline" label={t('weight.deleteA11y', { date })} color={c.textMuted} size={20} onPress={() => onAskDelete(row)} />
        </View>
        {confirming && (
          <View accessibilityLiveRegion="polite" style={{ gap: spacing.sm }}>
            <Text style={{ color: c.text, ...type.bodyStrong }}>{t('weight.deleteAsk')}</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Button title={t('common.cancel')} variant="ghost" small onPress={onCancelDelete} style={{ flex: 1 }} />
              <Button title={t('common.delete')} variant="danger" small onPress={() => onDelete(row)} style={{ flex: 1 }} />
            </View>
          </View>
        )}
      </View>
    </CardRow>
  );
});

/** One of the three figures, split by thin lines (as on board 4). */
function Stat({ label, value, color, first = false }: { label: string; value: string; color?: string; first?: boolean }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 2, borderLeftWidth: first ? 0 : StyleSheet.hairlineWidth, borderLeftColor: c.border }}>
      <Text style={{ color: color ?? c.text, ...type.subtitle }}>{value}</Text>
      <Text style={{ color: c.textMuted, ...type.caption }}>{label}</Text>
    </View>
  );
}
