import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';

import { macroPercents } from '../../lib/nutrition';
import type { ActivityLevel, GoalType, Goals, Profile, Sex, UnitSystem } from '../../lib/types';
import { ftInToCm, inputWeightToKg, kgToLb, parseDecimal } from '../../lib/units';
import { font, radius, spacing, useColors } from '../../theme';
import { Text } from '../typography';
import { Body, Button, Card, Field, OptionCard, SectionTitle, Segmented, Small } from '../ui';
import { estimateGuestMacros, initialMacrosDraft, type MacrosSimpleDraft } from './guestMacros';
import { MacrosAreaNav, type MacrosAreaNavItem } from './MacrosAreaNav';

type SimpleView = 'estimate' | 'result' | 'help';

const SIMPLE_NAV: readonly MacrosAreaNavItem<SimpleView>[] = [
  { id: 'estimate', label: 'Estimar', icon: 'calculator-outline' },
  { id: 'result', label: 'Resultado', icon: 'pie-chart-outline' },
  { id: 'help', label: 'Ayuda', icon: 'help-circle-outline' },
];

const ACTIVITIES: { value: ActivityLevel; title: string; subtitle: string }[] = [
  { value: 'sedentary', title: 'Sedentaria', subtitle: 'Poco movimiento' },
  { value: 'light', title: 'Suave', subtitle: 'Movimiento ligero' },
  { value: 'moderate', title: 'Media', subtitle: 'Actividad frecuente' },
  { value: 'active', title: 'Alta', subtitle: 'Entrenamiento intenso' },
  { value: 'very_active', title: 'Muy alta', subtitle: 'Actividad muy exigente' },
];

const GOALS: { value: GoalType; title: string }[] = [
  { value: 'lose', title: 'Bajar' },
  { value: 'maintain', title: 'Mantener' },
  { value: 'gain', title: 'Subir' },
];

