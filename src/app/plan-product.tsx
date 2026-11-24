import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { View, type ImageSourcePropType } from 'react-native';

import { FloatingArt, GBody, GButton, GChip, GIconBox, GPill, GTitle, GalaxyScreen } from '../components/Galaxy';
import { GBulletCard } from '../components/GalaxyParts';
import { Text } from '../components/typography';
import { BRAND, FEATURES } from '../config';
import { guideProduct, PLAN_WEEKS, planProduct, REFERENCE_PRICES_USD, type GuideGoal, type PlanWeeks } from '../lib/plans';
import { font, spacing } from '../theme';
import { galaxy, type GalaxyAccent } from '../theme/galaxy';
import type { IconName } from '../components/ui';

const ART_21 = require('../../assets/plans/reto-21.webp') as ImageSourcePropType;

type Bullet = ComponentProps<typeof GBulletCard>['items'][number];

/** The guide's includes, each with the color of what it is about (food, exercise, health). */
const GUIDE_LOOK: { icon: IconName; accent: GalaxyAccent }[] = [
  { icon: 'restaurant-outline', accent: 'food' },
  { icon: 'barbell-outline', accent: 'move' },
  { icon: 'checkmark-circle-outline', accent: 'food' },
  { icon: 'refresh-outline', accent: 'health' },
];

/**
 * What a product of «Retos y planes» includes, before anything is asked (proposal v2, sections 2 and 4),
 * in the area's style. Phase A: example texts, the reference price and the refund policy, no purchase;
 * next come the requirements.
 */
export default function PlanProductScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ kind?: string; weeks?: string }>();
  const kind = params.kind === 'plan' ? 'plan' : 'guide';
  const [goal, setGoal] = useState<GuideGoal>('cut');
  // A plan opened from its own option (4, 8, 12 or 16 weeks) starts on that length; otherwise on 8.
  const [weeks, setWeeks] = useState<PlanWeeks>(() => PLAN_WEEKS.find((w) => String(w) === params.weeks) ?? 8);
  const coach = BRAND.coachName.split(' ')[0];
  if (!FEATURES.plansPreview) return null;

  const list = (key: string) => t(key, { returnObjects: true, coach }) as string[];
  const product = kind === 'guide' ? guideProduct(goal) : planProduct(weeks);
  const includes: Bullet[] = list(kind === 'guide' ? 'plans.product.guideIncludes' : 'plans.product.planIncludes').map((text, i) =>
    kind === 'guide' ? { text, ...GUIDE_LOOK[i % GUIDE_LOOK.length] } : { text, icon: 'checkmark-circle-outline', accent: 'health' },
  );
  const excludes: Bullet[] = list(kind === 'guide' ? 'plans.product.guideExcludes' : 'plans.product.planExcludes').map((text) => ({ text, icon: 'information-circle-outline', accent: 'gold' }));
  const needs: Bullet[] = list('plans.product.needsList').map((text) => ({ text, icon: 'list-outline', accent: 'health' }));
  // The refund policy (owner, 5 October 2026; src/lib/refunds.ts), before anything is asked.
  const refunds: Bullet[] = [
    ...list(kind === 'guide' ? 'plans.product.guideRefunds' : 'plans.product.planRefunds'),
    ...(BRAND.contactEmail ? [t('plans.product.refundEmail', { email: BRAND.contactEmail })] : []),
  ].map((text) => ({ text, icon: 'card-outline', accent: 'gold' }));
  const price = kind === 'guide' ? REFERENCE_PRICES_USD.guide : REFERENCE_PRICES_USD.plan[weeks];

  return (
    <GalaxyScreen>
      {kind === 'guide' ? (
        <FloatingArt source={ART_21} aspectRatio={2} maxHeight={200} amplitude={2} />
      ) : (
        <View style={{ alignSelf: 'center' }}>
          <GIconBox icon="person-outline" accent="health" size={88} />
        </View>
      )}
      <View style={{ gap: spacing.xs, alignItems: 'center' }}>
        <GTitle size={font.page} center>
          {t(kind === 'guide' ? 'plans.guideTitle' : 'plans.planTitle')}
        </GTitle>
        <GBody muted center>
          {t(kind === 'guide' ? 'plans.guideCard' : 'plans.planCard', { coach })}
        </GBody>
      </View>
      <View style={{ alignSelf: 'center' }}>
        <GPill accent="gold" icon="flask-outline" label={t('plans.previewBadge')} />
      </View>

      {kind === 'guide' ? (
        <View accessibilityRole="radiogroup" accessibilityLabel={t('plans.product.goal')} style={{ flexDirection: 'row', gap: spacing.sm }}>
          <GChip grow icon="flame-outline" label={t('plans.product.cut')} selected={goal === 'cut'} onPress={() => setGoal('cut')} />
          <GChip grow icon="barbell-outline" label={t('plans.product.bulk')} selected={goal === 'bulk'} onPress={() => setGoal('bulk')} />
        </View>
      ) : (
        <View style={{ gap: spacing.sm }}>
          <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '700' }}>{t('plans.product.weeksTitle')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {PLAN_WEEKS.map((w) => (
              <GChip key={w} grow label={t('plans.product.weeks', { count: w })} selected={weeks === w} onPress={() => setWeeks(w)} />
            ))}
          </View>
        </View>
      )}

      <GBulletCard title={t('plans.product.includes')} items={includes} />
      <GBulletCard title={t('plans.product.excludes')} items={excludes} />
      <GBulletCard title={t('plans.product.needs')} items={needs} />
      <GBulletCard title={t('plans.product.refundsTitle')} items={refunds} />
      <GBody muted size={font.small}>
        {t('plans.product.exampleNote')}
      </GBody>

      <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '700', textAlign: 'center' }}>
        {t('plans.product.referencePrice', { price })}
      </Text>
      <Text style={{ color: galaxy.textMuted, fontSize: font.small, textAlign: 'center' }}>{t('plans.product.price')}</Text>
      <GButton title={t('plans.product.check')} icon="shield-checkmark-outline" onPress={() => router.push({ pathname: '/plan-eligibility', params: { product } })} />
    </GalaxyScreen>
  );
}
