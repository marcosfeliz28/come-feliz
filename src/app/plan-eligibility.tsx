import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { FormAlert, FormBadge, FormButton, FormChoice, FormHeading, FormScreen, FormSectionTitle, FormState, FormText, useFormTokens } from '../components/formEditorial';
import { FEATURES, PLAN_STORE_PRODUCTS, PREVIEW_CONTENT } from '../config';
import { createExampleService, listBoughtServices } from '../db/planRepo';
import { kvDelete, kvGet, kvSet } from '../db/repo';
import { getLinkedAccount } from '../lib/accountState';
import { EXAMPLE_TEMPLATE } from '../lib/guideExample';
import { confirmPurchasedService, knownServiceIds } from '../lib/planPurchaseConfirm';
import { syncPlans } from '../lib/planSyncRunner';
import { offerPlanPush, planPushTexts } from '../lib/planPush';
import { toDateKey } from '../lib/dates';
import { formatDateLongInline, formatWeekdayLong } from '../lib/format';
import { applyReminders, ensurePermission, reminderTexts } from '../lib/notifications';
import { capacityNoticeAt } from '../lib/planNotices';
import { askCapacityNotice, askedCapacityNotice, dropCapacityNotice } from '../lib/planNoticeSource';
import { currentLocale } from '../i18n';
import { plansCapacity, plansReleaseHold } from '../lib/api';
import { canSellProduct } from '../lib/plansSelling';
import { evaluateEligibility, isProductId, planConflict, productKind, productLine, questionsFor, type Answers } from '../lib/plans';
import { loadPlanProduct, purchase } from '../lib/purchases';
import { useApp } from '../store/app';
import { NotAvailable } from '../components/NotAvailable';

/**
 * The health requirements, answered BEFORE the purchase button (audit E01), in the area's style. The
 * answers stay in memory on this phone; only an «eligible» result shows the (still disabled) purchase.
 * A «review» never opens another way to buy (audit V09).
 */
