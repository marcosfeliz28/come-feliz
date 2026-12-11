import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';

import type { MicAccess } from '../lib/chatAudio';
import type { ChatMessage } from '../lib/chatClient';
import { TEXT_MAX_CHARS } from '../lib/chatPayload';
import { formatSize } from '../lib/chatPdf';
import { checkInDisplayText } from '../lib/checkin';
import { COACH_HOURS, type CoachOpening } from '../lib/planDelivery';
import { BRAND, FEATURES } from '../config';
import { CONTENT_MAX_WIDTH, font, readingWidth, screenPadding, type, typeSize, useColors, useIsLight } from '../theme';
import { DisplayText } from './editorial';
import { Text, TextInput } from './typography';
import { SwitchRow } from './ui';

/*
 * Look of the chat with the coach (approved screens 35, 36, 46 to 50 and 61 of Session 2, 27 Nov 2026): flat editorial page,
 * a «Privacidad y avisos» row, rounded bubbles, a field and two buttons. This file only draws; the logic (encryption,
 * polling, sending, voice notes) stays in src/app/chat.tsx and src/lib/chat*.ts. Colors come from the theme's `ed*` tokens.
 */

export type ChatViewState = 'loading' | 'no_account' | 'plan_required' | 'off' | 'ready' | 'error' | 'key_changed';
/** What the last tap on a PDF ended in: shown under the conversation. */
export type ChatPdfNote = 'error' | 'unavailable' | 'saved' | null;
export type ChatAudioNote = 'error' | 'empty' | 'too_long' | 'too_big' | null;

export type ChatViewProps = {
  state: ChatViewState;
  /** Who attends this client (audit point 65: Marcos or Génesis), as the server says; else BRAND.coachName. */
  coachName?: string;
  /** With state 'key_changed': which warning (i18n key) and the safety code of the key the server offered. */
  keyNotice?: { text: string; code: string | null } | null;
  messages: ChatMessage[];
  locale: string;
  text: string;
  onChangeText: (value: string) => void;
  sending: boolean;
  sendError: boolean;
  /** A sealed retry can be resumed after restart even with an empty composer. */
  hasPendingText?: boolean;
  /** Voice notes and notifications exist only in the phone app, not on the web. */
  canRecord: boolean;
  canNotify: boolean;
  recording: boolean;
  recordingLine: string;
  micAccess: MicAccess | null;
  audioNote: ChatAudioNote;
  playingSeq: number | null;
  /** The PDF being downloaded (its seq), and how the last PDF action ended. */
  pdfBusySeq: number | null;
  pdfNote: ChatPdfNote;
  chatPush: boolean;
  pushNote: 'denied' | 'failed' | null;
  onSend: () => void;
  onRetryLoad: () => void;
  onGoSettings: () => void;
  onWhatsApp: () => void;
  /** L3-32: opens «Código de seguridad del chat» (src/app/key-check.tsx); without it no button is drawn. */
  onKeyCheck?: () => void;
  onCheckin: () => void;
  onTogglePush: (on: boolean) => void;
  onRecord: () => void;
  onStopSend: () => void;
  onCancelRecording: () => void;
  onListen: (m: ChatMessage) => void;
  onViewPdf: (m: ChatMessage) => void;
  onSavePdf: (m: ChatMessage) => void;
  /** Older history is loaded on demand (the chat opens with the most recent window only). */
  hasOlder?: boolean;
  onLoadOlder?: () => void;
  onGoPlans: () => void;
  onOpenPhoneSettings: () => void;
  /** Outside coach hours (L2-06): when they open again (src/lib/planDelivery.ts, nextCoachOpening); null within hours. */
  nextOpening?: CoachOpening | null;
};

type Tone = 'primary' | 'secondary' | 'quiet';

