import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Modal, ScrollView } from 'react-native';

import { clearDailyHistory } from '../db/dailyHistory';
import { useTranslation } from 'react-i18next';
import { getAccountTransitionVersion, isAccountTransitioning, subscribeAccountTransition } from '../lib/accountState';
import { getWorkoutJournalOwner } from '../lib/workoutJournalOwner';
import { useApp } from '../store/app';
import { spacing, useColors } from '../theme';
import { Button, Divider, ListRow, Small } from './ui';

export function DailyHistoryControl() {
  const { t } = useTranslation();
  const c = useColors();
  const title = t('dailyHistory.title');
  const [pending, setPending] = useState<{ owner: string; version: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const active = useRef(false);
  const writing = useRef(false);
  const sequence = useRef(0);
  const cancel = useCallback(() => {
    sequence.current++;
    if (!writing.current) setPending(null);
  }, []);
  useFocusEffect(useCallback(() => {
    active.current = true;
    const sub = AppState.addEventListener('change', state => { if (state !== 'active') cancel(); });
    const unsubscribe = subscribeAccountTransition(cancel);
    return () => {
      active.current = false;
      cancel();
      sub.remove();
      unsubscribe();
    };
  }, [cancel]));

  useEffect(() => {
    if (!pending) return;
    const token = sequence.current;
    const timer = setTimeout(async () => {
      if (!active.current || token !== sequence.current || writing.current) return;
      if (AppState.currentState !== 'active' || pending.version !== getAccountTransitionVersion() || isAccountTransitioning()) {
        cancel();
        return;
      }
      writing.current = true;
      setBusy(true);
      let erased = false;
      try {
        await clearDailyHistory(pending.owner);
        erased = true;
        await useApp.getState().load();
        useApp.getState().touchData();
        Alert.alert(t('dailyHistory.done'));
      } catch {
        Alert.alert(erased
          ? (t('dailyHistory.refresh'))
          : (t('dailyHistory.failed')));
      } finally {
        writing.current = false;
        setBusy(false);
        setPending(null);
      }
    }, 10000);
    return () => clearTimeout(timer);
  }, [pending, cancel, t]);

  const confirm = async () => {
    const token = ++sequence.current;
    const version = getAccountTransitionVersion();
    const owner = await getWorkoutJournalOwner().catch(() => null);
    if (!active.current || token !== sequence.current) return;
    if (!owner || isAccountTransitioning() || version !== getAccountTransitionVersion()) {
      Alert.alert(t('dailyHistory.identity'));
      return;
    }
    Alert.alert(title, t('dailyHistory.confirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: title, style: 'destructive', onPress: () => {
        if (active.current && sequence.current === token) setPending({ owner, version });
      } },
    ]);
  };

  return (
    <>
      <ListRow icon="calendar-outline" title={title} onPress={confirm}
        subtitle={t('dailyHistory.hint')} />
      <Divider />
      {pending && (
        <Modal visible onRequestClose={cancel}>
          <ScrollView style={{ backgroundColor: c.background }}
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.md }}>
            <Small>{busy ? (t('dailyHistory.busy')) : (t('dailyHistory.pending'))}</Small>
            <Button title={t('common.undo')} disabled={busy} onPress={cancel} />
          </ScrollView>
        </Modal>
      )}
    </>
  );
}
