import { useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, View } from 'react-native';
import { Text } from '../components/typography';

import { Button, ErrorNote, Field, InfoNote, PageHeader, Screen, SwitchRow } from '../components/ui';
import { BRAND, FEATURES } from '../config';
import { currentLocale } from '../i18n';
import { getLinkedAccount } from '../lib/accountState';
import { ApiError } from '../lib/api';
import {
  askMicrophone,
  cancelChatRecording,
  CHAT_RECORDING,
  checkRecording,
  finishChatRecording,
  playChatAudio,
  reachedLimit,
  secondsElapsed,
  secondsLeft,
  startChatRecording,
  stopChatAudio,
  type MicAccess,
} from '../lib/chatAudio';
import { chatDeps as deps } from '../lib/chatDeps';
import { loadChat, markChatRead, sendChatAudio, sendChatText, startChat, type ChatMessage, type ChatSession } from '../lib/chatClient';
import { AUDIO_MAX_SECONDS, TEXT_MAX_CHARS } from '../lib/chatPayload';
import { checkInDisplayText } from '../lib/checkin';
import { registerChatPush } from '../lib/chatPush';
import { kvGet, kvSet } from '../db/repo';
import { turnOffPushPref } from '../lib/pushPrefs';
import { radius, spacing, useColors, font } from '../theme';

/*
 * Chat with the coach (docs/CENTRAL_COACH.md, batch C3). End-to-end encrypted: only this phone and Marcos's program
 * can read it. Needs a linked account (the history belongs to the account) and FEATURES.chat. Text and voice notes
 * (up to 2 minutes; recording stops at 110 s). The microphone is asked for only when the person taps «Grabar audio».
 * The notifications for a reply are off until the person turns their switch on (SwitchRow). On the web there is no
 * microphone or notification here: voice notes are heard in the phone app.
 */

const POLL_MS = 15_000;
const TALL = { minHeight: 48 } as const;

type AudioNote = 'error' | 'empty' | 'too_long' | 'too_big' | null;

