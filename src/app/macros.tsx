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

/** Local entry for Macros. It never writes profile, goals or diary data. */
export default function MacrosScreen() {
  const { t } = useTranslation();
  const profile = useApp((state) => state.profile);
  const storedGoals = useApp((state) => state.goals);
  const [mode, setMode] = useState<MacrosMode>('simple');
  const [ephemeral, setEphemeral] = useState<{ goals: Goals; notes: readonly GoalNote[] } | null>(null);
  const existingGoals = storedGoals ?? (profile ? calculateGoals(profile) : null);
  // The calculation notes only go with goals that are the current calculation; goals set by hand, stored under an
  // older formula or moved by the weekly review get only the notes that do not depend on it (pregnancy, high protein).
  const existingNotes = profile ? goalNotes(profile, undefined, { calculated: isCurrentCalculation(existingGoals, profile), includeHighProtein: true }) : [];
  const advancedGoals = ephemeral?.goals ?? existingGoals;
  const advancedNotes = ephemeral?.notes ?? existingNotes;

  return (
    <Screen dense>
      {/* No subtitle (QA 41): Simple works without an account; Advanced keeps its own separate access and never makes anyone
          join a challenge. That is a product rule, not text for the person. */}
      <PageHeader eyebrow={t('macrosArea.entryEyebrow')} title={t('macrosArea.entryTitle')} />
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: 'simple', label: t('macrosArea.entrySimple') },
          { value: 'advanced', label: t('macrosArea.entryAdvanced') },
        ]}
      />
      {/* Both branches stay mounted so an ida/vuelta never discards the guest's ephemeral result. */}
      <View style={mode === 'simple' ? undefined : { display: 'none' }}>
        <MacrosSimple baseProfile={profile} initialGoals={existingGoals} initialNotes={existingNotes} onResult={(goals, notes) => setEphemeral({ goals, notes })} />
      </View>
      <View style={mode === 'advanced' ? undefined : { display: 'none' }}>
        <MacrosAdvanced
          decision={FEATURES.qaMacrosAdvanced ? MACROS_ADVANCED_QA_LOCAL : MACROS_ADVANCED_UNAVAILABLE}
          goals={advancedGoals}
          notes={advancedNotes}
          units={profile?.units ?? 'metric'}
        />
      </View>
    </Screen>
  );
}
