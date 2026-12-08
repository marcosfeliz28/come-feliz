import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';
import { Text } from '../components/typography';

import { TANDA3_OBJECTS } from '../components/approvedObjects';
import { Body, Button, Card, ErrorNote, InfoNote, PageHeader, Screen, StatusPill } from '../components/ui';
import { FEATURES } from '../config';
import { currentLocale } from '../i18n';
import { refreshCredits } from '../lib/credits';
import { toDateKey } from '../lib/dates';
import { formatDateLong } from '../lib/format';
import { useForeground } from '../lib/foreground';
import { redeemStoreCode, refreshPurchases, whenPurchasesReady } from '../lib/purchases';
import { coachTimeActive } from '../lib/tiers';
import { useApp } from '../store/app';
import { font, spacing, useColors } from '../theme';

type Step = 'idle' | 'opening' | 'waiting' | 'checking' | 'error';

/** What the store has given this account, as the phone knows it: tools, AI photos and the retired Coach months. */
type Owned = { entitlements: readonly string[]; photos: number | null; coachUntil: string | null };

/**
 * Whether something arrived since the store's sheet was opened: a new tool (Macros Avanzada, the Versión completa), more AI
 * photos, or (only for whoever still has them) Coach months moved forward. Not tied to one product (structure of 7 Dec 2026).
 */
function gainedSince(before: Owned, now: Owned): boolean {
  if (now.entitlements.some((e) => !before.entitlements.includes(e))) return true;
  if (now.photos !== null && now.photos > (before.photos ?? now.photos)) return true;
  return now.coachUntil !== before.coachUntil && coachTimeActive(now.coachUntil);
}

/**
 * «Tengo un código» (preview builds only; redesign of 2 October 2026, COA01, updated to the structure of 7 Dec 2026). An
 * official App Store offer code or Google Play promo code is checked and redeemed by the store, and the app never sees the
 * code. So there is no code field here pretending to validate anything: the screen explains that, opens the store once (a
 * second tap can't open it again), and says when what the code included arrived.
 */
export default function RedeemScreen() {
  // Off in store builds (audit of 7 Dec 2026, E14): not even a link opens it there.
  return FEATURES.codeRedemption ? <RedeemContent /> : null;
}

function RedeemContent() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const coachUntil = useApp((s) => s.coachUntil);
  const entitlements = useApp((s) => s.toolEntitlements);
  const photos = useApp((s) => s.credits?.granted ?? null);
  const [available, setAvailable] = useState<boolean | null>(Platform.OS === 'web' ? false : null);
  const [step, setStep] = useState<Step>('idle');
  const [arrived, setArrived] = useState(false);
  /** What the account had when the store was opened; undefined while not redeeming. */
  const from = useRef<Owned | undefined>(undefined);
  const busy = useRef(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    whenPurchasesReady()
      .then(setAvailable)
      .catch(() => setAvailable(false));
  }, []);

  // What the code included arrives through RevenueCat's listener (iOS sheet) or when the app comes back from Google Play.
  useEffect(() => {
    if (from.current === undefined || !gainedSince(from.current, { entitlements: entitlements ?? [], photos, coachUntil })) return;
    from.current = undefined;
    setArrived(true);
    setStep('idle');
    refreshCredits(true);
  }, [coachUntil, entitlements, photos]);

  const check = async () => {
    setStep('checking');
    try {
      await refreshPurchases();
      // A code for AI photos shows up in the server's credits, not in the store's entitlements.
      refreshCredits(true);
    } catch {
      // The listener or the next check will catch up; the screen keeps waiting.
    }
    setStep((s) => (s === 'checking' ? 'waiting' : s));
  };

  useForeground(() => {
    if (from.current !== undefined) check();
  });

  const open = async () => {
    if (busy.current) return;
    busy.current = true;
    setStep('opening');
    setArrived(false);
    from.current = { entitlements: entitlements ?? [], photos, coachUntil };
    try {
      const opened = await redeemStoreCode();
      if (!opened) {
        from.current = undefined;
        setStep('error');
      } else {
        setStep('waiting');
      }
    } catch {
      from.current = undefined;
      setStep('error');
    } finally {
      busy.current = false;
    }
  };

  const store = Platform.OS === 'ios' ? 'appStore' : 'googlePlay';
  const active = !!coachUntil && coachTimeActive(coachUntil);

  return (
    // On the web there is no store to open, so the page has no control and, at 320, it scrolls: the scroller itself takes focus so the keyboard can scroll it.
    <Screen {...(Platform.OS === 'web' ? ({ tabIndex: 0 } as object) : null)}>
      <PageHeader title={t('redeem.title')} subtitle={t('redeem.intro')} />

      {arrived ? (
        <InfoNote icon="checkmark-circle-outline" title={t('redeem.successTitle')} text={t('redeem.successText')} />
      ) : active ? (
        <StatusPill tone="sage" icon="checkmark-circle-outline" label={t('coach.codeActive', { date: formatDateLong(toDateKey(new Date(coachUntil!)), locale) })} />
      ) : null}

      <Card style={{ gap: spacing.md }}>
        {(t('redeem.steps', { returnObjects: true }) as string[]).map((line, i) => (
          <View key={line} style={{ flexDirection: 'row', gap: spacing.md }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: c.brand, fontSize: font.small, fontWeight: '600' }}>{i + 1}</Text>
            </View>
            <Text style={{ flex: 1, color: c.text, fontSize: font.body }}>{line}</Text>
          </View>
        ))}
      </Card>

      <InfoNote icon="lock-closed-outline" image={TANDA3_OBJECTS.inv53.row} title={t('redeem.privacyTitle')} text={t('redeem.privacyText')} />

      {available === false ? (
        <InfoNote
          tone="peach"
          icon="information-circle-outline"
          title={t(Platform.OS === 'web' ? 'redeem.webTitle' : 'redeem.unavailableTitle')}
          text={t(Platform.OS === 'web' ? 'redeem.webText' : 'redeem.unavailableText')}
        />
      ) : (
        <>
          {step === 'error' && <ErrorNote text={t('redeem.openError')} onRetry={open} retryLabel={t('common.retry')} />}
          {(step === 'waiting' || step === 'checking') && (
            <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
              <Ionicons name="hourglass-outline" size={18} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
              <Text style={{ flex: 1, color: c.textMuted, fontSize: font.meta }}>{t('redeem.waiting')}</Text>
            </View>
          )}
          <Button
            title={t(`redeem.open.${store}`)}
            icon="open-outline"
            loading={step === 'opening' || available === null}
            disabled={step === 'opening' || available === null}
            onPress={open}
          />
          {(step === 'waiting' || step === 'checking') && (
            <Button title={t('redeem.check')} icon="refresh" variant="secondary" loading={step === 'checking'} disabled={step === 'checking'} onPress={check} />
          )}
          {Platform.OS === 'android' && <Body muted>{t('premium.redeemAndroidHint')}</Body>}
        </>
      )}
    </Screen>
  );
}
