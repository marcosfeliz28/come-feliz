import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import type { ZoneDraft } from '../data/zoneReview';
import { ownTexts } from '../lib/ownExercises';
import type { Locale } from '../lib/types';
import { type, useColors } from '../theme';
import { Text } from './typography';

/** Text-only editorial preview. No draft is actionable as a routine or a logged set. */
export function ZoneDrafts({ rows, locale, available }: { rows: ZoneDraft[]; locale: Locale; available: number }) {
  const { t } = useTranslation();
  const c = useColors();
  const [open, setOpen] = useState<string>();
  return (
    <View style={{ gap: 6 }}>
      <Text accessibilityRole="header" style={{ color: c.heading, ...type.bodyStrong }}>
        {t('sw15Map.draftCount', { count: rows.length })}
      </Text>
      <Text style={{ color: c.edMuted, ...type.bodySmall }}>{t('sw15Map.draftNotice', { total: available + rows.length })}</Text>
      {rows.map(({ exercise, role }) => {
        const active = open === exercise.id;
        const label = t(role === 'directo' ? 'sw15Map.draftDirect' : 'sw15Map.draftIndirect');
        const content = ownTexts(exercise, locale);
        return (
          <View key={exercise.id} style={{ borderBottomColor: c.edBorder, borderBottomWidth: 1 }}>
            <Pressable
              testID={'review-' + exercise.id}
              accessibilityRole="button"
              accessibilityLabel={exercise.name[locale]}
              accessibilityValue={{ text: label }}
              accessibilityState={{ expanded: active }}
              onPress={() => setOpen(active ? undefined : exercise.id)}
              style={({ pressed }) => ({
                flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, minHeight: 48,
                backgroundColor: pressed || active ? c.edTile : 'transparent',
              })}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.text, ...type.body }}>{exercise.name[locale]}</Text>
                <Text style={{ color: c.edMuted, ...type.bodySmall }}>{label}</Text>
              </View>
              <Ionicons name={active ? 'chevron-up' : 'chevron-down'} size={20} color={c.edMuted} accessible={false} importantForAccessibility="no" />
            </Pressable>
            {active && (
              <View testID={'technique-' + exercise.id} style={{ padding: 8, gap: 6 }}>
                {(exercise.equipment || exercise.gear !== 'ninguno') && (
                  <Text style={{ color: c.edMuted, ...type.bodySmall }}>
                    {exercise.equipment?.[locale] ?? t(`workout.gear.${exercise.gear}`)}
                  </Text>
                )}
                <Text style={{ color: c.heading, ...type.bodyStrong }}>{t('workout.steps')}</Text>
                {content.steps.map((step, i) => <Text key={i} style={{ color: c.text, ...type.body }}>{i + 1}. {step}</Text>)}
                {!!content.mistakes.length && <Text style={{ color: c.heading, ...type.bodyStrong }}>{t('workout.mistakes')}</Text>}
                {content.mistakes.map((mistake, i) => <Text key={i} style={{ color: c.text, ...type.body }}>{mistake}</Text>)}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}
