import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, View } from 'react-native';
import { Text } from '../components/typography';

import { HIGGSFIELD_ICONS } from '../components/approvedObjects';
import { Avatar, Button, Card, Divider, ErrorNote, InfoNote, PageHeader, Screen, SectionTitle, Segmented, SwitchRow } from '../components/ui';
import { BRAND, FEATURES } from '../config';
import { servicesDestination } from '../lib/coachRoutes';
import { getDailyTotals, getWaterRange, kvGet, kvSet, listWeights, type DayTotals } from '../db/repo';
import { currentLocale } from '../i18n';
import { lastNDays, todayKey } from '../lib/dates';
import { formatDateShort, formatNumber } from '../lib/format';
import { buildSummary, SUMMARY_PARTS, whatsappUrl, type SummaryInclude } from '../lib/summary';
import { useAccess } from '../store/access';
import { useApp } from '../store/app';
import { font, radius, spacing, useColors } from '../theme';

type Kind = 'hello' | 'today' | 'week';
const KINDS: Kind[] = ['hello', 'today', 'week'];
type Data = { days: DayTotals[]; water: { date: string; ml: number }[]; weights: { date: string; kg: number }[]; from: string; to: string; periodDays: number };

/** Weight is the most sensitive figure: off until the person turns it on. */
const DEFAULT_INCLUDE: SummaryInclude = { name: true, dates: true, nutrition: true, daysLogged: true, water: true, weight: false };
const INCLUDE_KEY = 'coachShareInclude';

/**
 * Sending to the coach (redesign of 2 October 2026, COA02): nothing leaves the app when this screen
 * opens. The person picks the message and what goes in it, reads the exact text, sees where it goes,
 * and only then opens WhatsApp, an outside app where they still decide whether to send it.
 */
