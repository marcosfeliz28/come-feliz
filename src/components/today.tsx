import { Ionicons } from '@expo/vector-icons';
import { useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, StyleSheet, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import { Text } from './typography';

import { currentLocale } from '../i18n';
import { MEAL_ART } from '../lib/mealIcons';
import { relief } from '../lib/relief';
import { mealArtFor, type FoodArtKind } from '../lib/foodArt';
import { foodPhotoFor, mealPhotoFor } from '../lib/foodPhotoMatch';
import { shouldStackQuickTiles } from '../lib/hoyLayout';
import { formatFixed, formatNumber } from '../lib/format';
import type { Goals, LogEntry, MacroTotals, MealType } from '../lib/types';
import { parseDecimal } from '../lib/units';
import { font, radius, spacing, useColors, useIsLight } from '../theme';
import { MultiRing, ProgressRing } from './charts';
import { FoodArt } from './FoodArt';

import { Button, Field, IconButton, useTextScale, WordFitText, type IconName } from './ui';

/** A label part as a sentence: a period only if it doesn't already end in one, «?» or «!» (no «?.»). */
const sentence = (s: string) => (/[.?!…]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);

/**
 * Pieces of the Today screen in the new design (ChatGPT review with Gemini's proposal). Every number
 * comes from the props, which the screen computes from the diary and the saved goals.
 */

const RING = 132;
/** Minimum touch target of the project (48 dp, Android's guideline). */
const TOUCH = 48;


/** Small uppercase label over a section. */
export function Eyebrow({ children, color }: { children: ReactNode; color?: string }) {
  const c = useColors();
  return (
    <Text style={{ color: color ?? c.textMuted, fontSize: font.small, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' }}>
      {children}
    </Text>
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

/**
 * One macro as a stacked row (plan of 25 Nov 2026): the name on the left, «eaten / goal g» on the right
 * and a thin bar under both. Going over is said in words, not only with color.
 */
export function MacroCell({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const v = Math.round(value);
  const g = Math.round(goal);
  const over = g > 0 && v > g;
  const share = g > 0 ? Math.min(value / goal, 1) : 0;
  const a11y = t('diary.macroA11y', { name: label, value: v, goal: g }) + (over ? t('diary.macroOverA11y', { amount: v - g }) : '');
  return (
    <View accessible accessibilityLabel={a11y} style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', columnGap: spacing.md, flexWrap: 'wrap' }}>
        <Text style={{ flexShrink: 1, color: c.text, fontSize: font.body, fontWeight: '600' }}>{label}</Text>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{`${v} / ${g} g`}</Text>
      </View>
      {over ? <Text style={{ color: c.warningText, fontSize: font.small, fontWeight: '700' }}>{t('diary.macroOver', { amount: v - g })}</Text> : null}
      <View style={{ height: 6, backgroundColor: c.track, borderRadius: radius.pill, overflow: 'hidden' }}>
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
  hideNumbers = false,
  mealsLogged = 0,
}: {
  totals: MacroTotals;
  goals: Pick<Goals, 'kcal' | 'protein' | 'carbs' | 'fat'>;
  /** Nothing logged on this day (not the same as logging zero). */
  empty: boolean;
  view: 'kcal' | 'macros';
  onToggleView: () => void;
  onEditGoal: () => void;
  /** «Sin números» (improvement 6): the meals logged in words, no calories, goal or macros. */
  hideNumbers?: boolean;
  /** Meals with something logged, for «Sin números». */
  mealsLogged?: number;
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

  if (hideNumbers) {
    const words = empty ? t('noNumbers.empty') : t('noNumbers.meals', { count: mealsLogged });
    return (
      <View
        accessible
        accessibilityLabel={`${words}. ${t('noNumbers.hint')}`}
        style={{ backgroundColor: c.surface, borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border, padding: spacing.xl - 4, gap: spacing.md, alignItems: 'center' }}
      >
        <Eyebrow>{t('diary.atAGlance')}</Eyebrow>
        <ProgressRing progress={Math.min(1, mealsLogged / 4)} size={ring} stroke={12} color={c.brand} overColor={c.brand}>
          <Ionicons name={empty ? 'restaurant-outline' : 'leaf-outline'} size={32} color={empty ? c.textMuted : c.primary} />
          <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700', textAlign: 'center', maxWidth: ring - 40, marginTop: 4 }}>{words}</Text>
        </ProgressRing>
        <Text style={{ color: c.textMuted, fontSize: font.small, textAlign: 'center' }}>{t('noNumbers.hint')}</Text>
      </View>
    );
  }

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
      {/* Compact (plan of 25 Nov 2026): the ring on the left, the goal and what is left beside it, so «Registrar comida» shows without scrolling. */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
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
                    style={{ color: c.text, fontSize: font.hero, fontWeight: '700', letterSpacing: -0.8, maxWidth: ring - 30, fontVariant: ['tabular-nums'] }}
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
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Pressable
            onPress={onEditGoal}
            accessibilityRole="button"
            accessibilityLabel={t('diary.changeGoalA11y', { goal: formatNumber(goals.kcal, locale) })}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: TOUCH, opacity: pressed ? 0.6 : 1 })}
          >
            <Text style={{ color: c.textMuted, fontSize: font.body }}>
              {t('diary.goal')} <Text style={{ color: c.text, fontWeight: '700' }}>{`${formatNumber(goals.kcal, locale)}\u00A0${t('common.kcal')}`}</Text>
            </Text>
            <Ionicons name="create-outline" size={16} color={c.primary} style={{ marginLeft: 4 }} />
          </Pressable>
          <Text accessibilityLiveRegion="polite" style={{ color: c.textMuted, fontSize: font.small, fontVariant: ['tabular-nums'] }}>
            {balance}
          </Text>
        </View>
      </View>
      <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.border }} />
      <View style={{ gap: spacing.md }}>
        {macros.map((m) => (
          <MacroCell key={m.key} label={t(`macros.${m.key}`)} value={m.value} goal={m.goal} color={m.color} />
        ))}
      </View>
    </View>
  );
}

export type QuickAction = { icon: IconName; label: string; onPress: () => void };

/** The main action: log food (the board's big terracotta button). */
export function LogButton({ onLog }: { onLog: () => void }) {
  const { t } = useTranslation();
  return <Button title={t('diary.logFood')} icon="add" onPress={onLog} style={{ minHeight: 56 }} />;
}

/** The other ways to log (scan, photo, voice) as three equal tiles; none logs anything by itself. */
export function QuickTiles({ quick }: { quick: { label: string; onPress: () => void; icon?: IconName; art?: ImageSourcePropType }[] }) {
  const c = useColors();
  const light = useIsLight();
  const { fontScale } = useWindowDimensions();
  // Enlarged system text: one tile per row, so the label gets the whole width and never breaks inside a word.
  const stacked = shouldStackQuickTiles(fontScale);
  return (
    <View style={{ flexDirection: stacked ? 'column' : 'row', gap: spacing.sm }}>
      {quick.map((q) => (
        <Pressable
          key={q.label}
          onPress={q.onPress}
          accessibilityRole="button"
          accessibilityLabel={q.label}
          style={({ pressed, focused }: { pressed: boolean; focused?: boolean }) => ({
            ...(stacked ? { flexDirection: 'row' as const } : { flex: 1 }),
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            minHeight: 76,
            // The 2 of border come out of the padding, so the label has the room it had before.
            paddingHorizontal: spacing.xs - 2,
            paddingVertical: spacing.sm - 2,
            borderRadius: radius.lg,
            backgroundColor: c.primarySoft,
            // Visible keyboard focus on the web; the transparent border keeps the size the same without it.
            borderWidth: 2,
            borderColor: focused ? c.primary : 'transparent',
            ...relief('neutral', pressed, light),
          })}
        >
          {q.art ? (
            // The approved 3D object (decorative): the label below is the button's name.
            <Image source={q.art} style={{ width: 56, height: 56 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
          ) : q.icon ? (
            <Ionicons name={q.icon} size={26} color={c.primary} />
          ) : null}
          <WordFitText text={q.label} style={{ color: c.primary, fontSize: font.small, fontWeight: '700', textAlign: 'center', ...(stacked ? { flex: 1, minWidth: 0 } : { alignSelf: 'stretch' }) }} />
        </Pressable>
      ))}
    </View>
  );
}

/**
 * Entry to «¿Qué como ahora?» as on the board: one dish from here (the first idea of the «Comida de
 * aquí» order for what is left today), its picture and «Ver ideas». The picture shows the kind of
 * food, never a portion; the person chooses what and how much in the ideas screen.
 */
export function WhatToEatCard({ idea, onPress }: { idea: { name: string; kind: FoodArtKind; key: string } | null; onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const { width } = useWindowDimensions();
  const picture = Math.round(Math.min(168, Math.max(116, width * 0.36)));
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[t('diary.ideasEyebrow'), idea ? idea.name : t('whatToEat.title'), t('diary.whatToEatHint')].map(sentence).join(' ')}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'stretch', minHeight: 176, borderRadius: radius.xl, backgroundColor: c.primarySoft, overflow: 'hidden', opacity: pressed ? 0.85 : 1 })}
    >
      <View style={{ flex: 1, gap: 6, padding: spacing.lg, justifyContent: 'center' }}>
        <Eyebrow color={c.primary}>{t('diary.ideasEyebrow')}</Eyebrow>
        <Text style={{ color: c.text, fontSize: font.title - 2, fontWeight: '700', letterSpacing: -0.2 }}>{idea ? idea.name : t('whatToEat.title')}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.small, lineHeight: Math.round(font.small * 1.4) }}>{t('diary.whatToEatHint')}</Text>
        <View style={{ alignSelf: 'flex-start', marginTop: 6, paddingHorizontal: spacing.lg, minHeight: 44, justifyContent: 'center', borderRadius: radius.md, backgroundColor: c.primary }}>
          <Text style={{ color: c.onPrimary, fontSize: font.small + 1, fontWeight: '700' }}>{t('diary.seeIdeas')}</Text>
        </View>
      </View>
      <FoodArt kind={idea?.kind ?? 'plate'} photo={foodPhotoFor(idea?.key)} width={picture} height={176} rounded={0} />
    </Pressable>
  );
}

