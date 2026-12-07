import { useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform } from 'react-native';

import { ChatUnavailable } from '../components/chatUnavailable';
import { ChatView, type ChatAudioNote, type ChatPdfNote, type ChatViewState } from '../components/chatView';
import { BRAND, FEATURES } from '../config';
import { currentLocale } from '../i18n';
import { getLinkedAccount, subscribeLinkedAccount } from '../lib/accountState';
import { servicesDestination } from '../lib/coachRoutes';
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
import { clearChatPdfCache, saveChatPdf, viewChatPdf } from '../lib/chatFiles';
import { fetchChatPdf, loadNewChat, loadOlderChat, loadRecentChat, markChatRead, mergeChat, sendChatAudio, prepareChatText, sendPendingChatText, startChat, type PendingChatText, type ChatMessage, type ChatSession } from '../lib/chatClient';
import { AUDIO_MAX_SECONDS } from '../lib/chatPayload';
import { registerChatPush } from '../lib/chatPush';
import { kvGet, kvSet } from '../db/repo';
import { turnOffPushPref } from '../lib/pushPrefs';

/*
 * Chat with the coach (docs/CENTRAL_COACH.md, batch C3). End-to-end encrypted: only this phone and Marcos's program
 * can read it. Needs a linked account (the history belongs to the account) and FEATURES.chat. Text and voice notes
 * (up to 2 minutes; recording stops at 110 s). The microphone is asked for only when the person taps «Grabar audio».
 * The notifications for a reply are off until the person turns their switch on (SwitchRow). On the web there is no
 * microphone or notification here: voice notes are heard in the phone app.
 */

const POLL_MS = 15_000;

type AudioNote = ChatAudioNote;

/**
 * With FEATURES.chat off, /chat is the «Chat no disponible» status screen (no polling, no account, no conversation).
 * «Volver a Servicios» uses the same destination as «Ver servicios» on the Coach tab (servicesDestination).
 */
export default function ChatRoute() {
  return FEATURES.chat ? <ChatScreen /> : <ChatOff />;
}

function ChatOff() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ChatUnavailable onServices={() => router.replace(servicesDestination(FEATURES))} />
    </>
  );
}

