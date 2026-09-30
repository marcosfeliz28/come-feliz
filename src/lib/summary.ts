import type { DayTotals } from '../db/repo';
import { displayWeight, weightUnit } from './units';
import type { Goals, UnitSystem } from './types';

export type SummaryInput = {
  name?: string;
  /** Oldest first, one per day in the period (days without food may be missing). */
  days: DayTotals[];
  periodDays: number;
  from: string;
  to: string;
  goals: Goals;
  water: { date: string; ml: number }[];
  /** Weights inside the period, oldest first. */
  weights: { date: string; kg: number }[];
  units: UnitSystem;
};

export type SummaryLabels = {
  title: (name: string | undefined, from: string, to: string) => string;
  avgCalories: string;
  goal: string;
  protein: string;
  carbs: string;
  fat: string;
  daysLogged: string;
  water: string;
  weight: string;
  noWeight: string;
  footer: string;
  formatDate: (key: string) => string;
  formatNumber: (n: number, decimals?: number) => string;
};

/** WhatsApp-ready text summary for the coach. */
export function buildSummary(input: SummaryInput, l: SummaryLabels): string {
  const logged = input.days.filter((d) => d.kcal > 0);
  const n = logged.length || 1;
  const avg = (k: 'kcal' | 'protein' | 'carbs' | 'fat') => logged.reduce((s, d) => s + d[k], 0) / n;
  const waterDays = input.water.filter((w) => w.ml > 0);
  const avgWater = waterDays.length ? waterDays.reduce((s, w) => s + w.ml, 0) / waterDays.length : 0;
  const unit = weightUnit(input.units);
  const f = l.formatNumber;

  const lines = [
    l.title(input.name, l.formatDate(input.from), l.formatDate(input.to)),
    '',
    `🔥 ${l.avgCalories}: ${f(avg('kcal'))} kcal (${l.goal} ${f(input.goals.kcal)})`,
    `🥩 ${l.protein}: ${f(avg('protein'))} g · 🍚 ${l.carbs}: ${f(avg('carbs'))} g · 🥑 ${l.fat}: ${f(avg('fat'))} g`,
    `📅 ${l.daysLogged}: ${logged.length}/${input.periodDays}`,
    `💧 ${l.water}: ${f(avgWater / 1000, 1)} L`,
  ];

  if (input.weights.length > 0) {
    const first = input.weights[0];
    const last = input.weights[input.weights.length - 1];
    const lastW = displayWeight(last.kg, input.units);
    let line = `⚖️ ${l.weight}: ${f(lastW, 1)} ${unit}`;
    if (input.weights.length > 1) {
      const diff = lastW - displayWeight(first.kg, input.units);
      const sign = diff > 0 ? '+' : diff < 0 ? '−' : '±';
      line += ` (${sign}${f(Math.abs(diff), 1)} ${unit})`;
    }
    lines.push(line);
  } else {
    lines.push(`⚖️ ${l.weight}: ${l.noWeight}`);
  }

  lines.push('', l.footer);
  return lines.join('\n');
}

export function whatsappUrl(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
