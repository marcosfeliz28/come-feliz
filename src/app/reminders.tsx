import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, View, type ImageSourcePropType } from 'react-native';
import { EdPanel, EdSubScreen } from '../components/edSubScreen';
import { Text } from '../components/typography';

import { TANDA3_OBJECTS } from '../components/approvedObjects';
import { FEATURES } from '../config';
import { Button, Chip, DecorImage, Divider, ErrorNote, IconButton, type IconName, InfoNote, SectionTitle, Small, SubHeading, SWITCH_HIT_SLOP, SWITCH_THUMB } from '../components/ui';
import { currentLocale } from '../i18n';
import { switchRowA11y } from '../lib/a11yState';
import { formatTime } from '../lib/format';
import { useForeground } from '../lib/foreground';
import {
  applyReminders,
  deviceTimeZone,
  ensurePermission,
  loadPlannedInfo,
  notificationAccess,
  reminderTexts,
  type NotificationAccess,
  type PlannedInfo,
} from '../lib/notifications';
import { inQuietHours, WATER_EVERY, WATER_FROM, WATER_TO } from '../lib/reminderPlan';
import { retoTipMinutes } from '../lib/retoTips';
import { useApp, type ReminderSettings } from '../store/app';
import { radius, spacing, type, typeSize, useColors } from '../theme';
import { HiddenSwitch } from '../components/HiddenSwitch';

const MEALS = ['breakfast', 'lunch', 'dinner'] as const;
type Meal = (typeof MEALS)[number];
/** The picture of each meal's reminder row (tanda 3, inventory 43). */
const MEAL_OBJECT = { breakfast: TANDA3_OBJECTS.inv43a, lunch: TANDA3_OBJECTS.inv43b, dinner: TANDA3_OBJECTS.inv43c };

type Row = Meal | 'water' | 'quiet';
/** Monday first, as on Dominican calendars (0 is Sunday). */
const WEEK = [1, 2, 3, 4, 5, 6, 0];
const DAY_MINUTES = 24 * 60;

const hm = (minutes: number) => formatTime(Math.floor(minutes / 60), minutes % 60);
const wrap = (minutes: number) => (minutes + DAY_MINUTES) % DAY_MINUTES;

/**
 * Reminders (redesign of 2 October 2026, REC01 and REC02): whether the phone lets them go off, each
 * meal with its time, water with its frequency, a rest time and the days of the week. A switch that
 * is on is only a choice: the top card says how many reminders are really scheduled, and a row says
 * when it won't go off (no permission, inside the rest time, or the web version).
 */
