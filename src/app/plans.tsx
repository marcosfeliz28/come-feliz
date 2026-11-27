import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import type { TFunction } from 'i18next';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GBody, GCard, GChip, GEyebrow, GIconBox, GPill, GTitle, GalaxyScreen } from '../components/Galaxy';
import { Text } from '../components/typography';
import { BRAND, FEATURES } from '../config';
import { getExampleService, type PlanService } from '../db/planRepo';
import { todayKey } from '../lib/dates';
import { libraryExercises } from '../lib/exerciseLibrary';
import { dayForDate, GUIDE_DAYS } from '../lib/guideExample';
import { PLAN_WEEKS } from '../lib/plans';
import { font, spacing } from '../theme';
import { galaxy, type GalaxyAccent } from '../theme/galaxy';
import type { IconName } from '../components/ui';

/**
 * «Retos y planes» (proposal v2; the style approved on 4 October 2026): who the coach is, the example
 * guide when there is one, and the three products. The glute plan has no content or price yet, so it
 * is shown as coming soon and does not open.
 */
export default function PlansScreen() {
  const { t } = useTranslation();
  const coach = BRAND.coachName.split(' ')[0];
  const [example, setExample] = useState<PlanService | null>(null);

  useFocusEffect(
    useCallback(() => {
      getExampleService()
        .then(setExample)
        .catch(() => setExample(null));
    }, []),
  );

  if (!FEATURES.plansPreview) return null;

  return (
    <GalaxyScreen>
      <View style={{ gap: spacing.sm }}>
        <GEyebrow>{t('plans.hub.eyebrow')}</GEyebrow>
        <GTitle size={font.page}>{t('plans.sectionTitle')}</GTitle>
        <GBody muted>{t('plans.hub.subtitle', { coach })}</GBody>
        <GPill accent="gold" icon="flask-outline" label={t('plans.hub.previewChip')} />
      </View>

      <GCard style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 56, height: 56, borderRadius: 16, borderWidth: 1, borderColor: galaxy.border, backgroundColor: galaxy.raised, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: galaxy.text, fontSize: font.large, fontWeight: '700' }}>{BRAND.coachInitials}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: galaxy.text, fontSize: font.large, fontWeight: '700' }}>{BRAND.coachName}</Text>
          <Text style={{ color: galaxy.textMuted, fontSize: font.small }}>{t('coach.role')}</Text>
        </View>
      </GCard>

      {example && (
        <ProductCard
          accent="gold"
          icon="flag-outline"
          title={t('plans.guide.coachRow')}
          text={exampleStatus(example, t)}
          onPress={() => router.push('/guide')}
        />
      )}

      <ProductCard
        accent="food"
        icon="restaurant-outline"
        title={t('plans.guideTitle')}
        text={t('plans.guideCard')}
        pill={t('plans.hub.previewChip')}
        onPress={() => router.push({ pathname: '/plan-product', params: { kind: 'guide' } })}
      />
      <ProductCard accent="move" icon="barbell-outline" title={t('plans.hub.glutesTitle')} text={t('plans.hub.glutesCard')} pill={t('plans.hub.unavailable')} />
      {/* Personalized plans (Fase C): 4 to 16 weeks, each one on the same path as the challenges. Until then, «Próximamente». */}
      {(FEATURES.plansStore && FEATURES.chat) || FEATURES.plansPreview ? (
        <GCard accent="health" style={{ gap: spacing.lg, paddingVertical: spacing.xl }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <GIconBox icon="person-outline" accent="health" />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={{ color: galaxy.text, fontSize: font.large, fontWeight: '700' }}>{t('plans.planTitle')}</Text>
              <Text style={{ color: galaxy.textMuted, fontSize: font.body, lineHeight: Math.round(font.body * 1.45) }}>{t('plans.planCard', { coach })}</Text>
            </View>
          </View>
          <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '700' }}>{t('intake.weeksTitle')}</Text>
          <GPill accent="health" icon="person-outline" label={t('plans.hub.directCheck')} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {PLAN_WEEKS.map((w) => (
              <GChip
                key={w}
                grow
                label={t('plans.product.weeks', { count: w })}
                selected={false}
                onPress={() => router.push({ pathname: '/plan-product', params: { kind: 'plan', weeks: String(w) } })}
              />
            ))}
          </View>
          <GBody muted size={font.body}>
            {t('intake.notMedical')}
          </GBody>
        </GCard>
      ) : (
        <ProductCard accent="health" icon="person-outline" title={t('plans.planTitle')} text={t('plans.planCard', { coach })} pill={t('plans.hub.unavailable')} />
      )}

      <ProductCard accent="move" icon="library-outline" title={t('plans.library.title')} text={t('plans.library.card', { count: libraryExercises().length })} onPress={() => router.push('/exercises')} />

      <GPill accent="gold" icon="flask-outline" label={t('plans.previewBadge')} />
    </GalaxyScreen>
  );
}

/** Where the example guide is: waiting for day 1, the day it is on, or finished. */
function exampleStatus(service: PlanService, t: TFunction): string {
  if (!service.startDate) return t('plans.guide.coachStart');
  const day = dayForDate(service.startDate, todayKey());
  if (day > GUIDE_DAYS) return t('plans.guide.coachDone');
  return t('plans.guide.coachDay', { day: Math.max(day, 1), total: GUIDE_DAYS });
}

/** A product: the whole card opens it; without `onPress` it is shown but does not open (coming soon). */
function ProductCard({
  accent,
  icon,
  title,
  text,
  pill,
  onPress,
}: {
  accent: GalaxyAccent;
  icon: IconName;
  title: string;
  text: string;
  pill?: string;
  onPress?: () => void;
}) {
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingLeft: spacing.xs }}>
      <GIconBox icon={icon} accent={accent} />
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={{ color: galaxy.text, fontSize: font.large, fontWeight: '700' }}>{title}</Text>
        <Text style={{ color: galaxy.textMuted, fontSize: font.body, lineHeight: Math.round(font.body * 1.4) }}>{text}</Text>
        {pill && <GPill accent={accent} label={pill} />}
      </View>
      {onPress && <Ionicons name="chevron-forward" size={20} color={galaxy.textMuted} accessibilityElementsHidden importantForAccessibility="no" />}
    </View>
  );
  return onPress ? (
    <GCard accent={accent} onPress={onPress} accessibilityLabel={[title, text, pill].filter(Boolean).join('. ')}>
      {body}
    </GCard>
  ) : (
    <GCard accent={accent} accessibilityLabel={[title, text, pill].filter(Boolean).join('. ')}>{body}</GCard>
  );
}
