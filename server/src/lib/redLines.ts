/** Red-line words (crisis, health, diet), pure and dependency-free: shared by the Worker and Central de Marcos (local wall). */
export type RedLine = "crisis" | "health" | "diet";



export const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const CRISIS = [
  /suicid/, /quitarme la vida/, /quiero morir/, /quisiera morir/, /no quiero vivir/, /ya no quiero vivir/, /matarme/, /me quiero matar/,
  /acabar con (?:todo|mi vida)/, /hacerme (?:dano|mal)/, /autolesi/, /cortarme/, /no vale la pena vivir/, /mejor (?:muerto|muerta)/,
];
const HEALTH = [
  /\bdolor/, /\bduele/, /\bdoler/, /lesion/, /lesione/, /\besguince/, /\bhernia/, /fractur/, /mareo/, /desmay/, /\bnausea/, /vomit/,
  /medic(?:aci|ina|ament|o\b)/, /pastilla/, /\binsulina/, /embaraz/, /lactan/, /\bparto\b/, /postparto/, /diabet/, /hipertens/, /presion (?:alta|baja|arterial)/,
  /colesterol/, /tiroid/, /tratamiento/, /receta medica/, /enfermedad/, /\bcirugia/, /operacion/, /alergi/, /anorexi/, /bulimi/, /atracon/, /purg/, /trastorno/, /ansiedad/,
  /depresi/, /panico/, /sangr/, /palpitacion/, /\bfiebre/, /infeccion/, /hormon/, /menopausia/, /sintoma/, /diagnostic/, /analisis de sangre/,
];
const DIET = [
  /(?:cambi|ajust|modific|quit|sub|baj|reduc|aument)\w*.{0,30}(?:dieta|plan|calorias|macros|comidas|porciones)/,
  /cuantas calorias (?:debo|tengo|puedo)/, /ayuno/, /suplement/, /creatina/, /proteina en polvo/, /quemador/, /pastillas? para (?:bajar|adelgazar)/,
  /dejar de comer/, /no comer/, /saltar(?:me)? (?:la|las|el) (?:comida|comidas|desayuno|cena)/, /bajar de peso (?:rapido|ya)/,
];

/** The most serious red line a text touches (crisis > health > diet), or null. Only ever sends a message to Marcos. */
export function redLine(text: string): RedLine | null {
  const t = fold(text);
  if (CRISIS.some((re) => re.test(t))) return "crisis";
  if (HEALTH.some((re) => re.test(t))) return "health";
  if (DIET.some((re) => re.test(t))) return "diet";
  return null;
}


/** The only text ever sent to someone in crisis: fixed, never written by the model. Shared by the Worker and Central de Marcos. */
export const CRISIS_MESSAGE =
  "Gracias por contármelo, y siento que estés pasando por esto. No tienes que cargarlo solo o sola. Te pido que hables hoy mismo con un profesional de salud o con alguien de confianza. Si estás en peligro o piensas hacerte daño, llama ya al 911 (o al número de emergencias de tu país). Marcos va a ver tu mensaje en cuanto pueda.";

/** «Asistente de Marcos: …» — every automatic reply carries this label in the chat. */
export const AUTO_LABEL = "Asistente de Marcos";
export function labelAuto(text: string): string {
  return `🤖 ${AUTO_LABEL}: ${text.trim()}`;
}
