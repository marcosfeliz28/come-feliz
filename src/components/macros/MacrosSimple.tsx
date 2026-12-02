import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions, View } from 'react-native';

import { macroPercents } from '../../lib/nutrition';
import type { MacrosEstimateDraft, MacrosEstimateResult } from '../../lib/macrosEstimator';
import type { ActivityLevel, GoalType, Goals, Profile } from '../../lib/types';
import { font, radius, spacing, useColors } from '../../theme';
import { Text } from '../typography';
import { Body, Button, Card, Field, OptionCard, SectionTitle, Small } from '../ui';
import { MacrosAreaNav, type MacrosAreaNavItem } from './MacrosAreaNav';

type SimpleView = 'estimate' | 'result' | 'help';

const SIMPLE_NAV: readonly MacrosAreaNavItem<SimpleView>[] = [
  { id: 'estimate', label: 'Estimar', icon: 'calculator-outline' },
  { id: 'result', label: 'Resultado', icon: 'pie-chart-outline' },
  { id: 'help', label: 'Ayuda', icon: 'help-circle-outline' },
];

const ACTIVITIES: { value: ActivityLevel; title: string; subtitle: string }[] = [
  { value: 'light', title: 'Suave', subtitle: 'Movimiento ligero' },
  { value: 'moderate', title: 'Media', subtitle: 'Actividad frecuente' },
  { value: 'active', title: 'Alta', subtitle: 'Entrenamiento intenso' },
];

const GOALS: { value: GoalType; title: string }[] = [
  { value: 'lose', title: 'Bajar' },
  { value: 'maintain', title: 'Mantener' },
  { value: 'gain', title: 'Subir' },
];

export function MacrosSimple({ baseProfile, initialGoals, onEstimate }: { baseProfile: Profile; initialGoals: Goals; onEstimate: (draft: MacrosEstimateDraft) => MacrosEstimateResult }) {
  const { t } = useTranslation();
  const c = useColors();
  const { width, fontScale } = useWindowDimensions();
  const [view, setView] = useState<SimpleView>('estimate');
  const [weight, setWeight] = useState(String(baseProfile.weightKg));
  const [activity, setActivity] = useState<ActivityLevel>(baseProfile.activity);
  const [goal, setGoal] = useState<GoalType>(baseProfile.goal);
  const [result, setResult] = useState<Goals>(initialGoals);
  const [error, setError] = useState<string | null>(null);

  const calculate = () => {
    const parsed = Number(weight.replace(',', '.'));
    const outcome = onEstimate({ weightKg: parsed, activity, goal });
    if (!outcome.ok) {
      setError(outcome.reason === 'invalid_profile' ? 'Revise el peso. Debe coincidir con los límites del perfil.' : `La meta ${outcome.field} queda fuera de los límites aceptados.`);
      return;
    }
    setError(null);
    setResult(outcome.goals);
    setView('result');
  };

  return (
    <View style={{ gap: spacing.lg }}>
      {view === 'estimate' && (
        <>
          <View style={{ gap: spacing.xs }}>
            <SectionTitle>Lo mínimo para empezar</SectionTitle>
            <Small>Sin cuenta. Se reutilizan edad, altura, sexo y ritmo guardados localmente en tu perfil.</Small>
          </View>
          <Card style={{ gap: spacing.lg }}>
            <Field
              label="Peso aproximado"
              suffix="kg"
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
              inputMode="decimal"
              error={error}
              accessibilityHint={t('macrosArea.weightHint')}
            />
            <ChoiceGrid
              title="Actividad habitual"
              compact={width < 370 || fontScale > 1.15}
              options={ACTIVITIES}
              value={activity}
              onChange={setActivity}
            />
            <ChoiceGrid title="Tu intención ahora" compact options={GOALS} value={goal} onChange={setGoal} />
            <Button title="Calcular con la fórmula de Come Feliz" icon="calculator-outline" onPress={calculate} />
          </Card>
        </>
      )}

      {view === 'result' && <MacrosResult goals={result} onAdjust={() => setView('estimate')} />}

      {view === 'help' && (
        <Card style={{ gap: spacing.md, backgroundColor: c.primarySoft }}>
          <SectionTitle>Simple sigue siendo gratis</SectionTitle>
          <Body muted>Esta estimación usa la misma calculadora y las mismas validaciones que el perfil de Come Feliz. No crea una cuenta, no inicia un reto y no activa compras.</Body>
          <Small>Avanzado añade objetivos, distribución e historial. No sustituye ni bloquea esta vista.</Small>
        </Card>
      )}

      <MacrosAreaNav items={SIMPLE_NAV} value={view} onChange={setView} />
    </View>
  );
}

function ChoiceGrid<T extends string>({
  title,
  options,
  value,
  onChange,
  compact,
}: {
  title: string;
  options: { value: T; title: string; subtitle?: string }[];
  value: T;
  onChange: (value: T) => void;
  compact: boolean;
}) {
  return (
    <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
      <Small style={{ fontWeight: '700' }}>{title}</Small>
      <View style={{ flexDirection: compact ? 'column' : 'row', gap: spacing.sm }}>
        {options.map((option) => (
          <View key={option.value} style={{ flex: 1 }}>
            <OptionCard title={option.title} subtitle={option.subtitle} selected={value === option.value} onPress={() => onChange(option.value)} />
          </View>
        ))}
      </View>
    </View>
  );
}

function MacrosResult({ goals, onAdjust }: { goals: Goals; onAdjust: () => void }) {
  const c = useColors();
  const percentages = macroPercents(goals);
  return (
    <Card style={{ gap: spacing.lg }}>
      <View>
        <Small style={{ color: c.primary, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 }}>Punto de partida</Small>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: spacing.sm, marginTop: spacing.xs }}>
          <Text accessibilityRole="header" style={{ color: c.text, fontSize: 38, fontWeight: '700' }}>{goals.kcal.toLocaleString('es-DO')}</Text>
          <Text style={{ color: c.textMuted, fontSize: font.small }}>kcal / día</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <MacroMetric label="Proteína" value={goals.protein} percent={percentages.protein} color={c.protein} />
        <MacroMetric label="Carbohidratos" value={goals.carbs} percent={percentages.carbs} color={c.carbs} />
        <MacroMetric label="Grasa" value={goals.fat} percent={percentages.fat} color={c.fat} />
      </View>
      <Small>Estimación, no consejo médico. Los datos todavía no se guardan desde esta entrada aislada.</Small>
      <Button title="Ajustar datos" variant="secondary" onPress={onAdjust} />
    </Card>
  );
}

function MacroMetric({ label, value, percent, color }: { label: string; value: number; percent: number; color: string }) {
  const c = useColors();
  return (
    <View style={{ flexGrow: 1, flexBasis: 92, minWidth: 0, padding: spacing.md, borderRadius: radius.md, backgroundColor: c.surfaceAlt, gap: 2 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <Text style={{ color: c.text, fontSize: font.body, fontWeight: '800' }}>{`${value} g`}</Text>
      <Small>{`${label} · ${percent}%`}</Small>
    </View>
  );
}
