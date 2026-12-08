import type { PlanContent } from '../lib/planContent';

/*
 * The store-review demo plan (decision of 8 Dec 2026, L2-27; docs/REVISION_TIENDAS_DEMO.md). The server gives a plan bought
 * in the store SANDBOX the template REVIEW_DEMO_TEMPLATE, delivered at once, only while REVIEW_DEMO_ENABLED is on
 * (server/src/lib/planStore.ts ensureServices); a production purchase never gets it. «Mi plan» then shows this sample, always
 * under the label «Plan de demostración». It is the same short sample for everyone: no coach prepared it and it uses no
 * health answers or personal data. Plain foods and bodyweight exercises, no amounts tied to a person.
 */

/** The `template` the server puts on a sandbox plan delivered as the store-review demo (server/src/lib/plans.ts). */
export const REVIEW_DEMO_TEMPLATE = 'review_demo';

export function isReviewDemo(template: string | null | undefined): boolean {
  return template === REVIEW_DEMO_TEMPLATE;
}

const ES: PlanContent = {
  v: 2,
  kind: 'full',
  title: 'Plan de demostración',
  notes: 'Muestra de cómo se ve un plan entregado. No está hecho para ti.',
  weeks: 4,
  days: [
    {
      label: 'Día 1',
      meals: [
        { name: 'Desayuno', items: [{ food: 'Mangú', amount: '1 taza' }, { food: 'Huevo revuelto', amount: '2 unidades' }] },
        { name: 'Almuerzo', items: [{ food: 'Arroz blanco', amount: '1 taza' }, { food: 'Habichuelas guisadas', amount: '½ taza' }, { food: 'Pechuga de pollo a la plancha', amount: '1 porción' }, { food: 'Ensalada verde', amount: 'al gusto' }] },
        { name: 'Cena', items: [{ food: 'Yuca hervida', amount: '1 taza' }, { food: 'Pescado al horno', amount: '1 porción' }] },
      ],
      exercises: [
        { name: 'Sentadilla', sets: '3', reps: '12', rest: '60 s' },
        { name: 'Flexiones con rodillas apoyadas', sets: '3', reps: '10', rest: '60 s' },
        { name: 'Plancha', sets: '3', reps: '30 s', rest: '45 s' },
      ],
    },
    {
      label: 'Día 2',
      meals: [
        { name: 'Desayuno', items: [{ food: 'Avena cocida', amount: '1 taza' }, { food: 'Guineo', amount: '1 unidad' }] },
        { name: 'Almuerzo', items: [{ food: 'Moro de guandules', amount: '1 taza' }, { food: 'Carne de res guisada', amount: '1 porción' }] },
        { name: 'Cena', items: [{ food: 'Batata asada', amount: '1 unidad' }, { food: 'Queso blanco', amount: '1 lonja' }] },
      ],
      exercises: [{ name: 'Caminata', sets: '1', reps: '30 min' }],
      note: 'Día de descanso activo.',
    },
  ],
};

const EN: PlanContent = {
  v: 2,
  kind: 'full',
  title: 'Demo plan',
  notes: 'A sample of how a delivered plan looks. It is not made for you.',
  weeks: 4,
  days: [
    {
      label: 'Day 1',
      meals: [
        { name: 'Breakfast', items: [{ food: 'Mangú (mashed plantain)', amount: '1 cup' }, { food: 'Scrambled eggs', amount: '2' }] },
        { name: 'Lunch', items: [{ food: 'White rice', amount: '1 cup' }, { food: 'Stewed beans', amount: '½ cup' }, { food: 'Grilled chicken breast', amount: '1 serving' }, { food: 'Green salad', amount: 'to taste' }] },
        { name: 'Dinner', items: [{ food: 'Boiled cassava', amount: '1 cup' }, { food: 'Baked fish', amount: '1 serving' }] },
      ],
      exercises: [
        { name: 'Squat', sets: '3', reps: '12', rest: '60 s' },
        { name: 'Knee push-ups', sets: '3', reps: '10', rest: '60 s' },
        { name: 'Plank', sets: '3', reps: '30 s', rest: '45 s' },
      ],
    },
    {
      label: 'Day 2',
      meals: [
        { name: 'Breakfast', items: [{ food: 'Cooked oats', amount: '1 cup' }, { food: 'Banana', amount: '1' }] },
        { name: 'Lunch', items: [{ food: 'Rice with pigeon peas', amount: '1 cup' }, { food: 'Stewed beef', amount: '1 serving' }] },
        { name: 'Dinner', items: [{ food: 'Baked sweet potato', amount: '1' }, { food: 'White cheese', amount: '1 slice' }] },
      ],
      exercises: [{ name: 'Walking', sets: '1', reps: '30 min' }],
      note: 'Active rest day.',
    },
  ],
};

/** The demo plan in the app's language. */
export function reviewDemoPlan(locale: string): PlanContent {
  return locale.startsWith('en') ? EN : ES;
}
