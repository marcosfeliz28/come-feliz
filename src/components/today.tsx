import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
import type { Goals, LogEntry, MacroTotals, MealType } from '../lib/types';
import { font, radius, spacing, useColors } from '../theme';
import { MultiRing, ProgressRing } from './charts';
import { WaterTank } from './diary';
import { PLATE_ILLUSTRATION } from './illustrations';
import { Button, Divider, IconButton, type IconName } from './ui';

/**
 * Pieces of the Today screen in the new design (ChatGPT review with Gemini's proposal). Every number
 * comes from the props, which the screen computes from the diary and the saved goals.
 */

const RING = 160;
/** Width one macro needs at normal text size; it grows with the app's and the phone's text size. */
const MACRO_BASIS = 88;
/** Minimum touch target of the project (48 dp, Android's guideline). */
const TOUCH = 48;

/** How much bigger text is than normal (the app's setting times the phone's). */
function useTextScale(): number {
  const { fontScale } = useWindowDimensions();
  return (font.body / 16) * Math.max(1, fontScale);
}

/** Small uppercase label over a section. */
export function Eyebrow({ children, color }: { children: ReactNode; color?: string }) {
  const c = useColors();
  return (
    <Text style={{ color: color ?? c.textMuted, fontSize: font.small - 1, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' }}>
      {children}
    </Text>
  );
}

/** App name and a button to the profile (initials when there is a name). */
export function BrandBar({ name, onProfile }: { name?: string; onProfile: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const initials = (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Ionicons name="leaf-outline" size={20} color={c.primary} />
        <Text style={{ color: c.text, fontSize: font.large, fontWeight: '800', letterSpacing: -0.3 }}>Come Feliz</Text>
      </View>
      <Pressable
        onPress={onProfile}
        accessibilityRole="button"
        accessibilityLabel={t('diary.openProfile')}
        style={({ pressed }) => ({
          width: TOUCH,
          height: TOUCH,
          borderRadius: radius.lg,
          backgroundColor: c.primarySoft,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.7 : 1,
        })}
      >
        {initials ? (
          <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '800' }}>{initials}</Text>
        ) : (
          <Ionicons name="person-outline" size={22} color={c.primary} />
        )}
      </Pressable>
    </View>
  );
}

/** Big day title with the streak beside it, and the date with buttons to the previous and next day. */
export function DayHeader({
  title,
  dateLabel,
  aside,
  onPrev,
  onNext,
  nextDisabled,
}: {
  title: string;
  dateLabel: string;
  aside?: ReactNode;
  onPrev: () => void;
  onNext: () => void;
  nextDisabled: boolean;
}) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
        <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.hero - 2, fontWeight: '800', letterSpacing: -1 }}>
          {title}
        </Text>
        {aside}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        <Text style={{ flex: 1, color: c.textMuted, fontSize: font.small + 1 }}>{dateLabel}</Text>
        <IconButton icon="chevron-back" size={24} label={t('diary.prevDay')} onPress={onPrev} />
        <IconButton icon="chevron-forward" size={24} label={t('diary.nextDay')} disabled={nextDisabled} onPress={onNext} />
      </View>
    </View>
  );
}

