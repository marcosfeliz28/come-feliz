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

/** Local entry for Macros. It never writes profile, goals or diary data. */
export default function MacrosScreen() {
  const { t } = useTranslation();
  const profile = useApp((state) => state.profile);
  const storedGoals = useApp((state) => state.goals);
  const [mode, setMode] = useState<MacrosMode>('simple');
  const [ephemeralGoals, setEphemeralGoals] = useState<Goals | null>(null);
  const existingGoals = storedGoals ?? (profile ? calculateGoals(profile) : null);
  const advancedGoals = ephemeralGoals ?? existingGoals;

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
        <MacrosSimple baseProfile={profile} initialGoals={existingGoals} onResult={setEphemeralGoals} />
      </View>
      <View style={mode === 'advanced' ? undefined : { display: 'none' }}>
        <MacrosAdvanced
          decision={FEATURES.qaMacrosAdvanced ? MACROS_ADVANCED_QA_LOCAL : MACROS_ADVANCED_UNAVAILABLE}
          goals={advancedGoals}
        />
      </View>
    </Screen>
  );
}
