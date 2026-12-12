import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { currentLocale } from '../i18n';
import { checkinReminderPlan, loadCheckinReminder, saveCheckinReminder } from '../lib/checkinReminderSource';
import { DEFAULT_CHECKIN_REMINDER, outsideQuiet, type CheckinReminder } from '../lib/checkinReminder';
import { formatTime } from '../lib/format';
import { applyReminders, ensurePermission, notificationAccess, reminderTexts, type NotificationAccess } from '../lib/notifications';
import { inQuietHours } from '../lib/reminderPlan';
import { useApp } from '../store/app';
import { spacing, type, useColors } from '../theme';
import { Text } from './typography';
import { EdPanel } from './edSubScreen';
import { Chip, IconButton, Small, SubHeading } from './ui';
import { switchRowA11y } from '../lib/a11yState';
import { HiddenSwitch } from './HiddenSwitch';

const DAY = 24 * 60;
const WEEK = [1, 2, 3, 4, 5, 6, 0];

/**
 * «Recordatorio semanal» of the check-in (audit point 60): on by default, on the plan's start weekday at 10:00; the
 * client picks another day and time. It never goes off in the rest time (it moves to its end, and the card says so).
 * A local notification with no content; saved on this phone only.
 */
export function CheckInReminderCard() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const quiet = useApp((s) => s.reminders.quiet);
  const [settings, setSettings] = useState<CheckinReminder | null>(null);
  const [access, setAccess] = useState<NotificationAccess | null>(null);
  const [planned, setPlanned] = useState<boolean | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    void loadCheckinReminder()
      .then((s) => alive.current && setSettings(s))
      .catch(() => alive.current && setSettings({ ...DEFAULT_CHECKIN_REMINDER }));
    void notificationAccess().then((a) => alive.current && setAccess(a));
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (!settings) return;
    void checkinReminderPlan(new Date(), quiet)
      .then((times) => alive.current && setPlanned(times.length > 0 || !settings.enabled))
      .catch(() => alive.current && setPlanned(null));
  }, [settings, quiet]);

  const dayNames = useMemo(() => {
    // 4 October 2026 is a Sunday: day d of the week is the 4th + d.
    const of = (style: 'short' | 'long') => WEEK.map((d) => new Intl.DateTimeFormat(locale, { weekday: style }).format(new Date(2026, 9, 4 + d)));
    return { short: of('short'), long: of('long') };
  }, [locale]);

  if (!settings) return null;

  const apply = async (next: CheckinReminder, ask: boolean) => {
    setSettings(next);
    try {
      await saveCheckinReminder(next);
      if (ask && next.enabled && access === 'undetermined') setAccess((await ensurePermission()) ? 'granted' : await notificationAccess());
      await applyReminders(useApp.getState().reminders, reminderTexts(t));
    } catch {
      // The setting is kept; the next planning (app start, diary change) schedules it.
    }
  };

  const shift = (delta: number) => {
    const total = (settings.hour * 60 + settings.minute + delta + DAY) % DAY;
    void apply({ ...settings, hour: Math.floor(total / 60), minute: total % 60 }, false);
  };

  const minutes = settings.hour * 60 + settings.minute;
  const moved = inQuietHours(minutes, quiet) ? outsideQuiet(new Date(2026, 0, 5, settings.hour, settings.minute), quiet) : null;
  const warning =
    access === 'unavailable'
      ? t('checkin.reminder.web')
      : access === 'blocked'
        ? t('checkin.reminder.noPermission')
        : moved
          ? t('checkin.reminder.inQuiet', { time: formatTime(moved.getHours(), moved.getMinutes()) })
          : null;

  return (
    <EdPanel style={{ gap: spacing.sm }}>
      <Pressable
        accessibilityRole="switch"
        {...switchRowA11y(t('checkin.reminder.on'), settings.enabled, t('checkin.reminder.hint'))}
        onPress={() => void apply({ ...settings, enabled: !settings.enabled }, !settings.enabled)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 }}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <SubHeading>{t('checkin.reminder.title')}</SubHeading>
          <Small>{t('checkin.reminder.hint')}</Small>
        </View>
        <HiddenSwitch value={settings.enabled} onValueChange={(on) => void apply({ ...settings, enabled: on }, on)} />
      </Pressable>
      {settings.enabled && (
        <>
          <SubHeading>{t('checkin.reminder.day')}</SubHeading>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
            <Chip label={t('checkin.reminder.planDay')} selected={settings.weekday === null} onPress={() => void apply({ ...settings, weekday: null }, false)} accessibilityLabel={t('checkin.reminder.planDayA11y')} />
            {WEEK.map((d, i) => (
              <Chip key={d} label={dayNames.short[i]!} selected={settings.weekday === d} onPress={() => void apply({ ...settings, weekday: d }, false)} accessibilityLabel={dayNames.long[i]} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
            <Text style={{ flex: 1, color: c.text, ...type.label }}>{t('checkin.reminder.time')}</Text>
            <IconButton icon="remove-circle-outline" label={t('checkin.reminder.earlier')} onPress={() => shift(-15)} />
            <Text accessibilityLiveRegion="polite" style={{ color: c.text, ...type.numMd, minWidth: 64, textAlign: 'center' }}>
              {formatTime(settings.hour, settings.minute)}
            </Text>
            <IconButton icon="add-circle-outline" label={t('checkin.reminder.later')} onPress={() => shift(15)} />
          </View>
          {warning ? <Small>{warning}</Small> : null}
          {planned === false && <Small>{t('checkin.reminder.noPlan')}</Small>}
        </>
      )}
    </EdPanel>
  );
}