export default function CoachSendScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ kind?: string }>();
  // The retired «Coach» tier is never sold again (L2-16): the old WhatsApp path is decided by the access union, and stays
  // only for whoever already bought that tier (legacyCoachWhatsApp). A plan's follow-up is the app chat, never WhatsApp.
  const access = useAccess();
  const profile = useApp((s) => s.profile);
  const goals = useApp((s) => s.goals);
  const unlocked = access.legacyCoachWhatsApp;
  const name = profile?.name?.trim() || undefined;
  const coachFirst = BRAND.coachName.split(' ')[0];

  const [kind, setKind] = useState<Kind>(KINDS.includes(params.kind as Kind) ? (params.kind as Kind) : 'week');
  const [include, setInclude] = useState<SummaryInclude>(DEFAULT_INCLUDE);
  const [data, setData] = useState<Partial<Record<'today' | 'week', Data>>>({});
  const [loadError, setLoadError] = useState(false);
  const [openError, setOpenError] = useState(false);
  const [opening, setOpening] = useState(false);
  const openingRef = useRef(false);

  useEffect(() => {
    kvGet<Partial<SummaryInclude>>(INCLUDE_KEY)
      .then((saved) => {
        if (!saved) return;
        const next = { ...DEFAULT_INCLUDE };
        for (const part of SUMMARY_PARTS) if (typeof saved[part] === 'boolean') next[part] = saved[part];
        setInclude(next);
      })
      .catch(() => {});
  }, []);

  // Reads the period's data once (and again after «Reintentar»); state only changes when the reads answer.
  useEffect(() => {
    if (kind === 'hello' || data[kind] || loadError) return;
    const period = kind;
    const keys = period === 'today' ? [todayKey()] : lastNDays(todayKey(), 7);
    const from = keys[0];
    const to = keys[keys.length - 1];
    Promise.all([getDailyTotals(from, to), getWaterRange(from, to), listWeights(from, to)])
      .then(([days, water, weights]) => setData((d) => ({ ...d, [period]: { days, water, weights, from, to, periodDays: keys.length } })))
      .catch((e) => {
        console.warn('Coach summary', e);
        setLoadError(true);
      });
  }, [kind, data, loadError]);

  const setPart = (part: keyof SummaryInclude, on: boolean) => {
    const next = { ...include, [part]: on };
    setInclude(next);
    kvSet(INCLUDE_KEY, next).catch(() => {});
  };

  const hello = name ? t('coach.greetingNamed', { coach: coachFirst, name }) : t('coach.greeting', { coach: coachFirst });
  const period = kind === 'hello' ? null : data[kind];
  const text =
    kind === 'hello'
      ? hello.trim()
      : period && goals
        ? buildSummary(
            { name, ...period, goals, units: profile?.units ?? 'metric', include },
            {
              title: (n, from, to) => {
                const base = kind === 'today' ? 'coach.summary.titleToday' : 'coach.summary.title';
                return t(`${base}${n ? 'Named' : ''}${from ? '' : 'NoDates'}`, { name: n, from, to });
              },
              avgCalories: kind === 'today' ? t('coach.summary.avgCalories') : t('coach.summary.avgCaloriesWeek'),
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
          )
        : null;

  const openWhatsApp = async () => {
    if (!text || openingRef.current) return;
    openingRef.current = true;
    setOpening(true);
    setOpenError(false);
    try {
      await Linking.openURL(whatsappUrl(BRAND.whatsappNumber, text));
    } catch {
      setOpenError(true);
    } finally {
      openingRef.current = false;
      setOpening(false);
    }
  };

  return (
    <Screen>
      <PageHeader title={t('coachSend.title')} />
      <Segmented<Kind>
        value={kind}
        onChange={(k) => {
          setKind(k);
          setLoadError(false);
          setOpenError(false);
        }}
        options={KINDS.map((k) => ({ value: k, label: t(`coachSend.kind.${k}`) }))}
      />

      {kind !== 'hello' && (
        <Card style={{ gap: spacing.xs }}>
          <SectionTitle>{t('coachSend.includeTitle')}</SectionTitle>
          {/* Without a name in the profile there is nothing to leave out. */}
          {SUMMARY_PARTS.filter((part) => part !== 'name' || name).map((part, i) => (
            <View key={part}>
              {i > 0 && <Divider />}
              <SwitchRow
                title={t(`coachSend.part.${part}`)}
                subtitle={part === 'weight' ? t('coachSend.weightHint') : undefined}
                value={include[part]}
                onValueChange={(on) => setPart(part, on)}
              />
            </View>
          ))}
        </Card>
      )}

      <View style={{ gap: spacing.sm }}>
        <SectionTitle>{t('coachSend.previewTitle')}</SectionTitle>
        {loadError ? (
          <ErrorNote text={t('coachSend.loadError')} onRetry={() => setLoadError(false)} retryLabel={t('common.retry')} />
        ) : (
          <View
            accessible
            accessibilityLabel={`${t('coachSend.previewTitle')}: ${text ?? t('common.loading')}`}
            style={{ padding: spacing.lg, borderRadius: radius.lg, borderTopLeftRadius: radius.sm, backgroundColor: c.surfaceAlt, minHeight: 72 }}
          >
            <Text style={{ color: c.text, fontSize: font.body, lineHeight: font.body * 1.45 }}>{text ?? t('common.loading')}</Text>
          </View>
        )}
      </View>

      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('coachSend.toTitle')}</SectionTitle>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Avatar initials={BRAND.coachInitials} size={44} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{BRAND.coachName}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="logo-whatsapp" size={16} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
              <Text style={{ color: c.textMuted, fontSize: font.meta }}>{BRAND.whatsappDisplay}</Text>
            </View>
          </View>
        </View>
        <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('coachSend.toNote', { coach: BRAND.coachName })}</Text>
      </Card>

      {unlocked ? (
        <>
          <InfoNote icon="open-outline" title={t('coachSend.leaveTitle')} text={t('coachSend.leaveText')} />
          {openError && <ErrorNote text={t('coachSend.openError')} onRetry={openWhatsApp} retryLabel={t('common.retry')} />}
          <Button title={t('coachSend.open')} icon="logo-whatsapp" loading={opening} disabled={!text || opening} onPress={openWhatsApp} />
        </>
      ) : (
        <>
          <InfoNote tone="peach" icon="star-outline" image={HIGGSFIELD_ICONS.avisoCoach} title={t('coachSend.lockedTitle')} text={t('coachSend.lockedText', { coach: BRAND.coachName })} />
          <Button title={t('common.seePlans')} icon="star" onPress={() => router.push(servicesDestination(FEATURES))} />
        </>
      )}
      <Button title={t('common.cancel')} variant="ghost" onPress={() => (router.canGoBack() ? router.back() : router.replace('/coach'))} />
    </Screen>
  );
}
