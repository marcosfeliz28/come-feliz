import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Text } from './typography';
import { Button, Card } from './ui';
import { type, useColors } from '../theme';

/**
 * L2-23: «Día N de tu reto» on Hoy, while a challenge is running: the day, the meal of that day that fits this time and its
 * foods, and a button that opens the challenge on that day. The day's tip is the 8:00 notification's: it is not repeated here.
 */
export function RetoDayCard({ day, mealLabel, foods, onOpen }: { day: number; mealLabel: string | null; foods: string[]; onOpen: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View testID="reto-day-card">
    <Card style={{ gap: 8 }}>
      <Text accessibilityRole="header" style={{ color: c.text, ...type.title }}>
        {t('retoToday.title', { day })}
      </Text>
      {mealLabel ? (
        <View style={{ gap: 2 }}>
          <Text style={{ color: c.textMuted, ...type.label }}>{t('retoToday.meal', { meal: mealLabel })}</Text>
          {foods.length > 0 ? <Text style={{ color: c.text, ...type.body }}>{foods.join(', ')}</Text> : null}
        </View>
      ) : null}
      <Button title={t('retoToday.open', { day })} icon="calendar-outline" variant="secondary" onPress={onOpen} />
    </Card>
    </View>
  );
}
