import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
import type { LogEntry, MealType } from '../lib/types';
import { font, radius, spacing, useColors } from '../theme';
import { Card, Divider, IconButton } from './ui';

export function MealSection({
  meal,
  entries,
  onAdd,
  onOpen,
}: {
  meal: MealType;
  entries: LogEntry[];
  onAdd: () => void;
  onOpen: (entry: LogEntry) => void;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const total = entries.reduce((s, e) => s + e.kcal, 0);
  return (
    <Card style={{ paddingVertical: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{t(`meals.${meal}`)}</Text>
          <Text style={{ color: c.textMuted, fontSize: font.small }}>
            {formatNumber(total, locale)} {t('common.kcal')}
          </Text>
        </View>
        <IconButton icon="add-circle" size={32} label={t('diary.addTo', { meal: t(`meals.${meal}`) })} onPress={onAdd} />
      </View>
      {entries.length === 0 ? (
        <Pressable onPress={onAdd} accessibilityRole="button">
          <Text style={{ color: c.textMuted, fontSize: font.small, marginTop: spacing.sm }}>{t('diary.emptyMeal')}</Text>
        </Pressable>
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

export function WaterCard({ ml, goalMl, onChange }: { ml: number; goalMl: number; onChange: (ml: number) => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const glasses = Math.round(ml / GLASS_ML);
  const goalGlasses = Math.max(1, Math.round(goalMl / GLASS_ML));
  return (
    <Card style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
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
