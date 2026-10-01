import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, Path, Rect } from 'react-native-svg';

import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
import { useSettle, useTween } from '../lib/motion';
import { TANK_H, TANK_W, wavePath } from '../lib/visuals';
import type { LogEntry, MealType } from '../lib/types';
import { font, radius, spacing, useColors } from '../theme';
import { Card, Divider, IconButton, type IconName } from './ui';

/** One icon per meal, from the same set as the rest of the app (no photos: the diary has none). */
const MEAL_ICONS: Record<MealType, IconName> = {
  breakfast: 'sunny-outline',
  lunch: 'restaurant-outline',
  dinner: 'moon-outline',
  snack: 'nutrition-outline',
};

export function MealSection({
  meal,
  entries,
  onAdd,
  onOpen,
  onCopy,
  onSave,
}: {
  meal: MealType;
  entries: LogEntry[];
  onAdd: () => void;
  onOpen: (entry: LogEntry) => void;
  /** Copy this meal from another day (improvement 13). */
  onCopy?: () => void;
  /** Save this meal's foods to log again in one go (improvement 14). */
  onSave?: () => void;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const total = entries.reduce((s, e) => s + e.kcal, 0);
  return (
    <Card style={{ paddingVertical: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name={MEAL_ICONS[meal]} size={22} color={c.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{t(`meals.${meal}`)}</Text>
          <Text style={{ color: c.textMuted, fontSize: font.small }}>
            {formatNumber(total, locale)} {t('common.kcal')}
          </Text>
        </View>
        {onSave && entries.length > 0 && (
          <IconButton icon="bookmark-outline" label={t('diary.saveMeal', { meal: t(`meals.${meal}`) })} onPress={onSave} />
        )}
        <IconButton icon="add-circle" size={32} label={t('diary.addTo', { meal: t(`meals.${meal}`) })} onPress={onAdd} />
      </View>
      {entries.length === 0 ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.sm }}>
          <Pressable onPress={onAdd} accessibilityRole="button">
            <Text style={{ color: c.textMuted, fontSize: font.small }}>{t('diary.emptyMeal')}</Text>
          </Pressable>
          {onCopy && (
            <Pressable onPress={onCopy} accessibilityRole="button" hitSlop={8}>
              <Text style={{ color: c.primary, fontSize: font.small, fontWeight: '700' }}>{t('diary.copyFromDay')}</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <View style={{ marginTop: spacing.sm }}>
          {entries.map((e, i) => (
            <View key={e.id}>
              {i > 0 && <Divider />}
              <Pressable
                onPress={() => onOpen(e)}
                accessibilityRole="button"
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm + 2, opacity: pressed ? 0.6 : 1 })}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ color: c.text, fontSize: font.body }} numberOfLines={1}>
                    {e.name}
                  </Text>
                  <Text style={{ color: c.textMuted, fontSize: font.small }} numberOfLines={1}>
                    {e.quantity === 1 ? e.servingLabel : `${formatNumber(e.quantity, locale, 2)} × ${e.servingLabel}`}
                    {e.brand ? ` · ${e.brand}` : ''}
                  </Text>
                </View>
                <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{formatNumber(e.kcal, locale)}</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

const GLASS_ML = 250;


/**
 * Small tank that fills towards the day's water goal. After each change the level glides and the
 * surface sloshes for a moment, then stays still; with reduced motion it just shows the level.
 */
function WaterTank({ ml, goalMl }: { ml: number; goalMl: number }) {
  const c = useColors();
  const level = useTween(Math.min(ml / Math.max(goalMl, 1), 1), 700);
  const settle = useSettle(ml, 1600);
  const amplitude = 1 + 4 * (1 - settle);
  const y = TANK_H * (1 - level);
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={TANK_W} height={TANK_H}>
        <Defs>
          <ClipPath id="tank">
            <Rect x={0} y={0} width={TANK_W} height={TANK_H} rx={10} />
          </ClipPath>
        </Defs>
        <Rect x={0} y={0} width={TANK_W} height={TANK_H} rx={10} fill={c.track} />
        {level > 0.005 && <Path d={wavePath(y, amplitude, settle * Math.PI * 6)} fill={c.water} clipPath="url(#tank)" />}
        <Rect x={1} y={1} width={TANK_W - 2} height={TANK_H - 2} rx={9} fill="none" stroke={c.water} strokeWidth={2} />
      </Svg>
    </View>
  );
}

export function WaterCard({ ml, goalMl, onChange }: { ml: number; goalMl: number; onChange: (ml: number) => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const glasses = Math.round(ml / GLASS_ML);
  const goalGlasses = Math.max(1, Math.round(goalMl / GLASS_ML));
  return (
    <Card style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <WaterTank ml={ml} goalMl={goalMl} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{t('diary.water')}</Text>
          <Text style={{ color: c.textMuted, fontSize: font.small }}>
            {t('diary.waterOf', { current: formatNumber(ml / 1000, locale, 2), goal: formatNumber(goalMl / 1000, locale, 1) })} ·{' '}
            {t('diary.glasses', { count: glasses })}
          </Text>
        </View>
        <IconButton icon="remove-circle-outline" size={32} label="−250 ml" color={c.water} onPress={() => onChange(Math.max(0, ml - GLASS_ML))} />
        <IconButton icon="add-circle" size={32} label="+250 ml" color={c.water} onPress={() => onChange(ml + GLASS_ML)} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {Array.from({ length: Math.max(goalGlasses, glasses) }, (_, i) => (
          <View
            key={i}
            style={{
              width: 22,
              height: 28,
              borderRadius: radius.sm / 2,
              borderWidth: 1.5,
              borderColor: c.water,
              backgroundColor: i < glasses ? c.water : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {i < glasses && <Ionicons name="water" size={12} color="#FFFFFF" />}
          </View>
        ))}
      </View>
    </Card>
  );
}
