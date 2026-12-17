import { LOCAL_FOODS } from '../data/foods-latam';
import { nutrientsForGrams, sumTotals } from './nutrition';
import { isPerSide, ownExercise } from './ownExercises';
import type { Locale, MacroTotals } from './types';

export type PreviewGoal = 'cut' | 'bulk' | 'maintain';
export type PreviewDay = {
  day: number;
  macros: MacroTotals;
  meals: (MacroTotals & { name: string; time: string; detail: string })[];
  supplements: { id: string; name: string; detail: string }[];
  exercises: { id: string; name: string; sets: string }[];
};

// Fictional examples for plansPreview only. No account, profile, diary or target writes.
// The first item in each recipe is the adjustable portion. All amounts are grams.
type Recipe = [string, number][];
const menu: { time: string; es: string; en: string; recipes: Recipe[] }[] = [
  { time: '07:30', es: 'Desayuno', en: 'Breakfast', recipes: [
    [['b-avena-cruda', 60], ['b-leche-entera', 200], ['fr-guineo-maduro', 100], ['b-mantequilla-mani', 15]],
    [['do-mangu', 180], ['b-huevo-hervido', 100], ['b-tomate', 100], ['fr-lechosa', 150]],
    [['b-pan-integral', 90], ['b-huevos-revueltos', 120], ['fr-mango', 150], ['b-pepino', 100]],
    [['do-pan-de-agua', 90], ['b-queso-blanco', 60], ['b-tomate', 100], ['fr-pina', 160]],
  ] },
  { time: '12:30', es: 'Almuerzo', en: 'Lunch', recipes: [
    [['do-arroz-blanco', 180], ['do-habichuelas-rojas', 120], ['b-pechuga-plancha', 140], ['do-ensalada-verde', 150]],
    [['b-arroz-integral', 200], ['b-res-magra', 140], ['b-brocoli', 150], ['b-aceite', 10]],
    [['do-moro-guandules', 200], ['do-pollo-horno', 150], ['b-repollo', 120], ['b-zanahoria', 80]],
    [['b-pasta', 180], ['b-tilapia', 170], ['b-tomate', 150], ['b-aceite', 15]],
    [['do-yuca-hervida', 200], ['b-lomo-cerdo', 150], ['do-berenjena-guisada', 150]],
  ] },
  { time: '16:00', es: 'Merienda', en: 'Snack', recipes: [
    [['b-granola', 35], ['b-yogur-griego', 170], ['fr-lechosa', 130]],
    [['b-almendras', 30], ['fr-mango', 120], ['b-yogur-griego', 150]],
    [['b-mani', 30], ['fr-pina', 160], ['b-yogur-natural', 150]],
  ] },
  { time: '19:30', es: 'Cena', en: 'Dinner', recipes: [
    [['do-batata-hervida', 260], ['b-salmon', 150], ['b-vainitas', 140]],
    [['do-platano-verde-hervido', 200], ['do-pollo-guisado', 160], ['do-ensalada-verde', 150], ['b-aceite', 10]],
    [['b-papa-hervida', 260], ['b-pavo-pechuga', 160], ['b-brocoli', 160], ['b-aceite', 15]],
    [['b-arroz-integral', 180], ['b-lentejas', 150], ['b-huevo-hervido', 100], ['b-zanahoria', 100]],
  ] },
];

const foods = new Map(LOCAL_FOODS.map(food => [food.id, food]));
function mealsFor(index: number, goal: PreviewGoal, locale: Locale): PreviewDay['meals'] {
  const scale = { cut: 0.75, maintain: 1, bulk: 1.25 }[goal];
  return menu.map(slot => {
    const parts = slot.recipes[index % slot.recipes.length].map(([id, quantity], i) => {
      const food = foods.get(id);
      if (!food) throw new Error('Missing preview food: ' + id);
      const grams = Math.round(i === 0 ? quantity * scale : quantity);
      return { label: food.name[locale] + ' (' + grams + ' g)', totals: nutrientsForGrams(food.per100g, grams) };
    });
    const total = sumTotals(parts.map(p => p.totals));
    return {
      name: slot[locale], time: slot.time, detail: parts.map(p => p.label).join(' · '),
      kcal: Math.round(total.kcal), protein: Math.round(total.protein),
      carbs: Math.round(total.carbs), fat: Math.round(total.fat),
    };
  });
}