function ChatScreen() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const [state, setState] = useState<ChatViewState>('loading');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  // The chat opens with the most recent window; each poll asks only for what is after the newest seq shown; older history on demand.
  const loaded = useRef<ChatMessage[]>([]);
  const [hasOlder, setHasOlder] = useState(false);
  // True while the chat screen has the focus: a PDF that finishes downloading after the person left is not opened.
  const focused = useRef(false);
  const [text, setText] = useState('');
  const pendingText = useRef<PendingChatText | null>(null);
  const textBusy = useRef<object | null>(null);
  const chatEpoch = useRef(0);
  const chatOwner = useRef<string | null>(null);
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
  const [pdfBusySeq, setPdfBusySeq] = useState<number | null>(null);
  const [pdfNote, setPdfNote] = useState<ChatPdfNote>(null);
  // The notification switch: off by default, read from the saved value when the screen opens.
  const [chatPush, setChatPush] = useState(false);
  const [pushNote, setPushNote] = useState<'denied' | 'failed' | null>(null);
  // False once the screen is gone: a send that ends after that must not update its state.
  const mounted = useRef(true);
  const isWeb = Platform.OS === 'web';

  const refresh = useCallback(async () => {
    const epoch = chatEpoch.current;
    const isCurrent = () => mounted.current && chatEpoch.current === epoch;
    try {
      const owner = (await getLinkedAccount())?.appUserId;
      if (!isCurrent()) return;
      if (!owner) return setState('no_account');
      chatOwner.current = owner;
      const activeSession = session.current ?? await startChat(deps);
      if ((await getLinkedAccount())?.appUserId !== owner || !isCurrent() || chatOwner.current !== owner) return;
      session.current = activeSession;
      let all: ChatMessage[];
      let older: boolean | undefined;
      if (loaded.current.length === 0) {
        const recent = await loadRecentChat(deps, session.current);
        all = mergeChat(loaded.current, recent.messages);
        if (loaded.current.length === 0) older = recent.hasOlder;
      } else {
        const fresh = await loadNewChat(deps, session.current, loaded.current[loaded.current.length - 1]!.seq);
        all = fresh.length ? mergeChat(loaded.current, fresh) : loaded.current;
      }
      if ((await getLinkedAccount())?.appUserId !== owner || !isCurrent() || chatOwner.current !== owner) return;
      if (older !== undefined) setHasOlder(older);
      loaded.current = all;
      setMessages(all);
      setState('ready');
      await markChatRead(deps, all).catch(() => {});
    } catch (e) {
      if (!isCurrent()) return;
      if (e instanceof ApiError && e.code === 'plan_required') return setState('plan_required');
      setState(e instanceof ApiError && (e.code === 'not_enabled' || e.code === 'not_configured') ? 'off' : 'error');
    }
  }, []);

  const loadOlder = async () => {
    if (!session.current || loaded.current.length === 0) return;
    const epoch = chatEpoch.current;
    try {
      const older = await loadOlderChat(deps, session.current, loaded.current[0]!.seq);
      if (!mounted.current || chatEpoch.current !== epoch) return;
      loaded.current = mergeChat(older.messages, loaded.current);
      setMessages(loaded.current);
      setHasOlder(older.hasOlder);
    } catch {
      // The button stays: the person can try again.
    }
  };

  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      void refresh();
      const timer = setInterval(() => void refresh(), POLL_MS);
      return () => {
        focused.current = false;
        clearInterval(timer);
        // Leaving the chat: a clip stops and a recording still running is thrown away, never left going.
        stopChatAudio();
        clearChatPdfCache();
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

  useEffect(() => subscribeLinkedAccount((account) => {
    if (chatOwner.current === account?.appUserId) return;
    chatEpoch.current++;
    chatOwner.current = null;
    session.current = null;
    pendingText.current = null;
    textBusy.current = null;
    loaded.current = [];
    setMessages([]);
    setHasOlder(false);
    setText('');
    setSendError(false);
    setSending(false);
    setState(account ? 'loading' : 'no_account');
  }), []);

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

  // «Ver» and «Guardar» on a PDF: download its parts, open and check them, then hand the file to the system.
  const pdfAction = async (m: ChatMessage, action: 'view' | 'save') => {
    if (!m.pdf || !session.current || pdfBusySeq !== null) return;
    setPdfNote(null);
    setPdfBusySeq(m.seq);
    try {
      const bytes = await fetchChatPdf(deps, session.current, m.id, m.pdf);
      // Left the chat while it downloaded: nothing is written or opened (the decrypted copy is made only when it can be shown).
      if (!focused.current) return;
      const title = t('chat.pdfTitle');
      const done = action === 'view' ? await viewChatPdf(m.pdf.name, bytes, title) : await saveChatPdf(m.pdf.name, bytes, title);
      if (mounted.current) setPdfNote(done === 'unavailable' ? 'unavailable' : action === 'save' && done === 'ok' && Platform.OS === 'android' ? 'saved' : null);
    } catch {
      if (mounted.current) setPdfNote('error');
    } finally {
      if (mounted.current) setPdfBusySeq(null);
    }
  };

  const send = async () => {
    const activeSession = session.current;
    const owner = chatOwner.current;
    if (!activeSession || !owner || !text.trim() || textBusy.current) return;
    const operation = {};
    textBusy.current = operation;
    const stillCurrent = () => mounted.current && textBusy.current === operation && chatOwner.current === owner;
    setSending(true);
    setSendError(false);
    try {
      if ((await getLinkedAccount())?.appUserId !== owner || !stillCurrent()) return;
      const pending = pendingText.current ?? prepareChatText(deps, activeSession, text, owner);
      pendingText.current = pending;
      await sendPendingChatText(deps, pending);
      if (!stillCurrent()) return;
      pendingText.current = null;
      setText('');
      await refresh();
    } catch {
      if (stillCurrent()) setSendError(true);
    } finally {
      if (stillCurrent()) {
        textBusy.current = null;
        setSending(false);
      }
    }
  };

  return (
    <ChatView
      state={state}
      messages={messages}
      locale={locale}
      text={text}
      onChangeText={(value) => {
        if (textBusy.current || value === text) return;
        pendingText.current = null;
        setSendError(false);
        setText(value);
      }}
      sending={sending}
      sendError={sendError}
      canRecord={!isWeb}
      canNotify={!isWeb}
      recording={recording}
      recordingLine={t('chat.recording', { seconds: secondsElapsed(recState.durationMillis), left: secondsLeft(recState.durationMillis) })}
      micAccess={micAccess}
      audioNote={audioNote}
      playingSeq={playingSeq}
      pdfBusySeq={pdfBusySeq}
      pdfNote={pdfNote}
      chatPush={chatPush}
      pushNote={pushNote}
      onSend={() => void send()}
      onRetryLoad={() => void refresh()}
      onGoSettings={() => router.push('/settings')}
      onWhatsApp={() => void Linking.openURL(`https://wa.me/${BRAND.whatsappNumber.replace(/\D/g, '')}`)}
      onCheckin={() => router.push({ pathname: '/checkin', params: { from: 'chat' } })}
      onTogglePush={(on) => void toggleChatPush(on)}
      onRecord={() => void startRecording()}
      onStopSend={() => void stopAndSend()}
      onCancelRecording={() => void cancelRecording()}
      onListen={(m) => void listen(m)}
      onViewPdf={(m) => void pdfAction(m, 'view')}
      onSavePdf={(m) => void pdfAction(m, 'save')}
      hasOlder={hasOlder}
      onLoadOlder={() => void loadOlder()}
      onGoPlans={() => router.push(servicesDestination(FEATURES))}
      onOpenPhoneSettings={() => void Linking.openSettings()}
    />
  );
}
