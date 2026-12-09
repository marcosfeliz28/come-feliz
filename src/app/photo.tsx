import { Ionicons } from '@expo/vector-icons';
import { CryptoDigestAlgorithm, digestStringAsync, randomUUID } from 'expo-crypto';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Image, Platform, Pressable, View } from 'react-native';
import { Text } from '../components/typography';

import { LockedCard } from '../components/LockedCard';
import { PhotoPackCard } from '../components/PhotoPackCard';
import { PortionControl } from '../components/PortionControl';
import { ScanOverlay } from '../components/ScanOverlay';
import { EdCard } from '../components/editorial';
import { EdSubScreen } from '../components/edSubScreen';
import { Badge, Body, Button, Chip, ErrorNote, Field, InfoNote, Segmented, SectionTitle, Small, SubHeading } from '../components/ui';
import { AI_PROVIDER } from '../config';
import { addEntries, kvDelete, kvGet, kvSet } from '../db/repo';
import { currentLocale } from '../i18n';
import { analyzePhoto, ApiError, reportAiResult } from '../lib/api';
import { AI_REPORT_NOTE_MAX, AI_REPORT_REASONS, aiReportPayload, type AiReportReason } from '../lib/aiReport';
import { dateParam } from '../lib/dates';
import { todayRoute } from '../lib/diaryNavigation';
import { formatNumber } from '../lib/format';
import { isMealType } from '../lib/meals';
import { getAppUserId, refreshPurchases } from '../lib/purchases';
import { type AiRow, initialRows } from '../lib/aiRows';
import { refreshCredits } from '../lib/credits';
import { creditSourceParts } from '../lib/creditSources';
import { canUseAiPhotos } from '../lib/access';
import { MEAL_TYPES, type MealType } from '../lib/types';
import { aiConsentIsCurrent, aiConsentNow, newAiConsent } from '../lib/aiConsent';
import { compressForAnalysis, resizeTarget, SERVER_MAX_BASE64_CHARS } from '../lib/photoCompress';
import { pendingPhotoUri } from '../lib/pendingPhotos';
import { parseDecimal } from '../lib/units';
import { answerUnknown, PHOTO_ATTEMPT_KV, reusableKey } from '../lib/photoAttempt';
import { useApp, useTier } from '../store/app';
import { radius, spacing, type, useColors } from '../theme';


type Row = AiRow;

/** A photo chosen but not yet prepared (compressed) for sending. */
type PhotoAsset = { uri: string; width: number; height: number };

/** A photo ready to send. The same idempotency key is reused when retrying it (see src/lib/photoAttempt.ts). */
type Pending = { uri: string; base64: string; key: string; hash: string };

type Phase =
  | { kind: 'idle' }
  /** preparing: compressing on the phone; sending: uploaded and being analyzed (one request, no progress). */
  | { kind: 'analyzing'; uri: string; step: 'preparing' | 'sending' }
  /** `key`: the analysis' Idempotency-Key, sent with a report of this result. */
  | { kind: 'results'; uri: string; key: string; rows: Row[]; notes?: string; remaining?: number }
  | { kind: 'error'; uri?: string; message: string; retry?: Pending; retryPhoto?: PhotoAsset };


/** Grams typed by the user, or null when invalid. */
function typedGrams(row: Row): number | null {
  const g = parseDecimal(row.gramsText);
  return Number.isFinite(g) && g > 0 && g <= 5000 ? g : null;
}

