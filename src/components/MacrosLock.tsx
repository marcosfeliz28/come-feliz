import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { FEATURES, REVENUECAT } from '../config';
import { useAccess } from '../store/access';
import { spacing, type, useColors } from '../theme';
import { Text } from './typography';
import { Button, Card, PageHeader, Screen } from './ui';

/**
 * The Macros Avanzada features (owner, 7 Dec 2026; audit §7.3 and item E4). Each one checks access INSIDE its own screen or
 * card, not only by hiding the rows that open it, so a link, a deep link or a row left visible never opens it for free.
 * Never locked (Macros Básica, §7.2 and §7.8): measurements, progress photos, fasting, any past diary day and the «Vista
 * completa» display mode. What the person already logged stays in their diary and in the export (§7.24).
 */
export type MacrosFeature = 'weeklyReview' | 'proteinSplit' | 'micros' | 'longCharts' | 'compareWeeks';

/**
 * Whether Macros Avanzada can be used now: bought, included by the Versión completa, by a running coach plan or by a retired
 * tier (src/lib/access.ts), or the offline QA capability of the internal QA APK (as the Macros screen does).
 */
export function useMacrosAdvanced(): boolean {
  const access = useAccess();
  // While the build cannot sell anything (no RevenueCat key: store accounts not created yet), nothing is locked: a lock
  // whose paywall cannot take a payment would only take away what the person already had (coordinator decision, 8 Dec).
  if (!REVENUECAT.apiKey) return true;
  return FEATURES.qaMacrosAdvanced || access.macrosAdvanced;
}

/**
 * The gentle locked state: what the feature does, that it is part of Macros Avanzada, and one link to the paywall. `compact`
 * is for a card inside another screen (Hoy, a meal), so the screen around it stays calm.
 */
export function MacrosLocked({ feature, compact = false }: { feature: MacrosFeature; compact?: boolean }) {
  const { t } = useTranslation();
  const c = useColors();
  const title = t(`macrosLock.${feature}.title`);
  const what = t(`macrosLock.${feature}.what`);
  return (
    <Card style={{ gap: compact ? spacing.sm : spacing.md, backgroundColor: c.primarySoft, borderColor: c.primarySoft }}>
      <View testID={`macros-locked-${feature}`} accessible accessibilityLabel={`${title}. ${t('macrosLock.badge')}. ${what}`} style={{ gap: spacing.xs }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <Ionicons name="lock-closed-outline" size={16} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
          <Text style={{ color: c.primary, ...type.overline }}>{t('macrosLock.badge')}</Text>
        </View>
        <Text accessibilityRole="header" style={{ color: c.text, ...(compact ? type.subtitle : type.title) }}>
          {title}
        </Text>
        <Text style={{ color: c.text, ...type.body }}>{what}</Text>
        {!compact && <Text style={{ color: c.textMuted, ...type.bodySmall }}>{t('macrosLock.kept')}</Text>}
      </View>
      <Button title={t('macrosLock.action')} variant="secondary" small={compact} icon="star-outline" onPress={() => router.push('/premium')} />
    </Card>
  );
}

/** A whole screen of Macros Avanzada opened without it (a row, a link or a deep link): its title and the locked state. */
export function MacrosLockedScreen({ feature, children }: { feature: MacrosFeature; children?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader eyebrow={t('macrosLock.badge')} title={t(`macrosLock.${feature}.title`)} />
      <MacrosLocked feature={feature} />
      {children}
    </Screen>
  );
}
