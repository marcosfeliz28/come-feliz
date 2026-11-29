import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { font, spacing } from '../theme';
import { ACCENTS, galaxy, type GalaxyAccent } from '../theme/galaxy';
import { GCard } from './Galaxy';
import { Text } from './typography';
import type { IconName } from './ui';

/** A titled list of short lines, each with its icon in an accent (what a product includes, excludes or needs). */
export function GBulletCard({ title, items }: { title: string; items: { text: string; icon: IconName; accent: GalaxyAccent }[] }) {
  return (
    <GCard>
      <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.large, fontWeight: '700' }}>
        {title}
      </Text>
      {items.map((item) => (
        <View key={item.text} style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
          <Ionicons name={item.icon} size={20} color={ACCENTS[item.accent].line} accessibilityElementsHidden importantForAccessibility="no" style={{ marginTop: 1 }} />
          <Text style={{ flex: 1, color: galaxy.text, fontSize: font.body, lineHeight: Math.round(font.body * 1.4) }}>{item.text}</Text>
        </View>
      ))}
    </GCard>
  );
}

/** A checkbox with its sentence, in the area's colors (a consent that must be ticked to go on). */
export function GCheckLine({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      aria-checked={checked}
      accessibilityLabel={label}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48, paddingVertical: spacing.xs }}
    >
      <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={26} color={checked ? galaxy.food : galaxy.textMuted} />
      <Text style={{ color: galaxy.text, fontSize: font.body, flex: 1, lineHeight: Math.round(font.body * 1.4) }}>{label}</Text>
    </Pressable>
  );
}

/**
 * The day's two rings (the proposal's «anillo doble»): outside, the meals logged; inside, the sets
 * done. The number in the middle is the day, not a percentage. Drawn at its real value (no animation),
 * and read out as one sentence.
 */
export function DayRing({ day, meals, routine, label, dayWord, ofTotal }: { day: number; meals: number; routine: number; label: string; dayWord: string; ofTotal: string }) {
  const size = 196;
  const stroke = 12;
  const outer = (size - stroke) / 2;
  const inner = outer - stroke - 6;
  const arc = (r: number, share: number) => {
    const length = 2 * Math.PI * r;
    const done = Math.max(0, Math.min(1, share)) * length;
    return { strokeDasharray: `${done} ${length}` };
  };
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ alignSelf: 'center', width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={outer} stroke={galaxy.raised} strokeWidth={stroke} fill="none" />
        {meals > 0 && <Circle cx={size / 2} cy={size / 2} r={outer} stroke={galaxy.food} strokeWidth={stroke} fill="none" strokeLinecap="round" {...arc(outer, meals)} />}
        <Circle cx={size / 2} cy={size / 2} r={inner} stroke={galaxy.raised} strokeWidth={stroke} fill="none" />
        {routine > 0 && <Circle cx={size / 2} cy={size / 2} r={inner} stroke={galaxy.move} strokeWidth={stroke} fill="none" strokeLinecap="round" {...arc(inner, routine)} />}
      </Svg>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: galaxy.textMuted, fontSize: font.small }}>{dayWord}</Text>
        <Text style={{ color: galaxy.text, fontSize: 48, fontWeight: '700', lineHeight: 54 }}>{day}</Text>
        <Text style={{ color: galaxy.textMuted, fontSize: font.small }}>{ofTotal}</Text>
      </View>
    </View>
  );
}