export default function PlanEligibilityScreen() {
  const { t, i18n } = useTranslation();
  const params = useLocalSearchParams<{ product?: string }>();
  const product = isProductId(params.product) ? params.product : 'guide_cut';
  const kind = productKind(product);
  const profile = useApp((s) => s.profile);
  const k = useFormTokens();
  const [answers, setAnswers] = useState<Answers>({});
  const [consent, setConsent] = useState(false);
  const [shown, setShown] = useState(false);
  const [examplePlan, setExamplePlan] = useState(false);
  const [opening, setOpening] = useState(false);
  const [openFailed, setOpenFailed] = useState(false);
  const [buying, setBuying] = useState(false);
  const [buyProblem, setBuyProblem] = useState<BuyProblem | null>(null);
  /** Paid in the store but not yet seen by the server: only «check again» is offered, never another purchase. */
  const [confirming, setConfirming] = useState<string[] | null>(null);
  // «Confirmando» but no linked account: the purchase can only be checked after linking (explain it, offer Settings).
  const [needsAccount, setNeedsAccount] = useState(false);
  /** L3-22: when the server's next week of plan slots opens (`resetsAt` of the full week), and the notice asked for. */
  const [weekOpens, setWeekOpens] = useState<number | null>(null);
  const [askedOpens, setAskedOpens] = useState<number | null>(null);
  const [notifyNote, setNotifyNote] = useState<'denied' | 'error' | null>(null);
  const [notifyBusy, setNotifyBusy] = useState(false);
  const reminders = useApp((s) => s.reminders);

  useEffect(() => {
    let alive = true;
    askedCapacityNotice()
      .then((at) => alive && setAskedOpens(at))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  // A payment that was waiting for confirmation survives closing the app (device-only kv).
  useEffect(() => {
    let alive = true;
    kvGet<{ product?: string; before?: unknown; at?: number }>(PENDING_KV)
      .then((saved) => {
        const fresh = typeof saved?.at === 'number' && Date.now() - saved.at < PENDING_MAX_MS;
        if (saved && !fresh) void kvDelete(PENDING_KV).catch(() => undefined);
        if (alive && fresh && saved?.product === product && Array.isArray(saved.before)) {
          setConfirming(saved.before.filter((x): x is string => typeof x === 'string'));
          void getLinkedAccount().then((a) => alive && setNeedsAccount(!a)).catch(() => undefined);
        }
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [product]);

  /** Re-checks with the server (never buys): opens the challenge or form only when the new purchase is linked. */
  const reconcile = useCallback(
    async (before: string[]) => {
      const account = await getLinkedAccount();
      if (!account) {
        setNeedsAccount(true);
        setConfirming(before);
        return;
      }
      setNeedsAccount(false);
      const result = await confirmPurchasedService({ sync: syncPlans, list: () => listBoughtServices(account.appUserId) }, product, before);
      if (result.status !== 'confirmed') {
        setConfirming(before);
        return;
      }
      setConfirming(null);
      await kvDelete(PENDING_KV).catch(() => undefined);
      // «Tu plan está listo» must reach the phone (audit point 57): offered right after paying, without holding the form.
      if (kind === 'plan') void offerPlanPush(planPushTexts(t), currentLocale());
      // The server moves a bought plan to «form_pending»: its form opens now.
      if (kind === 'plan') router.push(result.service.state === 'form_pending' ? { pathname: '/intake', params: { serviceId: result.service.id } } : '/coach');
      else router.push('/guide');
    },
    [product, kind, t],
  );

  const recheck = async () => {
    if (buying || !confirming) return;
    setBuying(true);
    try {
      await reconcile(confirming);
    } finally {
      setBuying(false);
    }
  };
  /** Phase B: a challenge can be bought. Phase C: a personalized plan too, and then its form opens (docs/FASE_C_PLAN_PERSONALIZADO.md). */
  // plansStore and the product's store product; a plan's form travels through the encrypted chat (the client's key is
  // registered there): no chat, no plan to buy (src/lib/plansSelling.ts; decision of 8 Dec 2026, L1-04 and L1-05).
  const canBuy = canSellProduct(product);
  const preview = FEATURES.plansPreview;
  // The preview (example questions, nothing to buy) or a product that can really be bought; otherwise nothing.
  if (!preview && !canBuy) return <NotAvailable />;

  const questions = questionsFor(profile);
  const result = evaluateEligibility(questions, answers, consent);
  // Simulate only a complete plan, never a purchase or an actual service. Keep the
  // literal Metro guard from config.ts so the example modules drop out of store bundles.
  const canSample = preview && !FEATURES.plansStore && !canBuy && !confirming && kind === 'plan' && productLine(product) === 'plan';
  if (examplePlan && canSample && shown && result === 'eligible') {
    const Plan21Preview = __DEV__ || process.env.EXPO_PUBLIC_PLANS_PREVIEW === '1' || process.env.EXPO_PUBLIC_PREVIEW_CONTENT === '1'
      ? // eslint-disable-next-line @typescript-eslint/no-require-imports -- preview-only module
        (require('../components/Plan21Preview') as typeof import('../components/Plan21Preview')).Plan21Preview
      : null;
    if (Plan21Preview) return <Plan21Preview onExit={() => setExamplePlan(false)} />;
  }
  const answer = (id: string, value: boolean) => setAnswers((a) => ({ ...a, [id]: value }));

  /** Phase A: no purchase, so an eligible person can try the EXAMPLE guide (one at a time). */
  const openExample = async () => {
    if (opening) return;
    setOpening(true);
    setOpenFailed(false);
    try {
      await createExampleService(randomUUID(), product, EXAMPLE_TEMPLATE, Date.now());
      router.push('/guide');
    } catch {
      setOpenFailed(true);
    } finally {
      setOpening(false);
    }
  };

  /**
   * Buys the challenge with a linked account (docs/FASE_B.md): the store charges, then the server reads the
   * purchase from RevenueCat and the challenge appears. The phone never tells the server it bought.
   */
  const buy = async () => {
    if (buying) return;
    setBuyProblem(null);
    setBuying(true);
    // A weekly slot this attempt holds on the server: given back at once when the payment certainly did not happen
    // (cancelled, a definite store error, no store product), never when it may have gone through (network, pending, an
    // unexpected error after the sheet). Best effort: the 30-minute expiry stays the fallback (L1-07).
    let held = false;
    const giveBackSlot = () => {
      if (held) void plansReleaseHold().catch(() => undefined);
      held = false;
    };
    try {
      const account = await getLinkedAccount();
      if (!account) {
        setBuyProblem('account');
        return;
      }
      // Never two plans at once (audit E9): checked before paying, with what the phone knows from the server.
      const conflict = planConflict(product, await listBoughtServices(account.appUserId));
      if (conflict) {
        setBuyProblem(conflict === 'other_line' ? 'otherPlan' : 'planNotStarted');
        return;
      }
      // The weekly limit on new plans (owner, 7 Dec 2026): a slot is held on the server BEFORE paying; full, or no answer,
      // means no purchase sheet at all, so nobody pays without a slot. Retos are never limited.
      if (kind === 'plan') {
        const cap = await plansCapacity(product, true).catch(() => null);
        if (!cap || cap.full) {
          // No answer from the server: nothing was charged and no sheet opens; the button becomes «Reintentar» (L2-13).
          setBuyProblem(cap ? 'weekFull' : 'noAnswer');
          // L3-22: the moment the new week opens comes from the server, never from a «Monday» written here.
          setWeekOpens(cap && Number.isFinite(cap.resetsAt) && cap.resetsAt > Date.now() ? cap.resetsAt : null);
          return;
        }
        held = cap.held;
      }
      const before = await knownServiceIds(() => listBoughtServices(account.appUserId), product);
      const storeId = PLAN_STORE_PRODUCTS[product];
      const storeProduct = storeId ? await loadPlanProduct(storeId) : null;
      if (!storeProduct) {
        giveBackSlot();
        setBuyProblem('store');
        return;
      }
      const outcome = await purchase(storeProduct);
      if (outcome.status === 'cancelled') {
        giveBackSlot();
        return;
      }
      if (outcome.status === 'error') {
        if (outcome.reason === 'network') {
          // The store's answer was lost: the payment may have gone through. Check, never buy again blindly.
          await kvSet(PENDING_KV, { product, before, at: Date.now() }).catch(() => undefined);
          setConfirming(before);
          return;
        }
        // «pending» (a parent must approve, a slow bank) or the store's catch-all «other» (whose own message says the
        // person may have been charged) may still be paid: the slot stays until it expires, so the weekly cap never
        // goes over by one. Only definite failures give it back.
        if (outcome.reason !== 'pending' && outcome.reason !== 'other') giveBackSlot();
        setBuyProblem(outcome.reason === 'pending' ? 'pending' : outcome.reason === 'identity' ? 'identity' : 'store');
        return;
      }
      // Store paid: remember it, then look for exactly this new purchase on the server.
      await kvSet(PENDING_KV, { product, before, at: Date.now() }).catch(() => undefined);
      await reconcile(before);
    } catch {
      setBuyProblem('store');
    } finally {
      setBuying(false);
    }
  };

  /**
   * «Avísame el lunes» (L3-22): one local notice at the server's `resetsAt` (or when the rest time ends), planned with the
   * other reminders. It holds no slot. Asking needs the notifications permission; without it nothing is saved.
   */
  const notifyWhenOpen = async (on: boolean) => {
    if (notifyBusy || (on && weekOpens === null)) return;
    setNotifyBusy(true);
    setNotifyNote(null);
    try {
      if (on) {
        if (!(await ensurePermission())) {
          setNotifyNote('denied');
          return;
        }
        await askCapacityNotice(weekOpens!);
      } else {
        await dropCapacityNotice();
      }
      await applyReminders(useApp.getState().reminders, reminderTexts(t));
      setAskedOpens(await askedCapacityNotice());
    } catch {
      setNotifyNote('error');
    } finally {
      setNotifyBusy(false);
    }
  };
  const opensAt = weekOpens !== null ? capacityNoticeAt(weekOpens, reminders.quiet) : null;
  const locale = currentLocale();
  const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

  const missing = result === 'incomplete';
  return (
    <FormScreen>
      <FormHeading title={t('plans.eligibility.title')} subtitle={t('plans.eligibility.subtitle')} />
      <View style={{ gap: 8 }}>
        {preview && PREVIEW_CONTENT && <FormBadge label={PREVIEW_CONTENT.exampleNote('eligibility', i18n.language.startsWith('en'))} />}
        <FormText muted>{t('plans.eligibility.intro')}</FormText>
      </View>

      {questions.map((q, index) => {
        const text = t(`plans.eligibility.questions.${q.id}`);
        return (
          <View key={q.id} style={{ gap: 16, paddingBottom: 21, borderBottomWidth: 1, borderBottomColor: k.line }}>
            <FormSectionTitle size={26}>{text}</FormSectionTitle>
            <View accessibilityRole="radiogroup" accessibilityLabel={`${text} (${index + 1}/${questions.length})`} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
              <FormChoice grow label={t('plans.eligibility.yes')} accessibilityLabel={`${text} ${t('plans.eligibility.yes')}`} selected={answers[q.id] === true} onPress={() => answer(q.id, true)} />
              <FormChoice grow label={t('plans.eligibility.no')} accessibilityLabel={`${text} ${t('plans.eligibility.no')}`} selected={answers[q.id] === false} onPress={() => answer(q.id, false)} />
            </View>
          </View>
        );
      })}

      <View style={{ gap: 16 }}>
        <FormChoice multi label={t(kind === 'guide' ? 'plans.eligibility.consentGuide' : 'plans.eligibility.consentPlan')} selected={consent} onPress={() => setConsent(!consent)} />
        <FormButton title={t('plans.eligibility.submit')} accessibilityLabel={t('plans.eligibility.check')} disabled={missing} onPress={() => setShown(true)} />
        <FormText muted>{t('plans.eligibility.notMedical')}</FormText>
      </View>

      {shown && result === 'eligible' && (
        <FormState icon="checkmark-circle-outline" title={t('plans.eligibility.eligibleTitle')} text={t('plans.eligibility.eligibleText')}>
          {confirming ? (
            <>
              <FormAlert text={t(needsAccount ? 'plans.eligibility.buyProblem.accountToConfirm' : 'plans.eligibility.buyProblem.confirming')} />
              {needsAccount && <FormButton variant="secondary" title={t('plans.eligibility.goToSettings')} onPress={() => router.push('/settings')} />}
              <FormButton title={t('plans.eligibility.checkAgain')} busy={buying} onPress={recheck} />
            </>
          ) : canBuy ? (
            <FormButton title={buyProblem === 'noAnswer' ? t('common.retry') : t('plans.eligibility.buy')} busy={buying} onPress={buy} />
          ) : canSample && PREVIEW_CONTENT ? (
            <FormButton title={PREVIEW_CONTENT.samplePlanTitle(i18n.language.startsWith('en'))} onPress={() => setExamplePlan(true)} />
          ) : preview ? (
            <FormButton title={t('plans.eligibility.buySoon')} disabled />
          ) : null}
          {buyProblem && <FormAlert text={t(`plans.eligibility.buyProblem.${buyProblem}`)} />}
          {buyProblem === 'weekFull' && opensAt && (
            <>
              {askedOpens === weekOpens ? (
                <>
                  <FormText muted>{t('plans.eligibility.notifyAsked', { date: formatDateLongInline(toDateKey(opensAt), locale), time: hhmm(opensAt) })}</FormText>
                  <FormButton variant="secondary" title={t('plans.eligibility.notifyCancel')} busy={notifyBusy} onPress={() => void notifyWhenOpen(false)} />
                </>
              ) : (
                <>
                  <FormButton variant="secondary" title={t('plans.eligibility.notifyOpen', { day: formatWeekdayLong(toDateKey(opensAt), locale) })} busy={notifyBusy} onPress={() => void notifyWhenOpen(true)} />
                  <FormText muted>{t('plans.eligibility.notifyOpenHint')}</FormText>
                </>
              )}
              {notifyNote && <FormAlert text={t(notifyNote === 'denied' ? 'plans.eligibility.notifyDenied' : 'plans.eligibility.notifyError')} />}
            </>
          )}
          {buyProblem === 'account' && <FormButton variant="secondary" title={t('plans.eligibility.goToSettings')} onPress={() => router.push('/settings')} />}
          {/* The example guide is preview content: never in a store build. */}
          {kind === 'guide' && preview && (
            <>
              <FormText muted>{t('plans.eligibility.tryExampleHint')}</FormText>
              <FormButton title={t('plans.eligibility.tryExample')} variant="secondary" busy={opening} onPress={openExample} />
              {openFailed && <FormAlert text={t('plans.guide.error')} />}
            </>
          )}
        </FormState>
      )}
      {shown && result === 'not_eligible' && <FormState tone="warning" icon="alert-circle-outline" title={t('plans.eligibility.notEligibleTitle')} text={t('plans.eligibility.notEligibleText')} />}
      {shown && result === 'needs_review' && <FormState tone="warning" icon="alert-circle-outline" title={t('plans.eligibility.reviewTitle')} text={t('plans.eligibility.reviewText')} />}
    </FormScreen>
  );
}

type BuyProblem = 'account' | 'store' | 'pending' | 'identity' | 'otherPlan' | 'planNotStarted' | 'weekFull' | 'noAnswer';
const PENDING_KV = 'planPurchasePending';
/** A «paid, confirming» note older than this is dropped, so a lost answer for a payment that never happened cannot lock the button. */
const PENDING_MAX_MS = 24 * 3_600_000;