export function MacrosSimple({
  baseProfile,
  initialGoals,
  onResult,
}: {
  baseProfile: Profile | null;
  initialGoals: Goals | null;
  onResult: (goals: Goals) => void;
}) {
  const c = useColors();
  const { width, fontScale } = useWindowDimensions();
  const [view, setView] = useState<SimpleView>('estimate');
  const [draft, setDraft] = useState<MacrosSimpleDraft>(() => initialMacrosDraft(baseProfile));
  const [result, setResult] = useState<Goals | null>(initialGoals);
  const [error, setError] = useState<string | null>(null);
  const compact = width < 370 || fontScale > 1.15;
  const set = <K extends keyof MacrosSimpleDraft>(key: K, value: MacrosSimpleDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));

  const switchUnits = (units: UnitSystem) => {
    if (units === draft.units) return;
    const parsedWeight = parseDecimal(draft.weight);
    const weightKg = inputWeightToKg(parsedWeight, draft.units);
    const heightCm = draft.units === 'metric'
      ? parseDecimal(draft.heightCm)
      : ftInToCm(parseDecimal(draft.heightFt), parseDecimal(draft.heightIn || '0'));
    setDraft((current) => {
      const next = { ...current, units };
      if (Number.isFinite(weightKg)) next.weight = String(units === 'imperial' ? Math.round(kgToLb(weightKg) * 100000) / 100000 : Math.round(weightKg * 100) / 100);
      if (Number.isFinite(heightCm)) {
        const totalInches = heightCm / 2.54;
        const heightFt = Math.floor(totalInches / 12);
        next.heightCm = String(Math.round(heightCm * 10) / 10);
        next.heightFt = String(heightFt);
        next.heightIn = String(Math.round((totalInches - heightFt * 12) * 10000) / 10000);
      }
      if (current.weeklyRate.trim()) {
        const rateKg = inputWeightToKg(parseDecimal(current.weeklyRate), current.units);
        if (Number.isFinite(rateKg)) next.weeklyRate = String(Math.round((units === 'imperial' ? kgToLb(rateKg) : rateKg) * 100000) / 100000);
      }
      return next;
    });
  };

  const calculate = () => {
    const outcome = estimateGuestMacros(draft, baseProfile);
    if (!outcome.ok) {
      setError(
        outcome.reason === 'missing_fields'
          ? 'Completa los datos marcados para obtener una estimación.'
          : outcome.reason === 'invalid_profile'
            ? 'Revisa edad, altura, peso y ritmo. Algún valor está fuera de los límites aceptados.'
            : `La meta ${outcome.field} queda fuera de los límites aceptados.`,
      );
      return;
    }
    setError(null);
    setResult(outcome.goals);
    onResult(outcome.goals);
    setView('result');
  };

  return (
    <View style={{ gap: spacing.lg }}>
      {view === 'estimate' && (
        <>
          <View style={{ gap: spacing.xs }}>
            <SectionTitle>Solo lo necesario para estimar</SectionTitle>
            <Small>{baseProfile ? 'Usamos tus datos locales como punto de partida, sin modificarlos.' : 'Sin cuenta ni perfil. Esta sesión no se guarda.'}</Small>
          </View>
          <Card style={{ gap: spacing.lg }}>
            <View style={{ gap: spacing.xs }}>
              <Small style={{ fontWeight: '700' }}>Sexo usado por la fórmula</Small>
              <Segmented<Sex | ''>
                value={draft.sex}
                onChange={(value) => set('sex', value)}
                options={[{ value: 'female', label: 'Mujer' }, { value: 'male', label: 'Hombre' }]}
              />
            </View>
            <Field
              label="Año de nacimiento"
              value={draft.birthYear}
              onChangeText={(value) => set('birthYear', value.replace(/\D/g, '').slice(0, 4))}
              keyboardType="number-pad"
              placeholder="Ej. 1990"
            />
            <View style={{ gap: spacing.xs }}>
              <Small style={{ fontWeight: '700' }}>Unidades</Small>
              <Segmented<UnitSystem>
                value={draft.units}
                onChange={switchUnits}
                options={[{ value: 'metric', label: 'kg · cm' }, { value: 'imperial', label: 'lb · ft/in' }]}
              />
            </View>
            {draft.units === 'metric' ? (
              <Field label="Altura" suffix="cm" value={draft.heightCm} onChangeText={(value) => set('heightCm', value)} keyboardType="decimal-pad" />
            ) : (
              <View style={{ flexDirection: compact ? 'column' : 'row', gap: spacing.sm }}>
                <Field label="Altura" suffix="ft" value={draft.heightFt} onChangeText={(value) => set('heightFt', value)} keyboardType="number-pad" containerStyle={{ flex: 1 }} />
                <Field label="Altura" suffix="in" value={draft.heightIn} onChangeText={(value) => set('heightIn', value)} keyboardType="decimal-pad" containerStyle={{ flex: 1 }} />
              </View>
            )}
            <Field label="Peso" suffix={draft.units === 'metric' ? 'kg' : 'lb'} value={draft.weight} onChangeText={(value) => set('weight', value)} keyboardType="decimal-pad" />
            <ChoiceGrid title="Actividad habitual" compact options={ACTIVITIES} value={draft.activity} onChange={(value) => set('activity', value)} />
            <ChoiceGrid title="Tu intención ahora" compact options={GOALS} value={draft.goal} onChange={(value) => set('goal', value)} />
            {draft.goal && draft.goal !== 'maintain' ? (
              <Field
                label="Ritmo aproximado por semana"
                suffix={draft.units === 'metric' ? 'kg' : 'lb'}
                value={draft.weeklyRate}
                onChangeText={(value) => set('weeklyRate', value)}
                keyboardType="decimal-pad"
              />
            ) : null}
            {error ? <Body style={{ color: c.danger }}>{error}</Body> : null}
            <Button title="Calcular con la fórmula de Come Feliz" icon="calculator-outline" onPress={calculate} />
          </Card>
        </>
      )}

      {view === 'result' && (result ? <MacrosResult goals={result} onAdjust={() => setView('estimate')} /> : <EmptyResult onEstimate={() => setView('estimate')} />)}

      {view === 'help' && (
        <Card style={{ gap: spacing.md, backgroundColor: c.primarySoft }}>
          <SectionTitle>Simple sigue siendo gratis</SectionTitle>
          <Body muted>Esta estimación usa la calculadora y validaciones existentes. No crea una cuenta, no modifica el perfil, no escribe metas y no registra comidas.</Body>
          <Small>Avanzado conserva su derecho separado. Si está permitido, recibe este resultado solo durante la sesión.</Small>
        </Card>
      )}

      <MacrosAreaNav items={SIMPLE_NAV} value={view} onChange={setView} />
    </View>
  );
}

function ChoiceGrid<T extends string>({ title, options, value, onChange, compact }: {
  title: string;
  options: { value: T; title: string; subtitle?: string }[];
  value: T | '';
  onChange: (value: T) => void;
  compact: boolean;
}) {
  return (
    <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
      <Small style={{ fontWeight: '700' }}>{title}</Small>
      <View style={{ flexDirection: compact ? 'column' : 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {options.map((option) => (
          <View key={option.value} style={{ flexGrow: 1, flexBasis: compact ? '100%' : 120 }}>
            <OptionCard title={option.title} subtitle={option.subtitle} selected={value === option.value} onPress={() => onChange(option.value)} />
          </View>
        ))}
      </View>
    </View>
  );
}

function EmptyResult({ onEstimate }: { onEstimate: () => void }) {
  return (
    <Card style={{ gap: spacing.md }}>
      <SectionTitle>Aún no hay una estimación</SectionTitle>
      <Body muted>Completa los datos indispensables. No se mostrará ni guardará un resultado inventado.</Body>
      <Button title="Ir a estimar" onPress={onEstimate} />
    </Card>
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
      <Small>Estimación, no consejo médico. Este acceso no guarda perfil, metas ni diario.</Small>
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
