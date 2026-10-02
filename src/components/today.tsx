import { Ionicons } from '@expo/vector-icons';
import { useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './typography';

import { currentLocale } from '../i18n';
import { mealArtFor } from '../lib/foodArt';
import { formatFixed, formatNumber } from '../lib/format';
import type { Goals, LogEntry, MacroTotals, MealType } from '../lib/types';
import { parseDecimal } from '../lib/units';
import { font, radius, spacing, useColors } from '../theme';
import { MultiRing, ProgressRing } from './charts';
import { WaterTank } from './diary';
import { FoodArt } from './FoodArt';
import { Button, Field, IconButton, useTextScale, type IconName } from './ui';

/**
 * Pieces of the Today screen in the new design (ChatGPT review with Gemini's proposal). Every number
 * comes from the props, which the screen computes from the diary and the saved goals.
 */

const RING = 160;
/** Width one macro needs at normal text size; it grows with the app's and the phone's text size. */
const MACRO_BASIS = 92;
/** Minimum touch target of the project (48 dp, Android's guideline). */
const TOUCH = 48;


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
        <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700', letterSpacing: -0.1 }}>Come Feliz</Text>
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
          <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '700' }}>{initials}</Text>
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
        <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.page + 2, fontWeight: '700', letterSpacing: -0.5 }}>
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
      <Text style={{ color: c.text, fontSize: font.small + 1, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{`${v} / ${g} g`}</Text>
      {over ? <Text style={{ color: c.warningText, fontSize: font.small - 1, fontWeight: '700' }}>{t('diary.macroOver', { amount: v - g })}</Text> : null}
      <View style={{ height: 6, marginTop: 3, backgroundColor: c.track, borderRadius: radius.pill, overflow: 'hidden' }}>
        <View style={{ width: `${share * 100}%`, height: '100%', backgroundColor: color, borderRadius: radius.pill }} />
      </View>
    </View>
  );
}

/**
 * The day at a glance (redesign of 2 October 2026, owner's choice): the calories logged are the big
 * number, the goal beside them, and what is left (or above the goal) in neutral words, never red.
 * A day with nothing logged says so instead of showing a zero. Tapping the ring switches to the three
 * macro rings.
 */
