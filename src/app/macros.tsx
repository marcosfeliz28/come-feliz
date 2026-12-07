import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { MacrosAdvanced } from '../components/macros/MacrosAdvanced';
import { MacrosSimple } from '../components/macros/MacrosSimple';
import { PageHeader, Screen, Segmented } from '../components/ui';
import { FEATURES } from '../config';
import type { AccessDecision } from '../lib/accessContract';
import { calculateGoals } from '../lib/nutrition';
import type { Goals } from '../lib/types';
import { useApp } from '../store/app';

type MacrosMode = 'simple' | 'advanced';

const MACROS_ADVANCED_UNAVAILABLE: AccessDecision = Object.freeze({
  access: 'denied',
  reason: 'not_owned',
  verification: 'none',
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
  const [mode, setMode] = useState<MacrosMode>('simple');
  const [ephemeralGoals, setEphemeralGoals] = useState<Goals | null>(null);
  const existingGoals = storedGoals ?? (profile ? calculateGoals(profile) : null);
  const advancedGoals = ephemeralGoals ?? existingGoals;
  // The only way to open Avanzado in this build is the offline QA capability; purchases are not wired yet.
  const advancedDecision: AccessDecision = FEATURES.qaMacrosAdvanced ? MACROS_ADVANCED_QA_LOCAL : MACROS_ADVANCED_UNAVAILABLE;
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
        <MacrosSimple baseProfile={profile} initialGoals={existingGoals} onResult={setEphemeralGoals} />
      </View>
      {showAdvanced && (
        <View style={shownMode === 'advanced' ? undefined : { display: 'none' }}>
          <MacrosAdvanced decision={advancedDecision} goals={advancedGoals} />
        </View>
      )}
    </Screen>
  );
}