export default function ChatScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const [state, setState] = useState<'loading' | 'no_account' | 'off' | 'ready' | 'error'>('loading');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const session = useRef<ChatSession | null>(null);

  // Voice notes.
  const recorder = useAudioRecorder(CHAT_RECORDING);
  const recState = useAudioRecorderState(recorder, 250);
  const [recording, setRecording] = useState(false);
  const recordingRef = useRef(false);
  const stopping = useRef(false);
  const elapsedRef = useRef(0);
  const [micAccess, setMicAccess] = useState<MicAccess | null>(null);
  const [audioNote, setAudioNote] = useState<AudioNote>(null);
  const [playingSeq, setPlayingSeq] = useState<number | null>(null);
  // The notification switch: off by default, read from the saved value when the screen opens.
  const [chatPush, setChatPush] = useState(false);
  const [pushNote, setPushNote] = useState<'denied' | 'failed' | null>(null);
  // False once the screen is gone: a send that ends after that must not update its state.
  const mounted = useRef(true);
  const isWeb = Platform.OS === 'web';

  const refresh = useCallback(async () => {
    try {
      if (!(await getLinkedAccount())) return setState('no_account');
      session.current ??= await startChat(deps);
      const all = await loadChat(deps, session.current);
      setMessages(all);
      setState('ready');
      await markChatRead(deps, all).catch(() => {});
    } catch (e) {
      setState(e instanceof ApiError && (e.code === 'not_enabled' || e.code === 'not_configured') ? 'off' : 'error');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
      const timer = setInterval(() => void refresh(), POLL_MS);
      return () => {
        clearInterval(timer);
        // Leaving the chat: a clip stops and a recording still running is thrown away, never left going.
        stopChatAudio();
        if (recordingRef.current) {
          recordingRef.current = false;
          setRecording(false);
          void cancelChatRecording(recorder);
        }
      };
    }, [refresh, recorder]),
  );

  useEffect(() => {
    mounted.current = true;
    kvGet<unknown>('chatPush')
      .then((v) => {
        if (mounted.current) setChatPush(v === true);
      })
      .catch(() => {});
    return () => {
      mounted.current = false;
    };
  }, []);

  // Turning the switch on asks for permission and registers the token; turning it off applies the rule in pushPrefs.ts.
  const toggleChatPush = async (on: boolean) => {
    setPushNote(null);
    if (!on) {
      setChatPush(false);
      try {
        await turnOffPushPref('chat');
      } catch {
        setPushNote('failed');
      }
      return;
    }
    const result = await registerChatPush(locale);
    if (result === 'on') {
      await kvSet('chatPush', true);
      setChatPush(true);
      return;
    }
    setChatPush(false);
    setPushNote(result === 'denied' ? 'denied' : 'failed');
  };

  useEffect(() => {
    elapsedRef.current = recState.durationMillis;
  }, [recState.durationMillis]);

  // Leaving the screen: stop any clip and throw away a recording that is still running.
  useEffect(
    () => () => {
      stopChatAudio();
      if (recordingRef.current) void cancelChatRecording(recorder);
    },
    [recorder],
  );

  const stopAndSend = useCallback(async () => {
    if (!recordingRef.current || stopping.current) return;
    stopping.current = true;
    recordingRef.current = false;
    setRecording(false);
    setSending(true);
    setAudioNote(null);
    let note: AudioNote = null;
    try {
      const seconds = Math.min(AUDIO_MAX_SECONDS, Math.round(elapsedRef.current / 1000));
      const bytes = await finishChatRecording(recorder);
      if (bytes === 'too_big') {
        note = 'too_big';
        return;
      }
      const problem = checkRecording(seconds, bytes.length);
      if (problem !== 'ok') {
        note = problem;
        return;
      }
      if (!session.current) {
        note = 'error';
        return;
      }
      await sendChatAudio(deps, session.current, { type: 'audio/mp4', seconds, bytes });
      if (mounted.current) await refresh();
    } catch {
      note = 'error';
    } finally {
      stopping.current = false;
      if (mounted.current) {
        setSending(false);
        if (note) setAudioNote(note);
      }
    }
  }, [recorder, refresh]);

  // The limit (110 s): the recording stops and is sent by itself. Deferred one tick, so the effect itself sets no state.
  useEffect(() => {
    if (!recording || !reachedLimit(recState.durationMillis)) return;
    const timer = setTimeout(() => void stopAndSend(), 0);
    return () => clearTimeout(timer);
  }, [recording, recState.durationMillis, stopAndSend]);

  const startRecording = async () => {
    if (recordingRef.current || sending) return;
    setAudioNote(null);
    const access = await askMicrophone().catch((): MicAccess => 'denied');
    setMicAccess(access === 'granted' ? null : access);
    if (access !== 'granted') return;
    try {
      await startChatRecording(recorder);
      recordingRef.current = true;
      setRecording(true);
    } catch {
      setAudioNote('error');
    }
  };

  const cancelRecording = async () => {
    if (!recordingRef.current) return;
    recordingRef.current = false;
    setRecording(false);
    await cancelChatRecording(recorder);
  };

  const listen = async (m: ChatMessage) => {
    if (!m.audio) return;
    if (playingSeq === m.seq) return stopChatAudio();
    setAudioNote(null);
    setPlayingSeq(m.seq);
    try {
      await playChatAudio(m.audio, () => setPlayingSeq((cur) => (cur === m.seq ? null : cur)));
    } catch {
      setPlayingSeq(null);
      setAudioNote('error');
    }
  };

  if (!FEATURES.chat) return null;

  const send = async () => {
    if (!session.current || !text.trim()) return;
    setSending(true);
    setSendError(false);
    try {
      await sendChatText(deps, session.current, text);
      setText('');
      await refresh();
    } catch {
      setSendError(true);
    } finally {
      setSending(false);
    }
  };

  const time = (ms: number) => new Date(ms).toLocaleString(locale === 'en' ? 'en-US' : 'es-DO', { dateStyle: 'short', timeStyle: 'short' });
  const audioNoteText: Record<Exclude<AudioNote, null>, string> = {
    error: t('chat.audioError'),
    empty: t('chat.audioEmpty'),
    too_long: t('chat.audioTooLong'),
    too_big: t('chat.audioTooBig'),
  };

  return (
    <Screen>
      <PageHeader title={t('chat.title', { coach: BRAND.coachName })} subtitle={t('chat.subtitle')} />
      <InfoNote icon="lock-closed-outline" text={t('chat.private', { coach: BRAND.coachName })} />

      {state === 'no_account' && (
        <>
          <InfoNote text={t('chat.needAccount')} />
          <Button title={t('chat.goToSettings')} icon="person-circle-outline" onPress={() => router.push('/settings')} />
        </>
      )}
      {state === 'off' && <InfoNote text={t('chat.off')} />}
      {state === 'error' && <ErrorNote text={t('chat.error')} onRetry={() => void refresh()} retryLabel={t('common.retry')} />}

      {state === 'ready' && (
        <>
          {!isWeb && (
            <>
              <SwitchRow
                icon="notifications-outline"
                title={t('chat.pushLabel', { coach: BRAND.coachName })}
                subtitle={t('chat.pushHint')}
                value={chatPush}
                onValueChange={(on) => void toggleChatPush(on)}
              />
              {pushNote === 'denied' && (
                <>
                  <InfoNote text={t('chat.pushDenied')} />
                  <Button title={t('chat.openSettings')} icon="settings-outline" variant="secondary" onPress={() => void Linking.openSettings()} style={TALL} />
                </>
              )}
              {pushNote === 'failed' && <ErrorNote text={t('chat.pushFailed')} />}
            </>
          )}
          {messages.length === 0 && <InfoNote text={t('chat.empty', { coach: BRAND.coachName })} />}
          <View style={{ gap: spacing.sm }} accessibilityRole="list">
            {messages.map((m) => {
              const mine = m.sender === 'client';
              // A weekly check-in shows its readable lines; the data line is for Marcos's program.
              const shown = m.text !== undefined ? checkInDisplayText(m.text) : undefined;
              const hasAudio = m.ok && m.audio !== undefined;
              const audioSeconds = Math.round(m.audio?.seconds ?? 0);
              const label = `${mine ? t('chat.you') : BRAND.coachName}: ${m.ok ? (shown ?? t('chat.audio', { seconds: audioSeconds })) : t('chat.unreadable')}`;
              return (
                <View
                  key={m.seq}
                  // A bubble with a button inside is not one accessible element: the button must stay reachable.
                  accessible={!hasAudio}
                  accessibilityLabel={hasAudio ? undefined : label}
                  style={{
                    alignSelf: mine ? 'flex-end' : 'flex-start',
                    maxWidth: '88%',
                    padding: spacing.lg,
                    borderRadius: radius.xl,
                    borderBottomRightRadius: mine ? radius.sm : radius.xl,
                    borderBottomLeftRadius: mine ? radius.xl : radius.sm,
                    backgroundColor: mine ? c.primarySoft : c.surface,
                    borderWidth: 1,
                    borderColor: c.border,
                    gap: 2,
                  }}
                >
                  <Text style={{ color: c.text, fontSize: font.body }} accessibilityLabel={hasAudio ? label : undefined}>
                    {!m.ok
                      ? t('chat.unreadable')
                      : hasAudio && isWeb
                        ? t('chat.audioOnPhone', { seconds: audioSeconds })
                        : shown !== undefined
                          ? shown
                          : t('chat.audio', { seconds: audioSeconds })}
                  </Text>
                  {hasAudio && m.audio && !isWeb && (
                    <Button
                      title={playingSeq === m.seq ? t('chat.stopListen') : t('chat.listen', { seconds: Math.round(m.audio.seconds) })}
                      icon={playingSeq === m.seq ? 'stop-outline' : 'play-outline'}
                      accessibilityLabel={playingSeq === m.seq ? t('chat.stopListen') : t('chat.listen', { seconds: Math.round(m.audio.seconds) })}
                      variant="secondary"
                      small
                      style={TALL}
                      onPress={() => void listen(m)}
                    />
                  )}
                  <Text style={{ color: c.textMuted, fontSize: font.small }}>{`${mine ? t('chat.you') : BRAND.coachName} · ${time(m.createdAt)}`}</Text>
                </View>
              );
            })}
          </View>
          <Button title={t('checkin.open')} icon="clipboard-outline" variant="secondary" onPress={() => router.push('/checkin')} />
          <Field label={t('chat.write')} value={text} onChangeText={setText} multiline maxLength={TEXT_MAX_CHARS} />
          {sendError && <ErrorNote text={t('chat.sendError')} />}
          <Button title={t('chat.send')} icon="send-outline" onPress={send} loading={sending} disabled={!text.trim() || recording} style={TALL} />

          {!isWeb && (
            <>
            {recording ? (
              <View style={{ gap: spacing.sm }}>
                <Text accessibilityLiveRegion="polite" style={{ color: c.text, fontSize: font.body }}>
                  {t('chat.recording', { seconds: secondsElapsed(recState.durationMillis), left: secondsLeft(recState.durationMillis) })}
                </Text>
                <Button title={t('chat.stopSend')} icon="stop-circle-outline" onPress={() => void stopAndSend()} style={TALL} />
                <Button title={t('chat.cancelRecording')} icon="close-outline" variant="ghost" onPress={() => void cancelRecording()} style={TALL} />
              </View>
            ) : (
              <Button
                title={t('chat.recordAudio')}
                icon="mic-outline"
                variant="secondary"
                onPress={() => void startRecording()}
                loading={sending}
                disabled={sending}
                style={TALL}
              />
          )}
          {micAccess === 'denied' && <InfoNote text={t('chat.micDenied')} />}
          {micAccess === 'blocked' && (
            <>
              <InfoNote text={t('chat.micBlocked')} />
              <Button title={t('chat.openSettings')} icon="settings-outline" variant="secondary" onPress={() => void Linking.openSettings()} style={TALL} />
            </>
          )}
          {audioNote && <ErrorNote text={audioNoteText[audioNote]} />}
            </>
          )}

          <Button
            title={t('chat.whatsapp')}
            icon="logo-whatsapp"
            variant="ghost"
            small
            style={TALL}
            onPress={() => void Linking.openURL(`https://wa.me/${BRAND.whatsappNumber.replace(/\D/g, '')}`)}
          />
        </>
      )}
    </Screen>
  );
}
