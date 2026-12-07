import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Switch, View } from 'react-native';
import { Text } from '../components/typography';

import { CheckInReminderCard } from '../components/CheckInReminderCard';
import { Button, Card, ErrorNote, Field, InfoNote, PageHeader, Screen, Segmented, Small } from '../components/ui';
import { BRAND, FEATURES } from '../config';
import { countCheckInLoggedDays, latestWeight } from '../db/repo';
import { currentLocale } from '../i18n';
import { getLinkedAccount } from '../lib/accountState';
import { isAccountIdentityEpochCurrent } from '../lib/accountIdentityEpoch';
import { ApiError } from '../lib/api';
import { checkInChatDeps } from '../lib/chatDeps';
import { sendChatText, startChat } from '../lib/chatClient';
import { coachKeyNotice } from '../lib/coachKeyPin';
import { CHECKIN_LIMITS, checkInText, weekStart, type CheckIn } from '../lib/checkin';
import { markCheckinSent } from '../lib/checkinReminderSource';
import { applyReminders, reminderTexts } from '../lib/notifications';
import { todayKey } from '../lib/dates';
import { formatDateLong, formatNumber } from '../lib/format';
import { displayWeight, weightUnit } from '../lib/units';
import { useAccountEpochVersion } from '../lib/useAccountEpochVersion';
import { useApp } from '../store/app';
import { font, spacing, useColors } from '../theme';

type Feeling = CheckIn['feeling'];

/**
 * «Enviar chequeo» (coaching improvement 1; approved redesign, QA encargo 32 step 3): a few questions once a week,
 * sent to Marcos through the encrypted chat. Coach always opens it; the form always renders, never a blank screen.
 * The weight goes only if the client turns it on; the days logged come from the app. Nothing is sent until the
 * confirmation. In a build without the chat (FEATURES.chat off: store and QA builds today) «Enviar» explains that
 * this version can't send it yet, and nothing leaves the phone.
 */
export default function CheckInScreen() {
  const version = useAccountEpochVersion();
  // While the phone's profile is switching, no owner's data is shown: an explanatory state, never a blank screen.
  return version === null ? <CheckInSwitching /> : <CheckInForAccount key={version} version={version} />;
}

function CheckInSwitching() {
  const { t } = useTranslation();
  return (
    <Screen dense>
      <PageHeader eyebrow={t('checkin.eyebrow')} title={t('checkin.open')} />
      <InfoNote icon="time-outline" text={t('checkin.switching')} />
    </Screen>
  );
}