/** One macro: name, eaten of goal and a bar. Going over is said in words, not only with color. */
export function MacroCell({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const scale = useTextScale();
  const v = Math.round(value);
  const g = Math.round(goal);
  const over = g > 0 && v > g;
  const share = g > 0 ? Math.min(value / goal, 1) : 0;
  const a11y = t('diary.macroA11y', { name: label, value: v, goal: g }) + (over ? t('diary.macroOverA11y', { amount: v - g }) : '');
  return (
    <View accessible accessibilityLabel={a11y} style={{ flexGrow: 1, flexBasis: MACRO_BASIS * scale, gap: 3 }}>
      <Text style={{ color: c.textMuted, fontSize: font.small - 1 }}>{label}</Text>
      <Text style={{ color: c.text, fontSize: font.small + 1, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{`${v} / ${g} g`}</Text>
      {over ? <Text style={{ color: c.warningText, fontSize: font.small - 1, fontWeight: '700' }}>{t('diary.macroOver', { amount: v - g })}</Text> : null}
      <View style={{ height: 6, marginTop: 3, backgroundColor: c.track, borderRadius: radius.pill, overflow: 'hidden' }}>
        <View style={{ width: `${share * 100}%`, height: '100%', backgroundColor: color, borderRadius: radius.pill }} />
      </View>
    </View>
  );
}

/**
 * The day at a glance: calories left as the dominant number in the ring (its arc is eaten ÷ goal),
 * eaten and goal, and the three macros. Tapping the ring switches to the three macro rings.
 */
export function DaySummaryCard({
  totals,
  goals,
  view,
  onToggleView,
  onEditGoal,
}: {
  totals: MacroTotals;
  goals: Pick<Goals, 'kcal' | 'protein' | 'carbs' | 'fat'>;
  view: 'kcal' | 'macros';
  onToggleView: () => void;
  onEditGoal: () => void;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const scale = useTextScale();
  // The ring grows with the text so the number and its words still fit inside.
  const ring = Math.round(RING * Math.min(scale, 1.3));
  const remaining = goals.kcal - totals.kcal;
  const over = remaining < 0;
  const progress = goals.kcal > 0 ? totals.kcal / goals.kcal : 0;
  const macros = [
    { key: 'protein', value: totals.protein, goal: goals.protein, color: c.protein },
    { key: 'carbs', value: totals.carbs, goal: goals.carbs, color: c.carbs },
    { key: 'fat', value: totals.fat, goal: goals.fat, color: c.fat },
  ] as const;
  const pct = (value: number, goal: number) => (goal > 0 ? Math.round((value / goal) * 100) : 0);
  const ringLabel =
    view === 'kcal'
      ? `${t('diary.ringKcal', { eaten: formatNumber(totals.kcal, locale), goal: formatNumber(goals.kcal, locale) })}. ${t('diary.ringPercent', { pct: pct(totals.kcal, goals.kcal) })}`
      : macros.map((m) => `${t(`macros.${m.key}`)} ${pct(m.value, m.goal)}%`).join(', ');

  return (
    <View
      style={{
        backgroundColor: c.surface,
        borderRadius: radius.xl,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.border,
        padding: spacing.xl - 4,
        gap: spacing.lg,
      }}
    >
      <Eyebrow>{t('diary.atAGlance')}</Eyebrow>
      <View style={{ alignItems: 'center' }}>
        <Pressable onPress={onToggleView} accessibilityRole="button" accessibilityLabel={ringLabel} accessibilityHint={t('diary.ringHint')}>
          {view === 'kcal' ? (
            <ProgressRing progress={progress} size={ring} stroke={11}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{
                  color: over ? c.danger : c.text,
                  fontSize: font.hero + 10,
                  fontWeight: '800',
                  letterSpacing: -1.5,
                  maxWidth: ring - 30,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {formatNumber(Math.abs(remaining), locale)}
              </Text>
              <Text style={{ color: c.textMuted, fontSize: font.small - 1, textAlign: 'center', maxWidth: ring - 40 }}>
                {over ? t('diary.overKcal') : t('diary.remainingKcal')}
              </Text>
            </ProgressRing>
          ) : (
            <MultiRing size={ring} rings={macros.map((m) => ({ progress: m.goal > 0 ? m.value / m.goal : 0, color: m.color }))}>
              {macros.map((m) => (
                <Text key={m.key} style={{ color: c.text, fontSize: font.small, fontWeight: '800' }}>
                  {`${t(`macros.${m.key}Short`)} ${pct(m.value, m.goal)}%`}
                </Text>
              ))}
            </MultiRing>
          )}
        </Pressable>
      </View>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          columnGap: spacing.md,
          paddingTop: spacing.sm,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: c.border,
        }}
      >
        <Text style={{ color: c.text, fontSize: font.small + 1, fontVariant: ['tabular-nums'] }}>
          <Text style={{ fontWeight: '800' }}>{formatNumber(totals.kcal, locale)}</Text> {t('diary.registered')}
        </Text>
        <Pressable
          onPress={onEditGoal}
          accessibilityRole="button"
          accessibilityLabel={t('diary.changeGoalA11y', { goal: formatNumber(goals.kcal, locale) })}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: TOUCH, opacity: pressed ? 0.6 : 1 })}
        >
          <Text style={{ color: c.text, fontSize: font.small + 1 }}>
            {t('diary.goal')} <Text style={{ fontWeight: '800' }}>{formatNumber(goals.kcal, locale)}</Text>
          </Text>
          <Ionicons name="create-outline" size={16} color={c.primary} style={{ marginLeft: 4 }} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
        {macros.map((m) => (
          <MacroCell key={m.key} label={t(`macros.${m.key}`)} value={m.value} goal={m.goal} color={m.color} />
        ))}
      </View>
    </View>
  );
}

