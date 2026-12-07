import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
import type { GoalNote } from '../lib/goalNotes';
import type { Locale, UnitSystem } from '../lib/types';
import { kgToLb } from '../lib/units';
import { spacing } from '../theme';
import { InfoNote, Small } from './ui';

type T = (key: string, options?: Record<string, unknown>) => string;

/** A weekly pace as the person reads weights: «0,29 kg» or «0,6 lb». */
export function formatRate(kg: number, units: UnitSystem, locale: Locale): string {
  return units === 'imperial' ? `${formatNumber(kgToLb(kg), locale, 1)} lb` : `${formatNumber(kg, locale, 2)} kg`;
}

/** The text of one note (ES/EN). */
export function goalNoteText(note: GoalNote, t: T, units: UnitSystem, locale: Locale): string {
  const n = (v: number) => formatNumber(v, locale);
  switch (note.kind) {
    case 'floor':
      return note.rateKg > 0
        ? t('goalNotes.floor', { floor: n(note.floor), rate: formatRate(note.rateKg, units, locale) })
        : t('goalNotes.floorNoRate', { floor: n(note.floor) });
    case 'noDeficit':
      return t('goalNotes.noDeficit', { floor: n(note.floor), maintenance: n(note.maintenance) });
    case 'underweight':
      return t('goalNotes.underweight', { bmi: formatNumber(note.bmi, locale, 1) });
    case 'belowFloor':
      return t('goalNotes.belowFloor', { floor: n(note.floor) });
    case 'rateCapped':
      return t('goalNotes.rateCapped', { requested: formatRate(note.requestedKg, units, locale), applied: formatRate(note.appliedKg, units, locale) });
    case 'fastPace':
      return t(note.overOnePct ? 'goalNotes.fastPaceOverOnePct' : 'goalNotes.fastPace');
    case 'proteinCeiling':
      return t('onboarding.proteinCeiling', note);
    case 'leanMass':
      return t(note.own ? 'goalNotes.leanMassOwn' : 'goalNotes.leanMass');
    case 'proteinAppMax':
      return t('onboarding.proteinAppMax', note);
    case 'highProtein':
      return t('profile.highProteinNote');
    case 'pregnancy':
      return t('goalNotes.pregnancy');
  }
}

const PROMINENT: ReadonlySet<GoalNote['kind']> = new Set(['floor', 'noDeficit', 'underweight', 'rateCapped', 'fastPace']);

/** The notes of calculated goals, the same in onboarding, the profile, Simple and Advanced. */
export function GoalNotes({ notes, units }: { notes: readonly GoalNote[]; units: UnitSystem }) {
  const { t } = useTranslation();
  const locale = currentLocale();
  if (notes.length === 0) return null;
  return (
    <View style={{ gap: spacing.sm }}>
      {notes.map((note) => {
        const text = goalNoteText(note, t as T, units, locale);
        return PROMINENT.has(note.kind) ? (
          <InfoNote key={note.kind} tone="peach" text={text} {...(note.kind === 'fastPace' ? { icon: 'warning-outline' as const } : {})} />
        ) : (
          <Small key={note.kind}>{text}</Small>
        );
      })}
    </View>
  );
}