function CheckInForAccount({ version }: { version: number }) {
  const { t } = useTranslation();
  const { from } = useLocalSearchParams<{ from?: string | string[] }>();
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace(from === 'chat' ? '/chat' : '/coach');
  };
  const alive = useRef(true);
  const sendLock = useRef(false);
  const [confirming, setConfirming] = useState(false);
  const c = useColors();
  const locale = currentLocale();
  const units = useApp((s) => s.profile?.units ?? 'metric');
  const [feeling, setFeeling] = useState<Feeling>(3);
  const [weight, setWeight] = useState<{ kg: number; date: string } | null>(null);
  const [shareWeight, setShareWeight] = useState(false);
  const [daysLogged, setDaysLogged] = useState<number | null>(null);
  const [hardest, setHardest] = useState('');
  const [proud, setProud] = useState('');
  const [question, setQuestion] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error' | 'no_account' | 'off' | 'unavailable' | 'key_changed'>('idle');
  const [keyNotice, setKeyNotice] = useState<ReturnType<typeof coachKeyNotice>>(null);
  const today = todayKey();
  const week = weekStart(today);

  useEffect(() => {
    alive.current = true;
    const current = () => alive.current && isAccountIdentityEpochCurrent({ version });
    latestWeight()
      .then((w) => { if (current()) setWeight(w ? { kg: w.kg, date: w.date } : null); })
      .catch(() => {});
    // The last 7 days, today included: what the client can see in their own diary.
    countCheckInLoggedDays(today)
      .then((days) => { if (current()) setDaysLogged(days); })
      .catch(() => {});
    return () => { alive.current = false; };
  }, [today, version]);

  const shownWeight = (kg: number) => `${formatNumber(displayWeight(kg, units), locale, 1)} ${weightUnit(units)}`;

  const send = async () => {
    const current = () => alive.current && isAccountIdentityEpochCurrent({ version });
    if (sendLock.current || !current()) return;
    // No chat in this build: say so plainly; no account read, no network.
    if (!FEATURES.chat) return setState('unavailable');
    sendLock.current = true;
    setState('sending');
    try {
      const account = await getLinkedAccount();
      if (!current()) return;
      if (!account) return setState('no_account');
      const checkIn: CheckIn = {
        v: 1,
        week,
        feeling,
        ...(shareWeight && weight ? { weightKg: weight.kg } : {}),
        ...(daysLogged !== null ? { daysLogged } : {}),
        ...(hardest.trim() ? { hardest } : {}),
        ...(proud.trim() ? { proud } : {}),
        ...(question.trim() ? { question } : {}),
      };
      const text = checkInText(checkIn, {
        title: (w) => t('checkin.msgTitle', { date: formatDateLong(w, locale) }),
        feeling: (n) => t('checkin.msgFeeling', { n, words: t(`checkin.feeling.${n}`) }),
        weight: (kg) => t('checkin.msgWeight', { weight: shownWeight(kg) }),
        days: (n) => t('checkin.msgDays', { count: n }),
        hardest: t('checkin.hardest'),
        proud: t('checkin.proud'),
        question: t('checkin.question'),
      });
      const deps = checkInChatDeps(current);
      const session = await startChat(deps);
      if (!current()) return;
      await sendChatText(deps, session, text);
      // This week's reminder is no longer needed (point 60); the next one stays.
      void markCheckinSent(account.appUserId, week)
        .then(() => applyReminders(useApp.getState().reminders, reminderTexts(t)))
        .catch(() => undefined);
      if (current()) setState('sent');
    } catch (e) {
      const notice = coachKeyNotice(e);
      if (notice && current()) {
        // Nothing was sealed or sent: the coach key from the server is not the one this phone trusts.
        setKeyNotice(notice);
        setState('key_changed');
      } else if (current()) setState(e instanceof ApiError && (e.code === 'not_enabled' || e.code === 'not_configured') ? 'off' : 'error');
    } finally {
      sendLock.current = false;
    }
  };

  if (state === 'sent') {
    return (
      <Screen dense>
        <PageHeader title={t('checkin.sentTitle')} subtitle={t('checkin.sentText', { coach: BRAND.coachName })} />
        <Button title={t('common.back')} icon="arrow-back-outline" onPress={goBack} />
        {FEATURES.chat && <CheckInReminderCard />}
      </Screen>
    );
  }

  return (
    <Screen dense>
      <Button title={t('common.back')} icon="arrow-back-outline" onPress={goBack} variant="secondary" />
      <PageHeader eyebrow={t('checkin.eyebrow')} title={t('checkin.title')} subtitle={t('checkin.subtitle', { date: formatDateLong(week, locale), coach: BRAND.coachName })} />
      <InfoNote icon="person-outline" text={t('checkin.recipient', { coach: BRAND.coachName })} />
      <InfoNote icon="lock-closed-outline" text={t('checkin.private', { coach: BRAND.coachName })} />

      <Card style={{ gap: spacing.md }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{t('checkin.feelingQ')}</Text>
        <Segmented<Feeling>
          value={feeling}
          onChange={setFeeling}
          options={([1, 2, 3, 4, 5] as const).map((n) => ({ value: n, label: String(n) }))}
        />
        <Small>{t(`checkin.feeling.${feeling}`)}</Small>
      </Card>

      <Card style={{ gap: spacing.sm }}>
        {daysLogged !== null && <Small>{t('checkin.daysNote', { count: daysLogged })}</Small>}
        {weight ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('checkin.shareWeight', { weight: shownWeight(weight.kg) })}</Text>
              <Small>{t('checkin.weightFrom', { date: formatDateLong(weight.date, locale) })}</Small>
            </View>
            <Switch value={shareWeight} onValueChange={setShareWeight} accessibilityLabel={t('checkin.shareWeight', { weight: shownWeight(weight.kg) })} />
          </View>
        ) : (
          <Small>{t('checkin.noWeight')}</Small>
        )}
      </Card>

      <Field label={t('checkin.hardest')} value={hardest} onChangeText={setHardest} multiline maxLength={CHECKIN_LIMITS.textChars} placeholder={t('checkin.hardestHint')} />
      <Field label={t('checkin.proud')} value={proud} onChangeText={setProud} multiline maxLength={CHECKIN_LIMITS.textChars} placeholder={t('checkin.proudHint')} />
      <Field label={t('checkin.question')} value={question} onChangeText={setQuestion} multiline maxLength={CHECKIN_LIMITS.textChars} />

      {state === 'no_account' && <InfoNote text={t('chat.needAccount')} />}
      {state === 'off' && <InfoNote text={t('chat.off')} />}
      {state === 'unavailable' && <InfoNote icon="information-circle-outline" text={t('checkin.unavailable', { coach: BRAND.coachName })} />}
      {state === 'error' && <ErrorNote text={t('chat.sendError')} />}
      {state === 'key_changed' && keyNotice && (
        <ErrorNote text={[t('coachKey.title'), t(keyNotice.text), keyNotice.code ? t('coachKey.code', { code: keyNotice.code }) : ''].filter(Boolean).join('\n')} />
      )}
      {confirming ? (
        <Card style={{ gap: spacing.sm }}>
          <InfoNote icon="lock-closed-outline" text={t('checkin.private', { coach: BRAND.coachName })} />
          <Button title={t('checkin.send', { coach: BRAND.coachName })} icon="send-outline" onPress={() => {
            setConfirming(false);
            void send();
          }} />
          <Button title={t('common.cancel')} variant="secondary" onPress={() => setConfirming(false)} />
        </Card>
      ) : (
        <Button title={t('checkin.send', { coach: BRAND.coachName })} icon="send-outline" onPress={() => setConfirming(true)} loading={state === 'sending'} />
      )}
      {FEATURES.chat && <CheckInReminderCard />}
    </Screen>
  );
}
