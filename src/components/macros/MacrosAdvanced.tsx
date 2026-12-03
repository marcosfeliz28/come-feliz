import { useState } from 'react';
import { View } from 'react-native';

import type { AccessDecision } from '../../lib/accessContract';
import { macroPercents } from '../../lib/nutrition';
import type { Goals } from '../../lib/types';
import { font, radius, spacing, useColors } from '../../theme';
import { Text } from '../typography';
import { Body, Card, SectionTitle, Small } from '../ui';
import { MacrosAreaNav, type MacrosAreaNavItem } from './MacrosAreaNav';

type AdvancedView = 'goals' | 'distribution' | 'history';

const ADVANCED_NAV: readonly MacrosAreaNavItem<AdvancedView>[] = [
  { id: 'goals', label: 'Objetivos', icon: 'flag-outline' },
  { id: 'distribution', label: 'Distribución', icon: 'options-outline' },
  { id: 'history', label: 'Historial', icon: 'bar-chart-outline' },
];

export function MacrosAdvanced({ decision, goals }: { decision: AccessDecision; goals: Goals | null }) {
  const [view, setView] = useState<AdvancedView>('goals');
  const unlocked = decision.access === 'granted';

  return (
    <View style={{ gap: spacing.lg }}>
      {!unlocked ? <LockedAdvanced decision={decision} /> : goals ? <AdvancedContent view={view} goals={goals} /> : <AdvancedEmpty />}
      <MacrosAreaNav items={ADVANCED_NAV} value={view} onChange={setView} />
    </View>
  );
}

function AdvancedEmpty() {
  return (
    <Card style={{ gap: spacing.md }}>
      <SectionTitle>Primero crea una estimación</SectionTitle>
      <Body muted>Avanzado no fabrica metas. Vuelve a Simple y calcula un resultado para esta sesión.</Body>
    </Card>
  );
}

function LockedAdvanced({ decision }: { decision: AccessDecision }) {
  const c = useColors();
  const copy: Record<AccessDecision['reason'], string> = {
    local_capability: 'Capacidad local.',
    provider_verified: 'Acceso verificado.',
    cached_last_verified: 'Usando la última verificación guardada.',
    not_owned: 'Avanzado todavía no está disponible para esta identidad.',
    provider_pending: 'La tienda aún procesa la operación. Simple permanece disponible.',
    account_mismatch: 'El derecho pertenece a otra identidad. No se transfiere automáticamente.',
    offline_unverified: 'Conéctate una vez para verificar un derecho existente. Simple funciona sin conexión.',
    invalid_snapshot: 'El estado de acceso no es válido y no se usará.',
    revoked: 'El proveedor revocó el acceso. Simple permanece disponible.',
    refunded: 'La tienda informó un reembolso. Simple permanece disponible.',
    expired: 'El derecho venció. Simple permanece disponible.',
  };
  return (
    <Card style={{ gap: spacing.md }}>
      <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.primarySoft }}>
        <Text style={{ color: c.primary, fontSize: 24 }}>◇</Text>
      </View>
      <SectionTitle>Objetivos, distribución e historial</SectionTitle>
      <Body muted>{copy[decision.reason]}</Body>
      <View style={{ gap: spacing.xs }}>
        <Small>• Ajusta objetivos sin cambiar Simple.</Small>
        <Small>• Revisa la distribución de energía.</Small>
        <Small>• Compara períodos desde un historial local.</Small>
      </View>
      <View style={{ padding: spacing.md, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}>
        <Small style={{ fontWeight: '700' }}>Compras desactivadas en este parche. Precio, producto y modelo comercial siguen sin decidir.</Small>
      </View>
    </Card>
  );
}

function AdvancedContent({ view, goals }: { view: AdvancedView; goals: Goals }) {
  const c = useColors();
  const split = macroPercents(goals);
  if (view === 'goals') {
    return (
      <Card style={{ gap: spacing.lg }}>
        <View><Small style={{ color: c.primary, fontWeight: '800' }}>OBJETIVOS</Small><SectionTitle>Tu punto de referencia</SectionTitle></View>
        <Text style={{ color: c.text, fontSize: 38, fontWeight: '800' }}>{goals.kcal.toLocaleString('es-DO')}</Text>
        <Small>kcal diarias calculadas por la lógica existente de Come Feliz.</Small>
        <Small>La edición persistente queda fuera de este parche aislado.</Small>
      </Card>
    );
  }
  if (view === 'distribution') {
    return (
      <Card style={{ gap: spacing.lg }}>
        <View><Small style={{ color: c.primary, fontWeight: '800' }}>DISTRIBUCIÓN</Small><SectionTitle>Cómo se reparten</SectionTitle></View>
        <DistributionLine label="Proteína" percent={split.protein} color={c.protein} />
        <DistributionLine label="Carbohidratos" percent={split.carbs} color={c.carbs} />
        <DistributionLine label="Grasa" percent={split.fat} color={c.fat} />
        <Small>Esta vista lee el resultado de la calculadora; no recalcula ni modifica porcentajes.</Small>
      </Card>
    );
  }
  return (
    <Card style={{ gap: spacing.lg }}>
      <View><Small style={{ color: c.primary, fontWeight: '800' }}>HISTORIAL</Small><SectionTitle>Aún no hay registros</SectionTitle></View>
      <Body muted>El historial se mostrará cuando exista una fuente persistente aprobada. Esta candidata no fabrica datos.</Body>
    </Card>
  );
}

function DistributionLine({ label, percent, color }: { label: string; percent: number; color: string }) {
  const c = useColors();
  return (
    <View style={{ gap: spacing.xs }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm }}>
        <Text style={{ color: c.text, fontSize: font.small, fontWeight: '700' }}>{label}</Text>
        <Text style={{ color: c.text, fontSize: font.small, fontWeight: '800' }}>{`${percent}%`}</Text>
      </View>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: c.surfaceAlt, overflow: 'hidden' }}>
        <View style={{ width: `${Math.max(0, Math.min(100, percent))}%` as `${number}%`, height: '100%', backgroundColor: color }} />
      </View>
    </View>
  );
}
