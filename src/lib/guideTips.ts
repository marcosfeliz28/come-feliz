import type { GuideGoal } from './plans';
import type { LocalizedText } from './types';

/*
 * The daily tip of each day of the 28-day challenge (owner request, 8 Dec 2026): one short message per day, in Spanish and
 * English, shown at the top of the day and sent as a local notification at 8:00 (src/lib/retoTips.ts). These are the
 * EXAMPLE's tips: they match the example's meals and routine day by day (guideExample.ts) and are pending Marcos's review
 * (docs/RETOS-CONSEJOS-DIARIOS-PARA-REVISAR.md). A challenge Marcos publishes brings its own (or none).
 *
 * Rules (owner): at most EXAMPLE_TIP_CHARS characters, warm and practical; no medical claims, nothing «garantizado», no
 * promised results, no extreme dieting, never skip meals nor train through pain. A test checks the length and the words.
 */

/** A tip as the template carries it: both languages. */
export type DayTip = LocalizedText;

/** Longest tip a published challenge may carry (server and app check it). */
export const TIP_MAX_CHARS = 160;
/** Longest tip of the example (shorter, so it fits a notification without being cut). */
export const EXAMPLE_TIP_CHARS = 140;

const CUT: DayTip[] = [
  // Week 1
  {
    es: '¡Arrancamos! Hoy hay proteína en cada comida: huevo, pollo, yogur y tilapia. En la sentadilla, pecho arriba y peso en los talones.',
    en: 'Day one! Protein at every meal today: eggs, chicken, yogurt and tilapia. On squats, chest up and weight in your heels.',
  },
  {
    es: 'Lleva una botella de agua y ve tomando durante el día. En las flexiones, cuerpo recto; si cuesta, apoya las rodillas.',
    en: "Keep a water bottle with you and sip through the day. On push-ups keep your body straight; knees down is fine if it's hard.",
  },
  {
    es: 'Hoy la cena es atún con lentejas: rápida y con buena proteína. En el puente de glúteos, aprieta arriba un segundo antes de bajar.',
    en: "Tonight's dinner is tuna with lentils: quick and full of protein. On glute bridges, squeeze at the top for a second, then lower.",
  },
  {
    es: 'Cocina pollo y arroz para dos o tres días de una vez: con la comida lista, cumplir es más fácil. En la zancada, rodilla sobre el tobillo.',
    en: 'Cook chicken and rice for two or three days at once: with food ready, sticking to it is easier. On lunges, knee over ankle.',
  },
  {
    es: 'Duerme de 7 a 9 horas si puedes: el descanso te ayuda a recuperarte y a tener energía. En el superman, sube despacio, sin tirones.',
    en: 'Aim for 7 to 9 hours of sleep: rest helps you recover and gives you energy. On supermans, lift slowly, no jerking.',
  },
  {
    es: 'La merienda de leche con guineo te da energía para entrenar. En los saltos de tijera, aterriza suave; sin salto también vale.',
    en: 'The milk and banana snack gives you energy to train. On jumping jacks, land softly; the no-jump version counts too.',
  },
  {
    es: '¡Primera semana completa! Hoy toca caminar 25 minutos a paso rápido. Celebra lo que lograste, aunque no haya sido perfecto.',
    en: "First week done! Today is a 25-minute brisk walk. Celebrate what you did, even if it wasn't perfect.",
  },
  // Week 2
  {
    es: 'Semana 2: la constancia vale más que la perfección. En la plancha, abdomen apretado y respira con calma, sin aguantar el aire.',
    en: "Week 2: consistency beats perfection. In the plank, brace your stomach and breathe calmly; don't hold your breath.",
  },
  {
    es: 'Sirve primero la proteína y los vegetales en el plato. En la sentadilla de hoy (15 repeticiones), baja controlado y sube con fuerza.',
    en: "Fill your plate with protein and vegetables first. On today's squats (15 reps), lower with control and drive up strong.",
  },
  {
    es: 'Toma un vaso de agua con cada comida: es una forma fácil de llegar a tu meta. Si sientes dolor en algún ejercicio, para.',
    en: "Drink a glass of water with each meal: it's an easy way to reach your goal. If any exercise hurts, stop.",
  },
  {
    es: 'Las almendras de la merienda van medidas: 20 g son un puñito. En las flexiones, baja el pecho, no solo la cabeza.',
    en: 'The snack almonds are measured: 20 g is a small handful. On push-ups, lower your chest, not just your head.',
  },
  {
    es: 'Si comes fuera, busca una proteína a la plancha y vegetales. En los saltos, lleva un ritmo que puedas sostener los 30 segundos.',
    en: 'Eating out? Look for a grilled protein and vegetables. On jumping jacks, keep a pace you can hold for the full 30 seconds.',
  },
  {
    es: 'Anota en la app lo que comes, aunque no sea igual al plan. En el puente, empuja con los talones y no arquees la espalda.',
    en: "Log what you eat in the app, even if it differs from the plan. On bridges, push through your heels and don't arch your back.",
  },
  {
    es: '¡Dos semanas! Camina tus 25 minutos y aprovecha el día para preparar la comida de los próximos días.',
    en: 'Two weeks in! Take your 25-minute walk and use the day to prep food for the next few days.',
  },
  // Week 3
  {
    es: 'Semana 3: el hábito ya va andando. Hoy hay pasta con pavo: mira la porción en la app y sirve lo que dice el plan.',
    en: 'Week 3: the habit is rolling. Turkey and pasta today: check the portion in the app and serve what the plan says.',
  },
  {
    es: 'Antes de dormir, deja listo el desayuno: avena y huevos hervidos. En la zancada, torso derecho y paso largo.',
    en: 'Before bed, get breakfast ready: oats and boiled eggs. On lunges, keep your torso upright and take a long step.',
  },
  {
    es: 'Si te da hambre antes de la merienda, adelántala un poco: no hace falta pasar hambre. En el superman, mira al suelo para cuidar el cuello.',
    en: 'Hungry before your snack? Have it a little earlier: no need to go hungry. On supermans, look at the floor to protect your neck.',
  },
  {
    es: 'Las lentejas aportan proteína y fibra, buena pareja del atún. En las flexiones, 8 bien hechas valen más que muchas a la carrera.',
    en: "Lentils add protein and fiber, a great match for tuna. On today's 8 push-ups, good form beats speed.",
  },
  {
    es: 'El aguacate del almuerzo es grasa buena: respeta los 40 g. En la plancha, cadera alineada, ni muy arriba ni caída.',
    en: 'The avocado at lunch is a healthy fat: stick to the 40 g. In the plank, hips in line, not too high and not sagging.',
  },
  {
    es: 'Comer despacio te ayuda a notar cuando ya estás satisfecho. Suelta el celular en la mesa y disfruta tu salmón.',
    en: "Eating slowly helps you notice when you're full. Put the phone down at the table and enjoy your salmon.",
  },
  {
    es: '¡Tres semanas! Camina 25 minutos. La semana que viene el entrenamiento sube un poco: descansa bien esta noche.',
    en: 'Three weeks! Walk 25 minutes. Next week training steps up a little, so get good rest tonight.',
  },
  // Week 4
  {
    es: 'Semana 4: una serie más en sentadilla y puente. Hoy almuerzas arroz, habichuelas y pollo, bien dominicano. ¡Dale!',
    en: "Week 4: one more set of squats and bridges. Today's lunch is rice, red beans and chicken, Dominican style. Let's go!",
  },
  {
    es: 'Hoy la yuca acompaña la res: mide los 120 g. La plancha sube a 40 segundos; si hace falta, apoya las rodillas un momento.',
    en: 'Yuca goes with the beef today: weigh the 120 g. Planks go up to 40 seconds; drop your knees for a moment if you need to.',
  },
  {
    es: 'Cinco series de saltos hoy: toma agua entre series. La merienda de leche con almendras te da proteína en la tarde.',
    en: 'Five sets of jumping jacks today: sip water between sets. The milk and almond snack brings protein in the afternoon.',
  },
  {
    es: 'La auyama y la batata le dan color y fibra al almuerzo. En la zancada (12 por lado), baja controlado y sin apuro.',
    en: 'Squash and sweet potato add color and fiber to lunch. On lunges (12 per side), lower with control, no rush.',
  },
  {
    es: 'Desayuno con claras y queso blanco: proteína desde temprano. En el superman (15), sube brazos y piernas a la vez y aguanta 2 segundos.',
    en: 'Egg whites and white cheese for breakfast: protein early on. On supermans (15), lift arms and legs together and hold 2 seconds.',
  },
  {
    es: 'Penúltimo día: mira cuánto has avanzado desde el día 1. Hoy hay plátano maduro en el almuerzo, ¡a disfrutarlo!',
    en: "Second-to-last day: look how far you've come since day 1. Ripe plantain at lunch today, enjoy it!",
  },
  {
    es: '¡Día 28, lo lograste! Camina tus 30 minutos y celebra. Mira tu resumen en la app y escoge qué hábitos te quedas.',
    en: "Day 28, you made it! Walk your 30 minutes and celebrate. Check your summary in the app and pick the habits you'll keep.",
  },
];

