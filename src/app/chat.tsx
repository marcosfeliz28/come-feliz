import { useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform } from 'react-native';

import { ChatUnavailable } from '../components/chatUnavailable';
import { ChatView, type ChatAudioNote, type ChatPdfNote, type ChatViewState } from '../components/chatView';
import { coachKeyNotice } from '../lib/coachKeyPin';
import { BRAND, FEATURES } from '../config';
import { COACHES, type CoachId } from '../lib/coaches';
import { currentLocale } from '../i18n';
import { getLinkedAccount, subscribeLinkedAccount } from '../lib/accountState';
import { isAccountIdentityEpochCurrent, readAccountIdentityEpoch, subscribeAccountIdentityEpoch, type AccountIdentityEpoch } from '../lib/accountIdentityEpoch';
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
import { fetchChatPdf, loadNewChat, loadOlderChat, loadRecentChat, markChatRead, mergeChat, sendChatAudio, prepareChatText, sendPendingChatText, startChat, type ChatMessage, type ChatSession } from '../lib/chatClient';
import { confirmChatOutbox, readChatOutbox, reserveChatOutbox } from '../lib/chatTextOutbox';
import { AUDIO_MAX_SECONDS } from '../lib/chatPayload';
import { registerChatPush } from '../lib/chatPush';
import { kvGet, kvSet } from '../db/repo';
import { nextCoachOpening } from '../lib/planDelivery';
import { turnOffPushPref } from '../lib/pushPrefs';

/*
 * Chat with the coach (docs/CENTRAL_COACH.md, batch C3). End-to-end encrypted: only this phone and Marcos's program
 * can read it. Needs a linked account (the history belongs to the account) and FEATURES.chat. Text and voice notes
 * (up to 2 minutes; recording stops at 110 s). The microphone is asked for only when the person taps «Grabar audio».
 * The notifications for a reply are off until the person turns their switch on (SwitchRow). On the web there is no
 * microphone or notification here: voice notes are heard in the phone app.
 */

const POLL_MS = 15_000;
/** How often the out-of-hours line checks the time again. */
const CLOCK_MS = 60_000;