export default function PhotoScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const tier = useTier();
  const credits = useApp((s) => s.credits);
  const hideNumbers = useApp((s) => s.hideNumbers);
  const setCredits = useApp((s) => s.setCredits);
  const touchData = useApp((s) => s.touchData);
  const setUndo = useApp((s) => s.setUndo);
  // `pending`: the id of a photo saved earlier to log later (improvement 28), analyzed only if the user
  // asks. Only the id comes in the link; the file is looked up among this phone's saved photos.
  const params = useLocalSearchParams<{ meal?: string; date?: string; pending?: string }>();
  /** The saved photo's file: undefined while it is looked up, null if there is none. */
  const [savedUri, setSavedUri] = useState<string | null | undefined>(params.pending ? undefined : null);
  useEffect(() => {
    if (!params.pending) return;
    let alive = true;
    pendingPhotoUri(params.pending).then((uri) => {
      if (alive) setSavedUri(uri);
    });
    return () => {
      alive = false;
    };
  }, [params.pending]);
  const [meal, setMeal] = useState<MealType>(isMealType(params.meal) ? params.meal : 'snack');
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' });
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      refreshCredits();
    }, []),
  );

  if (!canUseAiPhotos(tier, credits?.remaining)) {
    return (
      <EdSubScreen title={t('photo.title')}>
        <LockedCard title={t('photo.lockedTitle')} body={t('photo.lockedBody')} icon="camera" />
      </EdSubScreen>
    );
  }

  const errorMessage = (e: unknown) => {
    if (e instanceof ApiError) {
      if (e.code === 'daily_limit') return t('photo.errors.daily_limit', { limit: e.limit ?? 10 });
      if (e.code.startsWith('session_')) return t('photo.errors.session');
      const known = [
        'not_entitled',
        'network',
        'not_configured',
        'image_too_large',
        'in_progress',
        'service_busy',
        'too_many_requests',
        'entitlement_error',
        'no_credits',
        'ambiguous',
        'too_many_failures',
        'too_many_in_progress',
      ];
      if (known.includes(e.code)) return t(`photo.errors.${e.code}`);
    }
    return t('photo.errors.generic');
  };

  /** Explicit permission before any photo is sent to our server and Anthropic. */
  const ensureConsent = async (): Promise<boolean> => {
    if (aiConsentIsCurrent(await kvGet<unknown>('aiConsent'))) return true;
    const body = t('photo.consent.body', { provider: AI_PROVIDER.name });
    const accepted =
      Platform.OS === 'web'
        ? window.confirm(`${t('photo.consent.title')}\n\n${body}`)
        : await new Promise<boolean>((resolve) =>
            Alert.alert(
              t('photo.consent.title'),
              body,
              [
                { text: t('photo.consent.decline'), style: 'cancel', onPress: () => resolve(false) },
                { text: t('photo.consent.accept'), onPress: () => resolve(true) },
              ],
              { cancelable: true, onDismiss: () => resolve(false) },
            ),
          );
    if (accepted) await kvSet('aiConsent', newAiConsent());
    return accepted;
  };

  const send = async (pending: Pending) => {
    // The consent is checked again here, at the moment of the upload: a direct retry, a pending photo or a photo chosen
    // before the person withdrew it in Settings must not go out.
    if (!(await aiConsentNow(() => kvGet<unknown>('aiConsent')))) {
      await kvDelete(PHOTO_ATTEMPT_KV).catch(() => {});
      setPhase({ kind: 'error', uri: pending.uri, message: t('photo.consent.revoked') });
      return;
    }
    setPhase({ kind: 'analyzing', uri: pending.uri, step: 'sending' });
    try {
      await kvSet(PHOTO_ATTEMPT_KV, { hash: pending.hash, key: pending.key, at: Date.now() });
      const res = await analyzePhoto(pending.base64, locale, pending.key, await getAppUserId());
      await kvDelete(PHOTO_ATTEMPT_KV).catch(() => {});
      if (typeof res.creditsRemaining === 'number') {
        const granted = credits?.granted ?? res.creditsRemaining;
        setCredits({ granted, used: Math.max(0, granted - res.creditsRemaining), remaining: res.creditsRemaining });
      }
      setPhase({
        kind: 'results',
        uri: pending.uri,
        key: pending.key,
        notes: res.notes,
        remaining: res.remainingToday ?? undefined,
        rows: initialRows(res.items),
      });
    } catch (e) {
      if (e instanceof ApiError && (e.code === 'not_entitled' || e.code === 'no_credits')) {
        // Purchases may have changed (refund, new pack, Coach months ended): re-read them.
        refreshPurchases().then(() => refreshCredits(true));
      }
      const code = e instanceof ApiError ? e.code : null;
      // With an answer (even an error) the key is spent; without one, it is kept for 15 minutes.
      if (!answerUnknown(code)) await kvDelete(PHOTO_ATTEMPT_KV).catch(() => {});
      const retryable =
        code !== null &&
        [
          'network',
          'in_progress',
          'too_many_in_progress',
          'ai_error',
          'ambiguous',
          'service_busy',
          'entitlement_error',
          'session_invalid',
          'session_expired',
        ].includes(code);
      // The server stores the answer to each Idempotency-Key and repeats it. Only without an answer
      // (network) or while it is still running is the same key reused; otherwise a retry is a new
      // analysis with a new key.
      const retry = answerUnknown(code) ? pending : { ...pending, key: randomUUID() };
      setPhase({ kind: 'error', uri: pending.uri, message: errorMessage(e), retry: retryable ? retry : undefined });
    }
  };

  const pick = async (source: 'camera' | 'library') => {
    let result: ImagePicker.ImagePickerResult;
    try {
      if (!(await ensureConsent())) return;
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          setPhase({ kind: 'error', message: t('photo.errors.camera') });
          return;
        }
        result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
      } else {
        result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
      }
    } catch {
      // The consent could not be read or saved, or the camera/library failed: say so instead of doing nothing.
      setPhase({ kind: 'error', message: t('photo.errors.generic') });
      return;
    }
    if (result.canceled || !result.assets?.[0]) return;
    await analyze(result.assets[0]);
  };

  /** A photo saved to log later: same consent, compression and credits as a new one. */
  const analyzeSaved = async (uri: string) => {
    try {
      if (!(await ensureConsent())) return;
    } catch {
      setPhase({ kind: 'error', uri, message: t('photo.errors.generic') });
      return;
    }
    const size = await new Promise<{ width: number; height: number } | null>((resolve) =>
      Image.getSize(
        uri,
        (width, height) => resolve({ width, height }),
        () => resolve(null),
      ),
    );
    if (!size) {
      setPhase({ kind: 'error', uri, message: t('photo.errors.generic') });
      return;
    }
    await analyze({ uri, ...size });
  };

  const analyze = async (asset: { uri: string; width: number; height: number }) => {
    setPhase({ kind: 'analyzing', uri: asset.uri, step: 'preparing' });
    let base64: string;
    try {
      // JPEG, ≤ 1024 px, aiming at ≤ 300 KB (photoCompress.ts): faster upload and cheaper analysis.
      const photo = await compressForAnalysis(async (maxSide, quality) => {
        let context = ImageManipulator.manipulate(asset.uri);
        const size = resizeTarget(asset.width, asset.height, maxSide);
        if (size) context = context.resize(size);
        const image = await context.renderAsync();
        const saved = await image.saveAsync({ compress: quality, format: SaveFormat.JPEG, base64: true });
        if (!saved.base64) throw new Error('no base64');
        return saved.base64;
      });
      if (photo.base64.length > SERVER_MAX_BASE64_CHARS) {
        setPhase({ kind: 'error', uri: asset.uri, message: t('photo.errors.image_too_large') });
        return;
      }
      base64 = photo.base64;
    } catch {
      setPhase({ kind: 'error', uri: asset.uri, message: t('photo.errors.generic'), retryPhoto: asset });
      return;
    }
    let pending: Pending;
    try {
      // The same photo sent again within 15 minutes, with no answer yet, keeps its key: never charged twice.
      const hash = await digestStringAsync(CryptoDigestAlgorithm.SHA256, base64);
      const key = reusableKey(await kvGet(PHOTO_ATTEMPT_KV), hash, Date.now()) ?? randomUUID();
      pending = { uri: asset.uri, base64, key, hash };
    } catch {
      // Nothing was sent: the screen must not stay on «preparing».
      setPhase({ kind: 'error', uri: asset.uri, message: t('photo.errors.generic'), retryPhoto: asset });
      return;
    }
    await send(pending);
  };

  /** Nutrients scaled to the grams the user typed (invalid input blocks saving; see `invalidRows`). */
  const scaled = (row: Row) => {
    const grams = typedGrams(row) ?? row.grams;
    const f = row.grams > 0 ? grams / row.grams : 1;
    return { grams, kcal: row.calories * f, protein: row.protein * f, carbs: row.carbs * f, fat: row.fat * f };
  };

  const updateRow = (index: number, patch: Partial<Row>) => {
    if (phase.kind !== 'results') return;
    setPhase({ ...phase, rows: phase.rows.map((r, i) => (i === index ? { ...r, ...patch } : r)) });
  };

  const addSelected = async () => {
    if (phase.kind !== 'results') return;
    const date = dateParam(params.date);
    const stamp = Date.now();
    const rows = phase.rows.filter((r) => r.selected);
    if (rows.length === 0 || rows.some((r) => typedGrams(r) === null)) return;
    // A second tap before the next render would log the meal twice (point 84): the ref changes at once, state does not.
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      const ids = await addEntries(
        rows.map((r, i) => {
          const s = scaled(r);
          return {
            date,
            meal,
            foodKey: `ai:${stamp}-${i}`,
            name: r.name,
            brand: null,
            grams: s.grams,
            servingLabel: `${formatNumber(s.grams, locale)} g`,
            quantity: 1,
            kcal: s.kcal,
            protein: s.protein,
            carbs: s.carbs,
            fat: s.fat,
          };
        }),
      );
      touchData();
      setUndo({ message: t('plateBuilder.saved', { count: ids.length, meal: t(`meals.${meal}`) }), ids });
      router.dismissTo(todayRoute(date));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const selectedCount = phase.kind === 'results' ? phase.rows.filter((r) => r.selected).length : 0;
  const outOfCredits = credits?.remaining === 0;
  const invalidRows = phase.kind === 'results' && phase.rows.some((r) => r.selected && typedGrams(r) === null);

  return (
    <EdSubScreen title={t('photo.title')}>
      {credits && <Small style={{ textAlign: 'center' }}>{t('credits.remaining', { count: credits.remaining })}</Small>}
      {credits?.sources && credits.remaining > 0 ? (
        <Small style={{ textAlign: 'center' }}>
          {creditSourceParts(credits.sources)
            .map((p) => t(`credits.from.${p.key}`, { count: p.count }))
            .join(' · ')}
        </Small>
      ) : null}
      {outOfCredits && <PhotoPackCard emphasis />}

      {phase.kind === 'idle' && savedUri ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ borderRadius: radius.lg, overflow: 'hidden' }}>
            <Image
              source={{ uri: savedUri }}
              style={{ width: '100%', aspectRatio: 4 / 3, backgroundColor: c.surfaceAlt }}
              resizeMode="cover"
              accessible
              accessibilityLabel={t('pending.yourPhoto')}
            />
          </View>
          <Button title={t('photo.analyzeSaved')} icon="sparkles-outline" onPress={() => analyzeSaved(savedUri)} disabled={outOfCredits} />
          <Small>{t('photo.analyzeSavedHint')}</Small>
        </View>
      ) : null}

      {phase.kind === 'idle' && savedUri === null && (
        <EdCard style={{ alignItems: 'center', gap: spacing.lg }}>
          <View style={{ backgroundColor: c.primarySoft, borderRadius: 999, padding: spacing.lg }}>
            <Ionicons name="camera" size={40} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
          </View>
          <Body center>{t('photo.intro')}</Body>
          <Small style={{ textAlign: 'center' }}>{t('photo.tips')}</Small>
        </EdCard>
      )}

      {'uri' in phase && phase.uri ? (
        <View style={{ borderRadius: radius.lg, overflow: 'hidden' }}>
          <Image
            source={{ uri: phase.uri }}
            style={{ width: '100%', aspectRatio: 4 / 3, backgroundColor: c.surfaceAlt }}
            resizeMode="cover"
            accessible
            accessibilityLabel={t('pending.yourPhoto')}
          />
          {phase.kind === 'analyzing' && <ScanOverlay />}
        </View>
      ) : null}

      {phase.kind === 'analyzing' && <AnalyzingStatus step={phase.step} />}

      {phase.kind === 'error' && (
        <ErrorNote
          text={phase.message}
          retryLabel={t('common.retry')}
          onRetry={phase.retry || phase.retryPhoto ? () => (phase.retry ? send(phase.retry) : phase.retryPhoto && analyze(phase.retryPhoto)) : undefined}
        />
      )}

      {phase.kind === 'results' && (
        <>
          <SectionTitle>{t('photo.resultsTitle')}</SectionTitle>
          {phase.rows.length === 0 ? (
            <Body muted>{t('photo.nothingFound')}</Body>
          ) : (
            <>
              <Small>{t('photo.adjust')}</Small>
              {phase.rows.map((row, i) => {
                const s = scaled(row);
                return (
                  <EdCard key={i} style={{ gap: spacing.sm, opacity: row.selected ? 1 : 0.55 }}>
                    <Pressable
                      onPress={() => updateRow(i, { selected: !row.selected })}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: row.selected }}
                      aria-checked={row.selected}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
                    >
                      <Ionicons name={row.selected ? 'checkbox' : 'square-outline'} size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={{ color: c.text, ...type.bodyStrong }}>{row.name}</Text>
                        <Text style={{ color: c.textMuted, ...type.caption }}>{row.portion}</Text>
                      </View>
                      <Badge
                        label={t(`photo.confidence.${row.confidence}`)}
                        color={row.confidence === 'low' ? c.warningText : c.success}
                      />
                    </Pressable>
                    {row.check === 'inconsistent' && (
                      <Text style={{ color: c.warningText, ...type.bodySmall }} accessibilityRole="alert">
                        {t('photo.checkValues')}
                      </Text>
                    )}
                    {row.selected && (
                      <PortionControl
                        gramsText={row.gramsText}
                        onChange={(v) => updateRow(i, { gramsText: v })}
                        estimateGrams={row.grams}
                        label={t('photo.gramsOf', { name: row.name })}
                        error={typedGrams(row) === null ? t('common.invalidNumber') : null}
                      />
                    )}
                    {!hideNumbers && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                      <Small style={{ flex: 1 }}>
                        {`${t('macros.protein')} ${formatNumber(s.protein, locale, 1)} g · ${t('macros.carbs')} ${formatNumber(s.carbs, locale, 1)} g · ${t('macros.fat')} ${formatNumber(s.fat, locale, 1)} g`}
                      </Small>
                      <Text style={{ color: c.text, ...type.bodyStrong }}>
                        {formatNumber(s.kcal, locale)} {t('common.kcal')}
                      </Text>
                    </View>
                    )}
                  </EdCard>
                );
              })}
            </>
          )}
          {phase.notes ? <Body muted>{phase.notes}</Body> : null}
          <Small>{t('photo.disclaimer')}</Small>
          {phase.remaining !== undefined && <Small>{t('photo.remaining', { count: phase.remaining })}</Small>}

          {phase.rows.length > 0 && (
            <>
              <Segmented<MealType>
                value={meal}
                onChange={setMeal}
                options={MEAL_TYPES.map((m) => ({ value: m, label: t(`meals.${m}`) }))}
              />
              <Button
                title={t('photo.addSelected', { count: selectedCount })}
                icon="add"
                onPress={addSelected}
                loading={saving}
                disabled={selectedCount === 0 || invalidRows}
              />
            </>
          )}
          <ReportResult key={phase.key} rows={phase.rows} requestKey={phase.key} />
        </>
      )}

      {phase.kind !== 'analyzing' && (
        <View style={{ gap: spacing.md }}>
          <Button
            title={phase.kind === 'idle' ? t('photo.takePhoto') : t('photo.another')}
            icon="camera"
            variant={phase.kind === 'results' ? 'secondary' : 'primary'}
            onPress={() => pick('camera')}
            disabled={outOfCredits}
          />
          <Button
            title={t('photo.pickPhoto')}
            icon="images-outline"
            variant="secondary"
            onPress={() => pick('library')}
            disabled={outOfCredits}
          />
        </View>
      )}
    </EdSubScreen>
  );
}

