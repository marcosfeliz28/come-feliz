import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Image, Platform, Pressable, Switch, View } from 'react-native';
import { EdPanel, EdSubScreen } from '../components/edSubScreen';
import { Text } from '../components/typography';

import { CheckInReminderCard } from '../components/CheckInReminderCard';
import { Button, Chip, ErrorNote, Field, InfoNote, Segmented, Small, SubHeading } from '../components/ui';
import { BRAND, FEATURES } from '../config';
import { countCheckInLoggedDays, latestWeight } from '../db/repo';
import { currentLocale } from '../i18n';
import { getActiveAppUserId, getLinkedAccount } from '../lib/accountState';
import { isAccountIdentityEpochCurrent } from '../lib/accountIdentityEpoch';
import { ApiError, chatPhotoPart } from '../lib/api';
import { checkInChatDeps } from '../lib/chatDeps';
import { sendChatText, startChat } from '../lib/chatClient';
import { coachKeyNotice } from '../lib/coachKeyPin';
import { CHECKIN_LIMITS, checkInText, weekStart, type CheckIn } from '../lib/checkin';
import { checkInDraftStore, clearCheckInDraft, loadCheckInDraft, saveCheckInDraft } from '../lib/checkinDraft';
import { clearDraftPhotos, existingDraftPhotos, keepDraftPhoto } from '../lib/checkinDraftPhotos';
import { prepareCheckInPhoto } from '../lib/checkinPhotoPrep';
import { CHECKIN_PHOTO_ANGLES, CHECKIN_PHOTO_LIMITS, checkInPhotoRef, newCheckInPhotoId, uploadCheckInPhoto, type CheckInPhotoAngle, type CheckInPhotoRef } from '../lib/checkinPhotos';
import { TEXT_MAX_CHARS } from '../lib/chatPayload';
import { chatRandom } from '../lib/chatKeys';
import { addProgressPhoto } from '../lib/progressPhotos';
import { useSecureScreen } from '../lib/secureScreen';
import { markCheckinSent } from '../lib/checkinReminderSource';
import { applyReminders, reminderTexts } from '../lib/notifications';
import { todayKey } from '../lib/dates';
import { formatDateLong, formatNumber } from '../lib/format';
import { CM_PER_IN, displayWeight, parseDecimal, weightUnit } from '../lib/units';
import { useAccountEpochVersion } from '../lib/useAccountEpochVersion';
import { useApp } from '../store/app';
import { DENSITY, spacing, type, useColors } from '../theme';
import { HIDDEN_SWITCH_A11Y, switchRowA11y } from '../lib/a11yState';

type Feeling = CheckIn['feeling'];
/** `angle`: optional tag (L3-11), never required. */
type PickedPhoto = { uri: string; width: number; height: number; angle?: CheckInPhotoAngle };

const withAngle = (p: PickedPhoto, angle: CheckInPhotoAngle | undefined): PickedPhoto => {
  const { angle: _old, ...rest } = p;
  return angle ? { ...rest, angle } : rest;
};

/**
 * «Enviar chequeo» (coaching improvement 1; approved redesign, QA encargo 32 step 3): a few questions once a week,
 * sent to Marcos through the encrypted chat. Coach always opens it; the form always renders, never a blank screen.
 * The weight goes only if the client turns it on; the days logged come from the app. Nothing is sent until the
 * confirmation. In a build without the chat (FEATURES.chat off: store and QA builds today) «Enviar» explains that
 * this version can't send it yet, and nothing leaves the phone.
 */
export default function CheckInScreen() {
  // L3-41: the check-in can hold progress photos: hidden from Android's recent-apps view while it is in front.
  useSecureScreen();
  const version = useAccountEpochVersion();
  // While the phone's profile is switching, no owner's data is shown: an explanatory state, never a blank screen.
  return version === null ? <CheckInSwitching /> : <CheckInForAccount key={version} version={version} />;
}