export function DaySummaryCard({
  totals,
  goals,
  empty,
  view,
  onToggleView,
  onEditGoal,
}: {
  totals: MacroTotals;
  goals: Pick<Goals, 'kcal' | 'protein' | 'carbs' | 'fat'>;
  /** Nothing logged on this day (not the same as logging zero). */
  empty: boolean;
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
  const remaining = Math.round(goals.kcal - totals.kcal);
  const progress = goals.kcal > 0 ? totals.kcal / goals.kcal : 0;
  const macros = [
    { key: 'protein', value: totals.protein, goal: goals.protein, color: c.protein },
    { key: 'carbs', value: totals.carbs, goal: goals.carbs, color: c.carbs },
    { key: 'fat', value: totals.fat, goal: goals.fat, color: c.fat },
  ] as const;
  const pct = (value: number, goal: number) => (goal > 0 ? Math.round((value / goal) * 100) : 0);
  const balance = empty
    ? t('diary.noEntriesYet')
    : remaining >= 0
      ? t('diary.leftKcal', { amount: formatNumber(remaining, locale) })
      : t('diary.aboveGoal', { amount: formatNumber(-remaining, locale) });
  const ringLabel =
    view === 'kcal'
      ? empty
        ? `${t('diary.noEntriesYet')}. ${t('diary.changeGoalA11y', { goal: formatNumber(goals.kcal, locale) }).split('.')[0]}`
        : `${t('diary.ringKcal', { eaten: formatNumber(totals.kcal, locale), goal: formatNumber(goals.kcal, locale) })}. ${balance}`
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
            <ProgressRing progress={empty ? 0 : progress} size={ring} stroke={12} color={c.brand} overColor={c.brand}>
              {empty ? (
                <>
                  <Ionicons name="restaurant-outline" size={28} color={c.textMuted} />
                  <Text style={{ color: c.textMuted, fontSize: font.small, textAlign: 'center', maxWidth: ring - 40, marginTop: 4 }}>{t('diary.noEntriesShort')}</Text>
                </>
              ) : (
                <>
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={{ color: c.text, fontSize: font.hero + 8, fontWeight: '700', letterSpacing: -0.8, maxWidth: ring - 30, fontVariant: ['tabular-nums'] }}
                  >
                    {formatNumber(totals.kcal, locale)}
                  </Text>
                  <Text style={{ color: c.textMuted, fontSize: font.small, textAlign: 'center', maxWidth: ring - 40 }}>{t('diary.kcalRegistered')}</Text>
                </>
              )}
            </ProgressRing>
          ) : (
            <MultiRing size={ring} rings={macros.map((m) => ({ progress: m.goal > 0 ? m.value / m.goal : 0, color: m.color }))}>
              {macros.map((m) => (
                <Text key={m.key} style={{ color: c.text, fontSize: font.small, fontWeight: '700' }}>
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
        <Text accessibilityLiveRegion="polite" style={{ flexShrink: 1, color: c.text, fontSize: font.small + 1, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
          {balance}
        </Text>
        <Pressable
          onPress={onEditGoal}
          accessibilityRole="button"
          accessibilityLabel={t('diary.changeGoalA11y', { goal: formatNumber(goals.kcal, locale) })}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: TOUCH, opacity: pressed ? 0.6 : 1 })}
        >
          <Text style={{ color: c.text, fontSize: font.small + 1 }}>
            {t('diary.goal')} <Text style={{ fontWeight: '700' }}>{`${formatNumber(goals.kcal, locale)}\u00A0${t('common.kcal')}`}</Text>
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

/**
 * The main action (log food) and, below it, the other ways to log (scan, photo, voice) as three
 * equal tiles. Each opens its own flow; none logs anything by itself.
 */
export function LogActions({ onLog, quick }: { onLog: () => void; quick: QuickAction[] }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View style={{ gap: spacing.md }}>
      <Button title={t('diary.logFood')} icon="add" onPress={onLog} style={{ minHeight: 56 }} />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {quick.map((q) => (
          <Pressable
            key={q.label}
            onPress={q.onPress}
            accessibilityRole="button"
            style={({ pressed }) => ({
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              minHeight: 68,
              paddingHorizontal: spacing.xs,
              paddingVertical: spacing.sm,
              borderRadius: radius.md,
              backgroundColor: c.primarySoft,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Ionicons name={q.icon} size={22} color={c.primary} />
            <Text numberOfLines={2} style={{ color: c.primary, fontSize: font.small, fontWeight: '700', textAlign: 'center' }}>
              {q.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/**
 * Entry to «¿Qué como ahora?»: Dominican ideas, with a drawing of a plate (not a photo of any dish,
 * and not a portion). The person chooses what and how much.
 */
export function WhatToEatCard({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${t('whatToEat.title')}. ${t('diary.whatToEatHint')}`}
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
      <View style={{ flex: 1, gap: 6 }}>
        <Eyebrow color={c.primary}>{t('whatToEat.eyebrow')}</Eyebrow>
        <Text style={{ color: c.text, fontSize: font.title, fontWeight: '700', letterSpacing: -0.2 }}>{t('whatToEat.title')}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.small, lineHeight: Math.round(font.small * 1.4) }}>{t('diary.whatToEatHint')}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
          <Text style={{ color: c.primary, fontSize: font.small + 1, fontWeight: '700' }}>{t('diary.seeIdeas')}</Text>
          <Ionicons name="arrow-forward" size={16} color={c.primary} />
        </View>
      </View>
      <FoodArt kind="plate" width={112} rounded={radius.lg} />
    </Pressable>
  );
}

/**
 * One meal as a compact row: a drawing of its main food, name, what was eaten and calories. Tapping
 * it opens «Tu plato», with its foods (each one editable) and its actions. A meal with nothing
 * logged says «Sin registrar» (not zero calories), opens «Añadir» directly and offers to copy from
 * another day (which shows a preview before adding anything).
 */
export function MealRow({
  meal,
  entries,
  first,
  onOpen,
  onAdd,
  onCopy,
  proteinTarget,
}: {
  meal: MealType;
  entries: LogEntry[];
  first: boolean;
  onOpen: () => void;
  onAdd: () => void;
  onCopy: () => void;
  /** Grams of protein the person wants in this meal (Avanzado, «Proteína por comida»). */
  proteinTarget?: number;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const name = t(`meals.${meal}`);
  const total = entries.reduce((s, e) => s + e.kcal, 0);
  const empty = entries.length === 0;
  const summary = empty ? t('diary.notLogged') : entries.map((e) => e.name).join(', ');
  const protein = entries.reduce((s, e) => s + e.protein, 0);
  const proteinLine =
    proteinTarget && proteinTarget > 0
      ? t('proteinSplit.mealProgress', { eaten: formatNumber(protein, locale), target: formatNumber(proteinTarget, locale) })
      : null;
  const thumb = 56;

  return (
    <View style={{ borderTopWidth: first ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.border, paddingVertical: spacing.xs }}>
      <Pressable
        onPress={empty ? onAdd : onOpen}
        accessibilityRole="button"
        accessibilityLabel={
          (empty ? t('diary.mealEmptyA11y', { meal: name }) : t('diary.mealA11y', { meal: name, kcal: formatNumber(total, locale), count: entries.length })) +
          (proteinLine ? `. ${proteinLine}` : '')
        }
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 72, opacity: pressed ? 0.7 : 1 })}
      >
        {empty ? (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ width: thumb, height: thumb, borderRadius: radius.lg, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="add" size={26} color={c.primary} />
          </View>
        ) : (
          <FoodArt kind={mealArtFor(entries)} width={thumb} rounded={radius.lg} />
        )}
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{name}</Text>
          <Text style={{ color: c.textMuted, fontSize: font.small }} numberOfLines={2}>
            {summary}
          </Text>
          {proteinLine && (
            <Text style={{ color: protein >= (proteinTarget ?? 0) ? c.success : c.textMuted, fontSize: font.small, fontWeight: protein >= (proteinTarget ?? 0) ? '700' : '400' }}>
              {proteinLine}
            </Text>
          )}
        </View>
        {empty ? (
          <Ionicons name="chevron-forward" size={20} color={c.textMuted} />
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ color: c.text, fontSize: font.small + 1, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
              {formatNumber(total, locale)}
              <Text style={{ fontWeight: '400', color: c.textMuted }}>{`\u00A0${t('common.kcal')}`}</Text>
            </Text>
            <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
          </View>
        )}
      </Pressable>

      {empty && (
        <View style={{ flexDirection: 'row', paddingLeft: thumb + spacing.md }}>
          <Pressable
            onPress={onCopy}
            accessibilityRole="button"
            accessibilityLabel={`${t('diary.copyFromDay')}: ${name}`}
            style={({ pressed }) => ({ flexDirection: 'row', flexShrink: 1, alignItems: 'center', gap: 4, minHeight: TOUCH, paddingRight: spacing.md, opacity: pressed ? 0.6 : 1 })}
          >
            <Ionicons name="copy-outline" size={18} color={c.primary} />
            <Text style={{ flexShrink: 1, color: c.primary, fontSize: font.small + 1, fontWeight: '700' }}>{t('diary.copyFromDay')}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const GLASS_ML = 250;
/** Most water a day can hold (the database accepts the same). */
const MAX_WATER_ML = 10000;

/**
 * Water: amount against the person's own goal (from their profile, not a universal «8 glasses»),
 * +250 ml in one tap, and a way to take one back or type the day's total. While a change is being
 * saved, further taps wait: a double tap can't add the same glass twice.
 */
export function WaterRow({ ml, goalMl, onChange }: { ml: number; goalMl: number; onChange: (ml: number) => Promise<void> | void }) {
  const { t } = useTranslation();
  const c = useColors();
  const scale = useTextScale();
  const locale = currentLocale();
  const busy = useRef(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const liters = (v: number) => formatFixed(v / 1000, locale, 1);
  const share = goalMl > 0 ? Math.min(ml / goalMl, 1) : 0;

  const change = async (next: number) => {
    if (busy.current) return;
    busy.current = true;
    try {
      await onChange(Math.max(0, Math.min(MAX_WATER_ML, Math.round(next))));
    } finally {
      busy.current = false;
    }
  };
  const typed = parseDecimal(text);
  const typedValid = Number.isFinite(typed) && typed >= 0 && typed <= MAX_WATER_ML;

  return (
    <View style={{ gap: spacing.sm, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: c.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border }}>
      {/* The +250 ml button drops below when the amount would have no room (narrow phone, big text). */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md }}>
        <View style={{ borderRadius: radius.lg, backgroundColor: c.waterSoft, padding: 6 }}>
          <WaterTank ml={ml} goalMl={goalMl} />
        </View>
        <View
          style={{ flexGrow: 1, flexShrink: 1, flexBasis: 120 * scale, minWidth: 0, gap: 4 }}
          accessible
          accessibilityLabel={t('diary.waterA11y', { current: formatNumber(ml, locale), goal: formatNumber(goalMl, locale) })}
        >
          <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{t('diary.water')}</Text>
          <Text style={{ color: c.text, fontSize: font.small + 1, fontVariant: ['tabular-nums'] }}>
            <Text style={{ fontWeight: '700' }}>{liters(ml)}</Text>
            {`\u00A0/\u00A0${liters(goalMl)}\u00A0L`}
          </Text>
          <View style={{ height: 6, backgroundColor: c.track, borderRadius: radius.pill, overflow: 'hidden' }}>
            <View style={{ width: `${share * 100}%`, height: '100%', backgroundColor: c.water, borderRadius: radius.pill }} />
          </View>
        </View>
        <Pressable
          onPress={() => change(ml + GLASS_ML)}
          accessibilityRole="button"
          accessibilityLabel={t('diary.waterAdd')}
          style={({ pressed }) => ({
            minHeight: TOUCH,
            minWidth: 84,
            paddingHorizontal: spacing.md,
            borderRadius: radius.md,
            backgroundColor: c.surfaceAlt,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Text style={{ color: c.brand, fontSize: font.small + 1, fontWeight: '700' }}>{t('diary.waterAddShort')}</Text>
        </Pressable>
      </View>
      {editing ? (
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm }}>
          <Field
            label={t('diary.waterEditLabel')}
            value={text}
            onChangeText={setText}
            keyboardType="number-pad"
            suffix="ml"
            autoFocus
            containerStyle={{ flex: 1 }}
            error={text !== '' && !typedValid ? t('diary.waterInvalid', { max: formatNumber(MAX_WATER_ML, locale) }) : null}
          />
          <Button
            title={t('common.save')}
            small
            disabled={!typedValid}
            onPress={async () => {
              await change(typed);
              setEditing(false);
            }}
          />
          <IconButton icon="close" label={t('common.cancel')} color={c.textMuted} onPress={() => setEditing(false)} />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', columnGap: spacing.md }}>
          <Pressable
            onPress={() => change(ml - GLASS_ML)}
            disabled={ml <= 0}
            accessibilityRole="button"
            accessibilityLabel={t('diary.waterRemove')}
            accessibilityState={{ disabled: ml <= 0 }}
            style={({ pressed }) => ({ minHeight: 44, justifyContent: 'center', opacity: ml <= 0 ? 0.45 : pressed ? 0.6 : 1 })}
          >
            <Text style={{ color: c.primary, fontSize: font.small + 1, fontWeight: '700' }}>{t('diary.waterRemoveShort')}</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setText(String(ml));
              setEditing(true);
            }}
            accessibilityRole="button"
            accessibilityLabel={t('diary.waterEditA11y')}
            style={({ pressed }) => ({ minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
          >
            <Text style={{ color: c.primary, fontSize: font.small + 1, fontWeight: '700' }}>{t('common.edit')}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
