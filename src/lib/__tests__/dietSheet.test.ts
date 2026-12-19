import { dietPerson, dietSheetPages, dietTips, groupDietDays, groupTitle, hasDiet } from '../dietSheet';
import type { DietMeal, PlanContent } from '../planContent';
import type { Profile } from '../types';

const meal = (name: string, ...foods: string[]): DietMeal => ({ name, items: foods.map((f) => ({ food: f, amount: '100 g' })) });
const menu = (k: string): DietMeal[] => [meal('Desayuno', `Huevos ${k}`), meal('Almuerzo', `Pollo ${k}`), meal('Merienda', `Yogur ${k}`), meal('Cena', `Pescado ${k}`)];
const plan = (days: [string, DietMeal[] | undefined][], notes?: string): PlanContent => ({
  v: 2,
  kind: 'full',
  title: 'Pérdida de grasa',
  weeks: 3,
  ...(notes ? { notes } : {}),
  days: days.map(([label, meals]) => (meals ? { label, meals } : { label, exercises: [{ name: 'Sentadilla', sets: '4', reps: '12' }] })),
});

const week = plan([
  ['Lunes', menu('A')],
  ['Martes', menu('B')],
  ['Miércoles', menu('C')],
  ['Jueves', menu('A')],
  ['Viernes', menu('C')],
  ['Sábado', menu('B')],
  ['Domingo', menu('C')],
]);

it('groups days with the same menu, in the order each menu first appears, in one image', () => {
  const groups = groupDietDays(week.days);
  expect(groups.map((g) => g.labels)).toEqual([['Lunes', 'Jueves'], ['Martes', 'Sábado'], ['Miércoles', 'Viernes', 'Domingo']]);
  const pages = dietSheetPages(week);
  expect(pages).toHaveLength(1);
  expect(pages[0]!.rows).toEqual(['Desayuno', 'Almuerzo', 'Merienda', 'Cena']);
});

it('makes a second image when there are more than three different menus', () => {
  const five = plan(['A', 'B', 'C', 'D', 'E'].map((k, i) => [`Día ${i + 1}`, menu(k)]));
  const pages = dietSheetPages(five);
  expect(pages.map((p) => p.groups.length)).toEqual([3, 2]);
  expect(pages.map((p) => [p.page, p.pages])).toEqual([[1, 2], [2, 2]]);
});

it('skips days without meals and knows when a plan has no diet', () => {
  const mixed = plan([['Lunes', menu('A')], ['Martes', undefined]]);
  expect(groupDietDays(mixed.days).map((g) => g.labels)).toEqual([['Lunes']]);
  expect(hasDiet(mixed)).toBe(true);
  expect(hasDiet(plan([['Lunes', undefined]]))).toBe(false);
});

it('rows take the most meals of the image and the first name for each position', () => {
  const p = plan([['Lunes', [meal('Desayuno', 'Avena')]], ['Martes', [meal('Desayuno ligero', 'Pan'), meal('Almuerzo', 'Arroz')]]]);
  expect(dietSheetPages(p)[0]!.rows).toEqual(['Desayuno', 'Almuerzo']);
});

it('titles weekday groups with their short form, as the reference', () => {
  expect(groupTitle(['Lunes', 'Jueves'])).toEqual({ title: 'Lunes – Jueves', short: 'L – J' });
  expect(groupTitle(['Miércoles', 'Viernes', 'Domingo'])).toEqual({ title: 'Miércoles – Viernes – Domingo', short: 'X – V – D' });
  expect(groupTitle(['Día 1', 'Día 3'])).toEqual({ title: 'Día 1 – Día 3' });
  expect(groupTitle(['Lunes'])).toEqual({ title: 'Lunes' });
});

it('turns the plan notes into short key instructions', () => {
  expect(dietTips('- Hidratación: 2 a 3 litros\n\n• Entrena 3 días\n1. Duerme 7 horas')).toEqual(['Hidratación: 2 a 3 litros', 'Entrena 3 días', 'Duerme 7 horas']);
  expect(dietTips(undefined)).toEqual([]);
  expect(dietTips(Array.from({ length: 9 }, (_, i) => `Línea ${i}`).join('\n'))).toHaveLength(6);
});

it('shows name, age, height and weight like the reference, nothing else', () => {
  const profile = { name: ' Alexis ', sex: 'male', birthYear: 1984, heightCm: 165, weightKg: 74.4, activity: 'moderate', goal: 'lose', weeklyRateKg: 0.5, units: 'metric', bodyFatPct: 20 } as Profile;
  const p = dietPerson(profile, 'es', 2026);
  expect(p.name).toBe('Alexis');
  expect(p.age).toBe(42);
  expect(p.height).toBe('5′5″ (1.65 m)');
  expect(p.weight).toBe('164 lb (74.4 kg)');
  expect(Object.keys(p).sort()).toEqual(['age', 'height', 'name', 'weight']);
  expect(dietPerson(null, 'es')).toEqual({});
});
