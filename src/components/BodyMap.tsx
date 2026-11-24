import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Svg, { Ellipse, G, Path } from 'react-native-svg';

import type { OwnZone } from '../lib/ownExercises';
import { useColors } from '../theme';
import { Text } from './typography';

/*
 * Original, schematic artwork for the native 2D map. Touch paths keep the existing eight zone IDs.
 * The separate controls expose the same choices to keyboard and assistive technology.
 */
export type BodySide = 'front' | 'back';

type Shape = { zone: OwnZone; d: string };

const FRONT: Shape[] = [
  { zone: 'shoulders', d: 'M78 83 Q63 74 50 90 Q44 98 46 112 Q55 113 63 123 Q67 101 78 83Z M122 83 Q137 74 150 90 Q156 98 154 112 Q145 113 137 123 Q133 101 122 83Z' },
  { zone: 'chest', d: 'M99 89 Q87 84 77 85 Q70 92 66 111 Q74 127 97 120Z M101 89 Q113 84 123 85 Q130 92 134 111 Q126 127 103 120Z' },
  { zone: 'arms', d: 'M46 114 Q54 115 62 126 Q58 151 53 158 Q52 183 43 207 L35 204 Q35 172 40 154Z M154 114 Q146 115 138 126 Q142 151 147 158 Q148 183 157 207 L165 204 Q165 172 160 154Z' },
  { zone: 'core', d: 'M67 116 Q75 130 96 123 L100 129 L104 123 Q125 130 133 116 Q132 144 125 171 L122 190 Q100 197 78 190 L75 171 Q68 144 67 116Z' },
  { zone: 'legs', d: 'M75 210 Q85 217 97 213 L96 265 Q96 284 90 305 L78 305 Q72 277 71 250Z M125 210 Q115 217 103 213 L104 265 Q104 284 110 305 L122 305 Q128 277 129 250Z' },
  { zone: 'calves', d: 'M78 320 L90 320 Q96 345 91 362 L87 389 L77 389 Q73 354 76 331Z M122 320 L110 320 Q104 345 109 362 L113 389 L123 389 Q127 354 124 331Z' },
];

const BACK: Shape[] = [
  FRONT[0],
  { zone: 'back', d: 'M77 85 Q91 87 100 79 Q109 87 123 85 Q132 96 134 119 Q129 144 123 170 L121 190 Q100 197 79 190 L77 170 Q71 144 66 119 Q68 96 77 85Z' },
  FRONT[2],
  { zone: 'glutes', d: 'M75 194 Q87 197 98 193 L98 219 Q86 229 73 217Z M125 194 Q113 197 102 193 L102 219 Q114 229 127 217Z' },
  { zone: 'legs', d: 'M73 221 Q87 230 97 223 L96 265 Q96 284 90 305 L78 305 Q72 277 71 250Z M127 221 Q113 230 103 223 L104 265 Q104 284 110 305 L122 305 Q128 277 129 250Z' },
  FRONT[5],
];

const MUSCLES: Record<OwnZone, { es: string; en: string }> = {
  chest: { es: 'Pectorales', en: 'Pectorals' },
  shoulders: { es: 'Deltoides', en: 'Deltoids' },
  arms: { es: 'Bíceps, tríceps y antebrazos', en: 'Biceps, triceps and forearms' },
  core: { es: 'Recto abdominal y oblicuos', en: 'Rectus abdominis and obliques' },
  legs: { es: 'Cuádriceps e isquiotibiales', en: 'Quadriceps and hamstrings' },
  calves: { es: 'Gastrocnemio y sóleo', en: 'Gastrocnemius and soleus' },
  back: { es: 'Dorsales, trapecio y lumbares', en: 'Lats, trapezius and lower back' },
  glutes: { es: 'Glúteo mayor y medio', en: 'Gluteus maximus and medius' },
  full_body: { es: 'Varios grupos musculares', en: 'Multiple muscle groups' },
  stretch: { es: 'Varios grupos musculares', en: 'Multiple muscle groups' },
};

export const ZONES_BY_SIDE: Record<BodySide, OwnZone[]> = {
  front: ['chest', 'shoulders', 'arms', 'core', 'legs', 'calves'],
  back: ['back', 'shoulders', 'arms', 'glutes', 'legs', 'calves'],
};

export function BodyMap({ side, selected, onSelect, width = 200 }: { side: BodySide; selected: OwnZone | null; onSelect: (zone: OwnZone | null) => void; width?: number }) {
  const { t, i18n } = useTranslation();
  const locale = (i18n.resolvedLanguage ?? i18n.language ?? 'es').startsWith('en') ? 'en' : 'es';
  const c = useColors();
  const shapes = side === 'front' ? FRONT : BACK;
  const fill = (zone: OwnZone) => (zone === selected ? c.primary : c.border);
  const pick = (zone: OwnZone) => onSelect(zone === selected ? null : zone);
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <Svg width={width} height={(width * 440) / 200} viewBox="0 0 200 440" accessible={false}>
        <G fill={c.track} stroke={c.controlBorder} strokeWidth={1.5}>
          <Ellipse cx={100} cy={47} rx={20} ry={27} />
          <Path d="M89 66 L84 77 Q59 75 49 88 Q43 99 42 120 L38 148 Q33 175 32 206 L34 221 L41 221 L46 205 L59 163 L66 134 L70 155 L73 179 L70 214 Q67 239 70 259 L75 307 L72 339 L75 391 L69 412 Q75 420 88 414 L94 389 L97 348 L100 270 L103 348 L106 389 L112 414 Q125 420 131 412 L125 391 L128 339 L125 307 L130 259 Q133 239 130 214 L127 179 L130 155 L134 134 L141 163 L154 205 L159 221 L166 221 L168 206 Q167 175 162 148 L158 120 Q157 99 151 88 Q141 75 116 77 L111 66Z" />
        </G>
        {shapes.map((shape) => (
          <Path key={shape.zone} d={shape.d} fill={fill(shape.zone)}
            stroke={shape.zone === selected ? c.onPrimary : c.controlBorder} strokeWidth={1.2}
            onPress={() => pick(shape.zone)} />
        ))}
        <Path d={side === 'front' ? 'M100 134 L100 186 M83 145H97 M103 145H117 M84 160H97 M103 160H116' : 'M100 90L100 187 M100 107L81 101 M100 107L119 101 M100 137L82 126 M100 137L118 126'}
          fill="none" stroke={c.controlBorder} strokeWidth={1.1} pointerEvents="none" />
      </Svg>
      {/* The same choice as buttons: screen readers, and anyone who can't aim at a shape. */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
        {ZONES_BY_SIDE[side].map((zone) => (
          <Pressable
            key={zone}
            onPress={() => pick(zone)}
            accessibilityRole="button"
            accessibilityState={{ selected: zone === selected }}
            accessibilityLabel={`${t(`workout.zone.${zone}`)}. ${MUSCLES[zone][locale]}`}
            style={{ minHeight: 44, minWidth: 44, maxWidth: '100%', paddingVertical: 6, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 999, borderWidth: 1.5, borderColor: zone === selected ? c.primary : c.border, backgroundColor: zone === selected ? c.primarySoft : c.surface }}
          >
            <Text style={{ color: zone === selected ? c.primary : c.text, fontWeight: '700' }}>{zone === selected ? '✓ ' : ''}{t(`workout.zone.${zone}`)}</Text>
            <Text style={{ color: c.textMuted, fontSize: 13 }}>{MUSCLES[zone][locale]}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
