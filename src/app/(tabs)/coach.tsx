import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, View } from 'react-native';
import { Text } from '../../components/typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, Button, Card, PageHeader, Screen, Small, Title } from '../../components/ui';
import { BRAND, FEATURES } from '../../config';
import { getDailyTotals, getWaterRange, listWeights } from '../../db/repo';
import { currentLocale } from '../../i18n';
import { lastNDays, todayKey } from '../../lib/dates';
import { formatDateFull, formatDateShort, formatNumber } from '../../lib/format';
import { buildSummary, whatsappUrl } from '../../lib/summary';
import { coachTimeActive, hasFeature } from '../../lib/tiers';
import { useApp, useTier } from '../../store/app';
import { font, radius, spacing, useColors } from '../../theme';

export default function CoachScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const c = useColors();
  const locale = currentLocale();
  const tier = useTier();
  const profile = useApp((s) => s.profile);
  const goals = useApp((s) => s.goals);
  const coachUntil = useApp((s) => s.coachUntil);
  const [busy, setBusy] = useState<'today' | 'week' | null>(null);
  const unlocked = hasFeature(tier, 'coachAccess');
  const name = profile?.name?.trim() || undefined;

  const greeting = name ? t('coach.greetingNamed', { coach: BRAND.coachName.split(' ')[0], name }) : t('coach.greeting', { coach: BRAND.coachName.split(' ')[0] });

  const openWhatsApp = async (text: string) => {
    try {
      await Linking.openURL(whatsappUrl(BRAND.whatsappNumber, text));
    } catch {
      Alert.alert(t('coach.whatsappError'));
    }
  };

  const sendSummary = async (period: 'today' | 'week') => {
    if (!goals) return;
    setBusy(period);
    try {
      const keys = period === 'today' ? [todayKey()] : lastNDays(todayKey(), 7);
      const from = keys[0];
      const to = keys[keys.length - 1];
      const [days, water, weights] = await Promise.all([getDailyTotals(from, to), getWaterRange(from, to), listWeights(from, to)]);
      const titleKey =
        period === 'today' ? (name ? 'coach.summary.titleTodayNamed' : 'coach.summary.titleToday') : name ? 'coach.summary.titleNamed' : 'coach.summary.title';
      const text = buildSummary(
        { name, days, periodDays: keys.length, from, to, goals, water, weights, units: profile?.units ?? 'metric' },
        {
          title: (n, f, tt) => t(titleKey, { name: n, from: f, to: tt }),
          avgCalories: period === 'today' ? t('coach.summary.avgCalories') : t('coach.summary.avgCaloriesWeek'),
          goal: t('coach.summary.goal'),
          protein: t('macros.protein'),
          carbs: t('macros.carbs'),
          fat: t('macros.fat'),
          daysLogged: t('coach.summary.daysLogged'),
          water: t('coach.summary.water'),
          weight: t('coach.summary.weight'),
          noWeight: t('coach.summary.noWeight'),
          footer: t('coach.summary.footer'),
          formatDate: (k) => formatDateShort(k, locale),
          formatNumber: (n, d) => formatNumber(n, locale, d),
        },
      );
      await openWhatsApp(text);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen contentStyle={{ paddingTop: insets.top + spacing.lg }}>
      <PageHeader eyebrow={t('coach.eyebrow')} title={t('tabs.coach')} />
      <Card style={{ gap: spacing.md, backgroundColor: c.inverse, borderColor: c.inverse }}>
        <View style={{ width: 56, height: 56, borderRadius: radius.lg, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="barbell" size={30} color={c.onPrimary} />
        </View>
        <Title style={{ color: c.onInverse }}>{t('coach.heroTitle', { coach: BRAND.coachName })}</Title>
        <Body style={{ color: c.onInverseMuted }}>{t('coach.heroBody', { coach: BRAND.coachName })}</Body>
      </Card>

      {unlocked ? (
        <>
          {coachUntil && coachTimeActive(coachUntil) && (
            <Small style={{ textAlign: 'center' }}>{t('coach.codeActive', { date: formatDateFull(new Date(coachUntil), locale) })}</Small>
          )}
          <Button title={t('coach.chat')} icon="logo-whatsapp" onPress={() => openWhatsApp(greeting)} />
          <Button
            title={t('coach.sendToday')}
            icon="today-outline"
            variant="secondary"
            loading={busy === 'today'}
            onPress={() => sendSummary('today')}
          />
          <Button
            title={t('coach.sendWeek')}
            icon="calendar-outline"
            variant="secondary"
            loading={busy === 'week'}
            onPress={() => sendSummary('week')}
          />
          <Text style={{ color: c.textMuted, fontSize: font.small, textAlign: 'center' }}>{BRAND.whatsappDisplay}</Text>
          {FEATURES.codeRedemption && (
            <Button
              title={t('coach.redeemNext')}
              icon="key-outline"
              variant="ghost"
              small
              onPress={() => router.push({ pathname: '/premium', params: { focus: 'code' } })}
            />
          )}
        </>
      ) : (
        <>
          <Button title={t('common.seePlans')} icon="star" onPress={() => router.push('/premium')} />
          {FEATURES.codeRedemption && (
            <Button
              title={t('coach.haveCode')}
              icon="key-outline"
              variant="secondary"
              onPress={() => router.push({ pathname: '/premium', params: { focus: 'code' } })}
            />
          )}
        </>
      )}
    </Screen>
  );
}