export default function RemindersScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const reminders = useApp((s) => s.reminders);
  const setReminders = useApp((s) => s.setReminders);
  const [access, setAccess] = useState<NotificationAccess | null>(null);
  const [planned, setPlanned] = useState<PlannedInfo | null>(null);
  const [open, setOpen] = useState<Row | null>(null);
  const [failed, setFailed] = useState(false);
  const [asking, setAsking] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const refresh = useCallback(() => {
    notificationAccess().then(setAccess);
    loadPlannedInfo()
      .then(setPlanned)
      .catch(() => setPlanned(null));
  }, []);
  useFocusEffect(refresh);
  useForeground(refresh);

  const schedule = async (next: ReminderSettings) => {
    try {
      await applyReminders(next, reminderTexts(t));
      setFailed(false);
    } catch (e) {
      console.warn('Reminders', e);
      setFailed(true);
    }
    setPlanned(await loadPlannedInfo().catch(() => null));
  };

  /** Saves the choice first (it is kept even without permission), then asks and schedules. */
  const apply = async (next: ReminderSettings, turningOn: boolean) => {
    await setReminders(next);
    if (access === 'unavailable') return;
    if (turningOn && access !== 'granted') {
      await ensurePermission().catch(() => false);
      setAccess(await notificationAccess());
    }
    await schedule(next);
  };

  const askPermission = async () => {
    setAsking(true);
    try {
      await ensurePermission().catch(() => false);
      const now = await notificationAccess();
      setAccess(now);
      if (now === 'granted') await schedule(reminders);
    } finally {
      setAsking(false);
    }
  };

  const anyOn = reminders.breakfast.enabled || reminders.lunch.enabled || reminders.dinner.enabled || reminders.water.enabled;
  const dayNames = useMemo(() => {
    // 4 October 2026 is a Sunday: day d of the week is the 4th + d.
    const of = (style: 'short' | 'long') => WEEK.map((d) => new Intl.DateTimeFormat(locale, { weekday: style }).format(new Date(2026, 9, 4 + d)));
    return { short: of('short'), long: of('long') };
  }, [locale]);

  /** Why a reminder that is on won't go off, or null when it will. */
  const blockedReason = (minutes: number | null): string | null => {
    if (access === 'unavailable') return t('reminders.status.web');
    if (access && access !== 'granted') return t('reminders.status.noPermission');
    if (minutes !== null && inQuietHours(minutes, reminders.quiet)) return t('reminders.status.inQuiet');
    return null;
  };

  const shiftMeal = (meal: Meal, delta: number) => {
    const r = reminders[meal];
    const total = wrap(r.hour * 60 + r.minute + delta);
    apply({ ...reminders, [meal]: { ...r, hour: Math.floor(total / 60), minute: total % 60 } }, false);
  };
  const shiftQuiet = (edge: 'start' | 'end', delta: number) =>
    apply({ ...reminders, quiet: { ...reminders.quiet, [edge]: wrap(reminders.quiet[edge] + delta) } }, false);
  const toggleDay = (day: number) => {
    const has = reminders.days.includes(day);
    if (has && reminders.days.length === 1) return;
    const days = has ? reminders.days.filter((d) => d !== day) : [...reminders.days, day].sort((a, b) => a - b);
    apply({ ...reminders, days }, false);
  };

  return (
    <EdSubScreen fallback="/settings" title={t('reminders.title')} subtitle={t('reminders.subtitle')}>

      <AccessCard access={access} anyOn={anyOn} planned={planned} asking={asking} onAsk={askPermission} />
      {failed && <ErrorNote text={t('reminders.scheduleError')} onRetry={() => schedule(reminders)} retryLabel={t('common.retry')} />}

      <SectionTitle
        right={
          // As on board 5: opens the first meal's time; each row also opens its own.
          <Pressable
            onPress={() => setOpen(MEALS[0])}
            accessibilityRole="button"
            style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 2, opacity: pressed ? 0.6 : 1 })}
          >
            <Text style={{ color: c.primary, fontSize: typeSize('label'), fontWeight: '600' }}>{t('reminders.editTimes')}</Text>
            <Ionicons name="chevron-forward" size={16} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
          </Pressable>
        }
      >
        {t('reminders.meals')}
      </SectionTitle>
      <EdPanel style={{ paddingVertical: spacing.xs, gap: 0 }}>
        {MEALS.map((meal, i) => {
          const r = reminders[meal];
          const name = t(`meals.${meal}`);
          return (
            <View key={meal}>
              {i > 0 && <Divider />}
              <ReminderRow
                icon="restaurant-outline"
                image={MEAL_OBJECT[meal].row}
                title={name}
                value={formatTime(r.hour, r.minute)}
                on={r.enabled}
                warning={r.enabled ? blockedReason(r.hour * 60 + r.minute) : null}
                switchLabel={t('reminders.mealA11y', { meal: name })}
                onToggle={(on) => apply({ ...reminders, [meal]: { ...r, enabled: on } }, on)}
                editLabel={t('reminders.editTime', { what: name })}
                expanded={open === meal}
                onExpand={() => setOpen(open === meal ? null : meal)}
              >
                <TimeStepper
                  label={t('reminders.time')}
                  value={formatTime(r.hour, r.minute)}
                  earlierLabel={t('reminders.earlier', { meal: name })}
                  laterLabel={t('reminders.later', { meal: name })}
                  onEarlier={() => shiftMeal(meal, -15)}
                  onLater={() => shiftMeal(meal, 15)}
                />
              </ReminderRow>
            </View>
          );
        })}
      </EdPanel>

      <SectionTitle>{t('reminders.water')}</SectionTitle>
      <EdPanel style={{ paddingVertical: spacing.xs, gap: 0 }}>
        <ReminderRow
          icon="water-outline"
          image={TANDA3_OBJECTS.inv21.row}
          title={t('macros.water')}
          value={t('reminders.waterValue', { hours: reminders.water.everyHours, from: formatTime(WATER_FROM, 0), to: formatTime(WATER_TO, 0) })}
          on={reminders.water.enabled}
          warning={reminders.water.enabled ? blockedReason(null) : null}
          switchLabel={t('reminders.waterA11y')}
          onToggle={(on) => apply({ ...reminders, water: { ...reminders.water, enabled: on } }, on)}
          editLabel={t('reminders.editWater')}
          expanded={open === 'water'}
          onExpand={() => setOpen(open === 'water' ? null : 'water')}
        >
          <View style={{ gap: spacing.sm }}>
            <SubHeading>{t('reminders.frequency')}</SubHeading>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {WATER_EVERY.map((h) => (
                <Chip
                  key={h}
                  label={t('reminders.everyHours', { hours: h })}
                  selected={reminders.water.everyHours === h}
                  onPress={() => apply({ ...reminders, water: { ...reminders.water, everyHours: h } }, false)}
                />
              ))}
            </View>
            <Small>{t('reminders.waterStops')}</Small>
          </View>
        </ReminderRow>
      </EdPanel>

      {(FEATURES.plansPreview || FEATURES.plansStore) && (
        <>
          <SectionTitle>{t('reminders.reto')}</SectionTitle>
          <EdPanel style={{ paddingVertical: spacing.xs, gap: 0 }}>
            {/* The running challenge's tip each day at 8:00 (src/lib/retoTips.ts); on by default, asks like the others. */}
            <ReminderRow
              icon="trophy-outline"
              title={t('reminders.retoTips')}
              value={t('reminders.retoTipsValue', { time: hm(retoTipMinutes(reminders.quiet)) })}
              on={reminders.retoTips}
              warning={reminders.retoTips ? blockedReason(null) : null}
              switchLabel={t('reminders.retoTipsA11y')}
              onToggle={(on) => apply({ ...reminders, retoTips: on }, on)}
            />
          </EdPanel>
        </>
      )}

      {FEATURES.plansStore && FEATURES.chat && (
        <>
          <SectionTitle>{t('reminders.planSection')}</SectionTitle>
          <EdPanel style={{ paddingVertical: spacing.xs, gap: 0 }}>
            {/* L3-21: one notice 5 days before a coach plan ends (src/lib/planNotices.ts); on by default, no renewal by itself. */}
            <ReminderRow
              icon="calendar-outline"
              title={t('reminders.planEnd')}
              value={t('reminders.planEndValue')}
              on={reminders.planEnd}
              warning={reminders.planEnd ? blockedReason(null) : null}
              switchLabel={t('reminders.planEndA11y')}
              onToggle={(on) => apply({ ...reminders, planEnd: on }, on)}
            />
          </EdPanel>
        </>
      )}

      <EdPanel style={{ paddingVertical: spacing.xs, gap: 0 }}>
        <ReminderRow
          icon="moon-outline"
          image={TANDA3_OBJECTS.inv45.row}
          title={t('reminders.quiet')}
          value={`${hm(reminders.quiet.start)} – ${hm(reminders.quiet.end)}`}
          on={reminders.quiet.enabled}
          warning={null}
          switchLabel={t('reminders.quietA11y')}
          onToggle={(on) => apply({ ...reminders, quiet: { ...reminders.quiet, enabled: on } }, false)}
          editLabel={t('reminders.editQuiet')}
          expanded={open === 'quiet'}
          onExpand={() => setOpen(open === 'quiet' ? null : 'quiet')}
        >
          <View style={{ gap: spacing.sm }}>
            <TimeStepper
              label={t('reminders.quietStart')}
              value={hm(reminders.quiet.start)}
              earlierLabel={t('reminders.quietEarlier', { edge: t('reminders.quietStart') })}
              laterLabel={t('reminders.quietLater', { edge: t('reminders.quietStart') })}
              onEarlier={() => shiftQuiet('start', -30)}
              onLater={() => shiftQuiet('start', 30)}
            />
            <TimeStepper
              label={t('reminders.quietEnd')}
              value={hm(reminders.quiet.end)}
              earlierLabel={t('reminders.quietEarlier', { edge: t('reminders.quietEnd') })}
              laterLabel={t('reminders.quietLater', { edge: t('reminders.quietEnd') })}
              onEarlier={() => shiftQuiet('end', -30)}
              onLater={() => shiftQuiet('end', 30)}
            />
            <Small>{t('reminders.quietHint')}</Small>
          </View>
        </ReminderRow>
      </EdPanel>

      <SectionTitle>{t('reminders.days')}</SectionTitle>
      <EdPanel style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {WEEK.map((d, i) => (
            <Chip key={d} label={dayNames.short[i]} kind="toggle" selected={reminders.days.includes(d)} onPress={() => toggleDay(d)} accessibilityLabel={dayNames.long[i]} />
          ))}
        </View>
        <Small>{reminders.days.length === 7 ? t('reminders.daysAll') : t('reminders.daysSome')}</Small>
      </EdPanel>

      <InfoNote icon="time-outline" image={TANDA3_OBJECTS.inv46.row} title={t('reminders.routineTitle')} text={t('reminders.routineText')} />

      <View style={{ gap: spacing.sm }}>
        <Pressable
          onPress={() => setHelpOpen((v) => !v)}
          accessibilityRole="button"
          accessibilityState={{ expanded: helpOpen }}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48, opacity: pressed ? 0.6 : 1 })}
        >
          <Ionicons name="help-circle-outline" size={20} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
          <Text style={{ flex: 1, color: c.primary, ...type.bodyStrong }}>{t('reminders.howTitle')}</Text>
          <Ionicons name={helpOpen ? 'chevron-up' : 'chevron-down'} size={18} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
        </Pressable>
        {helpOpen && (
          <EdPanel style={{ gap: spacing.sm }}>
            {(t('reminders.how', { returnObjects: true, zone: (planned?.zone ?? deviceTimeZone()).replace(/_/g, ' ') }) as string[]).map((line) => (
              <View key={line} style={{ flexDirection: 'row', gap: spacing.sm }}>
                <Text style={{ color: c.edMuted, ...type.body }}>•</Text>
                <Text style={{ flex: 1, color: c.edMuted, ...type.body }}>{line}</Text>
              </View>
            ))}
          </EdPanel>
        )}
      </View>
    </EdSubScreen>
  );
}

