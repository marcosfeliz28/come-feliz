/*
 * The names the app shows for the library's exercises (owner's request, 4 October 2026: Claude takes
 * care of the names). RepDB's Spanish names come in English-style capitals («Prensa de Piernas»), some
 * stay in English («Push-Up») and some carry brand names (TRX, SkiErg). Here they become Spanish
 * sentence case, with the names Spanish-speaking gyms use; loanwords gyms use as they are (curl,
 * press, crunch, hip thrust, face pull) stay. Used by scripts/import-exercises.js.
 */

/** Words that keep their capital inside a name: people, the Smith machine, Pilates, letters and numerals. */
const KEEP = new Set(['Smith', 'Z', 'V', 'T', 'Y', 'I', 'II', 'III', 'Arnold', 'Pallof', 'Zottman', 'Pendlay', 'Spoto', 'Svend', 'Scott', 'Jefferson', 'Pilates']);

/** Whole names, by exercise id: English left in Spanish, brand names, or a clearer gym name. */
const ES = {
  // Push-ups are «flexiones».
  'push-up': 'Flexiones',
  'knee-push-ups': 'Flexiones con rodillas apoyadas',
  'archer-push-ups': 'Flexiones arquero',
  'incline-push-ups': 'Flexiones inclinadas',
  'pseudo-planche-push-ups': 'Flexiones en pseudoplancha',
  'stability-ball-push-up': 'Flexiones con pelota de estabilidad',
  'wall-push-ups': 'Flexiones en la pared',
  // Core.
  crunches: 'Crunch abdominal',
  'reverse-crunches': 'Crunch inverso',
  cocoons: 'Abdominal recogido (cocoon)',
  'dead-bug': 'Bicho muerto (dead bug)',
  'dead-bug-hold': 'Bicho muerto isométrico',
  'mountain-climbers': 'Escaladores (mountain climbers)',
  'flutter-kicks': 'Patadas alternas (flutter kicks)',
  'v-ups': 'Abdominales en V (V-ups)',
  'toes-to-bar': 'Pies a la barra (toes to bar)',
  'dragon-flag': 'Bandera del dragón (dragon flag)',
  'human-flag': 'Bandera humana',
  // Legs.
  'step-ups': 'Subidas al banco (step-up)',
  'hack-squat': 'Sentadilla hack',
  'hack-squat-calf-raise': 'Elevación de talones en máquina hack',
  'rack-pull': 'Peso muerto desde el rack (rack pull)',
  'reverse-nordic-curl': 'Curl nórdico inverso',
  thruster: 'Thruster (sentadilla con press)',
  // Chest and arms.
  'pec-deck': 'Contractora de pecho (pec deck)',
  'skull-crusher': 'Press francés',
  'db-skull-crusher': 'Press francés con mancuernas',
  'kettlebell-skull-crusher': 'Press francés con pesa rusa',
  'drag-curl': 'Curl arrastrado (drag curl)',
  // Olympic lifts: their Spanish names.
  clean: 'Cargada',
  'clean-and-jerk': 'Dos tiempos (cargada y envión)',
  'hang-power-clean': 'Cargada de potencia desde colgado',
  'muscle-snatch': 'Arrancada de fuerza (muscle snatch)',
  'dumbbell-snatch': 'Arrancada con mancuerna',
  'push-jerk': 'Envión de empuje',
  'split-jerk': 'Envión en tijera',
  'double-kettlebell-clean': 'Cargada con dos pesas rusas',
  'double-kettlebell-clean-and-press': 'Cargada y press con dos pesas rusas',
  'double-kettlebell-dead-clean': 'Cargada desde el suelo con dos pesas rusas',
  'double-kettlebell-dead-split-snatch': 'Arrancada en tijera desde el suelo con dos pesas rusas',
  'double-kettlebell-jerk': 'Envión con dos pesas rusas',
  'double-kettlebell-push-press': 'Push press con dos pesas rusas',
  'double-kettlebell-split-jerk': 'Envión en tijera con dos pesas rusas',
  'double-kettlebell-swing-snatch': 'Swing y arrancada con dos pesas rusas',
  // No brand names: suspension straps and the ski machine.
  'ski-erg': 'Máquina de esquí',
  'trx-bicep-curl': 'Curl de bíceps en suspensión',
  'trx-chest-press': 'Press de pecho en suspensión',
  'trx-face-pull': 'Face pull en suspensión',
  'trx-hamstring-curl': 'Curl de isquiotibiales en suspensión',
  'trx-lunge': 'Zancada en suspensión',
  'trx-pistol-squat': 'Sentadilla pistola en suspensión',
  'trx-plank': 'Plancha en suspensión',
  'trx-row': 'Remo en suspensión',
  'trx-side-plank': 'Plancha lateral en suspensión',
  'trx-squat': 'Sentadilla en suspensión',
  'trx-tricep-extension': 'Extensión de tríceps en suspensión',
  'trx-y-fly': 'Aperturas en Y en suspensión',
};

/** English names keep RepDB's style; only the brand names go. */
const EN = {
  'ski-erg': 'Ski Machine',
};

/** «Prensa de Piernas con Kettlebell» → «Prensa de piernas con pesa rusa». */
function spanishName(id, name) {
  if (ES[id]) return ES[id];
  const text = name
    .replace(/\bdoble kettlebell\b/gi, 'dos pesas rusas')
    .replace(/\bkettlebells\b/gi, 'pesas rusas')
    .replace(/\bkettlebell\b/gi, 'pesa rusa')
    .replace(/\bbarra EZ\b/gi, 'barra Z');
  return text
    .split(' ')
    .map((word, i) => {
      if (KEEP.has(word)) return word;
      if (i === 0) return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      return word.toLowerCase();
    })
    .join(' ');
}

function englishName(id, name) {
  if (EN[id]) return EN[id];
  return name.replace(/^TRX /, 'Suspension ');
}

module.exports = { spanishName, englishName, ES_NAMES: ES };
