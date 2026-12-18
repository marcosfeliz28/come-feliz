import type { MacroTotals } from './types';

/** Translation strings loaded only with the sample plan. */
export function preview21Copy(en: boolean) {
  const dayLabel = (day: number) => en ? `Day ${day} of 21` : `Día ${day} de 21`;
  const nutrition = ({ kcal, protein, carbs, fat }: MacroTotals) => en
    ? `${kcal} kcal · ${protein} g protein · ${carbs} g carbs · ${fat} g fat`
    : `${kcal} kcal · ${protein} g de proteína · ${carbs} g de carbohidratos · ${fat} g de grasa`;
  return {
    alias: en ? 'Name on the image (optional)' : 'Nombre en la imagen (opcional)',
    sampleName: 'Alex',
    menu: (name: string) => en ? 'Meals for ' + name : 'Menú de ' + name,
    daily: en ? 'Day total' : 'Total del día',
    download: en ? 'Download my meal plan' : 'Descargar mi dieta',
    downloadHint: en ? 'Save this day as a PNG. The name appears in the image only. Day 1 is the day you opened this example.'
      : 'Guarda este día en PNG. El nombre solo aparece en la imagen. El día 1 es la fecha en que abriste el ejemplo.',
    saved: en ? 'Image saved in the selected folder.' : 'Imagen guardada en la carpeta elegida.',
    cancelled: en ? 'Cancelled. No image saved.' : 'Cancelado. No se guardó la imagen.',
    exportError: en ? 'Could not save the image. Try again.' : 'No se pudo guardar la imagen. Vuelve a intentarlo.',
    dayLabel,
    nutrition,
    names: en ? { cut: 'Lose weight', bulk: 'Gain weight', maintain: 'Maintain weight' } : { cut: 'Bajar', bulk: 'Subir', maintain: 'Mantener' },
    labels: en ? { diet: 'Meals', protocol: 'Supplement protocol', routine: 'Workout' } : { diet: 'Dieta', protocol: 'Protocolo de suplementos', routine: 'Rutina' },
    location: en ? { home: 'Home without equipment', gym: 'Gym' } : { home: 'Casa sin equipo', gym: 'Gimnasio' },
    badge: en ? 'Example · No charge' : 'Ejemplo · Sin cobro',
    start: en ? 'Your plan starts here' : 'Tu plan empieza',
    intro: en ? 'Explore the first three weeks of a sample plan after a simulated purchase.' : 'Explora las primeras tres semanas de un plan de ejemplo después de una compra simulada.',
    privacy: en ? 'Use fictional answers. They disappear when you leave this example. Your diary and goals stay the same.' : 'Usa respuestas ficticias. Se borran al salir del ejemplo. Tu diario y tus metas se mantienen igual.',
    begin: en ? 'Start questionnaire' : 'Empezar cuestionario',
    questionnaire: en ? 'Your training week' : 'Tu semana de entrenamiento',
    frequency: en ? 'How many days can you train?' : '¿Cuántos días puedes entrenar?',
    place: en ? 'Where do you train?' : '¿Dónde entrenas?',
    pickGoal: en ? 'Choose a goal' : 'Elegir meta',
    goal: en ? 'Your goal' : 'Tu meta',
    goalHint: en ? 'Choose a sample profile for meals and daily targets.' : 'Elige un perfil de ejemplo para las comidas y las metas diarias.',
    view: en ? 'View 21 days' : 'Ver los 21 días',
    daysPerWeek: en ? 'days a week' : 'días por semana',
    disclaimer: en ? 'Illustrative values only. These are not personal recommendations.' : 'Son valores de ejemplo. No son recomendaciones personales.',
    optional: en ? 'Optional reading. This example does not prescribe supplements.' : 'Lectura opcional. Este ejemplo no indica tomar suplementos.',
    sheet: en ? 'Open fact sheet' : 'Abrir ficha',
    rest: en ? 'Rest day' : 'Día de descanso',
    technique: en ? 'View technique' : 'Ver técnica',
    edit: en ? 'Change answers' : 'Cambiar respuestas',
    exit: en ? 'Exit example' : 'Salir del ejemplo',
    count: (n: number) => en ? `${n} days` : `${n} días`,
    week: (week: number) => en ? `Week ${week}` : `Semana ${week}`,
    targets: (day: number) => en ? `Targets for day ${day}` : `Metas del día ${day}`,
    fact: (name: string) => en ? `Open fact sheet for ${name}` : `Abrir ficha de ${name}`,
    exercise: (name: string) => en ? `View technique for ${name}` : `Ver técnica de ${name}`,
  };
}