/** Top card: can reminders go off on this phone, and how many are really scheduled. */
function AccessCard({
  access,
  anyOn,
  planned,
  asking,
  onAsk,
}: {
  access: NotificationAccess | null;
  anyOn: boolean;
  planned: PlannedInfo | null;
  asking: boolean;
  onAsk: () => void;
}) {
  const { t } = useTranslation();
  const c = useColors();
  if (access === null) return null;
  if (access === 'unavailable') return <InfoNote tone="peach" icon="notifications-off-outline" title={t('reminders.access.webTitle')} text={t('reminders.access.webText')} />;
  if (access === 'granted') {
    const text = !anyOn ? t('reminders.access.noneOn') : planned && planned.count > 0 ? t('reminders.access.planned', { count: planned.count }) : t('reminders.access.nothingPlanned');
    return <InfoNote icon="notifications-outline" title={t('reminders.access.grantedTitle')} text={text} />;
  }
  const blocked = access === 'blocked';
  return (
    <View style={{ gap: spacing.md, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: c.edTile }} accessibilityLiveRegion="polite">
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
        <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.edCard, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={blocked ? 'notifications-off-outline' : 'notifications-outline'} size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text accessibilityRole="header" style={{ color: c.text, ...type.bodyStrong }}>
            {t(blocked ? 'reminders.access.blockedTitle' : 'reminders.access.offTitle')}
          </Text>
          <Text style={{ color: c.edMuted, ...type.caption }}>{t(blocked ? 'reminders.access.blockedText' : 'reminders.access.offText')}</Text>
        </View>
      </View>
      {blocked ? (
        <Button title={t('reminders.access.openSettings')} icon="settings-outline" onPress={() => Linking.openSettings().catch(() => {})} />
      ) : (
        <Button title={t('reminders.access.activate')} icon="notifications-outline" loading={asking} disabled={asking} onPress={onAsk} />
      )}
    </View>
  );
}

