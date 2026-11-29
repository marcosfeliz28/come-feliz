/// <reference types="jest" />
import { en } from '../en';

type Tree = { [key: string]: unknown };

function strings(obj: Tree, prefix = ''): [string, string][] {
  const out: [string, string][] = [];
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out.push([key, v]);
    else if (Array.isArray(v)) v.forEach((x, i) => typeof x === 'string' && out.push([`${key}[${i}]`, x]));
    else if (v && typeof v === 'object') out.push(...strings(v as Tree, key));
  }
  return out;
}

// Common Spanish words that are NOT also English words (so «no», «plan», «come», «total», «real»… are left out on purpose).
const SPANISH = new Set(
  ('el la los las del una unos unas que con para por pero como cuando donde tu tus su sus mi mis nuestro nuestra ' +
    'es son está están eres soy tienes tiene puedes quieres hoy ayer mañana comida comidas alimento alimentos desayuno almuerzo ' +
    'cena merienda meta metas registro registrar anotar añadir agregar guardar cancelar eliminar borrar ajustes progreso ' +
    'semana semanas día días mes meses año años más menos muy sí aquí ahora siempre nunca también todavía aún ' +
    'peso agua porción porciones calorías proteína grasa ejercicio ejercicios entrenar rutina cuenta teléfono respaldo ' +
    'siguiente volver cerrar abrir editar buscar elegir usar ver mostrar ocultar nombre cantidad fecha').split(' '),
);

// Food names and loanwords that legitimately stay in Spanish inside English copy.
const ALLOW = new Set(['mangú', 'chicharrón', 'bandera', 'mofongo', 'sancocho', 'tostones', 'chinola']);

const words = (s: string) => (s.toLowerCase().match(/\p{L}+/gu) ?? []).filter((w) => !ALLOW.has(w));
const spanishIn = (s: string) => words(s).filter((w) => SPANISH.has(w));

describe('English copy has no untranslated Spanish', () => {
  it('flags Spanish words (positive control)', () => {
    expect(spanishIn('Guarda tu comida de hoy en la semana')).toEqual(expect.arrayContaining(['tu', 'comida', 'hoy', 'la', 'semana']));
    expect(spanishIn('Save your meal for today')).toEqual([]);
    expect(spanishIn('Today I ate mofongo with chicharrón')).toEqual([]);
  });

  it('en.ts has no Spanish words, opening ¿ ¡ marks or Spanish-only letters in plain copy', () => {
    const bad: { key: string; words: string[] }[] = [];
    for (const [key, value] of strings(en as unknown as Tree)) {
      const hits = spanishIn(value);
      if (hits.length || /[¿¡ñ]/.test(value.replace(/[Mm]aní/g, ''))) bad.push({ key, words: hits });
    }
    expect(bad).toEqual([]);
  });
});