/** A button of the chat: ink (primary), outlined (secondary) or an underlined link (quiet). At least 52 high. */
function ChatButton({
  title,
  onPress,
  tone = 'primary',
  icon,
  disabled,
  busy,
  style,
  accessibilityLabel,
}: {
  title: string;
  onPress: () => void;
  tone?: Tone;
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  busy?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const c = useColors();
  const light = useIsLight();
  const edge = light ? '#0F3028' : '#D1C9BB';
  const off = !!disabled && !busy;
  const bg = off ? c.edChart : tone === 'primary' ? c.text : tone === 'secondary' ? c.edCard : 'transparent';
  const fg = off ? c.edMuted : tone === 'primary' ? c.edBackground : c.text;
  const border = off ? c.edBorder : tone === 'primary' ? edge : tone === 'secondary' ? c.controlBorder : 'transparent';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!disabled || !!busy, busy: !!busy }}
      style={({ pressed }) => [
        {
          minHeight: tone === 'quiet' ? 52 : 54,
          paddingHorizontal: 16,
          paddingVertical: 13,
          borderRadius: 13,
          borderWidth: 1,
          borderBottomWidth: tone === 'quiet' || off ? 1 : 2,
          borderColor: border,
          backgroundColor: bg,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 9,
          opacity: pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {busy ? <ActivityIndicator color={fg} /> : icon ? <Ionicons name={icon} size={22} color={fg} /> : null}
      <Text
        style={[
          { color: fg, ...type.button, textAlign: 'center', flexShrink: 1 },
          tone === 'quiet' ? { textDecorationLine: 'underline' } : null,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

/** A note with a terracotta rule on its left, as in the approved designs. `error` also colors the text. */
function Notice({ children, error }: { children: ReactNode; error?: boolean }) {
  const c = useColors();
  return (
    <View
      accessibilityRole={error ? 'alert' : undefined}
      style={{ paddingVertical: 12, paddingLeft: 14, borderLeftWidth: 2, borderLeftColor: c.edPeach }}
    >
      <Text style={{ color: error ? c.edPeach : c.edMuted, ...type.body }}>{children}</Text>
    </View>
  );
}

/** The page title and the coach line under it. */
function Head({ coachName, nextOpening }: { coachName: string; nextOpening?: CoachOpening | null }) {
  const { t } = useTranslation();
  const c = useColors();
  const { width } = useWindowDimensions();
  const k = font.body / 16;
  const size = Math.round((width < 340 ? 32 : 36) * k);
  return (
    <View style={{ gap: 7, marginBottom: 22 }}>
      <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: size, lineHeight: Math.round(size * 1.1), letterSpacing: -0.025 * size }}>
        {t('chat.headTitle')}
      </DisplayText>
      <Text style={{ color: c.edMuted, ...type.body }}>{`${coachName} · ${t('coach.role')}`}</Text>
      {/* Coach hours (owner, 7 December 2026): the client knows when an answer can be expected. */}
      <Text style={{ color: c.edMuted, ...type.caption }}>{t('chat.hours')}</Text>
      {/* Outside hours (L2-06): when the coach is back, in Dominican time. It never promises when the answer arrives. */}
      {nextOpening ? (
        <Text testID="chat-off-hours" style={{ color: c.text, ...type.caption }}>
          {t('chat.offHours', {
            when: nextOpening.today ? t('chat.offHoursToday') : t(`chat.offHoursDay${nextOpening.drDay}`),
            time: `${nextOpening.drDay === 6 ? COACH_HOURS.saturday.open : COACH_HOURS.open}:00`,
          })}
        </Text>
      ) : null}
    </View>
  );
}

/** Icon tile, title, text and one action: «Próximamente», «Vincula tu cuenta» and «No se pudo cargar el chat». */
function StateBlock({ icon, title, text, action }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string; action: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ gap: 12, marginTop: 26, alignItems: 'stretch' }}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ height: 42, width: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.edBorder, borderRadius: 12, backgroundColor: c.edCard }}
      >
        <Ionicons name={icon} size={24} color={c.edPeach} />
      </View>
      <DisplayText accessibilityRole="header" style={{ color: c.text, fontSize: Math.round(25 * (font.body / 16)), lineHeight: Math.round(30 * (font.body / 16)), letterSpacing: -0.6 }}>
        {title}
      </DisplayText>
      <Text style={{ color: c.edMuted, ...type.body }}>{text}</Text>
      <View style={{ marginTop: 6 }}>{action}</View>
    </View>
  );
}

