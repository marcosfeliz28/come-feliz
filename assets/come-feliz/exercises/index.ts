// Recursos locales para React Native/Expo; vincular con IDs reales del plan.
export type ExerciseCharacter = "mujer" | "marcos";
export type ExerciseMediaKey = "sentadilla" | "puente-gluteos" | "zancada" | "flexiones" | "flexiones-rodillas" | "superman" | "plancha" | "saltos-tijera" | "caminata" | "hip-thrust" | "puente-una-pierna" | "patada-cuadrupedia" | "abduccion-cuadrupedia" | "almeja-banda" | "caminata-lateral-banda" | "sentadilla-sumo-mancuerna" | "sentadilla-bulgara" | "zancada-atras" | "peso-muerto-rumano" | "subida-banco" | "frog-pump";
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
  "hip-thrust": {
    mujer: { video: require("./videos/10-hip-thrust-mujer.mp4"), poster: require("./posters/10-hip-thrust-mujer.jpg") },
    marcos: { video: require("./videos/10-hip-thrust-marcos.mp4"), poster: require("./posters/10-hip-thrust-marcos.jpg") },
  },
  "puente-una-pierna": {
    mujer: { video: require("./videos/11-puente-una-pierna-mujer.mp4"), poster: require("./posters/11-puente-una-pierna-mujer.jpg") },
    marcos: { video: require("./videos/11-puente-una-pierna-marcos.mp4"), poster: require("./posters/11-puente-una-pierna-marcos.jpg") },
  },
  "patada-cuadrupedia": {
    mujer: { video: require("./videos/12-patada-cuadrupedia-mujer.mp4"), poster: require("./posters/12-patada-cuadrupedia-mujer.jpg") },
    marcos: { video: require("./videos/12-patada-cuadrupedia-marcos.mp4"), poster: require("./posters/12-patada-cuadrupedia-marcos.jpg") },
  },
  "abduccion-cuadrupedia": {
    mujer: { video: require("./videos/13-abduccion-cuadrupedia-mujer.mp4"), poster: require("./posters/13-abduccion-cuadrupedia-mujer.jpg") },
    marcos: { video: require("./videos/13-abduccion-cuadrupedia-marcos.mp4"), poster: require("./posters/13-abduccion-cuadrupedia-marcos.jpg") },
  },
  "almeja-banda": {
    mujer: { video: require("./videos/14-almeja-banda-mujer.mp4"), poster: require("./posters/14-almeja-banda-mujer.jpg") },
    marcos: { video: require("./videos/14-almeja-banda-marcos.mp4"), poster: require("./posters/14-almeja-banda-marcos.jpg") },
  },
  "caminata-lateral-banda": {
    mujer: { video: require("./videos/15-caminata-lateral-banda-mujer.mp4"), poster: require("./posters/15-caminata-lateral-banda-mujer.jpg") },
    marcos: { video: require("./videos/15-caminata-lateral-banda-marcos.mp4"), poster: require("./posters/15-caminata-lateral-banda-marcos.jpg") },
  },
  "sentadilla-sumo-mancuerna": {
    mujer: { video: require("./videos/16-sentadilla-sumo-mancuerna-mujer.mp4"), poster: require("./posters/16-sentadilla-sumo-mancuerna-mujer.jpg") },
    marcos: { video: require("./videos/16-sentadilla-sumo-mancuerna-marcos.mp4"), poster: require("./posters/16-sentadilla-sumo-mancuerna-marcos.jpg") },
  },
  "sentadilla-bulgara": {
    mujer: { video: require("./videos/17-sentadilla-bulgara-mujer.mp4"), poster: require("./posters/17-sentadilla-bulgara-mujer.jpg") },
    marcos: { video: require("./videos/17-sentadilla-bulgara-marcos.mp4"), poster: require("./posters/17-sentadilla-bulgara-marcos.jpg") },
  },
  "zancada-atras": {
    mujer: { video: require("./videos/18-zancada-atras-mujer.mp4"), poster: require("./posters/18-zancada-atras-mujer.jpg") },
    marcos: { video: require("./videos/18-zancada-atras-marcos.mp4"), poster: require("./posters/18-zancada-atras-marcos.jpg") },
  },
  "peso-muerto-rumano": {
    mujer: { video: require("./videos/19-peso-muerto-rumano-mujer.mp4"), poster: require("./posters/19-peso-muerto-rumano-mujer.jpg") },
    marcos: { video: require("./videos/19-peso-muerto-rumano-marcos.mp4"), poster: require("./posters/19-peso-muerto-rumano-marcos.jpg") },
  },
  "subida-banco": {
    mujer: { video: require("./videos/20-subida-banco-mujer.mp4"), poster: require("./posters/20-subida-banco-mujer.jpg") },
    marcos: { video: require("./videos/20-subida-banco-marcos.mp4"), poster: require("./posters/20-subida-banco-marcos.jpg") },
  },
  "frog-pump": {
    mujer: { video: require("./videos/21-frog-pump-mujer.mp4"), poster: require("./posters/21-frog-pump-mujer.jpg") },
    marcos: { video: require("./videos/21-frog-pump-marcos.mp4"), poster: require("./posters/21-frog-pump-marcos.jpg") },
  },
};
