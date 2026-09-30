import Slider from '@react-native-community/slider';
import { View } from 'react-native';

import { parseDecimal } from '../lib/units';
import { portionRange } from '../lib/visuals';
import { spacing, useColors } from '../theme';
import { Field } from './ui';

/**
 * Grams of a food, adjustable by touch (slider, 5 g steps) or typed (the accessible alternative;
 * it also takes amounts beyond the slider's range). The typed text is the single source of truth.
 */
export function PortionControl({
  gramsText,
  onChange,
  estimateGrams,
  label,
  error,
}: {
  gramsText: string;
  onChange: (text: string) => void;
  estimateGrams: number;
  label: string;
  error?: string | null;
}) {
  const c = useColors();
  const { min, max } = portionRange(estimateGrams);
  const typed = parseDecimal(gramsText);
  const value = Number.isFinite(typed) ? Math.min(Math.max(typed, min), max) : Math.min(Math.max(estimateGrams, min), max);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <Slider
        style={{ flex: 1, height: 40 }}
        minimumValue={min}
        maximumValue={max}
        step={5}
        value={value}
        onValueChange={(v) => onChange(String(Math.round(v)))}
        minimumTrackTintColor={c.primary}
        maximumTrackTintColor={c.border}
        thumbTintColor={c.primary}
        accessibilityLabel={label}
      />
      <Field
        value={gramsText}
        onChangeText={onChange}
        keyboardType="decimal-pad"
        suffix="g"
        containerStyle={{ width: 116 }}
        accessibilityLabel={label}
        error={error}
      />
    </View>
  );
}
