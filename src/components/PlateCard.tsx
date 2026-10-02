import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { currentLocale } from '../i18n';
import { PLATE_PARTS, type Plate, type PlatePart } from '../lib/foodQuality';
import { formatNumber } from '../lib/format';
import { font, radius, spacing, useColors, type Colors } from '../theme';
import { useTextScale } from './ui';

/**
 * «Plato Come Feliz» (improvement 21): one meal drawn as a plate, each part by its weight, in the
 * order of the 2026 pyramid. A legend with the percentages says the same in words, and a line
 * describes the plate without judging it. Rules: src/lib/foodQuality.ts (plateOf).
 */

export function partColor(c: Colors, part: PlatePart): string {
  switch (part) {
    case 'protein':
      return c.protein;
    case 'vegFruit':
      return c.plateVeg;
    case 'starch':
      return c.carbs;
    case 'fat':
      return c.fat;
    case 'mixed':
      return c.primary;
    default:
      return c.plateOther;
  }
}

/** An SVG slice from angle a to b (radians, clockwise from the top). */
function slice(cx: number, cy: number, r: number, a: number, b: number): string {
  const x = (t: number) => cx + r * Math.sin(t);
  const y = (t: number) => cy - r * Math.cos(t);
  const large = b - a > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${x(a)} ${y(a)} A ${r} ${r} 0 ${large} 1 ${x(b)} ${y(b)} Z`;
}

export function PlateCard({ plate }: { plate: Plate }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const scale = useTextScale();
  const size = 140;
  const parts = PLATE_PARTS.filter((p) => plate.grams[p] > 0);
  const pct = (p: PlatePart) => Math.round((plate.grams[p] / plate.total) * 100);
  const summary = parts.map((p) => `${t(`plate.part.${p}`)} ${pct(p)} %`).join(', ');

  // Each slice starts where the ones before it end.
  const shares = parts.map((p) => plate.grams[p] / plate.total);
  const slices = parts.map((p, i) => {
    const from = shares.slice(0, i).reduce((s, x) => s + x, 0) * Math.PI * 2;
    return { p, from, to: from + shares[i] * Math.PI * 2 };
  });

  return (
    <View
      style={{
        backgroundColor: c.surface,
        borderRadius: radius.xl,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.border,
        padding: spacing.lg + 4,
        gap: spacing.md,
      }}
    >
      <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.large, fontWeight: '800' }}>
        {t('plate.title')}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.lg }}>
        <View accessible accessibilityLabel={`${t('plate.title')}: ${summary}`} style={{ width: size, height: size }}>
          <Svg width={size} height={size}>
            {/* The rim of the plate. */}
            <Circle cx={size / 2} cy={size / 2} r={size / 2 - 1} fill={c.surfaceAlt} />
            {slices.length === 1 ? (
              <Circle cx={size / 2} cy={size / 2} r={size / 2 - 12} fill={partColor(c, slices[0].p)} />
            ) : (
              slices.map((s) => <Path key={s.p} d={slice(size / 2, size / 2, size / 2 - 12, s.from, s.to)} fill={partColor(c, s.p)} stroke={c.surface} strokeWidth={2} />)
            )}
          </Svg>
        </View>
        <View style={{ flexGrow: 1, flexBasis: Math.round(140 * scale), gap: 6 }}>
          {parts.map((p) => (
            <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: partColor(c, p) }} />
              <Text style={{ flex: 1, color: c.text, fontSize: font.small + 1 }}>{t(`plate.part.${p}`)}</Text>
              <Text style={{ color: c.text, fontSize: font.small + 1, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{`${formatNumber(pct(p), locale)} %`}</Text>
            </View>
          ))}
        </View>
      </View>
      <Text style={{ color: c.text, fontSize: font.body }}>{t(`plate.hint.${plate.hint}`)}</Text>
      <Text style={{ color: c.textMuted, fontSize: font.small }}>
        {t('plate.note')}
        {plate.unknown > 0 ? ` ${t('plate.unknown', { count: plate.unknown })}` : ''}
      </Text>
    </View>
  );
}
