import type { UnitSystem } from './types';

export const LB_PER_KG = 2.2046226218;
export const CM_PER_IN = 2.54;

export const kgToLb = (kg: number) => kg * LB_PER_KG;
export const lbToKg = (lb: number) => lb / LB_PER_KG;

export function cmToFtIn(cm: number): { ft: number; inches: number } {
  const totalIn = Math.round(cm / CM_PER_IN);
  return { ft: Math.floor(totalIn / 12), inches: totalIn % 12 };
}

export const ftInToCm = (ft: number, inches: number) => (ft * 12 + inches) * CM_PER_IN;

/**
 * A height as the forms show it (Perfil and Macros, QA encargo 52: they rounded it differently): centimetres with one
 * decimal, or feet and inches with one decimal (inches that round up to 12 carry into the next foot).
 */
export function heightForDisplay(cm: number): { cm: number; ft: number; inches: number } {
  const totalIn = Math.round((cm / CM_PER_IN) * 10) / 10;
  const ft = Math.floor(totalIn / 12);
  return { cm: Math.round(cm * 10) / 10, ft, inches: Math.round((totalIn - ft * 12) * 10) / 10 };
}

export const round1 = (n: number) => Math.round(n * 10) / 10;

/** Weight in the user's unit, rounded to 0.1. */
export function displayWeight(kg: number, units: UnitSystem): number {
  return round1(units === 'imperial' ? kgToLb(kg) : kg);
}

/** Converts a weight typed in the user's unit back to kg. */
export function inputWeightToKg(value: number, units: UnitSystem): number {
  return units === 'imperial' ? lbToKg(value) : value;
}

export const weightUnit = (units: UnitSystem) => (units === 'imperial' ? 'lb' : 'kg');

/** Parses user-typed numbers accepting both "1,5" and "1.5". Returns NaN when invalid. */
export function parseDecimal(text: string): number {
  const cleaned = text.trim().replace(',', '.');
  if (!/^\d*\.?\d+$|^\d+\.$/.test(cleaned)) return NaN;
  return Number(cleaned);
}

/**
 * The kilos to save when a weigh-in is edited. If the text is exactly what the field showed, the stored
 * value is kept (moving only the date must not round 80.13 kg to 80.1 or 80.15); otherwise the typed value.
 */
export function editedWeightKg(originalKg: number, typed: string, shown: string, units: UnitSystem): number {
  if (typed === shown) return originalKg;
  return Math.round(inputWeightToKg(parseDecimal(typed), units) * 100) / 100;
}
