import { useState } from 'react';
import { View } from 'react-native';

import { MacrosAdvanced } from '../components/macros/MacrosAdvanced';
import { MacrosSimple } from '../components/macros/MacrosSimple';
import { Body, Card, PageHeader, Screen, Segmented } from '../components/ui';
import type { AccessDecision } from '../lib/accessContract';
import { estimateMacros } from '../lib/macrosEstimator';
import { calculateGoals } from '../lib/nutrition';
import { useApp } from '../store/app';
import { spacing } from '../theme';

type MacrosMode = 'simple' | 'advanced';

const MACROS_ADVANCED_UNAVAILABLE: AccessDecision = Object.freeze({
  access: 'denied',
  reason: 'not_owned',
  verification: 'none',
  needsRefresh: false,
});

/**
 * Local entry for the Macros area. It does not add a global tab or reuse navigation from another
 * feature area.
 */
export default function MacrosScreen() {
  const profile = useApp((state) => state.profile);
  const [mode, setMode] = useState<MacrosMode>('simple');

  if (!profile) {
    return (
      <Screen>
        <PageHeader eyebrow="Área Macros" title="Necesitamos tu perfil local" subtitle="No hace falta una cuenta, pero la calculadora necesita los datos corporales que la app guarda en este dispositivo." />
        <Card><Body muted>Completa el perfil local antes de calcular tus objetivos.</Body></Card>
      </Screen>
    );
  }

  const goals = calculateGoals(profile);
  return (
    <Screen contentStyle={{ gap: spacing.lg }}>
      <PageHeader
        eyebrow="Área Macros"
        title="Una guía clara, a tu ritmo"
        subtitle="Simple funciona sin cuenta. Avanzado se valida con un derecho separado y nunca obliga a entrar en un reto."
      />
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: 'simple', label: 'Simple · Gratis' },
          { value: 'advanced', label: 'Avanzado · De pago' },
        ]}
      />
      <View>
        {mode === 'simple' ? (
          <MacrosSimple baseProfile={profile} initialGoals={goals} onEstimate={(draft) => estimateMacros(profile, draft)} />
        ) : (
          <MacrosAdvanced decision={MACROS_ADVANCED_UNAVAILABLE} goals={goals} />
        )}
      </View>
    </Screen>
  );
}
