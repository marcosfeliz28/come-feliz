import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
import type { Goals, MacroTotals } from '../lib/types';
import { font, radius, spacing, useColors } from '../theme';
import { MultiRing, ProgressRing } from './charts';
import { Button, IconButton, type IconName } from './ui';

/**
 * Pieces of the Today screen (new design, first batch). Every number comes from the props, which
 * the screen computes from the diary and the saved goals: nothing here is illustrative.
 */

const RING = 136;
/** Width the macro column needs at normal text size; it grows with the app's and the phone's text size. */
const MACROS_BASIS = 150;

/** Day title with the date, and buttons to go to the previous and next day. */
export function DayHeader({
  title,
  subtitle,
  onPrev,
  onNext,
  nextDisabled,
}: {
  title: string;
  subtitle?: string;
  onPrev: () => void;
  onNext: () => void;
  nextDisabled: boolean;
}) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        {subtitle ? <Text style={{ color: c.textMuted, fontSize: font.small + 1 }}>{subtitle}</Text> : null}
        <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.hero, fontWeight: '800', lineHeight: font.hero * 1.15 }}>
          {title}
        </Text>
      </View>
      <IconButton icon="chevron-back" size={26} label={t('diary.prevDay')} onPress={onPrev} />
      <IconButton icon="chevron-forward" size={26} label={t('diary.nextDay')} disabled={nextDisabled} onPress={onNext} />
    </View>
  );
}

/** One macro: name, eaten of goal, and a bar. Going over is said in words, not only in color. */
export function MacroRow({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const v = Math.round(value);
  const g = Math.round(goal);
  const over = g > 0 && v > g;
  const share = g > 0 ? Math.min(value / goal, 1) : 0;
  const a11y = t('diary.macroA11y', { name: label, value: v, goal: g }) + (over ? t('diary.macroOverA11y', { amount: v - g }) : '');
  return (
    <View accessible accessibilityLabel={a11y} style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: spacing.sm }}>
        <Text style={{ color: c.text, fontSize: font.small, fontWeight: '700' }}>{label}</Text>
        <Text style={{ color: over ? c.warningText : c.textMuted, fontSize: font.small, fontWeight: over ? '700' : '500', fontVariant: ['tabular-nums'] }}>
          {`${v} / ${g} g`}
          {over ? ` · +${v - g}` : ''}
        </Text>
      </View>
      <View style={{ height: 8, backgroundColor: c.track, borderRadius: radius.pill, overflow: 'hidden' }}>
        <View style={{ width: `${share * 100}%`, height: '100%', backgroundColor: color, borderRadius: radius.pill }} />
      </View>
    </View>
  );
}

/**
 * The day at a glance: calories left in the ring (its arc is eaten ÷ goal), the three macros, and
 * eaten and goal in words. Tapping the ring switches to the three macro rings, as before.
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
  const { fontScale } = useWindowDimensions();
  // Side by side at normal size; with bigger text the macros need more room and go under the ring,
  // and the ring grows so its words still fit inside.
  const textScale = (font.body / 16) * Math.max(1, fontScale);
  const macrosBasis = Math.round(MACROS_BASIS * textScale);
  const ring = Math.round(RING * Math.min(textScale, 1.3));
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
        padding: spacing.lg,
        gap: spacing.lg,
      }}
    >
      {/* Ring and macros side by side; with big text they stack instead of squeezing. */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.lg }}>
        <View style={{ flexGrow: 1, flexBasis: ring, alignItems: 'center' }}>
          <Pressable onPress={onToggleView} accessibilityRole="button" accessibilityLabel={ringLabel} accessibilityHint={t('diary.ringHint')}>
            {view === 'kcal' ? (
              <ProgressRing progress={progress} size={ring} stroke={14}>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={{ color: over ? c.danger : c.text, fontSize: font.hero - 4, fontWeight: '800', maxWidth: ring - 32, fontVariant: ['tabular-nums'] }}
                >
                  {formatNumber(Math.abs(remaining), locale)}
                </Text>
                <Text style={{ color: c.textMuted, fontSize: font.small, textAlign: 'center', maxWidth: ring - 40 }}>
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
        <View style={{ flexGrow: 1, flexBasis: macrosBasis, gap: spacing.md }}>
          {macros.map((m) => (
            <MacroRow key={m.key} label={t(`macros.${m.key}`)} value={m.value} goal={m.goal} color={m.color} />
          ))}
        </View>
      </View>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: spacing.sm,
          paddingTop: spacing.md,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: c.border,
        }}
      >
        <Text style={{ color: c.textMuted, fontSize: font.small + 1, fontVariant: ['tabular-nums'], flexShrink: 1 }}>
          {t('diary.eatenOfGoal', { eaten: formatNumber(totals.kcal, locale), goal: formatNumber(goals.kcal, locale) })}
        </Text>
        <Pressable
          onPress={onEditGoal}
          accessibilityRole="button"
          hitSlop={8}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 32, opacity: pressed ? 0.6 : 1 })}
        >
          <Text style={{ color: c.primary, fontSize: font.small + 1, fontWeight: '700' }}>{t('diary.changeGoal')}</Text>
          <Ionicons name="chevron-forward" size={16} color={c.primary} />
        </Pressable>
      </View>
    </View>
  );
}

export type QuickAction = { icon: IconName; label: string; onPress: () => void };

/** The main action (log food) and the other ways to log: scan, photo, voice. */
export function LogActions({ onLog, quick }: { onLog: () => void; quick: QuickAction[] }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <View style={{ gap: spacing.sm }}>
      <Button title={t('diary.logFood')} icon="add" onPress={onLog} style={{ minHeight: 56 }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {quick.map((q) => (
          <Pressable
            key={q.label}
            onPress={q.onPress}
            accessibilityRole="button"
            style={({ pressed }) => ({
              flexGrow: 1,
              flexBasis: 96,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              minHeight: 44,
              paddingHorizontal: spacing.md,
              borderRadius: radius.pill,
              backgroundColor: c.primarySoft,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Ionicons name={q.icon} size={18} color={c.primary} />
            <Text style={{ color: c.text, fontSize: font.small + 1, fontWeight: '600' }}>{q.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/** Entry to «¿Qué como ahora?» with the calories that are left. */
export function WhatToEatCard({ remainingKcal, onPress }: { remainingKcal: number; onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.lg,
        borderRadius: radius.xl,
        backgroundColor: c.primarySoft,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View style={{ width: 44, height: 44, borderRadius: radius.pill, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="sparkles" size={22} color={c.onPrimary} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.large, fontWeight: '800' }}>{t('whatToEat.title')}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.small + 1 }}>
          {t('diary.whatToEatHint', { kcal: formatNumber(remainingKcal, locale) })}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={c.primary} />
    </Pressable>
  );
}
