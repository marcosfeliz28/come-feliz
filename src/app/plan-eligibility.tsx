import { Ionicons } from '@expo/vector-icons';
import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GBody, GButton, GCard, GChip, GPill, GTitle, GalaxyScreen } from '../components/Galaxy';
import { GCheckLine } from '../components/GalaxyParts';
import { Text } from '../components/typography';
import { FEATURES, PLAN_STORE_PRODUCTS } from '../config';
import { createExampleService, listBoughtServices } from '../db/planRepo';
import { getLinkedAccount } from '../lib/accountState';
import { EXAMPLE_TEMPLATE } from '../lib/guideExample';
import { syncPlans } from '../lib/planSyncRunner';
import { evaluateEligibility, isProductId, productKind, questionsFor, type Answers } from '../lib/plans';
import { loadPlanProduct, purchase } from '../lib/purchases';
import { useApp } from '../store/app';
import { font, spacing } from '../theme';
import { galaxy } from '../theme/galaxy';

/**
 * The health requirements, answered BEFORE the purchase button (audit E01), in the area's style. The
 * answers stay in memory on this phone; only an «eligible» result shows the (still disabled) purchase.
 * A «review» never opens another way to buy (audit V09).
 */
export default function PlanEligibilityScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ product?: string }>();
  const product = isProductId(params.product) ? params.product : 'guide_cut';
  const kind = productKind(product);
  const profile = useApp((s) => s.profile);
  const [answers, setAnswers] = useState<Answers>({});
  const [consent, setConsent] = useState(false);
  const [shown, setShown] = useState(false);
  const [opening, setOpening] = useState(false);
  const [openFailed, setOpenFailed] = useState(false);
  const [buying, setBuying] = useState(false);
  const [buyProblem, setBuyProblem] = useState<BuyProblem | null>(null);
  if (!FEATURES.plansPreview) return null;
  /** Phase B: a challenge can be bought. Phase C: a personalized plan too, and then its form opens (docs/FASE_C_PLAN_PERSONALIZADO.md). */
  // A plan's form travels through the encrypted chat (the client's key is registered there): no chat, no plan to buy.
  const canBuy = FEATURES.plansStore && (kind !== 'plan' || FEATURES.chat);

  const questions = questionsFor(profile);
  const result = evaluateEligibility(questions, answers, consent);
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
    if (!(await getLinkedAccount())) {
      setBuyProblem('account');
      return;
    }
    setBuying(true);
    try {
      const storeProduct = await loadPlanProduct(PLAN_STORE_PRODUCTS[product]);
      if (!storeProduct) {
        setBuyProblem('store');
        return;
      }
      const outcome = await purchase(storeProduct);
      if (outcome.status === 'cancelled') return;
      if (outcome.status === 'error') {
        setBuyProblem(outcome.reason === 'pending' ? 'pending' : outcome.reason === 'network' ? 'network' : 'store');
        return;
      }
      const synced = await syncPlans();
      if (synced.status !== 'ok') {
        setBuyProblem('later');
        return;
      }
      if (kind === 'plan') {
        // The server moves a bought plan to «form_pending»: its form opens now (the newest one of this product).
        const account = await getLinkedAccount();
        const bought = account ? (await listBoughtServices(account.appUserId)).filter((s) => s.product === product && s.state === 'form_pending') : [];
        const service = bought[bought.length - 1];
        router.push(service ? { pathname: '/intake', params: { serviceId: service.id } } : '/coach');
        return;
      }
      router.push('/guide');
    } catch {
      setBuyProblem('store');
    } finally {
      setBuying(false);
    }
  };

  return (
    <GalaxyScreen>
      <View style={{ gap: spacing.sm }}>
        <GTitle>{t('plans.eligibility.title')}</GTitle>
        <GBody muted>{t('plans.eligibility.intro')}</GBody>
      </View>
      <GPill accent="gold" icon="flask-outline" label={t('plans.eligibility.exampleNote')} />

      {questions.map((q) => {
        const text = t(`plans.eligibility.questions.${q.id}`);
        return (
          <GCard key={q.id}>
            <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '600', lineHeight: Math.round(font.body * 1.4) }}>{text}</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <GChip
                grow
                label={t('plans.eligibility.yes')}
                accessibilityLabel={`${text} ${t('plans.eligibility.yes')}`}
                selected={answers[q.id] === true}
                onPress={() => answer(q.id, true)}
              />
              <GChip
                grow
                label={t('plans.eligibility.no')}
                accessibilityLabel={`${text} ${t('plans.eligibility.no')}`}
                selected={answers[q.id] === false}
                onPress={() => answer(q.id, false)}
              />
            </View>
          </GCard>
        );
      })}

      <GCheckLine label={t(kind === 'guide' ? 'plans.eligibility.consentGuide' : 'plans.eligibility.consentPlan')} checked={consent} onChange={setConsent} />
      <GButton title={t('plans.eligibility.check')} icon="shield-checkmark-outline" disabled={result === 'incomplete'} onPress={() => setShown(true)} />

      {shown && result === 'eligible' && (
        <GCard accent="health">
          <GPill accent="health" icon="checkmark-circle-outline" label={t('plans.eligibility.eligibleTitle')} />
          <GBody>{t('plans.eligibility.eligibleText')}</GBody>
          {canBuy ? (
            <GButton title={t('plans.eligibility.buy')} icon="card-outline" loading={buying} onPress={buy} />
          ) : (
            <GButton title={t('plans.eligibility.buySoon')} icon="lock-closed-outline" disabled />
          )}
          {buyProblem && <Notice text={t(`plans.eligibility.buyProblem.${buyProblem}`)} />}
          {buyProblem === 'account' && <GButton variant="secondary" title={t('plans.eligibility.goToSettings')} icon="settings-outline" onPress={() => router.push('/settings')} />}
          {kind === 'guide' && (
            <>
              <GBody muted size={font.small}>
                {t('plans.eligibility.tryExampleHint')}
              </GBody>
              <GButton title={t('plans.eligibility.tryExample')} icon="flask-outline" variant="secondary" loading={opening} onPress={openExample} />
              {openFailed && <Notice text={t('plans.guide.error')} />}
            </>
          )}
        </GCard>
      )}
      {shown && result === 'not_eligible' && <Notice title={t('plans.eligibility.notEligibleTitle')} text={t('plans.eligibility.notEligibleText')} />}
      {shown && result === 'needs_review' && <Notice title={t('plans.eligibility.reviewTitle')} text={t('plans.eligibility.reviewText')} />}
    </GalaxyScreen>
  );
}

type BuyProblem = 'account' | 'store' | 'pending' | 'network' | 'later';

/** A result or an error that must be read: coral line and icon, announced when it appears. */
function Notice({ title, text }: { title?: string; text: string }) {
  return (
    <GCard accent="food">
      <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
        <Ionicons name="alert-circle-outline" size={22} color={galaxy.food} accessibilityElementsHidden importantForAccessibility="no" />
        <View style={{ flex: 1, gap: spacing.xs }}>
          {title && <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '700' }}>{title}</Text>}
          <GBody muted>{text}</GBody>
        </View>
      </View>
    </GCard>
  );
}