/** What is happening while a photo is analyzed, in words (no made-up percentage). */
function AnalyzingStatus({ step }: { step: 'preparing' | 'sending' }) {
  const { t } = useTranslation();
  const c = useColors();
  const [slow, setSlow] = useState(false);
  // Mounted for the whole wait (both steps), so this measures the total time.
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 20_000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <View style={{ gap: spacing.sm, alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, justifyContent: 'center' }}>
        <ActivityIndicator color={c.primary} />
        <Body accessibilityLiveRegion="polite">{step === 'preparing' ? t('photo.preparing') : t('photo.analyzing')}</Body>
      </View>
      {slow && <Small style={{ textAlign: 'center' }}>{t('photo.slow')}</Small>}
    </View>
  );
}

/**
 * «Reportar un problema con este resultado» (src/lib/aiReport.ts): a reason, an optional note and what the
 * AI answered go to the server, never the photo. Starts closed; one report per result.
 */
function ReportResult({ rows, requestKey }: { rows: readonly Row[]; requestKey: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<AiReportReason | null>(null);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  if (status === 'sent') return <InfoNote icon="checkmark-circle-outline" text={t('photo.report.sent')} />;
  if (!open) return <Button title={t('photo.report.open')} icon="flag-outline" variant="ghost" small onPress={() => setOpen(true)} />;

  const submit = async () => {
    if (!reason) return;
    setStatus('sending');
    try {
      await reportAiResult(aiReportPayload(reason, note, requestKey, rows));
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <EdCard style={{ gap: spacing.md }}>
      <SubHeading>{t('photo.report.title')}</SubHeading>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {AI_REPORT_REASONS.map((r) => (
          <Chip key={r} label={t(`photo.report.reasons.${r}`)} selected={reason === r} tone="strong" onPress={() => setReason(r)} />
        ))}
      </View>
      <Field
        label={`${t('photo.report.note')} (${t('common.optional')})`}
        value={note}
        onChangeText={setNote}
        multiline
        maxLength={AI_REPORT_NOTE_MAX}
      />
      <Small>{t('photo.report.privacy')}</Small>
      {status === 'error' && <ErrorNote text={t('photo.report.error')} />}
      <Button title={t('photo.report.send')} icon="send-outline" onPress={submit} loading={status === 'sending'} disabled={!reason} />
      <Button title={t('common.cancel')} variant="ghost" small onPress={() => setOpen(false)} />
    </EdCard>
  );
}