export type QuickAction = { icon: IconName; label: string; onPress: () => void };

/** The main action (log food) and, with less weight, the other ways to log: scan, photo, voice. */
export function LogActions({ onLog, quick }: { onLog: () => void; quick: QuickAction[] }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View style={{ gap: spacing.xs }}>
      <Button title={t('diary.logFood')} icon="add" onPress={onLog} style={{ minHeight: 56, borderRadius: radius.lg }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: spacing.sm }}>
        {quick.map((q) => (
          <Pressable
            key={q.label}
            onPress={q.onPress}
            accessibilityRole="button"
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              minHeight: TOUCH,
              paddingHorizontal: spacing.md,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Ionicons name={q.icon} size={18} color={c.primary} />
            <Text style={{ color: c.primary, fontSize: font.small + 1, fontWeight: '700' }}>{q.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/** Entry to «¿Qué como ahora?», with a decorative plate (not a photo of any food). */
export function WhatToEatCard({ remainingKcal, onPress }: { remainingKcal: number; onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${t('whatToEat.title')}. ${t('diary.whatToEatHint', { kcal: formatNumber(remainingKcal, locale) })}`}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.lg,
        borderRadius: radius.xl,
        backgroundColor: c.primarySoft,
        overflow: 'hidden',
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View style={{ flex: 1, gap: 4 }}>
        <Eyebrow color={c.primary}>{t('whatToEat.eyebrow')}</Eyebrow>
        <Text style={{ color: c.text, fontSize: font.title - 1, fontWeight: '800', letterSpacing: -0.4 }}>{t('whatToEat.title')}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.small }}>{t('diary.whatToEatHint', { kcal: formatNumber(remainingKcal, locale) })}</Text>
      </View>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 96, height: 80, borderRadius: radius.lg, overflow: 'hidden' }}>
        <SvgXml xml={PLATE_ILLUSTRATION} width={124} height={80} style={{ marginLeft: -14 }} />
      </View>
    </Pressable>
  );
}

const MEAL_ICONS: Record<MealType, IconName> = {
  breakfast: 'sunny-outline',
  lunch: 'restaurant-outline',
  dinner: 'moon-outline',
  snack: 'nutrition-outline',
};

/**
 * One meal as a compact row: name, what was eaten and calories. Tapping it shows its foods (each
 * opens to edit) and its actions: add, copy from another day and save as a meal. An empty meal
 * opens «Añadir» directly and offers to copy from another day.
 */
export function MealRow({
  meal,
  entries,
  expanded,
  first,
  onToggle,
  onAdd,
  onOpenEntry,
  onCopy,
  onSave,
}: {
  meal: MealType;
  entries: LogEntry[];
  expanded: boolean;
  first: boolean;
  onToggle: () => void;
  onAdd: () => void;
  onOpenEntry: (entry: LogEntry) => void;
  onCopy: () => void;
  onSave: () => void;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const name = t(`meals.${meal}`);
  const total = entries.reduce((s, e) => s + e.kcal, 0);
  const empty = entries.length === 0;
  // Folded: what was eaten. Open: the foods are listed below, so only how many.
  const summary = empty ? t('diary.mealEmptyHint') : expanded ? t('diary.foodCount', { count: entries.length }) : entries.map((e) => e.name).join(', ');

  const thumb = (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: 52, height: 52, borderRadius: radius.lg, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
    >
      <Ionicons name={empty ? 'add' : MEAL_ICONS[meal]} size={24} color={c.primary} />
    </View>
  );
  const link = (label: string, icon: IconName, onPress: () => void) => (
    <Pressable
      key={label}
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: TOUCH, paddingRight: spacing.md, opacity: pressed ? 0.6 : 1 })}
    >
      <Ionicons name={icon} size={18} color={c.primary} />
      <Text style={{ color: c.primary, fontSize: font.small + 1, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ borderTopWidth: first ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.border, paddingVertical: spacing.xs }}>
      <Pressable
        onPress={empty ? onAdd : onToggle}
        accessibilityRole="button"
        accessibilityLabel={
          empty ? t(`diary.addMeal.${meal}`) : t('diary.mealA11y', { meal: name, kcal: formatNumber(total, locale), count: entries.length })
        }
        accessibilityState={empty ? undefined : { expanded }}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, opacity: pressed ? 0.7 : 1 })}
      >
        {thumb}
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Text style={{ color: c.text, fontSize: font.body, fontWeight: '800' }}>{empty ? t(`diary.addMeal.${meal}`) : name}</Text>
          <Text style={{ color: c.textMuted, fontSize: font.small }} numberOfLines={2}>
            {summary}
          </Text>
        </View>
        {empty ? (
          <Ionicons name="arrow-forward" size={20} color={c.text} />
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ color: c.text, fontSize: font.small + 1, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
              {formatNumber(total, locale)}
              <Text style={{ fontWeight: '400', color: c.textMuted }}>{` ${t('common.kcal')}`}</Text>
            </Text>
            <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={c.textMuted} />
          </View>
        )}
      </Pressable>

      {empty && <View style={{ flexDirection: 'row', paddingLeft: 52 + spacing.md }}>{link(t('diary.copyFromDay'), 'copy-outline', onCopy)}</View>}

      {!empty && expanded && (
        <View style={{ paddingLeft: 52 + spacing.md, paddingBottom: spacing.xs }}>
          {entries.map((e, i) => (
            <View key={e.id}>
              {i > 0 && <Divider />}
              <Pressable
                onPress={() => onOpenEntry(e)}
                accessibilityRole="button"
                accessibilityHint={t('diary.editEntryHint')}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: TOUCH, paddingVertical: spacing.xs, opacity: pressed ? 0.6 : 1 })}
              >
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ color: c.text, fontSize: font.small + 1 }} numberOfLines={2}>
                    {e.name}
                  </Text>
                  <Text style={{ color: c.textMuted, fontSize: font.small - 1 }} numberOfLines={1}>
                    {e.quantity === 1 ? e.servingLabel : `${formatNumber(e.quantity, locale, 2)} × ${e.servingLabel}`}
                    {e.brand ? ` · ${e.brand}` : ''}
                  </Text>
                </View>
                <Text style={{ color: c.text, fontSize: font.small + 1, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{formatNumber(e.kcal, locale)}</Text>
              </Pressable>
            </View>
          ))}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {link(t('diary.addTo', { meal: name }), 'add', onAdd)}
            {link(t('diary.copyFromDay'), 'copy-outline', onCopy)}
            {link(t('diary.saveAsMeal'), 'bookmark-outline', onSave)}
          </View>
        </View>
      )}
    </View>
  );
}

const GLASS_ML = 250;

/** Water in one row: level, amount and buttons to add or take away a glass (the latter undoes a tap). */
export function WaterRow({ ml, goalMl, onChange }: { ml: number; goalMl: number; onChange: (ml: number) => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const round = (icon: IconName, label: string, onPress: () => void, disabled = false) => (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => ({
        width: TOUCH,
        height: TOUCH,
        borderRadius: radius.lg,
        backgroundColor: c.surface,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <Ionicons name={icon} size={22} color={c.water} />
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.xl, backgroundColor: c.waterSoft }}>
      <WaterTank ml={ml} goalMl={goalMl} />
      <View style={{ flex: 1, minWidth: 0 }} accessible accessibilityLabel={t('diary.waterA11y', { current: formatNumber(ml, locale), goal: formatNumber(goalMl, locale) })}>
        <Text style={{ color: c.water, fontSize: font.body, fontWeight: '800' }}>{t('diary.water')}</Text>
        <Text style={{ color: c.water, fontSize: font.small, fontVariant: ['tabular-nums'] }}>{`${formatNumber(ml, locale)} / ${formatNumber(goalMl, locale)} ml`}</Text>
      </View>
      {round('remove', t('diary.waterRemove'), () => onChange(Math.max(0, ml - GLASS_ML)), ml <= 0)}
      {round('add', t('diary.waterAdd'), () => onChange(ml + GLASS_ML))}
    </View>
  );
}
