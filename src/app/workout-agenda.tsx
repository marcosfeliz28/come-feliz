import { Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Text } from '../components/typography';
import { EdPanel, EdSubLoading, EdSubScreen } from '../components/edSubScreen';
import { Button, ErrorNote, SectionTitle, Small } from '../components/ui';
import { currentLocale } from '../i18n';
import { getActiveAppUserId, subscribeLinkedAccount } from '../lib/accountState';
import { addDays, fromDateKey, todayKey } from '../lib/dates';
import { readPersonalRoutinesForUi } from '../lib/personalRoutineUi';
import type { Routine } from '../lib/routines';
import { readSw15Agenda, writeSw15AgendaDay, type Agenda } from '../lib/sw15Agenda';
import { useAdvanced } from '../store/app';
import { ED_RADIUS, spacing, type, useColors } from '../theme';

const ns = 'areas.training.agenda.';
type Data = { owner: string | null; entries: Agenda; routines: Routine[] };

export default function WorkoutAgenda() {
  return useAdvanced() ? <AgendaContent /> : <Redirect href="/training" />;
}

function AgendaContent() {
  const { t } = useTranslation();
  const c = useColors();
  const now = todayKey();
  const [day, setDay] = useState(now);
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const seq = useRef(0);
  const saving = useRef(false);

  const load = useCallback(() => {
    const ticket = ++seq.current;
    setFailed(false);
    void (async () => {
      try {
        const owner = await getActiveAppUserId();
        const [entries, routines] = await Promise.all([owner ? readSw15Agenda(owner) : Promise.resolve({}), readPersonalRoutinesForUi()]);
        if (ticket === seq.current && await getActiveAppUserId() === owner) setData({ owner, entries, routines });
      } catch {
        if (ticket === seq.current) setFailed(true);
      }
    })();
  }, []);

  useFocusEffect(useCallback(() => {
    load();
    const unwatch = subscribeLinkedAccount(() => { setData(null); load(); });
    return () => { ++seq.current; unwatch(); };
  }, [load]));

  async function change(id: string | null) {
    const owner = data?.owner;
    if (!owner || saving.current || (id !== null && !data.routines.some((r) => r.id === id))) return;
    const ticket = seq.current;
    saving.current = true;
    setBusy(true);
    setFailed(false);
    try {
      const entries = await writeSw15AgendaDay(owner, day, id);
      if (ticket === seq.current) setData((current) => current?.owner === owner ? { ...current, entries } : current);
    } catch {
      if (ticket === seq.current) setFailed(true);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  if (!data && !failed) return <EdSubLoading fallback="/training" />;
  const days = Array.from({ length: 7 }, (_, i) => addDays(now, offset + i));
  const selected = data?.entries[day];
  const current = data?.routines.find((routine) => routine.id === selected);
  const titleFor = (value: string) => new Intl.DateTimeFormat(currentLocale(), { weekday: 'long', day: 'numeric', month: 'short' }).format(fromDateKey(value));
  const move = (delta: number) => {
    const next = offset + delta;
    setOffset(next);
    setDay(addDays(now, next));
  };

  return (
    <EdSubScreen fallback="/training" title={t(ns + 'title')} subtitle={t(ns + 'subtitle')}>
      {failed && <ErrorNote text={t('common.error')} retryLabel={t('common.retry')} onRetry={load} />}
      {data && !data.owner && <Small>{t(ns + 'localOnly')}</Small>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <Button title={t(ns + 'previous')} variant="secondary" onPress={() => move(-7)} disabled={offset <= -28 || busy} />
        <Button title={t(ns + 'next')} variant="secondary" onPress={() => move(7)} disabled={offset >= 56 || busy} />
      </View>
      <View style={{ gap: spacing.sm }}>
        {days.map((value) => {
          const planned = data?.entries[value];
          const routine = data?.routines.find((r) => r.id === planned);
          const label = (value === now ? t(ns + 'today') + ' · ' : '') + titleFor(value);
          return <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: value === day }}
            onPress={() => setDay(value)} style={{ minHeight: 52, borderColor: value === day ? c.edPeach : c.edBorder, borderWidth: value === day ? 2 : 1, borderRadius: ED_RADIUS.chip, padding: 12, backgroundColor: c.edCard }}>
            <Text style={{ color: c.text, ...type.bodyStrong }}>{value === day ? '✓ ' : ''}{label}</Text>
            <Small>{routine?.name ?? t(ns + (planned ? 'unavailable' : 'noRoutine'))}</Small>
          </Pressable>;
        })}
      </View>
      {data?.owner && <EdPanel>
        <SectionTitle>{t(ns + 'choose')}</SectionTitle>
        <Small>{titleFor(day)}</Small>
        {data.routines.length === 0 && <><Small>{t(ns + 'empty')}</Small><Button title={t(ns + 'create')} onPress={() => router.push('/routines')} /></>}
        {data.routines.map((r) => (
          <Button key={r.id} title={r.id === selected ? '✓ ' + r.name : r.name} variant={r.id === selected ? 'primary' : 'secondary'} disabled={busy} onPress={() => void change(r.id)} />
        ))}
        {!!selected && <Button title={t(ns + 'remove')} variant="secondary" disabled={busy} onPress={() => void change(null)} />}
        {day === now && current && <Button title={t(ns + 'start')} disabled={busy} onPress={() => router.push({ pathname: '/routine-run', params: { id: current.id } })} />}
      </EdPanel>}
    </EdSubScreen>
  );
}
