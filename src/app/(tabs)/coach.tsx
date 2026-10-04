import { Ionicons } from '@expo/vector-icons';
import type { TFunction } from 'i18next';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '../../components/typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandBar } from '../../components/AppHeader';
import { Avatar, Button, PageHeader, Screen, SectionTitle, StatusPill, type IconName } from '../../components/ui';
import { BRAND, FEATURES } from '../../config';
import { getExampleService, type PlanService } from '../../db/planRepo';
import { currentLocale } from '../../i18n';
import { todayKey, toDateKey } from '../../lib/dates';
import { dayForDate, GUIDE_DAYS } from '../../lib/guideExample';
import { formatDateLong } from '../../lib/format';
import { coachTimeActive, hasFeature } from '../../lib/tiers';
import { useApp, useTier } from '../../store/app';
import { font, radius, spacing, useColors } from '../../theme';

/**
 * The coach (redesign of 2 October 2026, COA01 and COA02): who the coach is (initials until there
 * is an approved photo), what can be sent and how it's reviewed first, plans and codes. Nothing is
 * sent from here: every message goes through the review screen (src/app/coach-send.tsx).
 */
export default function CoachScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const c = useColors();
  const locale = currentLocale();
  const tier = useTier();
  const coachUntil = useApp((s) => s.coachUntil);
  const [howOpen, setHowOpen] = useState(false);
  const unlocked = hasFeature(tier, 'coachAccess');
  const codeActive = !!coachUntil && coachTimeActive(coachUntil);
  const coachFirst = BRAND.coachName.split(' ')[0];
  const [example, setExample] = useState<PlanService | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!FEATURES.plansPreview) return;
      getExampleService()
        .then(setExample)
        .catch(() => setExample(null));
    }, []),
  );

  return (
    <Screen contentStyle={{ paddingTop: insets.top + spacing.lg }}>
      <BrandBar />
      <PageHeader title={t('coach.title')} subtitle={t('coach.subtitle')} />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.xl, borderRadius: radius.xl, backgroundColor: c.inverse }}>
        <Avatar initials={BRAND.coachInitials} size={72} onDark />
        <View style={{ flex: 1, gap: spacing.xs }}>
          <Text style={{ color: c.onInverse, fontSize: font.title, fontWeight: '700' }}>{BRAND.coachName}</Text>
          <Text style={{ color: c.onInverseMuted, fontSize: font.meta, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' }}>{t('coach.role')}</Text>
          <View style={{ marginTop: spacing.xs, paddingLeft: spacing.md, borderLeftWidth: 2, borderLeftColor: c.onInverseMuted }}>
            <Text style={{ color: c.onInverse, fontSize: font.body }}>{t('coach.tagline')}</Text>
          </View>
        </View>
      </View>

      {FEATURES.plansPreview && (
        <View style={{ gap: spacing.sm }}>
          <SectionTitle>{t('plans.sectionTitle')}</SectionTitle>
          {example && <SoftRow icon="flag-outline" title={t('plans.guide.coachRow')} text={exampleStatus(example, t)} href="/guide" />}
          <SoftRow icon="calendar-outline" title={t('plans.guideTitle')} text={t('plans.guideCard')} href={{ pathname: '/plan-product', params: { kind: 'guide' } }} />
          <SoftRow icon="person-outline" title={t('plans.planTitle')} text={t('plans.planCard', { coach: coachFirst })} href={{ pathname: '/plan-product', params: { kind: 'plan' } }} />
          <StatusPill tone="peach" icon="flask-outline" label={t('plans.previewBadge')} />
        </View>
      )}

      {unlocked && codeActive && <StatusPill tone="sage" icon="checkmark-circle-outline" label={t('coach.codeActive', { date: formatDateLong(toDateKey(new Date(coachUntil!)), locale) })} />}

      <View style={{ gap: spacing.sm }}>
        <SoftRow icon="document-text-outline" title={t('coach.reviewTitle')} text={t('coach.reviewText')} href={{ pathname: '/coach-send', params: { kind: 'week' } }} />
        <SoftRow icon="options-outline" title={t('coach.chooseTitle')} text={t('coach.chooseText')} href={{ pathname: '/coach-send', params: { kind: 'today' } }} />
      </View>

      {unlocked ? (
        <>
          <Button title={t('coach.chat', { coach: coachFirst })} icon="logo-whatsapp" onPress={() => router.push({ pathname: '/coach-send', params: { kind: 'hello' } })} />
          {FEATURES.codeRedemption && <Button title={t('coach.redeemNext')} icon="pricetag-outline" variant="secondary" onPress={() => router.push('/redeem')} />}
        </>
      ) : (
        <>
          <Button title={t('common.seePlans')} icon="star" onPress={() => router.push('/premium')} />
          {FEATURES.codeRedemption && <Button title={t('coach.haveCode')} icon="pricetag-outline" variant="secondary" onPress={() => router.push('/redeem')} />}
        </>
      )}

      <View style={{ borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}>
        <Pressable
          onPress={() => setHowOpen((v) => !v)}
          accessibilityRole="button"
          accessibilityState={{ expanded: howOpen }}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, opacity: pressed ? 0.7 : 1 })}
        >
          <Ionicons name="barbell-outline" size={26} color={c.brand} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{t('coach.howTitle')}</Text>
            <Text style={{ color: c.textMuted, fontSize: font.small }}>{t('coach.howText')}</Text>
          </View>
          <Ionicons name={howOpen ? 'chevron-up' : 'chevron-down'} size={20} color={c.textMuted} />
        </Pressable>
        {howOpen && (
          <View style={{ gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}>
            {(t('coach.howSteps', { returnObjects: true, coach: BRAND.coachName }) as string[]).map((step, i) => (
              <View key={step} style={{ flexDirection: 'row', gap: spacing.md }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: c.brand, fontSize: font.small, fontWeight: '700' }}>{i + 1}</Text>
                </View>
                <Text style={{ flex: 1, color: c.text, fontSize: font.body }}>{step}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

/** Where the example guide is: waiting for day 1, the day it is on, or finished. */
function exampleStatus(service: PlanService, t: TFunction): string {
  if (!service.startDate) return t('plans.guide.coachStart');
  const day = dayForDate(service.startDate, todayKey());
  if (day > GUIDE_DAYS) return t('plans.guide.coachDone');
  return t('plans.guide.coachDay', { day: Math.max(day, 1), total: GUIDE_DAYS });
}

function SoftRow({ icon, title, text, href }: { icon: IconName; title: string; text: string; href: Href }) {
  const c = useColors();
  return (
    <Pressable
      onPress={() => router.push(href)}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${text}`}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: 64,
        padding: spacing.lg,
        borderRadius: radius.lg,
        backgroundColor: c.surfaceAlt,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={22} color={c.brand} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{title}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.small }}>{text}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={c.textMuted} />
    </Pressable>
  );
}