// Avoid parsing the full supplement catalog on entry. The tests check these labels against it.
// Optional reading prompts only. No supplements are assumed in meal totals.
function reading(goal: PreviewGoal, training: boolean, locale: Locale): PreviewDay['supplements'] {
  const es = locale === 'es';
  if (!training) return [{
    id: 'whey-protein', name: es ? 'Proteína de suero de leche (whey)' : 'Whey protein',
    detail: es ? 'Opcional. Revisa la proteína del menú antes de valorar un suplemento. El suero contiene leche.'
      : 'Optional. Review the protein in the menu before considering a supplement. Whey contains milk.',
  }];
  if (goal === 'bulk') return [{
    id: 'creatine', name: es ? 'Creatina monohidrato' : 'Creatine monohydrate',
    detail: es ? 'Opcional. Antes de añadirla a tu rutina, consulta con un profesional si es adecuada para ti.'
      : 'Optional. Ask a professional whether it suits you before adding it to your routine.',
  }];
  return [{
    id: 'electrolytes', name: es ? 'Electrolitos' : 'Electrolytes',
    detail: es ? 'Opcional. Antes de entrenar, revisa la duración de la sesión y el calor. Consulta si basta con agua.'
      : 'Optional. Before training, consider the session length and heat. Ask whether water alone is enough.',
  }];
}

const sessions = {
  home: {
    lowerA: ['squat', 'glute_bridge', 'elevacion-de-talones-de-pie', 'bicho-muerto'],
    upperA: ['flexiones-rodillas-apoyadas', 'levantamiento-en-w', 'plancha-lateral-corta'],
    lowerB: ['zancada-hacia-atras', 'patada-de-gluteo-en-cuatro', 'paso-lateral-en-semisentadilla', 'plank'],
    upperB: ['pushup', 'superman', 'toques-de-talon'],
  },
  gym: {
    lowerA: ['sentadilla-goblet', 'curl-femoral-sentado', 'pantorrilla-en-maquina-sentado', 'bicho-muerto'],
    upperA: ['press-de-pecho-en-maquina', 'remo-en-maquina-con-apoyo', 'curl-con-mancuernas'],
    lowerB: ['prensa-de-piernas', 'peso-muerto-rumano-con-mancuernas', 'extension-de-rodilla', 'plank'],
    upperB: ['press-de-hombros-en-maquina', 'jalon-al-pecho-en-maquina', 'extension-de-triceps-en-maquina'],
  },
};
const trainingDays = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4] };

/** Day 1 starts a seven-day cycle. Four sessions use an upper/lower split on adjacent days. */
export function preview21(goal: PreviewGoal, daysPerWeek: 2 | 3 | 4, locale: Locale, equipment: 'home' | 'gym' = 'gym'): PreviewDay[] {
  const { lowerA, upperA, lowerB, upperB } = sessions[equipment];
  const schedule = daysPerWeek === 4 ? [lowerA, upperA, lowerB, upperB] : [
    [...lowerA.slice(0, 2), ...upperA.slice(0, 2), lowerA[3]],
    [...lowerB.slice(0, 2), ...upperB.slice(0, 2), lowerB[3]],
  ];
  return Array.from({ length: 21 }, (_, index) => {
    const meals = mealsFor(index, goal, locale);
    const slot = trainingDays[daysPerWeek].indexOf(index % 7);
    const week = Math.floor(index / 7);
    const ids = slot < 0 ? [] : schedule[(week * daysPerWeek + slot) % schedule.length];
    const exercises = ids.map(id => {
      const exercise = ownExercise(id);
      if (!exercise) throw new Error('Missing preview exercise: ' + id);
      const timed = id === 'plank' || id === 'plancha-lateral-corta';
      const reps = timed ? (15 + 5 * week) + ' s' : String(8 + week);
      const side = isPerSide(id) ? (locale === 'es' ? ' por lado' : ' per side') : '';
      return { id, name: exercise.name[locale], sets: (goal === 'bulk' ? '3 × ' : '2 × ') + reps + side };
    });
    return { day: index + 1, macros: sumTotals(meals), meals, supplements: reading(goal, slot >= 0, locale), exercises };
  });
}
