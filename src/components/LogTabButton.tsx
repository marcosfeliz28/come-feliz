import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

import { todayKey } from '../lib/dates';
import { suggestedMeal } from '../lib/meals';
import { radius, useColors } from '../theme';

/**
 * The "+" in the middle of the tab bar: opens «Registrar comida» for today, on the meal that fits
 * the time of day (changeable there). It has a visible label like the other tabs.
 */
export function LogTabButton() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/add', params: { meal: suggestedMeal(), date: todayKey() } })}
      accessibilityRole="button"
      accessibilityLabel={t('diary.logFood')}
      style={({ pressed }) => ({ flex: 1, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}
    >
      {/* Where the other tabs have their icon; the round button sits above the bar. */}
      <View style={{ height: 26 }} />
      <Text style={{ color: c.primary, fontSize: 11, fontWeight: '700' }} numberOfLines={1}>
        {t('tabs.log')}
      </Text>
      <View
        style={{
          position: 'absolute',
          top: -22,
          width: 54,
          height: 54,
          borderRadius: radius.lg + 2,
          backgroundColor: c.primary,
          borderWidth: 3,
          borderColor: c.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name="add" size={30} color={c.onPrimary} />
      </View>
    </Pressable>
  );
}
