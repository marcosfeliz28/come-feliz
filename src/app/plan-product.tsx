import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Block, Bullets, Disclosure, PreviewLine, PriceBlock, Segmented, ServiceHeading, ServicePage } from '../components/coachServicesEditorial';
import { EdButton } from '../components/editorial';
import { Text } from '../components/typography';
import { BRAND, FEATURES, PREVIEW_CONTENT } from '../config';
import { COACHES } from '../lib/coaches';
import { guideProduct, PLAN_WEEKS, planProduct, type GuideGoal, type PlanWeeks } from '../lib/plans';
import { edType, useColors } from '../theme';

/**
 * What a product of «Retos y planes» includes, before anything is asked (proposal v2, sections 2 and 4),
 * in the area's style. Phase A: example texts, the reference price and the refund policy, no purchase;
 * next come the requirements.
 */
export default function PlanProductScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const params = useLocalSearchParams<{ kind?: string; weeks?: string }>();
  const kind = params.kind === 'plan' ? 'plan' : 'guide';
  const [goal, setGoal] = useState<GuideGoal>('cut');
  // A plan opened from its own option (4, 8, 12 or 16 weeks) starts on that length; otherwise on 8.
  const [weeks, setWeeks] = useState<PlanWeeks>(() => PLAN_WEEKS.find((w) => String(w) === params.weeks) ?? 8);
  const coach = BRAND.coachName.split(' ')[0];
  if (!FEATURES.plansPreview) return null;

  const list = (key: string) => t(key, { returnObjects: true, coach }) as string[];
  const product = kind === 'guide' ? guideProduct(goal) : planProduct(weeks);
  const includes = list(kind === 'guide' ? 'plans.product.guideIncludes' : 'plans.product.planIncludes');
  const excludes = list(kind === 'guide' ? 'plans.product.guideExcludes' : 'plans.product.planExcludes');
  const needs = list('plans.product.needsList');
  // The refund policy (owner, 5 October 2026; src/lib/refunds.ts), before anything is asked.
  const refunds = [
    ...list(kind === 'guide' ? 'plans.product.guideRefunds' : 'plans.product.planRefunds'),
    ...(BRAND.contactEmail ? [t('plans.product.refundEmail', { email: BRAND.contactEmail })] : []),
    // The alternative (owner, 29 November 2026): the same WhatsApp as the coach's, only to ask for the refund.
    t('plans.product.refundWhatsApp', { phone: BRAND.whatsappDisplay }),
  ];
  // The reference price exists only in preview builds (PREVIEW_CONTENT is null in store builds).
  const price = PREVIEW_CONTENT ? PREVIEW_CONTENT.referencePrice(kind, weeks) : null;

  return (
    <ServicePage>
      <ServiceHeading
        eyebrow={t('plans.sectionTitle')}
        title={t(kind === 'guide' ? 'plans.guideTitle' : 'plans.planTitle')}
        subtitle={kind === 'guide' ? t('coachS2.guideSubtitle') : t('coachS2.planSubtitle', { coach })}
      />
      <PreviewLine />

      {kind === 'guide' ? (
        <Block title={t('plans.product.goal')}>
          <Segmented
            label={t('plans.product.goal')}
            selected={goal}
            onSelect={(k) => setGoal(k as GuideGoal)}
            options={[
              { key: 'cut', label: t('plans.product.cut') },
              { key: 'bulk', label: t('plans.product.bulk') },
            ]}
          />
        </Block>
      ) : (
        <Block title={t('plans.product.weeksTitle')}>
          <Segmented
            label={t('plans.product.weeksTitle')}
            selected={String(weeks)}
            onSelect={(k) => setWeeks(Number(k) as PlanWeeks)}
            options={PLAN_WEEKS.map((w) => ({ key: String(w), label: t('plans.product.weeks', { count: w }) }))}
          />
        </Block>
      )}

      <Block title={t('plans.product.includes')}>
        <Bullets items={includes} />
      </Block>
      <Block title={t('plans.product.excludes')}>
        <Bullets items={excludes} />
      </Block>
      {/* Audit point 65: a plan is attended by Marcos or Génesis (names only: their photo is approved for the Coach screen). */}
      {kind === 'plan' && (
        <Block title={t('plans.product.coachesTitle')}>
          <Text style={[{ color: c.edMuted }, edType('body')]}>{t('plans.product.coachesText', { marcos: COACHES.marcos.name, genesis: COACHES.genesis.name })}</Text>
        </Block>
      )}
      <View>
        <Disclosure title={t('plans.product.needs')}>
          <Bullets items={needs} />
        </Disclosure>
        <Disclosure title={t('plans.product.refundsTitle')}>
          <Bullets items={refunds} />
        </Disclosure>
      </View>

      <PriceBlock label={kind === 'guide' ? t('coachS2.priceGuide') : t('coachS2.pricePlan', { count: weeks })} price={price} note={t('plans.product.price')} />
      <EdButton tone="peach" title={t('plans.product.check')} onPress={() => router.push({ pathname: '/plan-eligibility', params: { product } })} />
      <Text style={[{ color: c.edMuted }, edType('body')]}>{t('coachS2.roleNote')}</Text>
      <Text style={[{ color: c.edMuted }, edType('body')]}>{t('plans.product.exampleNote')}</Text>
    </ServicePage>
  );
}