function Skeleton({ mine, children }: { mine?: boolean; children?: ReactNode }) {
  const c = useColors();
  return (
    <View
      style={{
        width: mine ? '66%' : '80%',
        alignSelf: mine ? 'flex-end' : 'flex-start',
        padding: 15,
        borderWidth: 1,
        borderColor: c.edBorder,
        borderRadius: 15,
        borderBottomRightRadius: mine ? 5 : 15,
        borderBottomLeftRadius: mine ? 15 : 5,
        backgroundColor: mine ? c.edChart : c.edCard,
      }}
    >
      {children}
    </View>
  );
}

function Bar({ width = '100%', mine }: { width?: `${number}%`; mine?: boolean }) {
  const c = useColors();
  return <View style={{ height: 16, width, borderRadius: 6, backgroundColor: mine ? c.controlBorder : c.edChart, marginTop: 8 }} />;
}

/** The collapsible «Privacidad y avisos» row: the end-to-end encryption notice and, in the phone app, the reply-notification switch. */
function PrivacyRow(p: Pick<ChatViewProps, 'canNotify' | 'chatPush' | 'pushNote' | 'onTogglePush' | 'onOpenPhoneSettings'> & { coachName: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ borderBottomWidth: 1, borderBottomColor: c.edBorder }}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={t('chat.privacyRow')}
        style={({ pressed }) => ({ minHeight: 54, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12, opacity: pressed ? 0.7 : 1 })}
      >
        <Ionicons name="lock-closed-outline" size={26} color={c.text} />
        <Text style={{ flex: 1, color: c.text, ...type.bodyStrong }}>{t('chat.privacyRow')}</Text>
        <Text accessibilityElementsHidden importantForAccessibility="no" style={{ color: c.edPeach, fontSize: 23, lineHeight: 25, fontWeight: '400' }}>
          {open ? '−' : '+'}
        </Text>
      </Pressable>
      {open && (
        <View style={{ paddingBottom: 18, gap: 4 }}>
          <Text style={{ color: c.edMuted, ...type.body }}>{t('chat.private', { coach: p.coachName })}</Text>
          {p.canNotify && (
            <>
              <SwitchRow
                icon="notifications-outline"
                title={t('chat.pushLabel', { coach: p.coachName })}
                subtitle={t('chat.pushHint')}
                value={p.chatPush}
                onValueChange={p.onTogglePush}
              />
              {p.pushNote === 'denied' && (
                <View style={{ gap: 12 }}>
                  <Notice>{t('chat.pushDenied')}</Notice>
                  <ChatButton title={t('chat.openSettings')} tone="secondary" icon="settings-outline" onPress={p.onOpenPhoneSettings} />
                </View>
              )}
              {p.pushNote === 'failed' && <Notice error>{t('chat.pushFailed')}</Notice>}
            </>
          )}
        </View>
      )}
    </View>
  );
}

type BubbleProps = {
  m: ChatMessage;
  coachName: string;
  locale: string;
  playing: boolean;
  canRecord: boolean;
  pdfBusy: boolean;
  onListen: (m: ChatMessage) => void;
  onViewPdf: (m: ChatMessage) => void;
  onSavePdf: (m: ChatMessage) => void;
};