function ReminderRow({
  icon,
  image,
  title,
  value,
  on,
  warning,
  switchLabel,
  onToggle,
  editLabel,
  expanded,
  onExpand,
  children,
}: {
  icon: IconName;
  /** An approved object picture (decorative, 56 dp) in place of the icon. */
  image?: ImageSourcePropType;
  title: string;
  value: string;
  on: boolean;
  /** Why it won't go off even though it's on. */
  warning: string | null;
  switchLabel: string;
  onToggle: (on: boolean) => void;
  /** Without them, the row has only its switch (nothing to edit). */
  editLabel?: string;
  expanded?: boolean;
  onExpand?: () => void;
  children?: ReactNode;
}) {
  const c = useColors();
  return (
    <View style={{ paddingVertical: spacing.sm, gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 56 }}>
        {/* One switch for screen readers (QA 55): name, time and state in one stop, and a tap on the row toggles it. The edit button stays apart. */}
        <Pressable
          accessibilityRole="switch"
          {...switchRowA11y([switchLabel, value, warning].filter(Boolean).join(', '), on)}
          onPress={() => onToggle(!on)}
          style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 56 }}
        >
          {image ? (
            <DecorImage source={image} />
          ) : (
            <Ionicons name={icon} size={24} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
          )}
          <View style={{ flex: 1, gap: 2, marginLeft: image ? 0 : spacing.xs }}>
            <Text style={{ color: c.text, ...type.bodyStrong }}>{title}</Text>
            <Text style={{ color: c.edMuted, ...type.caption }}>{value}</Text>
            {warning && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name="alert-circle-outline" size={14} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
                <Text style={{ flex: 1, color: c.primary, ...type.label }}>{warning}</Text>
              </View>
            )}
          </View>
          <HiddenSwitch
            value={on}
            onValueChange={onToggle}
            trackColor={{ true: c.primary, false: c.border }}
            {...SWITCH_THUMB}
            hitSlop={SWITCH_HIT_SLOP}
          />
        </Pressable>
        {editLabel && onExpand && (
          <IconButton icon={expanded ? 'chevron-up' : 'chevron-forward'} label={editLabel} color={c.edMuted} size={20} onPress={onExpand} />
        )}
      </View>
      {expanded && children && <View style={{ paddingLeft: spacing.xl + spacing.xs, paddingBottom: spacing.sm }}>{children}</View>}
    </View>
  );
}

function TimeStepper({
  label,
  value,
  earlierLabel,
  laterLabel,
  onEarlier,
  onLater,
}: {
  label: string;
  value: string;
  earlierLabel: string;
  laterLabel: string;
  onEarlier: () => void;
  onLater: () => void;
}) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <Text style={{ flex: 1, color: c.text, ...type.label }}>{label}</Text>
      <IconButton icon="remove-circle-outline" label={earlierLabel} onPress={onEarlier} />
      <Text
        accessibilityLiveRegion="polite"
        // The time stays on one line and whole at «Muy grande» («07:00» broke after the colon; QA 55).
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        style={{ color: c.text, ...type.subtitle, minWidth: 84, flexShrink: 0, textAlign: 'center', fontVariant: ['tabular-nums'] }}
      >
        {value}
      </Text>
      <IconButton icon="add-circle-outline" label={laterLabel} onPress={onLater} />
    </View>
  );
}
