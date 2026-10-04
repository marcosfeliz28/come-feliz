// Copiar esta carpeta dentro de assets/ de la app.
// Claves de medios: vincular expresamente con los IDs existentes del plan.
export type ExerciseCharacter = "mujer" | "marcos";
export type ExerciseMediaKey = "sentadilla" | "puente-gluteos" | "zancada" | "flexiones" | "flexiones-rodillas" | "superman" | "plancha" | "saltos-tijera" | "caminata";
export type ExerciseMedia = { video: number; poster: number };
export const exerciseMedia: Record<ExerciseMediaKey, Record<ExerciseCharacter, ExerciseMedia>> = {
  "sentadilla": {
    mujer: { video: require("./videos/01-sentadilla-mujer.mp4"), poster: require("./posters/01-sentadilla-mujer.jpg") },
    marcos: { video: require("./videos/01-sentadilla-marcos.mp4"), poster: require("./posters/01-sentadilla-marcos.jpg") },
  },
  "puente-gluteos": {
    mujer: { video: require("./videos/02-puente-gluteos-mujer.mp4"), poster: require("./posters/02-puente-gluteos-mujer.jpg") },
    marcos: { video: require("./videos/02-puente-gluteos-marcos.mp4"), poster: require("./posters/02-puente-gluteos-marcos.jpg") },
  },
  "zancada": {
    mujer: { video: require("./videos/03-zancada-mujer.mp4"), poster: require("./posters/03-zancada-mujer.jpg") },
    marcos: { video: require("./videos/03-zancada-marcos.mp4"), poster: require("./posters/03-zancada-marcos.jpg") },
  },
  "flexiones": {
    mujer: { video: require("./videos/04-flexiones-mujer.mp4"), poster: require("./posters/04-flexiones-mujer.jpg") },
    marcos: { video: require("./videos/04-flexiones-marcos.mp4"), poster: require("./posters/04-flexiones-marcos.jpg") },
  },
  "flexiones-rodillas": {
    mujer: { video: require("./videos/05-flexiones-rodillas-mujer.mp4"), poster: require("./posters/05-flexiones-rodillas-mujer.jpg") },
    marcos: { video: require("./videos/05-flexiones-rodillas-marcos.mp4"), poster: require("./posters/05-flexiones-rodillas-marcos.jpg") },
  },
  "superman": {
    mujer: { video: require("./videos/06-superman-mujer.mp4"), poster: require("./posters/06-superman-mujer.jpg") },
    marcos: { video: require("./videos/06-superman-marcos.mp4"), poster: require("./posters/06-superman-marcos.jpg") },
  },
  "plancha": {
    mujer: { video: require("./videos/07-plancha-mujer.mp4"), poster: require("./posters/07-plancha-mujer.jpg") },
    marcos: { video: require("./videos/07-plancha-marcos.mp4"), poster: require("./posters/07-plancha-marcos.jpg") },
  },
  "saltos-tijera": {
    mujer: { video: require("./videos/08-saltos-tijera-mujer.mp4"), poster: require("./posters/08-saltos-tijera-mujer.jpg") },
    marcos: { video: require("./videos/08-saltos-tijera-marcos.mp4"), poster: require("./posters/08-saltos-tijera-marcos.jpg") },
  },
  "caminata": {
    mujer: { video: require("./videos/09-caminata-mujer.mp4"), poster: require("./posters/09-caminata-mujer.jpg") },
    marcos: { video: require("./videos/09-caminata-marcos.mp4"), poster: require("./posters/09-caminata-marcos.jpg") },
  },
};
