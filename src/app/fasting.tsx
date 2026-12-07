import { Ionicons } from '@expo/vector-icons';
import { Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet, View } from 'react-native';
import { Text } from '../components/typography';

import { ProgressRing } from '../components/charts';
import { HIGGSFIELD_OBJECTS } from '../components/approvedObjects';
import { Button, Card, Chip, ErrorNote, IconButton, LeadCell, Loading, PageHeader, Screen, SectionTitle, Small } from '../components/ui';
import { deleteFast, endFast, getActiveFast, kvGet, kvSet, listFasts, previousFastEnd, setFastStart, startFast } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey, toDateKey } from '../lib/dates';
import { loadKeepingData, runGuarded } from '../lib/loadGuard';
import {
  clampStart,
  FASTING_HOURS,
  FASTING_NOTICE_VERSION,
  FASTING_PRESETS,
  fastStatus,
  sanitizeFastingHours,
  splitDuration,
  windowLabel,
  type Fast,
} from '../lib/fasting';
import { formatDateLong, formatTime } from '../lib/format';
import { ensurePermission } from '../lib/notifications';
import { useNow } from '../lib/useNow';
import { useApp } from '../store/app';
import { font, radius, spacing, typeSize, useColors } from '../theme';

/**
 * «Ayuno» (Avanzado, improvement 11): a timer for the fasting window the person picks (14:10, 16:8,
 * 18:6 or their own hours). It only counts time; the calorie goals don't change. A health notice is
 * shown, and must be accepted, before the first fast. The end of a running fast is a notification
 * (planned with the reminders in src/lib/notifications.ts).
 */

const HALF_HOUR = 30 * 60 * 1000;

