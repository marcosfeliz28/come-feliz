import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';
import { Text } from '../components/typography';

import { TANDA3_OBJECTS } from '../components/approvedObjects';
import { Body, Button, Card, ErrorNote, InfoNote, PageHeader, Screen, StatusPill } from '../components/ui';
import { BRAND, FEATURES } from '../config';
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

/**
 * «Tengo un código» (redesign of 2 October 2026, COA01). Coach months come as official App Store
 * offer codes or Google Play promo codes: the store checks and redeems them, and the app never sees
 * the code. So there is no code field here pretending to validate anything: the screen explains
 * that, opens the store once (a second tap can't open it again), and says when the month arrived.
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
  const [available, setAvailable] = useState<boolean | null>(Platform.OS === 'web' ? false : null);
  const [step, setStep] = useState<Step>('idle');
  const [arrived, setArrived] = useState(false);
  /** coachUntil when the store was opened; undefined while not redeeming. */
  const from = useRef<string | null | undefined>(undefined);
  const busy = useRef(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    whenPurchasesReady()
      .then(setAvailable)
      .catch(() => setAvailable(false));
  }, []);

  // The month arrives through RevenueCat's listener (iOS sheet) or when the app comes back from
  // Google Play; either way coachUntil moves forward.
  useEffect(() => {
    if (from.current === undefined || coachUntil === from.current || !coachTimeActive(coachUntil)) return;
    from.current = undefined;
    setArrived(true);
    setStep('idle');
    refreshCredits(true);
  }, [coachUntil]);

  const check = async () => {
    setStep('checking');
    try {
      await refreshPurchases();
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
    from.current = coachUntil;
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
      <PageHeader title={t('redeem.title')} subtitle={t('redeem.intro', { coach: BRAND.coachName })} />

      {arrived && active ? (
        <InfoNote icon="checkmark-circle-outline" title={t('redeem.successTitle')} text={t('redeem.successText', { date: formatDateLong(toDateKey(new Date(coachUntil!)), locale) })} />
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