function CheckInSwitching() {
  const { t } = useTranslation();
  return (
    <EdSubScreen dense fallback="/coach" gap={DENSITY.section} eyebrow={t('checkin.eyebrow')} title={t('checkin.open')}>
      <InfoNote icon="time-outline" text={t('checkin.switching')} />
    </EdSubScreen>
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
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error' | 'photo_error' | 'too_long' | 'no_account' | 'off' | 'unavailable' | 'key_changed'>('idle');
  /** Point 60: optional measurements (typed in the person's units) and up to 3 photos, sent only if they turn it on. */
  const [waist, setWaist] = useState('');
  const [hip, setHip] = useState('');
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [sendPhotos, setSendPhotos] = useState(false);
  const [localPhotos, setLocalPhotos] = useState<'saved' | 'failed' | null>(null);
  const [keyNotice, setKeyNotice] = useState<ReturnType<typeof coachKeyNotice>>(null);
  const today = todayKey();
  const week = weekStart(today);

  // L2-04: the answers and the photos chosen survive closing the app (src/lib/checkinDraft.ts). Nothing is saved before the
  // draft was read, so an empty form never overwrites it; nothing is saved once the check-in went.
  const draftOwner = useRef<string | null | undefined>(undefined);
  const [draftReady, setDraftReady] = useState(false);
  const sent = useRef(false);
  useEffect(() => {
    let active = true;
    (async () => {
      const owner = await Promise.resolve()
        .then(() => getActiveAppUserId())
        .catch(() => null);
      const draft = await loadCheckInDraft(checkInDraftStore, owner, week);
      if (!active || !isAccountIdentityEpochCurrent({ version })) return;
      draftOwner.current = owner;
      if (draft) {
        setFeeling(draft.feeling);
        setShareWeight(draft.shareWeight);
        setHardest(draft.hardest);
        setProud(draft.proud);
        setQuestion(draft.question);
        setWaist(draft.waist);
        setHip(draft.hip);
        setPhotos(existingDraftPhotos(draft.photos));
        setSendPhotos(draft.sendPhotos);
      }
      setDraftReady(true);
    })();
    return () => {
      active = false;
    };
  }, [week, version]);
  useEffect(() => {
    if (!draftReady || sent.current || draftOwner.current === undefined) return;
    const owner = draftOwner.current;
    const timer = setTimeout(() => {
      if (sent.current) return;
      void saveCheckInDraft(checkInDraftStore, owner, week, { feeling, shareWeight, hardest, proud, question, waist, hip, photos, sendPhotos });
    }, 300);
    return () => clearTimeout(timer);
  }, [draftReady, week, feeling, shareWeight, hardest, proud, question, waist, hip, photos, sendPhotos]);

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
  const lengthUnit = units === 'imperial' ? 'in' : 'cm';
  const shownLength = (cm: number) => `${formatNumber(units === 'imperial' ? cm / CM_PER_IN : cm, locale, 1)} ${lengthUnit}`;
  /** A typed measurement in cm, or null when empty; 'bad' when it is out of the range the check-in keeps. */
  const cmOf = (typed: string): number | null | 'bad' => {
    if (!typed.trim()) return null;
    const n = parseDecimal(typed);
    const cm = units === 'imperial' ? n * CM_PER_IN : n;
    return Number.isFinite(cm) && cm >= CHECKIN_LIMITS.cmMin && cm <= CHECKIN_LIMITS.cmMax ? Math.round(cm * 10) / 10 : 'bad';
  };
  const waistCm = cmOf(waist);
  const hipCm = cmOf(hip);
  const rangeText = t('checkin.measure.invalid', {
    min: formatNumber(units === 'imperial' ? CHECKIN_LIMITS.cmMin / CM_PER_IN : CHECKIN_LIMITS.cmMin, locale, 0),
    max: formatNumber(units === 'imperial' ? CHECKIN_LIMITS.cmMax / CM_PER_IN : CHECKIN_LIMITS.cmMax, locale, 0),
    unit: lengthUnit,
  });

  const pickPhoto = async (source: 'camera' | 'library') => {
    if (photos.length >= CHECKIN_PHOTO_LIMITS.photos) return;
    let result: ImagePicker.ImagePickerResult;
    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) return Alert.alert(t('checkin.photos.cameraDenied'));
        result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.9 });
      } else {
        result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
      }
    } catch {
      return;
    }
    const asset = result.canceled ? undefined : result.assets?.[0];
    if (!asset || !alive.current) return;
    // A copy the draft can find again after the app is closed (the picker's own file may be cleaned up).
    const kept = keepDraftPhoto({ uri: asset.uri, width: asset.width, height: asset.height });
    setPhotos((list) => [...list, kept].slice(0, CHECKIN_PHOTO_LIMITS.photos));
  };

  const send = async () => {
    const current = () => alive.current && isAccountIdentityEpochCurrent({ version });
    if (sendLock.current || !current()) return;
    /** Photos that will not be sent (switch off, or the check-in can't go): kept only on this phone, once. */
    const keepPhotosLocal = async () => {
      if (photos.length === 0) return;
      try {
        for (const p of photos) await addProgressPhoto(p, today);
        if (current()) {
          setLocalPhotos('saved');
          setPhotos([]);
        }
      } catch {
        if (current()) setLocalPhotos('failed');
      }
    };
    // No chat in this build: say so plainly; no account read, no network. Picked photos stay on the phone.
    if (!FEATURES.chat) {
      await keepPhotosLocal();
      return setState('unavailable');
    }
    sendLock.current = true;
    setState('sending');
    try {
      const account = await getLinkedAccount();
      if (!current()) return;
      if (!account) {
        await keepPhotosLocal();
        return setState('no_account');
      }
      const deps = checkInChatDeps(current);
      const session = await startChat(deps);
      if (!current()) return;
      // Photos the client chose to send: re-encoded first, so their references go in the text, which is checked
      // against the chat's limit before anything is uploaded. If a photo fails, the check-in is not sent.
      let ready: { ref: CheckInPhotoRef; bytes: Uint8Array }[] = [];
      if (sendPhotos && photos.length > 0) {
        try {
          for (const p of photos) {
            const bytes = await prepareCheckInPhoto(p);
            ready = [...ready, { ref: checkInPhotoRef(newCheckInPhotoId(chatRandom), bytes, p.angle), bytes }];
          }
        } catch {
          if (current()) setState('photo_error');
          return;
        }
        if (!current()) return;
      }
      const checkIn: CheckIn = {
        v: 1,
        week,
        feeling,
        ...(shareWeight && weight ? { weightKg: weight.kg } : {}),
        ...(daysLogged !== null ? { daysLogged } : {}),
        ...(hardest.trim() ? { hardest } : {}),
        ...(proud.trim() ? { proud } : {}),
        ...(question.trim() ? { question } : {}),
        ...(typeof waistCm === 'number' ? { waistCm } : {}),
        ...(typeof hipCm === 'number' ? { hipCm } : {}),
        ...(ready.length ? { photos: ready.map((r) => r.ref) } : {}),
      };
      const text = checkInText(checkIn, {
        title: (w) => t('checkin.msgTitle', { date: formatDateLong(w, locale) }),
        feeling: (n) => t('checkin.msgFeeling', { n, words: t(`checkin.feeling.${n}`) }),
        weight: (kg) => t('checkin.msgWeight', { weight: shownWeight(kg) }),
        days: (n) => t('checkin.msgDays', { count: n }),
        hardest: t('checkin.hardest'),
        proud: t('checkin.proud'),
        question: t('checkin.question'),
        waist: (cm) => t('checkin.msgWaist', { value: shownLength(cm) }),
        hip: (cm) => t('checkin.msgHip', { value: shownLength(cm) }),
        photos: (n) => t('checkin.msgPhotos', { count: n }),
        angle: (a) => t(`checkin.photos.angle.${a}`),
      });
      // Long answers (the data line repeats them): say so before uploading anything, instead of failing after.
      if ([...text.trim()].length > TEXT_MAX_CHARS) return setState('too_long');
      try {
        for (const r of ready) {
          await uploadCheckInPhoto({ random: chatRandom, part: (id, idx, total, box) => chatPhotoPart(id, idx, total, box, current) }, session, r.bytes, r.ref.id);
          if (!current()) return;
        }
      } catch (e) {
        if (e instanceof ApiError && (e.code === 'not_enabled' || e.code === 'not_configured')) throw e;
        if (current()) setState('photo_error');
        return;
      }
      await sendChatText(deps, session, text);
      // Sent: the draft goes now, before anything else can fail, so reopening never offers to send it again.
      sent.current = true;
      void clearCheckInDraft(checkInDraftStore);
      // Photos not sent stay only on this phone, with the other progress photos.
      if (!sendPhotos) await keepPhotosLocal();
      clearDraftPhotos();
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
      } else if (current()) {
        const off = e instanceof ApiError && (e.code === 'not_enabled' || e.code === 'not_configured');
        if (off) await keepPhotosLocal();
        setState(off ? 'off' : 'error');
      }
    } finally {
      sendLock.current = false;
    }
  };

  if (state === 'sent') {
    return (
      <EdSubScreen dense onBack={goBack} gap={DENSITY.section} title={t('checkin.sentTitle')} subtitle={t('checkin.sentText', { coach: BRAND.coachName })}>
        {localPhotos === 'saved' && <InfoNote icon="images-outline" text={t('checkin.photos.savedLocal')} />}
        {localPhotos === 'failed' && <ErrorNote text={t('checkin.photos.localError')} />}
        <Button title={t('common.back')} icon="arrow-back-outline" onPress={goBack} />
        {FEATURES.chat && <CheckInReminderCard />}
      </EdSubScreen>
    );
  }

  return (
    <EdSubScreen
      dense
      onBack={goBack}
      gap={DENSITY.section}
      eyebrow={t('checkin.eyebrow')}
      title={t('checkin.title')}
      subtitle={t('checkin.subtitle', { date: formatDateLong(week, locale), coach: BRAND.coachName })}
    >
      <InfoNote icon="person-outline" text={t('checkin.recipient', { coach: BRAND.coachName })} />
      <InfoNote icon="lock-closed-outline" text={t('checkin.private', { coach: BRAND.coachName })} />

      <EdPanel style={{ gap: spacing.md }}>
        <SubHeading>{t('checkin.feelingQ')}</SubHeading>
        <Segmented<Feeling>
          value={feeling}
          onChange={setFeeling}
          options={([1, 2, 3, 4, 5] as const).map((n) => ({ value: n, label: String(n) }))}
        />
        <Small>{t(`checkin.feeling.${feeling}`)}</Small>
      </EdPanel>

      <EdPanel style={{ gap: spacing.sm }}>
        {daysLogged !== null && <Small>{t('checkin.daysNote', { count: daysLogged })}</Small>}
        {weight ? (
          <Pressable
            accessibilityRole="switch"
            {...switchRowA11y(t('checkin.shareWeight', { weight: shownWeight(weight.kg) }), shareWeight, t('checkin.weightFrom', { date: formatDateLong(weight.date, locale) }))}
            onPress={() => setShareWeight(!shareWeight)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: c.text, ...type.bodyStrong }}>{t('checkin.shareWeight', { weight: shownWeight(weight.kg) })}</Text>
              <Small>{t('checkin.weightFrom', { date: formatDateLong(weight.date, locale) })}</Small>
            </View>
            <Switch value={shareWeight} onValueChange={setShareWeight} {...HIDDEN_SWITCH_A11Y} />
          </Pressable>
        ) : (
          <Small>{t('checkin.noWeight')}</Small>
        )}
      </EdPanel>

      <Field label={t('checkin.hardest')} value={hardest} onChangeText={setHardest} multiline maxLength={CHECKIN_LIMITS.textChars} placeholder={t('checkin.hardestHint')} />
      <Field label={t('checkin.proud')} value={proud} onChangeText={setProud} multiline maxLength={CHECKIN_LIMITS.textChars} placeholder={t('checkin.proudHint')} />
      <Field label={t('checkin.question')} value={question} onChangeText={setQuestion} multiline maxLength={CHECKIN_LIMITS.textChars} />

      <EdPanel style={{ gap: spacing.sm }}>
        <SubHeading>{t('checkin.measure.title')}</SubHeading>
        <Small>{t('checkin.measure.hint')}</Small>
        <Field label={t('checkin.measure.waist', { unit: lengthUnit })} value={waist} onChangeText={setWaist} keyboardType="decimal-pad" maxLength={6} />
        {waistCm === 'bad' && <Small>{rangeText}</Small>}
        <Field label={t('checkin.measure.hip', { unit: lengthUnit })} value={hip} onChangeText={setHip} keyboardType="decimal-pad" maxLength={6} />
        {hipCm === 'bad' && <Small>{rangeText}</Small>}
      </EdPanel>

      <EdPanel style={{ gap: spacing.sm }}>
        <SubHeading>{t('checkin.photos.title')}</SubHeading>
        {Platform.OS === 'web' ? (
          <Small>{t('checkin.photos.web')}</Small>
        ) : (
          <>
            <Small>{t('checkin.photos.hint')}</Small>
            {photos.length > 0 && (
              <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
                {photos.map((p, i) => (
                  <View key={p.uri} style={{ gap: 2, alignItems: 'center' }}>
                    <Image source={{ uri: p.uri }} style={{ width: 88, height: 88, borderRadius: 8 }} accessible accessibilityLabel={[t('checkin.photos.photoA11y', { n: i + 1 }), p.angle ? t(`checkin.photos.angle.${p.angle}`) : null].filter(Boolean).join(', ')} accessibilityIgnoresInvertColors />
                    <Button title="✕" variant="secondary" accessibilityLabel={t('checkin.photos.removeA11y', { n: i + 1 })} onPress={() => setPhotos((list) => list.filter((_, j) => j !== i))} />
                  </View>
                ))}
              </View>
            )}
            {/* L3-11: an optional angle for each photo (tap again to clear it); never required to send or keep. */}
            {photos.length > 0 && (
              <View style={{ gap: spacing.xs }}>
                <Small>{t('checkin.photos.angleHint')}</Small>
                {photos.map((p, i) => (
                  <View key={`angle-${p.uri}`} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs }}>
                    <Text style={{ color: c.text, ...type.bodySmall, minWidth: 56 }}>{t('checkin.photos.photoN', { n: i + 1 })}</Text>
                    {CHECKIN_PHOTO_ANGLES.map((a) => (
                      <Chip
                        key={a}
                        label={t(`checkin.photos.angle.${a}`)}
                        accessibilityLabel={t('checkin.photos.angleA11y', { n: i + 1, angle: t(`checkin.photos.angle.${a}`) })}
                        selected={p.angle === a}
                        onPress={() => setPhotos((list) => list.map((x, j) => (j === i ? withAngle(x, x.angle === a ? undefined : a) : x)))}
                      />
                    ))}
                  </View>
                ))}
              </View>
            )}
            {photos.length < CHECKIN_PHOTO_LIMITS.photos && (
              <View style={{ gap: spacing.xs }}>
                <Button title={t('checkin.photos.camera')} icon="camera-outline" variant="secondary" onPress={() => void pickPhoto('camera')} />
                <Button title={t('checkin.photos.library')} icon="images-outline" variant="secondary" onPress={() => void pickPhoto('library')} />
              </View>
            )}
            {photos.length > 0 && !FEATURES.chat && <Small>{t('checkin.photos.sendOff')}</Small>}
            {photos.length > 0 && FEATURES.chat && (
              <>
                <Pressable
                  accessibilityRole="switch"
                  {...switchRowA11y(t('checkin.photos.send', { coach: BRAND.coachName }), sendPhotos)}
                  onPress={() => setSendPhotos(!sendPhotos)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 }}
                >
                  <Text style={{ flex: 1, color: c.text, ...type.bodyStrong }}>{t('checkin.photos.send', { coach: BRAND.coachName })}</Text>
                  <Switch value={sendPhotos} onValueChange={setSendPhotos} {...HIDDEN_SWITCH_A11Y} />
                </Pressable>
                <Small>{sendPhotos ? t('checkin.photos.sendOn', { coach: BRAND.coachName }) : t('checkin.photos.sendOff')}</Small>
              </>
            )}
          </>
        )}
      </EdPanel>

      {state === 'no_account' && <InfoNote text={t('chat.needAccount')} />}
      {state === 'off' && <InfoNote text={t('chat.off')} />}
      {state === 'unavailable' && <InfoNote icon="information-circle-outline" text={t('checkin.unavailable', { coach: BRAND.coachName })} />}
      {state === 'error' && <ErrorNote text={t('chat.sendError')} />}
      {state === 'photo_error' && <ErrorNote text={t('checkin.photos.error')} />}
      {state === 'too_long' && <ErrorNote text={t('checkin.tooLong')} />}
      {localPhotos === 'saved' && <InfoNote icon="images-outline" text={t('checkin.photos.savedLocal')} />}
      {localPhotos === 'failed' && <ErrorNote text={t('checkin.photos.localError')} />}
      {state === 'key_changed' && keyNotice && (
        <>
          <ErrorNote text={[t('coachKey.title'), t(keyNotice.text), keyNotice.code ? t('coachKey.code', { code: keyNotice.code }) : ''].filter(Boolean).join('\n')} />
          {/* L3-32: compare the codes with the coach, guided. */}
          <Button variant="secondary" title={t('keyCheck.open')} icon="shield-checkmark-outline" onPress={() => router.push({ pathname: '/key-check', params: keyNotice.code ? { coach: keyNotice.code } : {} })} />
        </>
      )}
      {confirming ? (
        <EdPanel style={{ gap: spacing.sm }}>
          <InfoNote icon="lock-closed-outline" text={t('checkin.private', { coach: BRAND.coachName })} />
          <Button title={t('checkin.send', { coach: BRAND.coachName })} icon="send-outline" onPress={() => {
            setConfirming(false);
            void send();
          }} />
          <Button title={t('common.cancel')} variant="secondary" onPress={() => setConfirming(false)} />
        </EdPanel>
      ) : (
        <Button title={t('checkin.send', { coach: BRAND.coachName })} icon="send-outline" onPress={() => setConfirming(true)} loading={state === 'sending'} />
      )}
      {FEATURES.chat && <CheckInReminderCard />}
    </EdSubScreen>
  );
}
