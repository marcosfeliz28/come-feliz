import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, View } from 'react-native';
import { Text } from '../components/typography';

import { Button, ErrorNote, Field, InfoNote, PageHeader, Screen } from '../components/ui';
import { BRAND, FEATURES } from '../config';
import { currentLocale } from '../i18n';
import { getLinkedAccount } from '../lib/accountState';
import { ApiError } from '../lib/api';
import { chatDeps as deps } from '../lib/chatDeps';
import { loadChat, markChatRead, sendChatText, startChat, type ChatMessage, type ChatSession } from '../lib/chatClient';
import { TEXT_MAX_CHARS } from '../lib/chatPayload';
import { checkInDisplayText } from '../lib/checkin';
import { radius, spacing, useColors, font } from '../theme';

/*
 * Chat with the coach (docs/CENTRAL_COACH.md, batch C3). End-to-end encrypted: only this phone and Marcos's program
 * can read it. Needs a linked account (the history belongs to the account) and FEATURES.chat. Voice notes: batch C3b.
 */

const POLL_MS = 15_000;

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
      return () => clearInterval(timer);
    }, [refresh]),
  );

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
          {messages.length === 0 && <InfoNote text={t('chat.empty', { coach: BRAND.coachName })} />}
          <View style={{ gap: spacing.sm }} accessibilityRole="list">
            {messages.map((m) => {
              const mine = m.sender === 'client';
              // A weekly check-in shows its readable lines; the data line is for Marcos's program.
              const shown = m.text !== undefined ? checkInDisplayText(m.text) : undefined;
              return (
                <View
                  key={m.seq}
                  accessible
                  accessibilityLabel={`${mine ? t('chat.you') : BRAND.coachName}: ${m.ok ? (shown ?? t('chat.audio', { seconds: Math.round(m.audio?.seconds ?? 0) })) : t('chat.unreadable')}`}
                  style={{
                    alignSelf: mine ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    padding: spacing.md,
                    borderRadius: radius.lg,
                    backgroundColor: mine ? c.primarySoft : c.surface,
                    borderWidth: 1,
                    borderColor: c.border,
                    gap: 2,
                  }}
                >
                  <Text style={{ color: c.text, fontSize: font.body }}>
                    {!m.ok ? t('chat.unreadable') : shown !== undefined ? shown : t('chat.audio', { seconds: Math.round(m.audio?.seconds ?? 0) })}
                  </Text>
                  <Text style={{ color: c.textMuted, fontSize: font.small }}>{`${mine ? t('chat.you') : BRAND.coachName} · ${time(m.createdAt)}`}</Text>
                </View>
              );
            })}
          </View>
          <Button title={t('checkin.open')} icon="clipboard-outline" variant="secondary" onPress={() => router.push('/checkin')} />
          <Field label={t('chat.write')} value={text} onChangeText={setText} multiline maxLength={TEXT_MAX_CHARS} />
          {sendError && <ErrorNote text={t('chat.sendError')} />}
          <Button title={t('chat.send')} icon="send-outline" onPress={send} loading={sending} disabled={!text.trim()} />
          <Button
            title={t('chat.whatsapp')}
            icon="logo-whatsapp"
            variant="ghost"
            small
            onPress={() => void Linking.openURL(`https://wa.me/${BRAND.whatsappNumber.replace(/\D/g, '')}`)}
          />
        </>
      )}
    </Screen>
  );
}