function Bubble({ m, coachName, locale, playing, canRecord, pdfBusy, onListen, onViewPdf, onSavePdf }: BubbleProps) {
  const { t } = useTranslation();
  const c = useColors();
  const mine = m.sender === 'client';
  // A weekly check-in shows its readable lines; the data line is for Marcos's program.
  const shown = m.text !== undefined ? checkInDisplayText(m.text) : undefined;
  const hasAudio = m.ok && m.audio !== undefined;
  const pdf = m.ok ? m.pdf : undefined;
  const audioSeconds = Math.round(m.audio?.seconds ?? 0);
  const who = mine ? t('chat.you') : coachName;
  const pdfLine = pdf ? t('chat.pdfLine', { name: pdf.name, size: formatSize(pdf.size, locale) }) : '';
  const summary = m.ok && m.audio?.summary ? ` ${t('chat.audioSummary', { text: m.audio.summary })}` : '';
  const label = `${who}: ${m.ok ? (pdf ? pdfLine : (shown ?? `${t('chat.audio', { seconds: audioSeconds })}${summary}`)) : t('chat.unreadable')}`;
  const when = new Date(m.createdAt).toLocaleString(locale === 'en' ? 'en-US' : 'es-DO', { dateStyle: 'short', timeStyle: 'short' });
  const listenLabel = playing ? t('chat.stopListen') : t('chat.listen', { seconds: audioSeconds });
  return (
    <View
      // A bubble with a button inside is not one accessible element: the button must stay reachable.
      accessible={!hasAudio && !pdf}
      accessibilityLabel={hasAudio || pdf ? undefined : label}
      style={{
        alignSelf: mine ? 'flex-end' : 'flex-start',
        maxWidth: '92%',
        paddingVertical: 14,
        paddingHorizontal: 15,
        borderRadius: 15,
        borderBottomRightRadius: mine ? 5 : 15,
        borderBottomLeftRadius: mine ? 15 : 5,
        backgroundColor: mine ? c.edChart : c.edCard,
        borderWidth: 1,
        borderColor: c.edBorder,
        gap: 7,
      }}
    >
      <Text style={{ color: c.text, ...type.body, maxWidth: readingWidth(typeSize('body')) }} accessibilityLabel={hasAudio || pdf ? label : undefined}>
        {!m.ok
          ? t('chat.unreadable')
          : pdf
            ? pdfLine
            : hasAudio && !canRecord
            ? t('chat.audioOnPhone', { seconds: audioSeconds })
            : shown !== undefined
              ? shown
              : t('chat.audio', { seconds: audioSeconds })}
      </Text>
      {/* L3-39: the coach's optional written summary of a voice note, sealed with the audio. */}
      {hasAudio && m.audio?.summary ? (
        <Text style={{ color: c.text, ...type.body, maxWidth: readingWidth(typeSize('body')) }}>{t('chat.audioSummary', { text: m.audio.summary })}</Text>
      ) : null}
      {hasAudio && m.audio && canRecord && (
        <ChatButton title={listenLabel} icon={playing ? 'stop-outline' : 'play-outline'} tone="secondary" onPress={() => onListen(m)} />
      )}
      {pdf && (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <ChatButton title={t('chat.pdfView')} icon="document-text-outline" tone="secondary" busy={pdfBusy} onPress={() => onViewPdf(m)} style={{ flex: 1 }} />
          <ChatButton title={t('chat.pdfSave')} icon="download-outline" tone="secondary" disabled={pdfBusy} onPress={() => onSavePdf(m)} style={{ flex: 1 }} />
        </View>
      )}
      <Text style={{ color: c.edMuted, ...type.body }}>{`${who} · ${when}`}</Text>
    </View>
  );
}

