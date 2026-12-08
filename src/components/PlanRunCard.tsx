import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { BRAND } from '../config';
import { currentLocale } from '../i18n';
import { formatDateLongInline } from '../lib/format';
import type { PlanRunView } from '../lib/planRun';
import { useAccess } from '../store/access';
import { font, spacing, type, useColors } from '../theme';
import { Text } from './typography';
import { Button, Card, Chip, ErrorNote } from './ui';

/*
 * «Mi plan» once Marcos delivered the plan (audit point 47): day 1 today or tomorrow, the week it is in, the one pause
 * (up to 14 days) and its end, and the notice when the end is near. Only what the server signed is shown
 * (src/lib/planRun.ts); every button asks the server. Presentational: «Mi plan» passes the view and the actions.
 */

export type PlanRunCardProps = {
  view: PlanRunView;
  tomorrow: boolean;
  busy: boolean;
  error: boolean;
  onPickTomorrow: (tomorrow: boolean) => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
};

export function PlanRunCard({ view, tomorrow, busy, error, onPickTomorrow, onStart, onPause, onResume }: PlanRunCardProps) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const date = (key: string | null) => (key ? formatDateLongInline(key, locale) : '');
  const strong = { color: c.text, fontSize: font.title, fontWeight: '600' as const };
  const body = { color: c.text, fontSize: font.body };
  const muted = { color: c.textMuted, fontSize: font.meta };
  const problem = error ? <ErrorNote text={t('myPlan.run.error')} /> : null;

  if (view.kind === 'start') {
    return (
      <Card style={{ gap: spacing.md, borderTopWidth: 4, borderTopColor: c.primary }}>
        <Text style={strong} accessibilityRole="header">{t('myPlan.run.startTitle')}</Text>
        <Text style={body}>{t('myPlan.run.startText')}</Text>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Chip label={t('myPlan.run.startToday')} selected={!tomorrow} onPress={() => onPickTomorrow(false)} />
          <Chip label={t('myPlan.run.startTomorrow')} selected={tomorrow} onPress={() => onPickTomorrow(true)} />
        </View>
        {problem}
        <Button title={t('myPlan.run.start')} icon="flag-outline" loading={busy} disabled={busy} onPress={onStart} />
      </Card>
    );
  }
  if (view.kind === 'upcoming') {
    return (
      <Card style={{ gap: spacing.sm }}>
        <Text style={strong} accessibilityRole="header">{t('myPlan.run.upcoming', { date: date(view.startDate) })}</Text>
        {view.endDate ? <Text style={muted}>{t('myPlan.run.endsOn', { date: date(view.endDate) })}</Text> : null}
      </Card>
    );
  }
  if (view.kind === 'running') {
    return (
      <Card style={{ gap: spacing.sm }}>
        <Text style={strong} accessibilityRole="header">{t('myPlan.run.week', { week: view.week, weeks: view.weeks })}</Text>
        {view.nearEnd ? (
          <Text style={{ ...body, fontWeight: '600' }} accessibilityRole="alert">
            {view.daysLeft === 0 ? t('myPlan.run.endsToday', { coach: BRAND.coachName }) : t('myPlan.run.nearEnd', { count: view.daysLeft, date: date(view.endDate), coach: BRAND.coachName })}
          </Text>
        ) : (
          <Text style={muted}>{t('myPlan.run.endsOn', { date: date(view.endDate) })}</Text>
        )}
        {problem}
        {view.canPause ? (
          <>
            <Text style={muted}>{t('myPlan.run.pauseHint')}</Text>
            <Button variant="secondary" title={t('myPlan.run.pause')} icon="pause-outline" loading={busy} disabled={busy} onPress={onPause} />
          </>
        ) : (
          <Text style={muted}>{t('myPlan.run.pauseUsed')}</Text>
        )}
      </Card>
    );
  }
  if (view.kind === 'paused') {
    return (
      <Card style={{ gap: spacing.sm }}>
        <Text style={strong} accessibilityRole="header">{t('myPlan.run.paused', { date: date(view.pausedOn) })}</Text>
        <Text style={body}>{t('myPlan.run.pausedWeek', { week: view.week, weeks: view.weeks })}</Text>
        <Text style={muted}>{t('myPlan.run.resumesBy', { date: date(view.resumesBy) })}</Text>
        {problem}
        <Button title={t('myPlan.run.resume')} icon="play-outline" loading={busy} disabled={busy} onPress={onResume} />
      </Card>
    );
  }
  return (
    <Card style={{ gap: spacing.sm }}>
      <Text style={strong} accessibilityRole="header">{t('myPlan.run.finishedTitle')}</Text>
      <Text style={body}>{view.endDate ? t('myPlan.run.finished', { date: date(view.endDate), coach: BRAND.coachName }) : t('myPlan.run.finishedNoDate', { coach: BRAND.coachName })}</Text>
      <AfterEnd />
    </Card>
  );
}

/**
 * L2-19: what stays and what ends with the plan. The ads line only when no other grant (a tool bought, another plan or reto
 * running, an old tier) keeps them off: the access union already left this plan out once it ended.
 */
function AfterEnd() {
  const { t } = useTranslation();
  const c = useColors();
  const { noAds } = useAccess();
  const muted = { color: c.textMuted, ...type.bodySmall };
  return (
    <>
      <Text style={muted}>{t('myPlan.run.afterEnd')}</Text>
      {noAds ? null : <Text style={muted}>{t('myPlan.run.afterEndAds')}</Text>}
    </>
  );
}
