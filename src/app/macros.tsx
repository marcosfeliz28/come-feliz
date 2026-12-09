import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { MacrosAdvanced } from '../components/macros/MacrosAdvanced';
import { MacrosSimple } from '../components/macros/MacrosSimple';
import { Text } from '../components/typography';
import { EdCard } from '../components/editorial';
import { EdSubScreen } from '../components/edSubScreen';
import { Body, Segmented, Small } from '../components/ui';
import { FEATURES } from '../config';
import type { AccessDecision } from '../lib/access';
import { goalNotes, type GoalNote } from '../lib/goalNotes';
import { calculateGoals, isCurrentCalculation } from '../lib/nutrition';
import type { Goals, Profile } from '../lib/types';
import { useApp } from '../store/app';
import { useAccess } from '../store/access';
import { spacing, type, useColors } from '../theme';

type MacrosMode = 'simple' | 'advanced';

/** The profile data the Simple form is prefilled from: when any of it changes, the form starts again from the new profile. */
function profileKey(p: Profile | null): string {
  if (!p) return 'guest';
  return [p.sex, p.birthYear, p.heightCm, p.weightKg, p.activity, p.goal, p.weeklyRateKg, p.units, p.macroStyle ?? '', p.bodyFatPct ?? ''].join('|');
}

const MACROS_ADVANCED_UNAVAILABLE: AccessDecision = Object.freeze({
  access: 'denied',
  reason: 'not_owned',
  verification: 'none',
  needsRefresh: false,
});

/** Macros Avanzada owned (entitlement macros_avanzada) or included by a running coach plan: src/lib/access.ts. */
const MACROS_ADVANCED_OWNED: AccessDecision = Object.freeze({
  access: 'granted',
  reason: 'cached_last_verified',
  verification: 'stale',
  needsRefresh: false,
});

const MACROS_ADVANCED_QA_LOCAL: AccessDecision = Object.freeze({
  access: 'granted',
  reason: 'local_capability',
  verification: 'local',
  needsRefresh: false,
});

/**
 * Macros. Simple estimates from the profile (or from what a guest types) and can set the result as the daily goals, with a
 * confirmation and Deshacer (src/components/macros/UseAsGoal.tsx). Avanzado only appears where it can really be used: while it
 * cannot be bought or unlocked in this build it is not shown as a locked teaser (point 75); its locked path stays for then.
 */
export default function MacrosScreen() {
  const { t } = useTranslation();
  const profile = useApp((state) => state.profile);
  const storedGoals = useApp((state) => state.goals);
  const access = useAccess();
  const c = useColors();
  const [mode, setMode] = useState<MacrosMode>('simple');
  /** L3-14: a short «¿Qué es esto?», closed until the person opens it (never a required screen). */
  const [whatOpen, setWhatOpen] = useState(false);
  const [ephemeral, setEphemeral] = useState<{ goals: Goals; notes: readonly GoalNote[] } | null>(null);
  const existingGoals = storedGoals ?? (profile ? calculateGoals(profile) : null);
  // The calculation notes only go with goals that are the current calculation; goals set by hand, stored under an
  // older formula or moved by the weekly review get only the notes that do not depend on it (pregnancy, high protein).
  const existingNotes = profile ? goalNotes(profile, undefined, { calculated: isCurrentCalculation(existingGoals, profile), includeHighProtein: true }) : [];
  const advancedGoals = ephemeral?.goals ?? existingGoals;
  const advancedNotes = ephemeral?.notes ?? existingNotes;
  // Avanzado opens with the offline QA capability, or with Macros Avanzada (bought, or included by a running plan; the store
  // purchase itself stays off until FEATURES/plansStore and the products exist).
  const advancedDecision: AccessDecision = FEATURES.qaMacrosAdvanced ? MACROS_ADVANCED_QA_LOCAL : access.macrosAdvanced ? MACROS_ADVANCED_OWNED : MACROS_ADVANCED_UNAVAILABLE;
  const showAdvanced = advancedDecision.access === 'granted';
  const shownMode: MacrosMode = showAdvanced ? mode : 'simple';

  return (
    <EdSubScreen dense eyebrow={t('macrosArea.entryEyebrow')} title={t('macrosArea.entryTitle')}>
      <Pressable
        testID="macros-what-is"
        onPress={() => setWhatOpen((open) => !open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: whatOpen }}
        hitSlop={8}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: 48, alignSelf: 'flex-start', opacity: pressed ? 0.7 : 1 })}
      >
        <Ionicons name="help-circle-outline" size={20} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
        <Text style={{ color: c.primary, ...type.bodyStrong, textDecorationLine: 'underline' }}>{t('macrosArea.whatIs')}</Text>
        <Ionicons name={whatOpen ? 'chevron-up' : 'chevron-down'} size={16} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
      </Pressable>
      {whatOpen && (
        <EdCard style={{ gap: spacing.sm }}>
          <Body>{t('macrosArea.whatIsBody')}</Body>
          <Small>{t('macrosArea.whatIsNote')}</Small>
        </EdCard>
      )}
      {showAdvanced && (
        <Segmented
          value={shownMode}
          onChange={setMode}
          options={[
            { value: 'simple', label: t('macrosArea.entrySimple') },
            { value: 'advanced', label: t('macrosArea.entryAdvanced') },
          ]}
        />
      )}
      {/* Both branches stay mounted so an ida/vuelta never discards the guest's ephemeral result. */}
      <View style={shownMode === 'simple' ? undefined : { display: 'none' }}>
        <MacrosSimple key={profileKey(profile)} baseProfile={profile} initialGoals={existingGoals} initialNotes={existingNotes} onResult={(goals, notes) => setEphemeral({ goals, notes })} />
      </View>
      {showAdvanced && (
        <View style={shownMode === 'advanced' ? undefined : { display: 'none' }}>
          <MacrosAdvanced decision={advancedDecision} goals={advancedGoals} notes={advancedNotes} units={profile?.units ?? 'metric'} />
        </View>
      )}
    </EdSubScreen>
  );
}