const BULK: DayTip[] = [
  // Week 1
  {
    es: '¡Arranca tu Aumento! Hoy comes un poco más de lo mismo, con proteína en cada comida. En la sentadilla, pecho arriba y talones firmes.',
    en: 'Your bulk starts today! You eat a bit more of the same, with protein at every meal. On squats, chest up and heels down.',
  },
  {
    es: 'Si te cuesta terminar la comida, reparte el plato en dos ratos. En las flexiones, cuerpo recto; con las rodillas también vale.',
    en: 'If finishing a meal is hard, split the plate into two sittings. On push-ups keep your body straight; knees down counts too.',
  },
  {
    es: 'El pan con mantequilla de maní de la merienda suma energía fácil. En el puente, aprieta los glúteos arriba un segundo.',
    en: 'The bread with peanut butter at snack time adds easy energy. On bridges, squeeze your glutes at the top for a second.',
  },
  {
    es: 'Prepara pollo, arroz y batata para varios días: con la comida lista no se te queda ninguna. En la zancada, rodilla sobre el tobillo.',
    en: 'Prep chicken, rice and sweet potato for a few days so no meal gets missed. On lunges, keep your knee over your ankle.',
  },
  {
    es: 'Duerme de 7 a 9 horas si puedes: descansando es cuando te recuperas del entrenamiento. En el superman, sube sin tirones.',
    en: 'Aim for 7 to 9 hours of sleep: rest is when you recover from training. On supermans, lift without jerking.',
  },
  {
    es: 'La leche con guineo es una buena merienda antes o después de entrenar. En los saltos, aterriza suave sobre la punta de los pies.',
    en: 'Milk with banana is a good snack before or after training. On jumping jacks, land softly on the balls of your feet.',
  },
  {
    es: '¡Primera semana! Camina 25 minutos a paso rápido y come tus cuatro comidas, aunque sea un día suave.',
    en: 'First week done! Walk 25 minutes at a brisk pace and still eat all four meals, even on an easy day.',
  },
  // Week 2
  {
    es: 'Semana 2: lo que suma es repetir el plan día tras día. En la plancha, aprieta el abdomen y respira normal.',
    en: 'Week 2: what adds up is repeating the plan day after day. In the plank, brace your stomach and breathe normally.',
  },
  {
    es: 'Si sales, lleva la merienda: pan, mantequilla de maní y guineo viajan bien. En la sentadilla de 15, baja controlado.',
    en: 'Going out? Take your snack: bread, peanut butter and banana travel well. On the 15-rep squats, lower with control.',
  },
  {
    es: 'Toma agua durante el día, sobre todo si sudas mucho entrenando. Si sientes dolor en un ejercicio, para y descansa.',
    en: 'Drink water through the day, especially if you sweat a lot training. If an exercise hurts, stop and rest.',
  },
  {
    es: 'Pésate una vez por semana, a la misma hora, y anótalo en la app. En las flexiones, baja el pecho, no la cabeza.',
    en: 'Weigh in once a week at the same time and log it in the app. On push-ups, lower your chest, not your head.',
  },
  {
    es: 'Si comes fuera, pide una proteína y un acompañante como arroz o papa. En los saltos, ritmo constante los 30 segundos.',
    en: 'Eating out? Order a protein plus a side like rice or potato. On jumping jacks, keep a steady pace for 30 seconds.',
  },
  {
    es: 'Anota en la app lo que comes: así ves si llegas a lo del plan. En el puente, empuja con los talones sin arquear la espalda.',
    en: 'Log what you eat in the app so you can see if you reach the plan. On bridges, push through your heels without arching.',
  },
  {
    es: '¡Dos semanas! Camina 25 minutos y aprovecha el día para cocinar y dejar porciones listas en la nevera.',
    en: 'Two weeks in! Walk 25 minutes and use the day to cook and leave portions ready in the fridge.',
  },
  // Week 3
  {
    es: 'Semana 3: vas muy bien. Hoy hay pasta con pavo; si te llenas, guarda una parte para un rato después.',
    en: "Week 3: you're doing great. Turkey and pasta today; if you get full, save some for a little later.",
  },
  {
    es: 'Deja el desayuno listo la noche anterior: avena y huevos hervidos. En la zancada, torso derecho y paso largo.',
    en: 'Get breakfast ready the night before: oats and boiled eggs. On lunges, torso upright and a long step.',
  },
  {
    es: 'Entrena con calma y buena técnica: más rápido no es mejor. En el superman, mira al suelo para cuidar el cuello.',
    en: "Train calmly with good form: faster isn't better. On supermans, look at the floor to protect your neck.",
  },
  {
    es: 'Atún con lentejas en la cena: proteína y fibra en un plato. En las flexiones, pocas y bien hechas valen más que muchas a la carrera.',
    en: 'Tuna and lentils for dinner: protein and fiber on one plate. On push-ups, a few good ones beat many rushed ones.',
  },
  {
    es: 'El aguacate y la mantequilla de maní son grasas buenas que suman energía. En la plancha, cadera alineada con los hombros.',
    en: 'Avocado and peanut butter are healthy fats that add energy. In the plank, keep your hips in line with your shoulders.',
  },
  {
    es: 'Si tienes poco apetito, empieza por la proteína y sigue con el resto sin prisa. Disfruta tu salmón con arroz.',
    en: 'Low appetite? Start with the protein and finish the rest without rushing. Enjoy your salmon and rice.',
  },
  {
    es: '¡Tres semanas! Camina 25 minutos y descansa bien: la semana que viene suben un poco el entrenamiento y la comida.',
    en: 'Three weeks! Walk 25 minutes and rest well: next week training and food step up a little.',
  },
  // Week 4
  {
    es: 'Semana 4: guineo extra en el desayuno y una serie más en sentadilla y puente. Arroz, habichuelas y pollo, ¡bien criollo!',
    en: 'Week 4: an extra banana at breakfast and one more set of squats and bridges. Rice, beans and chicken, Dominican style!',
  },
  {
    es: 'Yuca con res en el almuerzo: buena energía para entrenar. La plancha sube a 40 segundos; apoya las rodillas si hace falta.',
    en: 'Yuca with beef at lunch: good fuel for training. Planks go up to 40 seconds; drop to your knees if you need to.',
  },
  {
    es: 'Hoy son cinco series de saltos: toma agua entre series. Tu merienda con leche te ayuda a recuperarte.',
    en: 'Five sets of jumping jacks today: sip water between sets. Your milk snack helps you recover.',
  },
  {
    es: 'Batata y auyama en el almuerzo: color, fibra y energía. En la zancada (12 por lado), baja controlado y sin apuro.',
    en: 'Sweet potato and squash at lunch: color, fiber and energy. On lunges (12 per side), lower with control, no rush.',
  },
  {
    es: 'Claras y queso blanco en el desayuno: proteína desde temprano. En el superman (15), aguanta 2 segundos arriba.',
    en: 'Egg whites and white cheese at breakfast: protein early on. On supermans (15), hold 2 seconds at the top.',
  },
  {
    es: 'Penúltimo día: compara cómo te sientes hoy con el día 1. Plátano maduro en el almuerzo, ¡disfrútalo!',
    en: 'Second-to-last day: compare how you feel today with day 1. Ripe plantain at lunch, enjoy it!',
  },
  {
    es: '¡Día 28, lo lograste! Camina 30 minutos y celebra. Revisa tu resumen en la app y decide cómo seguir.',
    en: 'Day 28, you made it! Walk 30 minutes and celebrate. Check your summary in the app and decide how to keep going.',
  },
];

/** The example's tip for `day` (1 to 28) of each challenge. */
export const EXAMPLE_TIPS: Readonly<Record<GuideGoal, readonly DayTip[]>> = { cut: CUT, bulk: BULK };

/** A tip as published: both languages, trimmed, each at most TIP_MAX_CHARS; undefined when absent or both empty. */
export function parseDayTip(raw: unknown): DayTip | undefined | null {
  if (raw === undefined) return undefined;
  if (!raw || typeof raw !== 'object') return null;
  const t = raw as Record<string, unknown>;
  if (typeof t.es !== 'string' || typeof t.en !== 'string') return null;
  const es = t.es.trim();
  const en = t.en.trim();
  if (es.length > TIP_MAX_CHARS || en.length > TIP_MAX_CHARS) return null;
  if (!es && !en) return undefined;
  return { es, en };
}

/** The tip in `locale`, falling back to the other language when that one is empty. */
export const tipText = (tip: DayTip | undefined, locale: 'es' | 'en'): string => (tip ? tip[locale] || tip[locale === 'es' ? 'en' : 'es'] : '');
