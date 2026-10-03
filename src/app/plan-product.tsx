import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { BulletCard } from '../components/PlanParts';
import { Button, InfoNote, PageHeader, Screen, SectionTitle, Segmented, Small, StatusPill } from '../components/ui';
import { BRAND, FEATURES } from '../config';
import { guideProduct, PLAN_WEEKS, planProduct, type GuideGoal, type PlanWeeks } from '../lib/plans';

/**
 * What a product of «Retos y planes» includes, before anything is asked (proposal v2, sections 2 and 4).
 * Phase A: example texts, no price and no purchase; the next step is the health requirements.
 */
export default function PlanProductScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ kind?: string }>();
  const kind = params.kind === 'plan' ? 'plan' : 'guide';
  const [goal, setGoal] = useState<GuideGoal>('cut');
  const [weeks, setWeeks] = useState<PlanWeeks>(8);
  const coach = BRAND.coachName.split(' ')[0];
  if (!FEATURES.plansPreview) return null;

  const list = (key: string) => t(key, { returnObjects: true, coach }) as string[];
  const product = kind === 'guide' ? guideProduct(goal) : planProduct(weeks);

  return (
    <Screen>
      <PageHeader
        title={t(kind === 'guide' ? 'plans.guideTitle' : 'plans.planTitle')}
        subtitle={t(kind === 'guide' ? 'plans.guideCard' : 'plans.planCard', { coach })}
      />
      <StatusPill tone="peach" icon="flask-outline" label={t('plans.previewBadge')} />
      <InfoNote tone="peach" text={t('plans.product.exampleNote')} />

      {kind === 'guide' ? (
        <>
          <SectionTitle>{t('plans.product.goal')}</SectionTitle>
          <Segmented<GuideGoal>
            value={goal}
            onChange={setGoal}
            options={[
              { value: 'cut', label: t('plans.product.cut') },
              { value: 'bulk', label: t('plans.product.bulk') },
            ]}
          />
        </>
      ) : (
        <>
          <SectionTitle>{t('plans.product.weeksTitle')}</SectionTitle>
          <Segmented<PlanWeeks> value={weeks} onChange={setWeeks} options={PLAN_WEEKS.map((w) => ({ value: w, label: t('plans.product.weeks', { count: w }) }))} />
        </>
      )}

      <BulletCard title={t('plans.product.includes')} icon="checkmark-circle-outline" items={list(kind === 'guide' ? 'plans.product.guideIncludes' : 'plans.product.planIncludes')} />
      <BulletCard title={t('plans.product.excludes')} icon="close-circle-outline" items={list(kind === 'guide' ? 'plans.product.guideExcludes' : 'plans.product.planExcludes')} />
      <BulletCard title={t('plans.product.needs')} icon="list-outline" items={list('plans.product.needsList')} />

      <Small>{t('plans.product.price')}</Small>
      <Button title={t('plans.product.check')} icon="shield-checkmark-outline" onPress={() => router.push({ pathname: '/plan-eligibility', params: { product } })} />
    </Screen>
  );
}
