import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import { Text } from './typography';

import { currentLocale } from '../i18n';
import { MEAL_ART } from '../lib/mealIcons';
import { relief } from '../lib/relief';
import { mealArtFor, type FoodArtKind } from '../lib/foodArt';
import { foodPhotoFor, mealPhotoFor } from '../lib/foodPhotoMatch';
import { shouldStackQuickTiles } from '../lib/hoyLayout';
import { formatNumber, formatPercent } from '../lib/format';
import type { Goals, LogEntry, MacroTotals, MealType } from '../lib/types';
import { font, radius, spacing, typeSize, useColors, useIsLight } from '../theme';
import { MultiRing, ProgressRing } from './charts';
import { FoodArt } from './FoodArt';

import { TANDA3_OBJECTS } from './approvedObjects';
import { DecorImage, IconButton, useTextScale, WordFitText, type IconName } from './ui';
import { ScreenImage } from './ScreenImage';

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
    <Text style={{ color: color ?? c.textMuted, fontSize: font.small, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' }}>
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
  bare,
}: {
  title: string;
  dateLabel: string;
  aside?: ReactNode;
  onPrev: () => void;
  onNext: () => void;
  nextDisabled: boolean;
  /** Hoy G1: the header already shows the day and its selector, so only `aside` (the streak) stays. */
  bare?: boolean;
}) {
  const { t } = useTranslation();
  const c = useColors();
  if (bare) return aside ? <View>{aside}</View> : null;
  return (
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
        <Text accessibilityRole="header" style={{ color: c.text, fontSize: typeSize('h2'), fontWeight: '600', letterSpacing: -0.5 }}>
          {title}
        </Text>
        {aside}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        <Text style={{ flex: 1, color: c.textMuted, fontSize: typeSize('label') }}>{dateLabel}</Text>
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
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{`${v} / ${g} g`}</Text>
      </View>
      {over ? <Text style={{ color: c.warningText, fontSize: font.small, fontWeight: '600' }}>{t('diary.macroOver', { amount: v - g })}</Text> : null}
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
  // From the rounded numbers on screen, so eaten + left = goal (point 85).
  const remaining = Math.round(goals.kcal) - Math.round(totals.kcal);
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
      : macros.map((m) => `${t(`macros.${m.key}`)} ${formatPercent(pct(m.value, m.goal), locale)}`).join(', ');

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
          <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600', textAlign: 'center', maxWidth: ring - 40, marginTop: 4 }}>{words}</Text>
        </ProgressRing>
        <Text style={{ color: c.textMuted, fontSize: font.meta, textAlign: 'center' }}>{t('noNumbers.hint')}</Text>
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
                  <View style={{ width: ring - 40, marginTop: 4 }}>
                    <WordFitText text={t('diary.noEntriesShort')} style={{ color: c.textMuted, fontSize: font.meta, textAlign: 'center' }} />
                  </View>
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
                  <Text style={{ color: c.textMuted, fontSize: font.meta, textAlign: 'center', maxWidth: ring - 40 }}>{t('diary.kcalRegistered')}</Text>
                </>
              )}
            </ProgressRing>
          ) : (
            <MultiRing size={ring} rings={macros.map((m) => ({ progress: m.goal > 0 ? m.value / m.goal : 0, color: m.color }))}>
              {macros.map((m) => (
                <Text key={m.key} style={{ color: c.text, fontSize: font.small, fontWeight: '600' }}>
                  {`${t(`macros.${m.key}Short`)} ${formatPercent(pct(m.value, m.goal), locale)}`}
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
              {t('diary.goal')} <Text style={{ color: c.text, fontWeight: '600' }}>{`${formatNumber(goals.kcal, locale)}\u00A0${t('common.kcal')}`}</Text>
            </Text>
            <Ionicons name="create-outline" size={16} color={c.primary} style={{ marginLeft: 4 }} />
          </Pressable>
          <Text accessibilityLiveRegion="polite" style={{ color: c.textMuted, fontSize: font.meta, fontVariant: ['tabular-nums'] }}>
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

/** The other ways to log (scan, photo, voice) as three equal tiles; none logs anything by itself. */
export function QuickTiles({ quick }: { quick: { label: string; onPress: () => void; icon?: IconName; art?: ImageSourcePropType }[] }) {
  const c = useColors();
  const light = useIsLight();
  // Enlarged text (the phone's or the app's «Muy grande»): one tile per row, so the label gets the whole width and never
  // breaks inside a word («Escanea/r», 29 Nov 2026).
  const stacked = shouldStackQuickTiles(useTextScale());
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
            <ScreenImage resizeMethod="resize" source={q.art} style={{ width: 56, height: 56 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
          ) : q.icon ? (
            <Ionicons name={q.icon} size={26} color={c.primary} />
          ) : null}
          <WordFitText text={q.label} style={{ color: c.primary, fontSize: font.small, fontWeight: '600', textAlign: 'center', ...(stacked ? { flex: 1, minWidth: 0 } : { alignSelf: 'stretch' }) }} />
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
        <Text style={{ color: c.text, fontSize: typeSize('subtitle'), fontWeight: '600', letterSpacing: -0.2 }}>{idea ? idea.name : t('whatToEat.title')}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.meta, lineHeight: Math.round(font.meta * 1.4) }}>{t('diary.whatToEatHint')}</Text>
        <View style={{ alignSelf: 'flex-start', marginTop: 6, paddingHorizontal: spacing.lg, minHeight: 44, justifyContent: 'center', borderRadius: radius.md, backgroundColor: c.primary }}>
          <Text style={{ color: c.onPrimary, fontSize: typeSize('label'), fontWeight: '600' }}>{t('diary.seeIdeas')}</Text>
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
      <DecorImage source={TANDA3_OBJECTS.inv03.row} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('diary.nextStepTitle')}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.meta }}>{text}</Text>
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
            <ScreenImage resizeMethod="resize" source={MEAL_ART[meal]} style={{ width: 52, height: 52 }} resizeMode="contain" accessible={false} accessibilityElementsHidden importantForAccessibility="no" />
          </View>
        ) : (
          <FoodArt kind={mealArtFor(entries)} photo={mealPhotoFor(entries)} width={thumb} rounded={radius.lg} />
        )}
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{name}</Text>
          <Text style={{ color: c.textMuted, fontSize: font.meta }} numberOfLines={2}>
            {summary}
          </Text>
          {proteinLine && (
            <Text style={{ color: protein >= (proteinTarget ?? 0) ? c.success : c.textMuted, fontSize: font.small, fontWeight: protein >= (proteinTarget ?? 0) ? '600' : '400' }}>
              {proteinLine}
            </Text>
          )}
        </View>
        {empty || hideNumbers ? (
          <Ionicons name="chevron-forward" size={20} color={c.textMuted} />
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ color: c.text, fontSize: typeSize('label'), fontWeight: '600', fontVariant: ['tabular-nums'] }}>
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
