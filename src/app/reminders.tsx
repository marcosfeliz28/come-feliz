import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Switch, View } from 'react-native';
import { Text } from '../components/typography';

import { Card, Divider, IconButton, Screen, SectionTitle, Small, SWITCH_THUMB } from '../components/ui';
import { formatTime } from '../lib/format';
import { applyReminders, ensurePermission, reminderTexts } from '../lib/notifications';
import { useApp, type ReminderSettings } from '../store/app';
import { font, spacing, useColors } from '../theme';

const MEALS = ['breakfast', 'lunch', 'dinner'] as const;

export default function RemindersScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const reminders = useApp((s) => s.reminders);
  const setReminders = useApp((s) => s.setReminders);
  const [denied, setDenied] = useState(false);

  const apply = async (next: ReminderSettings, turningOn: boolean) => {
    if (turningOn && !(await ensurePermission())) {
      setDenied(true);
      return;
    }
    setDenied(false);
    await setReminders(next);
    await applyReminders(next, reminderTexts(t));
  };

  const shift = (meal: (typeof MEALS)[number], minutes: number) => {
    const r = reminders[meal];
    const total = (r.hour * 60 + r.minute + minutes + 24 * 60) % (24 * 60);
    apply({ ...reminders, [meal]: { ...r, hour: Math.floor(total / 60), minute: total % 60 } }, false);
  };

  return (
    <Screen>
      <Small>{t('reminders.smartHint')}</Small>
      {denied && <Small style={{ color: c.danger }}>{t('reminders.permissionDenied')}</Small>}
      <SectionTitle>{t('reminders.meals')}</SectionTitle>
      <Card style={{ paddingVertical: spacing.xs }}>
        {MEALS.map((meal, i) => {
          const r = reminders[meal];
          return (
            <View key={meal}>
              {i > 0 && <Divider />}
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, gap: spacing.sm }}>
                <Text style={{ color: c.text, fontSize: font.body, flex: 1 }}>{t(`meals.${meal}`)}</Text>
                {r.enabled && (
                  <>
                    <IconButton icon="remove-circle-outline" label={t('reminders.earlier', { meal: t(`meals.${meal}`) })} onPress={() => shift(meal, -15)} />
                    <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700', minWidth: 52, textAlign: 'center' }}>
                      {formatTime(r.hour, r.minute)}
                    </Text>
                    <IconButton icon="add-circle-outline" label={t('reminders.later', { meal: t(`meals.${meal}`) })} onPress={() => shift(meal, 15)} />
                  </>
                )}
                <Switch
                  value={r.enabled}
                  onValueChange={(on) => apply({ ...reminders, [meal]: { ...r, enabled: on } }, on)}
                  trackColor={{ true: c.primary, false: c.border }}
                  {...SWITCH_THUMB}
                  accessibilityLabel={t('reminders.mealA11y', { meal: t(`meals.${meal}`) })}
                />
              </View>
            </View>
          );
        })}
      </Card>
      <SectionTitle>{t('reminders.water')}</SectionTitle>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.text, fontSize: font.body }}>{t('macros.water')}</Text>
            <Small>{t('reminders.waterHint')}</Small>
          </View>
          <Switch
            value={reminders.water.enabled}
            onValueChange={(on) => apply({ ...reminders, water: { enabled: on } }, on)}
            trackColor={{ true: c.primary, false: c.border }}
            {...SWITCH_THUMB}
            accessibilityLabel={t('reminders.waterA11y')}
          />
        </View>
      </Card>
    </Screen>
  );
}
