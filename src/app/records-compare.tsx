import { Redirect, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from '../components/typography';
import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
import { EdPanel, EdSubLoading, EdSubScreen } from '../components/edSubScreen';
import { Chip, EmptyState, ErrorNote, SectionTitle, Small } from '../components/ui';
import { listWorkoutSets, type WorkoutSet } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatDateLong, formatNumber } from '../lib/format';
import { compareRecords, METRICS, type MetricKey } from '../lib/compareRecords';
import { ownExercises, type OwnExercise } from '../lib/ownExercises';
import { weightUnit } from '../lib/units';
import { displayKg, timedUnit, timedValue } from '../lib/workoutDisplay';
import { useAdvanced, useApp } from '../store/app';
import { spacing, type, useColors } from '../theme';

type WithSets = { exercise: OwnExercise; sets: WorkoutSet[] };

/**
 * «Comparar récords»: for one exercise, today's session (or the last one) against the one before. A value a session
 * does not have is «sin registro», never zero, and a difference is only shown when both sessions have the value.
 */
export default function RecordsCompareScreen() {
  return useAdvanced() ? <ComparisonContent /> : <Redirect href="/training" />;
}

function ComparisonContent() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const units = useApp((s) => s.profile?.units ?? 'metric');
  const unit = weightUnit(units);
  const params = useLocalSearchParams<{ id?: string }>();
  const [rows, setRows] = useState<WithSets[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [chosen, setChosen] = useState<string | null>(typeof params.id === 'string' ? params.id : null);

  const load = useCallback(() => {
    return Promise.all(ownExercises().map((exercise) => listWorkoutSets(exercise.id).then((sets) => ({ exercise, sets }))))
      .then((all) => {
        setRows(
          all
            .filter((r) => r.sets.length > 0)
            .sort((a, b) => a.exercise.name[locale].localeCompare(b.exercise.name[locale], locale)),
        );
        setFailed(false);
      })
      .catch((error) => {
        console.warn('Records not compared', error);
        setFailed(true);
      });
  }, [locale]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (failed) {
    return (
      <EdSubScreen fallback="/records" title={t('compareRecords.title')}>
        <ErrorNote text={t('common.error')} onRetry={() => void load()} retryLabel={t('common.retry')} />
      </EdSubScreen>
    );
  }
  if (!rows) return <EdSubLoading fallback="/records" />;

  if (rows.length === 0) {
    return (
      <EdSubScreen fallback="/records" title={t('compareRecords.title')} subtitle={t('compareRecords.intro')}>
        <EmptyState icon="swap-horizontal-outline" object={HIGGSFIELD_EMPTY.recordsCompare} text={t('compareRecords.empty')} />
      </EdSubScreen>
    );
  }

  const shown = rows.find((r) => r.exercise.id === chosen) ?? rows[0]!;
  const today = todayKey();
  const cmp = compareRecords(shown.sets, today);
  const timedId = timedUnit(shown.exercise.id) ?? 'seconds';

  /** A value in its unit: «42,5 kg», «16 reps», «1 min». Null (no record) is «sin registro». */
  const format = (metric: MetricKey, value: number | null): string => {
    if (value === null) return t('compareRecords.none');
    if (metric === 'totalReps') return t('workout.reps', { count: value });
    if (metric === 'bestSeconds') {
      return t(timedId === 'minutes' ? 'workout.timeMinutes' : 'workout.timeSeconds', { n: timedValue(value, timedId) });
    }
    return `${formatNumber(displayKg(value, units), locale, 1)} ${unit}`;
  };

  /** What a difference says, in words (not only by colour): «Sube 5 kg», «Baja 2 reps», «Igual». */
  const describe = (metric: MetricKey, diff: number | null): string => {
    if (diff === null) return t('compareRecords.noDiff');
    if (diff === 0) return t('compareRecords.same');
    return diff > 0
      ? t('compareRecords.up', { value: format(metric, Math.abs(diff)) })
      : t('compareRecords.down', { value: format(metric, Math.abs(diff)) });
  };

  const sessionName = (date: string | null) => (date === null ? t('compareRecords.none') : date === today ? t('compareRecords.today') : formatDateLong(date, locale));
  // The newer session is «Hoy» when the person trained today, and «Última sesión» when they did not.
  const currentLabel = cmp.current && cmp.current.date !== today ? t('compareRecords.lastSession') : t('compareRecords.today');

  return (
    <EdSubScreen fallback="/records" title={t('compareRecords.title')} subtitle={t('compareRecords.intro')}>
      <EdPanel>
        <SectionTitle>{t('compareRecords.pick')}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {rows.map((r) => (
            <Chip
              key={r.exercise.id}
              label={r.exercise.name[locale]}
              accessibilityLabel={r.exercise.name[locale]}
              icon={r.exercise.id === shown.exercise.id ? 'checkmark' : undefined}
              selected={r.exercise.id === shown.exercise.id}
              onPress={() => setChosen(r.exercise.id)}
            />
          ))}
        </View>
      </EdPanel>

      <EdPanel style={{ backgroundColor: c.edTile, gap: spacing.xs }}>
        <Text style={{ color: c.text, ...type.subtitle }}>{shown.exercise.name[locale]}</Text>
        <Small>{`${currentLabel}: ${sessionName(cmp.current?.date ?? null)} · ${t('compareRecords.previous')}: ${sessionName(cmp.previous?.date ?? null)}`}</Small>
      </EdPanel>

      {METRICS.map((metric) => {
        const m = cmp.metrics[metric];
        return (
          <EdPanel key={metric} style={{ borderLeftWidth: 4, borderLeftColor: c.heading, gap: spacing.xs }}>
            <Text style={{ color: c.text, ...type.bodyStrong }}>{t(`compareRecords.metric.${metric}`)}</Text>
            <Text style={{ color: c.text, ...type.body }}>{`${currentLabel}: ${format(metric, m.current)}`}</Text>
            <Text style={{ color: c.text, ...type.body }}>{`${t('compareRecords.previous')}: ${format(metric, m.previous)}`}</Text>
            <Text style={{ color: c.edPeach, ...type.bodyStrong }}>{describe(metric, m.diff)}</Text>
          </EdPanel>
        );
      })}

      <Small>{t('compareRecords.note')}</Small>
    </EdSubScreen>
  );
}
