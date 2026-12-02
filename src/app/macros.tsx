import { useState } from 'react';
import { View } from 'react-native';

import { MacrosAdvanced } from '../components/macros/MacrosAdvanced';
import { MacrosSimple } from '../components/macros/MacrosSimple';
import { PageHeader, Screen, Segmented } from '../components/ui';
import type { AccessDecision } from '../lib/accessContract';
import { calculateGoals } from '../lib/nutrition';
import type { Goals } from '../lib/types';
import { useApp } from '../store/app';
import { spacing } from '../theme';

type MacrosMode = 'simple' | 'advanced';

const MACROS_ADVANCED_UNAVAILABLE: AccessDecision = Object.freeze({
  access: 'denied',
  reason: 'not_owned',
  verification: 'none',
  needsRefresh: false,
});

/** Local entry for Macros. It never writes profile, goals or diary data. */
export default function MacrosScreen() {
  const profile = useApp((state) => state.profile);
  const storedGoals = useApp((state) => state.goals);
  const [mode, setMode] = useState<MacrosMode>('simple');
  const [ephemeralGoals, setEphemeralGoals] = useState<Goals | null>(null);
  const existingGoals = storedGoals ?? (profile ? calculateGoals(profile) : null);
  const advancedGoals = ephemeralGoals ?? existingGoals;

  return (
    <Screen contentStyle={{ gap: spacing.lg }}>
      <PageHeader
        eyebrow="Área Macros"
        title="Una guía clara, a tu ritmo"
        subtitle="Simple funciona sin cuenta. Avanzado conserva su acceso separado y nunca obliga a entrar en un reto."
      />
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: 'simple', label: 'Simple · Gratis' },
          { value: 'advanced', label: 'Avanzado · De pago' },
        ]}
      />
      {/* Both branches stay mounted so an ida/vuelta never discards the guest's ephemeral result. */}
      <View style={mode === 'simple' ? undefined : { display: 'none' }}>
        <MacrosSimple baseProfile={profile} initialGoals={existingGoals} onResult={setEphemeralGoals} />
      </View>
      <View style={mode === 'advanced' ? undefined : { display: 'none' }}>
        <MacrosAdvanced decision={MACROS_ADVANCED_UNAVAILABLE} goals={advancedGoals} />
      </View>
    </Screen>
  );
}
