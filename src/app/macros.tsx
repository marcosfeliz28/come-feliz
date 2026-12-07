import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { MacrosAdvanced } from '../components/macros/MacrosAdvanced';
import { MacrosSimple } from '../components/macros/MacrosSimple';
import { PageHeader, Screen, Segmented } from '../components/ui';
import { FEATURES } from '../config';
import type { AccessDecision } from '../lib/accessContract';
import { goalNotes, type GoalNote } from '../lib/goalNotes';
import { calculateGoals, isCurrentCalculation } from '../lib/nutrition';
import type { Goals } from '../lib/types';
import { useApp } from '../store/app';
import { useAccess } from '../store/access';

type MacrosMode = 'simple' | 'advanced';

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
  const [mode, setMode] = useState<MacrosMode>('simple');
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
    <Screen dense>
      <PageHeader eyebrow={t('macrosArea.entryEyebrow')} title={t('macrosArea.entryTitle')} />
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
        <MacrosSimple baseProfile={profile} initialGoals={existingGoals} initialNotes={existingNotes} onResult={(goals, notes) => setEphemeral({ goals, notes })} />
      </View>
      {showAdvanced && (
        <View style={shownMode === 'advanced' ? undefined : { display: 'none' }}>
          <MacrosAdvanced decision={advancedDecision} goals={advancedGoals} notes={advancedNotes} units={profile?.units ?? 'metric'} />
        </View>
      )}
    </Screen>
  );
}