type AudioNote = ChatAudioNote;
type VoiceScope = { owner: string; identityEpoch: AccountIdentityEpoch; viewEpoch: number; focusEpoch: number; session: ChatSession };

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
  /** The clock for the out-of-hours line (L2-06), read on focus and once a minute while the chat is open. */
  const [now, setNow] = useState(() => Date.now());
  const [keyNotice, setKeyNotice] = useState<ReturnType<typeof coachKeyNotice>>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  // The chat opens with the most recent window; each poll asks only for what is after the newest seq shown; older history on demand.
  const loaded = useRef<ChatMessage[]>([]);
  const [hasOlder, setHasOlder] = useState(false);
  // True while the chat screen has the focus: a PDF that finishes downloading after the person left is not opened.
  const focused = useRef(false);
  const focusEpoch = useRef(0);
  const [text, setText] = useState('');
  const draft = useRef({ value: '', revision: 0 });
  const submitted = useRef<{ id: string; revision: number } | null>(null);
  const outboxLoaded = useRef<ChatSession | null>(null);
  const [hasPendingText, setHasPendingText] = useState(false);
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
  const voiceScope = useRef<VoiceScope | null>(null);
  const startingVoice = useRef(false);
  const stopping = useRef(false);
  const discardingVoice = useRef(false);
  const elapsedRef = useRef(0);
  const [micAccess, setMicAccess] = useState<MicAccess | null>(null);
  const [audioNote, setAudioNote] = useState<AudioNote>(null);
  const [playingSeq, setPlayingSeq] = useState<number | null>(null);
  const [pdfBusySeq, setPdfBusySeq] = useState<number | null>(null);
  const [pdfNote, setPdfNote] = useState<ChatPdfNote>(null);
  /** Who attends this client (audit point 65), once the server said; the header falls back to BRAND.coachName. */
  const [coachId, setCoachId] = useState<CoachId | null>(null);
  // The notification switch: off by default, read from the saved value when the screen opens.
  const [chatPush, setChatPush] = useState(false);
  const [pushNote, setPushNote] = useState<'denied' | 'failed' | null>(null);
  // False once the screen is gone: a send that ends after that must not update its state.
  const mounted = useRef(true);
  const isWeb = Platform.OS === 'web';

  const discardRecording = useCallback(() => {
    voiceScope.current = null;
    if (!recordingRef.current) return;
    recordingRef.current = false;
    setRecording(false);
    discardingVoice.current = true;
    void cancelChatRecording(recorder).catch(() => {}).finally(() => {
      discardingVoice.current = false;
    });
  }, [recorder]);

  const currentVoice = useCallback((scope: VoiceScope) =>
    mounted.current && focused.current && isAccountIdentityEpochCurrent(scope.identityEpoch)
    && chatEpoch.current === scope.viewEpoch && focusEpoch.current === scope.focusEpoch
    && chatOwner.current === scope.owner && session.current === scope.session,
  []);

  const refresh = useCallback(async () => {
    const epoch = chatEpoch.current;
    const identity = readAccountIdentityEpoch();
    if (!identity) return;
    const isCurrent = () => mounted.current && chatEpoch.current === epoch && isAccountIdentityEpochCurrent(identity);
    try {
      const owner = (await getLinkedAccount())?.appUserId;
      if (!isCurrent()) return;
      if (!owner) return setState('no_account');
      chatOwner.current = owner;
      const activeSession = session.current ?? await startChat(deps);
      if ((await getLinkedAccount())?.appUserId !== owner || !isCurrent() || chatOwner.current !== owner) return;
      session.current = activeSession;
      setCoachId(activeSession.coach ?? null);
      if (outboxLoaded.current !== activeSession) {
        const pending = await readChatOutbox(owner, activeSession.me.publicKey);
        if (!isCurrent() || chatOwner.current !== owner || session.current !== activeSession) return;
        outboxLoaded.current = activeSession;
        setHasPendingText(pending !== null);
        setSendError(pending !== null);
      }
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
      // The server offered a coach key this phone does not trust: nothing was registered, sealed or sent.
      const notice = coachKeyNotice(e);
      if (notice) {
        setKeyNotice(notice);
        return setState('key_changed');
      }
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
      setNow(Date.now());
      const clock = setInterval(() => setNow(Date.now()), CLOCK_MS);
      return () => {
        focused.current = false;
        focusEpoch.current++;
        clearInterval(timer);
        clearInterval(clock);
        // Leaving the chat: a clip stops and a recording still running is thrown away, never left going.
        stopChatAudio();
        clearChatPdfCache();
        discardRecording();
      };
    }, [refresh, discardRecording]),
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

  useEffect(() => {
    const resetOwner = (next: ChatViewState) => {
      chatEpoch.current++;
      chatOwner.current = null;
      session.current = null;
      outboxLoaded.current = null;
      submitted.current = null;
      textBusy.current = null;
      loaded.current = [];
      draft.current = { value: '', revision: draft.current.revision + 1 };
      discardRecording();
      stopChatAudio();
      setMicAccess(null);
      setAudioNote(null);
      setMessages([]);
      setHasOlder(false);
      setText('');
      setHasPendingText(false);
      setSendError(false);
      setSending(false);
      setState(next);
    };
    const unsubscribeLinked = subscribeLinkedAccount((account) => {
      if (chatOwner.current === account?.appUserId) return;
      resetOwner(account ? 'loading' : 'no_account');
    });
    const unsubscribeIdentity = subscribeAccountIdentityEpoch((identity) => {
      if (!identity) resetOwner('loading');
      else if (focused.current) void refresh();
    });
    return () => {
      unsubscribeLinked();
      unsubscribeIdentity();
    };
  }, [discardRecording, refresh]);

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

  const stopAndSend = useCallback(async () => {
    const scope = voiceScope.current;
    if (!recordingRef.current || stopping.current) return;
    if (!scope || !currentVoice(scope)) {
      discardRecording();
      return;
    }
    const isCurrent = () => currentVoice(scope);
    stopping.current = true;
    recordingRef.current = false;
    voiceScope.current = null;
    setRecording(false);
    setSending(true);
    setAudioNote(null);
    let note: AudioNote = null;
    let recorded: Uint8Array | null = null;
    try {
      const seconds = Math.min(AUDIO_MAX_SECONDS, Math.round(elapsedRef.current / 1000));
      const bytes = await finishChatRecording(recorder, isCurrent);
      if (bytes !== 'too_big') recorded = bytes;
      if (!isCurrent()) return;
      if (bytes === 'too_big') {
        note = 'too_big';
        return;
      }
      const problem = checkRecording(seconds, bytes.length);
      if (problem !== 'ok') {
        note = problem;
        return;
      }
      if ((await getLinkedAccount())?.appUserId !== scope.owner || !isCurrent()) return;
      await sendChatAudio(deps, scope.session, { type: 'audio/mp4', seconds, bytes }, { appUserId: scope.owner, isCurrent });
      if (isCurrent()) await refresh();
    } catch {
      note = 'error';
    } finally {
      recorded?.fill(0);
      stopping.current = false;
      // A blur can invalidate a send without changing owner; clear busy without applying the stale message/error.
      if (mounted.current && chatEpoch.current === scope.viewEpoch && session.current === scope.session) {
        setSending(false);
        if (isCurrent() && note) setAudioNote(note);
      }
    }
  }, [currentVoice, discardRecording, recorder, refresh]);

  // The limit (110 s): the recording stops and is sent by itself. Deferred one tick, so the effect itself sets no state.
  useEffect(() => {
    if (!recording || !reachedLimit(recState.durationMillis)) return;
    const timer = setTimeout(() => void stopAndSend(), 0);
    return () => clearTimeout(timer);
  }, [recording, recState.durationMillis, stopAndSend]);

  const startRecording = async () => {
    const owner = chatOwner.current;
    const activeSession = session.current;
    const identityEpoch = readAccountIdentityEpoch();
    if (!owner || !activeSession || !identityEpoch || startingVoice.current || discardingVoice.current
      || stopping.current || recordingRef.current || textBusy.current) return;
    const scope: VoiceScope = { owner, session: activeSession, identityEpoch, viewEpoch: chatEpoch.current, focusEpoch: focusEpoch.current };
    const isCurrent = () => currentVoice(scope);
    startingVoice.current = true;
    setAudioNote(null);
    let needsCleanup = false;
    try {
      if ((await getLinkedAccount())?.appUserId !== owner || !isCurrent()) return;
      const access = await askMicrophone(isCurrent).catch((): MicAccess => 'denied');
      if (!isCurrent()) return;
      setMicAccess(access === 'granted' ? null : access);
      if (access !== 'granted') return;
      needsCleanup = true;
      await startChatRecording(recorder, isCurrent);
      if (!isCurrent()) return;
      voiceScope.current = scope;
      recordingRef.current = true;
      setRecording(true);
      needsCleanup = false;
    } catch {
      if (isCurrent()) setAudioNote('error');
    } finally {
      if (needsCleanup) await cancelChatRecording(recorder).catch(() => {});
      startingVoice.current = false;
    }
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
    const identity = readAccountIdentityEpoch();
    const snapshot = draft.current;
    if (!activeSession || !owner || !identity || (!snapshot.value.trim() && !hasPendingText && !sendError)
      || textBusy.current || startingVoice.current || stopping.current || recordingRef.current || discardingVoice.current) return;
    const operation = {};
    textBusy.current = operation;
    const ownsOperation = () => mounted.current && textBusy.current === operation && chatOwner.current === owner
      && session.current === activeSession && isAccountIdentityEpochCurrent(identity);
    const stillCurrent = () => ownsOperation() && focused.current;
    setSending(true);
    setSendError(false);
    try {
      if ((await getLinkedAccount())?.appUserId !== owner || !stillCurrent()) return;
      const reservation = await reserveChatOutbox(owner, activeSession.me.publicKey,
        () => snapshot.value.trim() ? prepareChatText(deps, activeSession, snapshot.value, owner) : null, stillCurrent);
      if (!ownsOperation()) return;
      if (!reservation) {
        setHasPendingText(false);
        return;
      }
      const { pending, created } = reservation;
      if (created) submitted.current = { id: pending.id, revision: snapshot.revision };
      setHasPendingText(true);
      if ((await getLinkedAccount())?.appUserId !== owner || !stillCurrent()) {
        if (ownsOperation()) setSendError(true);
        return;
      }
      await sendPendingChatText(deps, pending);
      // Record a confirmed result for this exact owner's envelope even if the view left meanwhile.
      await confirmChatOutbox(owner, pending.id);
      if (!ownsOperation()) return;
      setHasPendingText(false);
      if (submitted.current?.id === pending.id && draft.current.revision === submitted.current.revision) {
        draft.current = { value: '', revision: draft.current.revision + 1 };
        setText('');
      }
      submitted.current = null;
      if (stillCurrent()) await refresh();
    } catch {
      if (ownsOperation()) setSendError(true);
    } finally {
      if (ownsOperation()) {
        textBusy.current = null;
        setSending(false);
      }
    }
  };

  return (
    <ChatView
      state={state}
      coachName={coachId ? COACHES[coachId].name : undefined}
      keyNotice={keyNotice}
      messages={messages}
      locale={locale}
      text={text}
      onChangeText={(value) => {
        if (value === draft.current.value) return;
        draft.current = { value, revision: draft.current.revision + 1 };
        setText(value);
      }}
      sending={sending}
      sendError={sendError}
      hasPendingText={hasPendingText}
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
      onKeyCheck={() => router.push({ pathname: '/key-check', params: keyNotice?.code ? { coach: keyNotice.code } : {} })}
      onTogglePush={(on) => void toggleChatPush(on)}
      onRecord={() => void startRecording()}
      onStopSend={() => void stopAndSend()}
      onCancelRecording={discardRecording}
      onListen={(m) => void listen(m)}
      onViewPdf={(m) => void pdfAction(m, 'view')}
      onSavePdf={(m) => void pdfAction(m, 'save')}
      hasOlder={hasOlder}
      onLoadOlder={() => void loadOlder()}
      onGoPlans={() => router.push(servicesDestination(FEATURES))}
      onOpenPhoneSettings={() => void Linking.openSettings()}
      nextOpening={nextCoachOpening(now)}
    />
  );
}
