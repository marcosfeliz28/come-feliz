import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { currentLocale } from '../../i18n';
import { formatPercent } from '../../lib/format';
import type { AccessDecision } from '../../lib/accessContract';
import type { GoalNote } from '../../lib/goalNotes';
import { macroPercents } from '../../lib/nutrition';
import type { Goals, UnitSystem } from '../../lib/types';
import { GoalNotes } from '../GoalNotes';
import { font, radius, spacing, type, useColors } from '../../theme';
import { Text } from '../typography';
import { Body, Card, SectionTitle, Small } from '../ui';
import { MacrosAreaNav, type MacrosAreaNavItem } from './MacrosAreaNav';

type AdvancedView = 'goals' | 'distribution' | 'history';

function advancedNav(t: ReturnType<typeof useTranslation>['t']): readonly MacrosAreaNavItem<AdvancedView>[] {
  return [
    { id: 'goals', label: t('macrosArea.goalsTab'), icon: 'flag-outline' },
    { id: 'distribution', label: t('macrosArea.distributionTab'), icon: 'options-outline' },
    { id: 'history', label: t('macrosArea.historyTab'), icon: 'bar-chart-outline' },
  ];
}

export function MacrosAdvanced({ decision, goals, notes = [], units = 'metric' }: {
  decision: AccessDecision;
  goals: Goals | null;
  /** The notes of these goals (minimum, real pace, ceiling, pregnancy), the same as Simple and the profile. */
  notes?: readonly GoalNote[];
  units?: UnitSystem;
}) {
  const { t } = useTranslation();
  const [view, setView] = useState<AdvancedView>('goals');
  const unlocked = decision.access === 'granted';

  return (
    <View style={{ gap: spacing.lg }}>
      {!unlocked ? <LockedAdvanced decision={decision} /> : goals ? <AdvancedContent view={view} goals={goals} notes={notes} units={units} /> : <AdvancedEmpty />}
      <MacrosAreaNav items={advancedNav(t)} value={view} onChange={setView} />
    </View>
  );
}

function AdvancedEmpty() {
  const { t } = useTranslation();
  return (
    <Card style={{ gap: spacing.md }}>
      <SectionTitle>{t('macrosArea.advancedEmpty')}</SectionTitle>
      <Body muted>{t('macrosArea.advancedEmptyCopy')}</Body>
    </Card>
  );
}

function LockedAdvanced({ decision }: { decision: AccessDecision }) {
  const { t } = useTranslation();
  const c = useColors();
  const copy: Record<AccessDecision['reason'], string> = {
    local_capability: t('macrosArea.access_local_capability'),
    provider_verified: t('macrosArea.access_provider_verified'),
    cached_last_verified: t('macrosArea.access_cached_last_verified'),
    not_owned: t('macrosArea.access_not_owned'),
    provider_pending: t('macrosArea.access_provider_pending'),
    account_mismatch: t('macrosArea.access_account_mismatch'),
    offline_unverified: t('macrosArea.access_offline_unverified'),
    invalid_snapshot: t('macrosArea.access_invalid_snapshot'),
    revoked: t('macrosArea.access_revoked'),
    refunded: t('macrosArea.access_refunded'),
    expired: t('macrosArea.access_expired'),
  };
  return (
    <Card style={{ gap: spacing.md }}>
      <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.primarySoft }}>
        <Text style={{ color: c.primary, fontSize: 24 }}>◇</Text>
      </View>
      <SectionTitle>{t('macrosArea.lockedTitle')}</SectionTitle>
      <Body muted>{copy[decision.reason]}</Body>
      <View style={{ gap: spacing.xs }}>
        <Small>{t('macrosArea.lockedGoals')}</Small>
        <Small>{t('macrosArea.lockedDistribution')}</Small>
        <Small>{t('macrosArea.lockedHistory')}</Small>
      </View>
      <View style={{ padding: spacing.md, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}>
        <Small style={{ fontWeight: '600' }}>{t('macrosArea.purchasesOff')}</Small>
      </View>
    </Card>
  );
}

function AdvancedContent({ view, goals, notes, units }: { view: AdvancedView; goals: Goals; notes: readonly GoalNote[]; units: UnitSystem }) {
  const { t } = useTranslation();
  const c = useColors();
  const split = macroPercents(goals);
  if (view === 'goals') {
    return (
      <Card style={{ gap: spacing.lg }}>
        <View><Small style={{ color: c.primary, fontWeight: '600' }}>{t('macrosArea.goalsHeading')}</Small><SectionTitle>{t('macrosArea.goalsReference')}</SectionTitle></View>
        <Text style={{ color: c.text, ...type.numLg }}>{goals.kcal.toLocaleString(currentLocale() === 'en' ? 'en-US' : 'es-DO')}</Text>
        <Small>{t('macrosArea.goalsDaily')}</Small>
        <Small>{t('macrosArea.goalsEditing')}</Small>
        <GoalNotes notes={notes} units={units} />
      </Card>
    );
  }
  if (view === 'distribution') {
    return (
      <Card style={{ gap: spacing.lg }}>
        <View><Small style={{ color: c.primary, fontWeight: '600' }}>{t('macrosArea.distributionHeading')}</Small><SectionTitle>{t('macrosArea.distributionBreakdown')}</SectionTitle></View>
        <DistributionLine label={t('macros.protein')} percent={split.protein} color={c.protein} />
        <DistributionLine label={t('macros.carbs')} percent={split.carbs} color={c.carbs} />
        <DistributionLine label={t('macros.fat')} percent={split.fat} color={c.fat} />
        <Small>{t('macrosArea.distributionReadOnly')}</Small>
      </Card>
    );
  }
  return (
    <Card style={{ gap: spacing.lg }}>
      <View><Small style={{ color: c.primary, fontWeight: '600' }}>{t('macrosArea.historyHeading')}</Small><SectionTitle>{t('macrosArea.historyEmpty')}</SectionTitle></View>
      <Body muted>{t('macrosArea.historyEmptyCopy')}</Body>
    </Card>
  );
}

function DistributionLine({ label, percent, color }: { label: string; percent: number; color: string }) {
  const c = useColors();
  return (
    <View style={{ gap: spacing.xs }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm }}>
        <Text style={{ color: c.text, fontSize: font.small, fontWeight: '600' }}>{label}</Text>
        <Text style={{ color: c.text, fontSize: font.small, fontWeight: '600' }}>{formatPercent(percent, currentLocale())}</Text>
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: c.surfaceAlt, overflow: 'hidden' }}>
        <View style={{ width: `${Math.max(0, Math.min(100, percent))}%` as `${number}%`, height: '100%', backgroundColor: color }} />
      </View>
    </View>
  );
}
