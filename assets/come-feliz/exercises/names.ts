import type { ExerciseMediaKey } from './index';

export type ExerciseNameLanguage = 'es' | 'en';

export const exerciseNames: Record<ExerciseMediaKey, Record<ExerciseNameLanguage, string>> = {
  "sentadilla": {
    "es": "Sentadilla",
    "en": "Squat"
  },
  "puente-gluteos": {
    "es": "Puente de glúteos",
    "en": "Glute bridge"
  },
  "zancada": {
    "es": "Zancada al frente",
    "en": "Forward lunge"
  },
  "flexiones": {
    "es": "Flexiones",
    "en": "Push-up"
  },
  "flexiones-rodillas": {
    "es": "Flexiones con rodillas apoyadas",
    "en": "Knee push-up"
  },
  "superman": {
    "es": "Superman",
    "en": "Superman"
  },
  "plancha": {
    "es": "Plancha",
    "en": "Forearm plank"
  },
  "saltos-tijera": {
    "es": "Saltos de tijera",
    "en": "Jumping jacks"
  },
  "caminata": {
    "es": "Caminata rápida",
    "en": "Brisk walking"
  },
  "hip-thrust": {
    "es": "Hip thrust en banco con mancuerna",
    "en": "Dumbbell bench hip thrust"
  },
  "puente-una-pierna": {
    "es": "Puente de glúteos a una pierna",
    "en": "Single-leg glute bridge"
  },
  "patada-cuadrupedia": {
    "es": "Patada de glúteo en cuadrupedia",
    "en": "Quadruped bent-knee hip extension"
  },
  "abduccion-cuadrupedia": {
    "es": "Abducción de cadera en cuadrupedia",
    "en": "Fire hydrant"
  },
  "almeja-banda": {
    "es": "Almeja con mini banda",
    "en": "Banded clamshell"
  },
  "caminata-lateral-banda": {
    "es": "Caminata lateral con mini banda",
    "en": "Lateral mini-band walk"
  },
  "sentadilla-sumo-mancuerna": {
    "es": "Sentadilla sumo con mancuerna",
    "en": "Dumbbell sumo squat"
  },
  "sentadilla-bulgara": {
    "es": "Sentadilla búlgara",
    "en": "Bulgarian split squat"
  },
  "zancada-atras": {
    "es": "Zancada hacia atrás",
    "en": "Reverse lunge"
  },
  "peso-muerto-rumano": {
    "es": "Peso muerto rumano con mancuernas",
    "en": "Dumbbell Romanian deadlift"
  },
  "subida-banco": {
    "es": "Subida al banco",
    "en": "Step-up"
  },
  "frog-pump": {
    "es": "Frog pump",
    "en": "Frog pump"
  },
  "sentadilla-goblet": {
    "es": "Sentadilla goblet con mancuerna",
    "en": "Dumbbell goblet squat"
  },
  "sentadilla-frontal-mancuernas": {
    "es": "Sentadilla frontal con dos mancuernas",
    "en": "Double-dumbbell front squat"
  },
  "zancada-lateral-mancuernas": {
    "es": "Zancada lateral con mancuernas",
    "en": "Dumbbell lateral lunge"
  },
  "press-pecho-mancuernas": {
    "es": "Press de pecho con mancuernas en banco plano",
    "en": "Flat-bench dumbbell chest press"
  },
  "press-inclinado-mancuernas": {
    "es": "Press inclinado con mancuernas",
    "en": "Incline dumbbell chest press"
  },
  "curl-martillo": {
    "es": "Curl martillo con mancuernas",
    "en": "Dumbbell hammer curl"
  },
  "remo-unilateral-banco": {
    "es": "Remo unilateral con mancuerna y apoyo en banco",
    "en": "Bench-supported single-arm dumbbell row"
  },
  "peso-muerto-unilateral": {
    "es": "Peso muerto rumano a una pierna con mancuerna",
    "en": "Single-leg dumbbell Romanian deadlift"
  },
  "encogimiento-mancuernas": {
    "es": "Encogimiento de hombros con mancuernas",
    "en": "Dumbbell shrug"
  },
  "extension-triceps-sobre-cabeza": {
    "es": "Extensión de tríceps sobre la cabeza con mancuerna",
    "en": "Overhead dumbbell triceps extension"
  },
  "patada-triceps": {
    "es": "Patada de tríceps con mancuerna",
    "en": "Dumbbell triceps kickback"
  },
  "elevacion-diagonal": {
    "es": "Elevación diagonal con mancuerna",
    "en": "Dumbbell diagonal raise"
  },
  "elevacion-frontal": {
    "es": "Elevación frontal con mancuernas",
    "en": "Dumbbell front raise"
  },
  "apertura-inversa-banco": {
    "es": "Apertura inversa con mancuernas en banco inclinado",
    "en": "Incline-bench dumbbell reverse fly"
  },
  "curl-biceps-sentado": {
    "es": "Curl de bíceps sentado con mancuernas",
    "en": "Seated dumbbell biceps curl"
  },
  "elevacion-lateral": {
    "es": "Elevación lateral con mancuernas",
    "en": "Dumbbell lateral raise"
  },
  "flexion-munecas": {
    "es": "Flexión de muñecas con mancuernas",
    "en": "Dumbbell wrist curl"
  },
  "extension-munecas": {
    "es": "Extensión de muñecas con mancuernas",
    "en": "Dumbbell wrist extension"
  },
  "bird-dog": {
    "es": "Bird dog: brazo y pierna contrarios",
    "en": "Bird dog: opposite arm and leg"
  },
  "flexiones-pared": {
    "es": "Flexiones en pared",
    "en": "Wall push-up"
  },
  "postura-nino": {
    "es": "Postura del niño",
    "en": "Child’s pose"
  },
  "elevacion-contralateral-prono": {
    "es": "Elevación contralateral de brazo y pierna en el suelo",
    "en": "Prone contralateral arm and leg raise"
  },
  "crunch": {
    "es": "Crunch abdominal",
    "en": "Abdominal crunch"
  },
  "crunch-inverso": {
    "es": "Crunch abdominal inverso",
    "en": "Reverse crunch"
  },
  "plancha-lateral-rodillas": {
    "es": "Plancha lateral con rodillas apoyadas",
    "en": "Knee-supported side plank"
  },
  "plancha-lateral-piernas": {
    "es": "Plancha lateral con piernas extendidas",
    "en": "Straight-leg side plank"
  },
  "elevacion-talones-pared": {
    "es": "Elevación de talones con apoyo en pared",
    "en": "Wall-supported calf raise"
  },
  "estiramiento-pantorrilla": {
    "es": "Estiramiento de pantorrilla en pared",
    "en": "Wall calf stretch"
  },
  "estiramiento-pecho": {
    "es": "Estiramiento de pecho de pie",
    "en": "Standing chest stretch"
  },
  "estiramiento-flexor-cadera-zancada": {
    "es": "Estiramiento de flexor de cadera en zancada",
    "en": "Standing lunge hip flexor stretch"
  },
  "estiramiento-cadera-90-banco": {
    "es": "Estiramiento de rotadores de cadera con apoyo en banco",
    "en": "Supine hip rotator stretch with bench support"
  },
  "estiramiento-triceps": {
    "es": "Estiramiento de tríceps sobre la cabeza",
    "en": "Overhead triceps stretch"
  },
  "estiramiento-mariposa": {
    "es": "Estiramiento de mariposa sentado",
    "en": "Seated butterfly stretch"
  },
  "perro-boca-abajo": {
    "es": "Perro boca abajo",
    "en": "Downward-facing dog"
  },
  "extension-rodilla-sentado": {
    "es": "Extensión de rodilla sentado sin peso",
    "en": "Unweighted seated knee extension"
  },
  "plancha-alta-rotacion": {
    "es": "Plancha alta con rotación torácica",
    "en": "High plank with thoracic rotation"
  },
  "movilidad-tobillo-pared": {
    "es": "Movilidad de tobillo con apoyo en pared y giro de cadera",
    "en": "Wall-supported ankle mobility with hip rotation"
  },
  "equilibrio-una-pierna": {
    "es": "Equilibrio sobre una pierna",
    "en": "Single-leg balance"
  },
  "marcha-sentado": {
    "es": "Marcha sentado con rodilla flexionada",
    "en": "Seated bent-knee march"
  },
  "estiramiento-biceps-sentado": {
    "es": "Estiramiento de bíceps sentado",
    "en": "Seated biceps stretch"
  }
};

export function getExerciseName(key: ExerciseMediaKey, language: ExerciseNameLanguage): string {
  return exerciseNames[key][language];
}