export default function FastingScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const touchData = useApp((s) => s.touchData);
  const [hours, setHours] = useState<number | null>(null);
  const [noticeOk, setNoticeOk] = useState(false);
  const [active, setActive] = useState<Fast | null>(null);
  const [history, setHistory] = useState<Fast[]>([]);
  const [busy, setBusy] = useState(false);
  /** A save failed (database full or unavailable): say so instead of leaving the screen as if it worked. */
  const [saveError, setSaveError] = useState(false);
  const guarded = (task: () => Promise<void>) => runGuarded(task, setSaveError);
  /** «Otras horas» chosen: the − and + buttons stay even when they land on 14, 16 or 18. */
  const [customMode, setCustomMode] = useState(false);

  /** Reading the fast failed: say so, keep what is on screen and offer to try again. */
  const [loadError, setLoadError] = useState(false);
  const reload = useCallback(
    () =>
      loadKeepingData(
        () => Promise.all([kvGet<unknown>('fastingHours'), kvGet<unknown>('fastingNotice'), getActiveFast(), listFasts(8)]),
        ([h, notice, a, list]) => {
          const chosen = sanitizeFastingHours(h);
          setHours(chosen);
          setCustomMode(!(FASTING_PRESETS as readonly number[]).includes(chosen));
          setNoticeOk(notice === FASTING_NOTICE_VERSION);
          setActive(a);
          setHistory(list.filter((f) => f.endedAt !== null).slice(0, 7));
        },
        setLoadError,
      ),
    [],
  );
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  // The clock moves every 30 seconds while a fast is running (no animation).
  const now = useNow(30000, !!active, active?.startedAt);

  if (hours === null) {
    return loadError ? (
      <Screen>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={() => void reload()} />
      </Screen>
    ) : (
      <Loading />
    );
  }

  const duration = (ms: number) => {
    const { hours: h, minutes: m } = splitDuration(ms);
    return t('fasting.duration', { h, m });
  };
  const clock = (ms: number) => {
    const d = new Date(ms);
    const time = formatTime(d.getHours(), d.getMinutes());
    const day = toDateKey(d);
    return day === todayKey() ? time : t('fasting.dayAndTime', { day: formatDateLong(day, locale), time });
  };

  const choose = (h: number) =>
    guarded(async () => {
      await kvSet('fastingHours', h);
      setHours(h);
    });

  const acceptNotice = () =>
    guarded(async () => {
      await kvSet('fastingNotice', FASTING_NOTICE_VERSION);
      setNoticeOk(true);
    });

  const start = async () => {
    if (busy) return;
    setBusy(true);
    let started = false;
    try {
      // The fast starts right away, whatever happens with the permission question.
      started = await guarded(async () => {
        await startFast(hours, Date.now());
        await reload();
      });
    } finally {
      setBusy(false);
    }
    if (!started) return;
    // Then the notification at the end: asked once; planned with the reminders once it's answered.
    await ensurePermission().catch(() => false);
    touchData();
  };

  const finish = (fast: Fast) =>
    guarded(async () => {
      await endFast(fast.id, Date.now());
      touchData();
      await reload();
    });

  const confirmFinish = (fast: Fast) => {
    if (fastStatus(fast, Date.now()).reached) {
      finish(fast);
      return;
    }
    Alert.alert(t('fasting.endEarlyConfirm'), t('fasting.endEarlyHint'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('fasting.end'), onPress: () => finish(fast) },
    ]);
  };

  const moveStart = async (fast: Fast, delta: number) => {
    await guarded(async () => {
      const next = clampStart(fast.startedAt + delta, Date.now(), await previousFastEnd(fast.startedAt));
      if (next === fast.startedAt) return;
      await setFastStart(fast.id, next);
      touchData();
      await reload();
    });
  };

  const remove = (fast: Fast) =>
    Alert.alert(t('fasting.deleteConfirm'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await guarded(async () => {
            await deleteFast(fast.id);
            await reload();
          });
        },
      },
    ]);

  const status = active ? fastStatus(active, now) : null;

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t('fasting.eyebrow')} title={t('fasting.title')} subtitle={t('fasting.subtitle')} />
      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={() => void reload()} />}
      {saveError && <ErrorNote text={t('fasting.saveError')} />}

      {!noticeOk && (
        <Card style={{ gap: spacing.md, borderWidth: 1, borderColor: c.warning }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <LeadCell image={HIGGSFIELD_OBJECTS.healthNotice}>
              <Ionicons name="medkit-outline" size={22} color={c.warningText} accessibilityElementsHidden importantForAccessibility="no" />
            </LeadCell>
            <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '700', flexShrink: 1 }}>
              {t('fasting.noticeTitle')}
            </Text>
          </View>
          <Text style={{ color: c.text, fontSize: font.body }}>{t('fasting.notice')}</Text>
          <Button title={t('fasting.noticeAccept')} icon="checkmark" onPress={acceptNotice} />
        </Card>
      )}

      {active && status ? (
        <View
          accessible
          accessibilityLabel={
            status.reached
              ? t('fasting.reached', { count: active.targetHours })
              : `${t('fasting.running')}: ${duration(status.elapsedMs)}. ${t('fasting.remaining', { time: duration(status.remainingMs) })}`
          }
          style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md }}
        >
          <ProgressRing progress={status.progress} size={220} stroke={14} color={status.reached ? c.success : c.primary}>
            <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '700' }}>{t('fasting.running')}</Text>
            <Text style={{ color: c.text, fontSize: typeSize('numLg'), fontWeight: '700', fontVariant: ['tabular-nums'] }}>
              {duration(status.elapsedMs)}
            </Text>
            <Text style={{ color: c.textMuted, fontSize: font.small }}>{windowLabel(active.targetHours)}</Text>
          </ProgressRing>
          <Text style={{ color: status.reached ? c.success : c.text, fontSize: font.large, fontWeight: '700', textAlign: 'center' }}>
            {status.reached ? t('fasting.reached', { count: active.targetHours }) : t('fasting.remaining', { time: duration(status.remainingMs) })}
          </Text>
          <Small style={{ textAlign: 'center' }}>
            {`${t('fasting.startedAt', { time: clock(active.startedAt) })} · ${t('fasting.endsAt', { time: clock(status.endsAt) })}`}
          </Small>
        </View>
      ) : null}

      {active ? (
        <View style={{ gap: spacing.md }}>
          <Button title={t('fasting.end')} icon="restaurant-outline" onPress={() => confirmFinish(active)} />
          <Card style={{ gap: spacing.sm }}>
            <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{t('fasting.changeStart')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              <Button title={t('fasting.earlier')} icon="remove" variant="secondary" small onPress={() => moveStart(active, -HALF_HOUR)} style={{ flexGrow: 1 }} />
              <Button title={t('fasting.later')} icon="add" variant="secondary" small onPress={() => moveStart(active, HALF_HOUR)} style={{ flexGrow: 1 }} />
            </View>
          </Card>
        </View>
      ) : (
        <View style={{ gap: spacing.md }}>
          <SectionTitle>{t('fasting.plan')}</SectionTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {FASTING_PRESETS.map((h) => (
              <Chip
                key={h}
                tone="strong"
                label={windowLabel(h)}
                selected={!customMode && hours === h}
                onPress={() => {
                  setCustomMode(false);
                  choose(h);
                }}
              />
            ))}
            <Chip tone="strong" label={t('fasting.custom')} selected={customMode} onPress={() => setCustomMode(true)} />
          </View>
          {customMode && (
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <IconButton icon="remove-circle-outline" label={t('fasting.lessHours')} onPress={() => choose(Math.max(FASTING_HOURS.min, hours - 1))} disabled={hours <= FASTING_HOURS.min} />
              <Text style={{ flex: 1, textAlign: 'center', color: c.text, fontSize: font.large, fontWeight: '700' }}>{windowLabel(hours)}</Text>
              <IconButton icon="add-circle-outline" label={t('fasting.moreHours')} onPress={() => choose(Math.min(FASTING_HOURS.max, hours + 1))} disabled={hours >= FASTING_HOURS.max} />
            </Card>
          )}
          <Small>{t('fasting.planHint', { fast: hours, eat: 24 - hours })}</Small>
          <Button title={t('fasting.start')} icon="play" onPress={start} loading={busy} disabled={!noticeOk} />
          <Small>{noticeOk ? t('fasting.startHint') : t('fasting.acceptFirst')}</Small>
        </View>
      )}

      <Small>{t('fasting.calories')}</Small>

      <SectionTitle>{t('fasting.history')}</SectionTitle>
      {history.length === 0 ? (
        <Small>{t('fasting.historyEmpty')}</Small>
      ) : (
        <Card style={{ paddingVertical: spacing.xs }}>
          {history.map((f, i) => {
            const s = fastStatus(f, now);
            return (
              <View
                key={f.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.md,
                  minHeight: 56,
                  borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
                  borderTopColor: c.border,
                }}
              >
                <View
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={{ width: 36, height: 36, borderRadius: radius.md, backgroundColor: s.reached ? c.success : c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ionicons name={s.reached ? 'checkmark' : 'time-outline'} size={20} color={s.reached ? c.onPrimary : c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
                </View>
                <View
                  accessible
                  accessibilityLabel={`${clock(f.startedAt)}. ${t('fasting.historyItem', { duration: duration(s.elapsedMs), hours: f.targetHours })}`}
                  style={{ flex: 1, minWidth: 0 }}
                >
                  <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{clock(f.startedAt)}</Text>
                  <Text style={{ color: c.textMuted, fontSize: font.small }}>{t('fasting.historyItem', { duration: duration(s.elapsedMs), hours: f.targetHours })}</Text>
                </View>
                <IconButton icon="trash-outline" label={t('fasting.deleteA11y', { time: clock(f.startedAt) })} color={c.textMuted} onPress={() => remove(f)} />
              </View>
            );
          })}
        </Card>
      )}
    </Screen>
  );
}