/**
 * «Tu próximo paso» (board 1): one kind suggestion about logging, never about eating: log the first
 * meal, complete the day, or mark it as complete once the main meals are in.
 */
export function NextStepCard({ text, onPress }: { text: string; onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const light = useIsLight();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${t('diary.nextStepTitle')}. ${text}`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: c.surfaceAlt, ...relief('neutral', pressed, light) })}
    >
      <Ionicons name="footsteps-outline" size={28} color={c.brand} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{t('diary.nextStepTitle')}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.small }}>{text}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={c.textMuted} />
    </Pressable>
  );
}

/**
 * One meal as a compact row: a drawing of its main food, name, what was eaten and calories. Tapping
 * it opens «Tu plato», with its foods (each one editable) and its actions. A meal with nothing
 * logged says «Sin registrar» (not zero calories) and opens «Añadir» directly, where «Copiar de otro
 * día» shows a preview before adding anything (as on board 1, the row itself has no other links).
 */
export function MealRow({
  meal,
  entries,
  first,
  onOpen,
  onAdd,
  proteinTarget,
  hideNumbers = false,
}: {
  meal: MealType;
  entries: LogEntry[];
  first: boolean;
  onOpen: () => void;
  onAdd: () => void;
  /** Grams of protein the person wants in this meal (Avanzado, «Proteína por comida»). */
  proteinTarget?: number;
  /** «Sin números»: no calories on the row. */
  hideNumbers?: boolean;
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
  const thumb = 64;

  return (
    <View style={{ borderTopWidth: first ? 0 : StyleSheet.hairlineWidth, borderTopColor: c.border, paddingVertical: spacing.xs }}>
      <Pressable
        onPress={empty ? onAdd : onOpen}
        accessibilityRole="button"
        accessibilityLabel={
          (empty ? t('diary.mealEmptyA11y', { meal: name }) : hideNumbers ? `${name}: ${summary}` : t('diary.mealA11y', { meal: name, kcal: formatNumber(total, locale), count: entries.length })) +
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
            <Image source={MEAL_ART[meal]} style={{ width: 52, height: 52 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
          </View>
        ) : (
          <FoodArt kind={mealArtFor(entries)} photo={mealPhotoFor(entries)} width={thumb} rounded={radius.lg} />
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
        {empty || hideNumbers ? (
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

    </View>
  );
}

const GLASS_ML = 250;
/** Final glass-of-water photo (ChatGPT H0, 25 Nov 2026); the meter and every number stay live. */
const WATER_GLASS = require('../../assets/water/vaso-agua.webp') as ImageSourcePropType;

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
      {/* Compact (plan of 25 Nov 2026): words and the +250 ml button on one side, the glass photo (contained, never cropped) on the other. */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <View style={{ flex: 1, minWidth: 0, gap: spacing.sm }}>
          <View style={{ gap: spacing.sm }} accessible accessibilityLabel={t('diary.waterA11y', { current: formatNumber(ml, locale), goal: formatNumber(goalMl, locale) })}>
            <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{t('diary.water')}</Text>
            <Text style={{ color: c.text, fontSize: font.body, fontVariant: ['tabular-nums'] }}>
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
              alignSelf: 'flex-start',
              minHeight: TOUCH,
              minWidth: 120,
              paddingHorizontal: spacing.lg,
              borderRadius: radius.md,
              backgroundColor: c.surfaceAlt,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{t('diary.waterAddShort')}</Text>
          </Pressable>
        </View>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ width: 96 * Math.min(scale, 1.3), height: 120 * Math.min(scale, 1.3), borderRadius: radius.md + 2, backgroundColor: c.waterSoft, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}
        >
          <Image source={WATER_GLASS} accessible={false} resizeMode="contain" style={{ width: '100%', height: '100%' }} />
        </View>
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