/** The whole chat screen for each of its states. Pure: everything it shows and does comes from props. */
export function ChatView(p: ChatViewProps) {
  const { t } = useTranslation();
  const c = useColors();
  const { width } = useWindowDimensions();
  const pad = screenPadding(width);
  const [focused, setFocused] = useState(false);
  const coach = p.coachName || BRAND.coachName;
  const audioNoteText: Record<Exclude<ChatAudioNote, null>, string> = {
    error: t('chat.audioError'),
    empty: t('chat.audioEmpty'),
    too_long: t('chat.audioTooLong'),
    too_big: t('chat.audioTooBig'),
  };

  let body: ReactNode;
  if (p.state === 'loading') {
    body = (
      <View accessibilityState={{ busy: true }} accessibilityLabel={t('chat.loading')} style={{ gap: 16 }}>
        <Text accessibilityLiveRegion="polite" style={{ color: c.edMuted, ...type.body }}>
          {t('chat.loading')}
        </Text>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ gap: 12 }}>
          <Skeleton>
            <Bar />
            <Bar width="63%" />
          </Skeleton>
          <Skeleton mine>
            <Bar mine />
          </Skeleton>
        </View>
      </View>
    );
  } else if (p.state === 'no_account') {
    body = (
      <StateBlock
        icon="lock-closed-outline"
        title={t('chat.linkTitle')}
        text={t('chat.needAccount')}
        action={<ChatButton title={t('chat.goToSettings')} icon="person-circle-outline" onPress={p.onGoSettings} />}
      />
    );
  } else if (p.state === 'plan_required') {
    body = (
      <StateBlock
        icon="lock-closed-outline"
        title={t('chat.planTitle')}
        text={`${t('chat.planText', { coach: BRAND.coachName })}\n\n${t('chat.planRetoText')} ${t('chat.planRetoGroupWarning')}`}
        action={
          <>
            <ChatButton title={t('chat.seePlans')} icon="albums-outline" onPress={p.onGoPlans} />
            <ChatButton title={t('chat.whatsappWrite')} tone="secondary" onPress={p.onWhatsApp} />
          </>
        }
      />
    );
  } else if (p.state === 'off') {
    body = (
      <StateBlock
        icon="chatbox-ellipses-outline"
        title={t('chat.soon')}
        text={t('chat.off')}
        action={<ChatButton title={t('chat.whatsappWrite')} tone="secondary" onPress={p.onWhatsApp} />}
      />
    );
  } else if (p.state === 'key_changed') {
    body = (
      <StateBlock
        icon="shield-outline"
        title={t('coachKey.title')}
        text={[t(p.keyNotice?.text ?? 'coachKey.changed'), p.keyNotice?.code ? t('coachKey.code', { code: p.keyNotice.code }) : ''].filter(Boolean).join('\n\n')}
        action={
          <>
            <ChatButton title={t('chat.whatsappWrite')} onPress={p.onWhatsApp} />
            {p.onKeyCheck && <ChatButton title={t('keyCheck.open')} tone="secondary" icon="shield-checkmark-outline" onPress={p.onKeyCheck} />}
            <ChatButton title={t('common.retry')} tone="secondary" onPress={p.onRetryLoad} />
          </>
        }
      />
    );
  } else if (p.state === 'error') {
    body = (
      <StateBlock
        icon="alert-circle-outline"
        title={t('chat.errorTitle')}
        text={t('chat.errorText')}
        action={<ChatButton title={t('common.retry')} onPress={p.onRetryLoad} />}
      />
    );
  } else {
    const canSend = (p.text.trim().length > 0 || p.hasPendingText || p.sendError) && !p.recording;
    body = (
      <>
        <PrivacyRow coachName={coach} canNotify={p.canNotify} chatPush={p.chatPush} pushNote={p.pushNote} onTogglePush={p.onTogglePush} onOpenPhoneSettings={p.onOpenPhoneSettings} />
        {p.messages.length === 0 ? (
          <View style={{ gap: 8, marginTop: 38 }}>
            <Text style={{ color: c.edMuted, ...type.body }}>{t('chat.noMessages')}</Text>
            {/* L3-15: examples of what to ask, as plain text (not bubbles, not buttons, never sent), only with the chat on. */}
            {FEATURES.chat ? (
              <>
                <Text style={{ color: c.edMuted, ...type.bodySmall }}>{t('chat.emptyExamplePlan')}</Text>
                <Text style={{ color: c.edMuted, ...type.bodySmall }}>{t('chat.emptyExampleSchedule')}</Text>
              </>
            ) : null}
          </View>
        ) : (
          <View accessibilityRole="list" accessibilityLabel={t('chat.messagesLabel')} style={{ gap: 12, marginTop: 20 }}>
            {p.hasOlder && p.onLoadOlder ? <ChatButton title={t('chat.olderMessages')} tone="secondary" onPress={p.onLoadOlder} /> : null}
            {p.messages.map((m) => (
              <Bubble
                key={m.seq}
                m={m}
                coachName={coach}
                locale={p.locale}
                playing={p.playingSeq === m.seq}
                canRecord={p.canRecord}
                pdfBusy={p.pdfBusySeq === m.seq}
                onListen={p.onListen}
                onViewPdf={p.onViewPdf}
                onSavePdf={p.onSavePdf}
              />
            ))}
          </View>
        )}

        <View style={{ gap: 12, marginTop: 23 }}>
          <View style={{ gap: 7 }}>
            <Text style={{ color: c.text, ...type.bodyStrong }}>{t('chat.write')}</Text>
            <TextInput
              value={p.text}
              onChangeText={p.onChangeText}
              multiline
              maxLength={TEXT_MAX_CHARS}
              placeholder={t('chat.placeholder')}
              placeholderTextColor={c.edMuted}
              accessibilityLabel={t('chat.write')}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              style={[
                {
                  minHeight: 100,
                  paddingVertical: 13,
                  paddingHorizontal: 14,
                  borderRadius: 11,
                  borderWidth: focused ? 2 : 1,
                  borderColor: focused ? c.edPeach : c.controlBorder,
                  backgroundColor: c.edCard,
                  color: c.text,
                  ...type.body,
                  textAlignVertical: 'top',
                },
                // Web: the box shows the focus, not the browser's own ring around the inner text.
                { outlineStyle: 'none' } as object,
              ]}
            />
          </View>
          {p.sendError && (
            <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ color: c.edPeach, ...type.body }}>
              {t(p.hasPendingText ? 'chat.pendingRetry' : 'chat.sendErrorDraft')}
            </Text>
          )}

          {p.recording ? (
            <View style={{ gap: 12 }}>
              <Text accessibilityLiveRegion="polite" style={{ color: c.text, ...type.body }}>
                {p.recordingLine}
              </Text>
              <ChatButton title={t('chat.stopSend')} icon="stop-circle-outline" onPress={p.onStopSend} />
              <ChatButton title={t('chat.cancelRecording')} icon="close-outline" tone="quiet" onPress={p.onCancelRecording} />
            </View>
          ) : (
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <ChatButton
                title={p.sending ? t('chat.sending') : p.sendError ? t('common.retry') : t('chat.send')}
                onPress={p.onSend}
                disabled={!canSend || p.sending}
                busy={p.sending}
                style={{ flex: 1 }}
              />
              {p.canRecord && <ChatButton title={t('chat.recordAudio')} tone="secondary" onPress={p.onRecord} disabled={p.sending} style={{ flex: 1 }} />}
            </View>
          )}

          {p.micAccess === 'denied' && <Notice>{t('chat.micDenied')}</Notice>}
          {p.micAccess === 'blocked' && (
            <>
              <Notice>{t('chat.micBlocked')}</Notice>
              <ChatButton title={t('chat.openSettings')} tone="secondary" icon="settings-outline" onPress={p.onOpenPhoneSettings} />
            </>
          )}
          {p.audioNote && <Notice error>{audioNoteText[p.audioNote]}</Notice>}
          {p.pdfNote === 'error' && <Notice error>{t('chat.pdfError')}</Notice>}
          {p.pdfNote === 'unavailable' && <Notice>{t('chat.pdfUnavailable')}</Notice>}
          {p.pdfNote === 'saved' && <Notice>{t('chat.pdfSaved')}</Notice>}
        </View>

        <View style={{ gap: 12, marginTop: 24 }}>
          <ChatButton title={t('chat.whatsapp')} tone="quiet" onPress={p.onWhatsApp} />
          <ChatButton title={t('checkin.open')} tone="secondary" icon="clipboard-outline" onPress={p.onCheckin} />
          {p.onKeyCheck && <ChatButton title={t('keyCheck.open')} tone="quiet" icon="shield-checkmark-outline" onPress={p.onKeyCheck} />}
        </View>
      </>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.edBackground }}
      contentContainerStyle={{ padding: pad, paddingTop: 20, paddingBottom: 48, width: '100%', maxWidth: CONTENT_MAX_WIDTH + pad * 2, alignSelf: 'center' }}
      keyboardShouldPersistTaps="handled"
    >
      <Head coachName={coach} nextOpening={p.state === 'ready' ? p.nextOpening : null} />
      {body}
    </ScrollView>
  );
}
