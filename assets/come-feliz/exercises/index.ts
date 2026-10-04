// Recursos locales para React Native/Expo; vincular con IDs reales del plan.
export type ExerciseCharacter = "mujer" | "marcos";
export type ExerciseMediaKey = "sentadilla" | "puente-gluteos" | "zancada" | "flexiones" | "flexiones-rodillas" | "superman" | "plancha" | "saltos-tijera" | "caminata" | "hip-thrust" | "puente-una-pierna" | "patada-cuadrupedia" | "abduccion-cuadrupedia" | "almeja-banda" | "caminata-lateral-banda" | "sentadilla-sumo-mancuerna" | "sentadilla-bulgara" | "zancada-atras" | "peso-muerto-rumano" | "subida-banco" | "frog-pump"
  | 'sentadilla-goblet'
  | 'sentadilla-frontal-mancuernas'
  | 'zancada-lateral-mancuernas'
  | 'press-pecho-mancuernas'
  | 'press-inclinado-mancuernas'
  | 'curl-martillo'
  | 'remo-unilateral-banco'
  | 'peso-muerto-unilateral'
  | 'encogimiento-mancuernas'
  | 'extension-triceps-sobre-cabeza'
  | 'patada-triceps'
  | 'elevacion-diagonal'
  | 'elevacion-frontal'
  | 'apertura-inversa-banco'
  | 'curl-biceps-sentado'
  | 'elevacion-lateral'
  | 'flexion-munecas'
  | 'extension-munecas'
  | 'bird-dog'
  | 'flexiones-pared'
  | 'postura-nino'
  | 'elevacion-contralateral-prono'
  | 'crunch'
  | 'crunch-inverso'
  | 'plancha-lateral-rodillas'
  | 'plancha-lateral-piernas'
  | 'elevacion-talones-pared'
  | 'estiramiento-pantorrilla'
  | 'estiramiento-pecho'
  | 'estiramiento-flexor-cadera-zancada'
  | 'estiramiento-cadera-90-banco'
  | 'estiramiento-triceps'
  | 'estiramiento-mariposa'
  | 'perro-boca-abajo'
  | 'extension-rodilla-sentado'
  | 'plancha-alta-rotacion'
  | 'movilidad-tobillo-pared'
  | 'equilibrio-una-pierna'
  | 'marcha-sentado'
  | 'estiramiento-biceps-sentado';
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
  'sentadilla-goblet': {
    mujer: { video: require('./videos/22-sentadilla-goblet-mujer.mp4'), poster: require('./posters/22-sentadilla-goblet-mujer.jpg') },
    marcos: { video: require('./videos/22-sentadilla-goblet-marcos.mp4'), poster: require('./posters/22-sentadilla-goblet-marcos.jpg') },
  },
  'sentadilla-frontal-mancuernas': {
    mujer: { video: require('./videos/23-sentadilla-frontal-mancuernas-mujer.mp4'), poster: require('./posters/23-sentadilla-frontal-mancuernas-mujer.jpg') },
    marcos: { video: require('./videos/23-sentadilla-frontal-mancuernas-marcos.mp4'), poster: require('./posters/23-sentadilla-frontal-mancuernas-marcos.jpg') },
  },
  'zancada-lateral-mancuernas': {
    mujer: { video: require('./videos/24-zancada-lateral-mancuernas-mujer.mp4'), poster: require('./posters/24-zancada-lateral-mancuernas-mujer.jpg') },
    marcos: { video: require('./videos/24-zancada-lateral-mancuernas-marcos.mp4'), poster: require('./posters/24-zancada-lateral-mancuernas-marcos.jpg') },
  },
  'press-pecho-mancuernas': {
    mujer: { video: require('./videos/25-press-pecho-mancuernas-mujer.mp4'), poster: require('./posters/25-press-pecho-mancuernas-mujer.jpg') },
    marcos: { video: require('./videos/25-press-pecho-mancuernas-marcos.mp4'), poster: require('./posters/25-press-pecho-mancuernas-marcos.jpg') },
  },
  'press-inclinado-mancuernas': {
    mujer: { video: require('./videos/26-press-inclinado-mancuernas-mujer.mp4'), poster: require('./posters/26-press-inclinado-mancuernas-mujer.jpg') },
    marcos: { video: require('./videos/26-press-inclinado-mancuernas-marcos.mp4'), poster: require('./posters/26-press-inclinado-mancuernas-marcos.jpg') },
  },
  'curl-martillo': {
    mujer: { video: require('./videos/27-curl-martillo-mujer.mp4'), poster: require('./posters/27-curl-martillo-mujer.jpg') },
    marcos: { video: require('./videos/27-curl-martillo-marcos.mp4'), poster: require('./posters/27-curl-martillo-marcos.jpg') },
  },
  'remo-unilateral-banco': {
    mujer: { video: require('./videos/28-remo-unilateral-banco-mujer.mp4'), poster: require('./posters/28-remo-unilateral-banco-mujer.jpg') },
    marcos: { video: require('./videos/28-remo-unilateral-banco-marcos.mp4'), poster: require('./posters/28-remo-unilateral-banco-marcos.jpg') },
  },
  'peso-muerto-unilateral': {
    mujer: { video: require('./videos/29-peso-muerto-unilateral-mujer.mp4'), poster: require('./posters/29-peso-muerto-unilateral-mujer.jpg') },
    marcos: { video: require('./videos/29-peso-muerto-unilateral-marcos.mp4'), poster: require('./posters/29-peso-muerto-unilateral-marcos.jpg') },
  },
  'encogimiento-mancuernas': {
    mujer: { video: require('./videos/30-encogimiento-mancuernas-mujer.mp4'), poster: require('./posters/30-encogimiento-mancuernas-mujer.jpg') },
    marcos: { video: require('./videos/30-encogimiento-mancuernas-marcos.mp4'), poster: require('./posters/30-encogimiento-mancuernas-marcos.jpg') },
  },
  'extension-triceps-sobre-cabeza': {
    mujer: { video: require('./videos/31-extension-triceps-sobre-cabeza-mujer.mp4'), poster: require('./posters/31-extension-triceps-sobre-cabeza-mujer.jpg') },
    marcos: { video: require('./videos/31-extension-triceps-sobre-cabeza-marcos.mp4'), poster: require('./posters/31-extension-triceps-sobre-cabeza-marcos.jpg') },
  },
  'patada-triceps': {
    mujer: { video: require('./videos/32-patada-triceps-mujer.mp4'), poster: require('./posters/32-patada-triceps-mujer.jpg') },
    marcos: { video: require('./videos/32-patada-triceps-marcos.mp4'), poster: require('./posters/32-patada-triceps-marcos.jpg') },
  },
  'elevacion-diagonal': {
    mujer: { video: require('./videos/33-elevacion-diagonal-mujer.mp4'), poster: require('./posters/33-elevacion-diagonal-mujer.jpg') },
    marcos: { video: require('./videos/33-elevacion-diagonal-marcos.mp4'), poster: require('./posters/33-elevacion-diagonal-marcos.jpg') },
  },
  'elevacion-frontal': {
    mujer: { video: require('./videos/34-elevacion-frontal-mujer.mp4'), poster: require('./posters/34-elevacion-frontal-mujer.jpg') },
    marcos: { video: require('./videos/34-elevacion-frontal-marcos.mp4'), poster: require('./posters/34-elevacion-frontal-marcos.jpg') },
  },
  'apertura-inversa-banco': {
    mujer: { video: require('./videos/35-apertura-inversa-banco-mujer.mp4'), poster: require('./posters/35-apertura-inversa-banco-mujer.jpg') },
    marcos: { video: require('./videos/35-apertura-inversa-banco-marcos.mp4'), poster: require('./posters/35-apertura-inversa-banco-marcos.jpg') },
  },
  'curl-biceps-sentado': {
    mujer: { video: require('./videos/36-curl-biceps-sentado-mujer.mp4'), poster: require('./posters/36-curl-biceps-sentado-mujer.jpg') },
    marcos: { video: require('./videos/36-curl-biceps-sentado-marcos.mp4'), poster: require('./posters/36-curl-biceps-sentado-marcos.jpg') },
  },
  'elevacion-lateral': {
    mujer: { video: require('./videos/37-elevacion-lateral-mujer.mp4'), poster: require('./posters/37-elevacion-lateral-mujer.jpg') },
    marcos: { video: require('./videos/37-elevacion-lateral-marcos.mp4'), poster: require('./posters/37-elevacion-lateral-marcos.jpg') },
  },
  'flexion-munecas': {
    mujer: { video: require('./videos/38-flexion-munecas-mujer.mp4'), poster: require('./posters/38-flexion-munecas-mujer.jpg') },
    marcos: { video: require('./videos/38-flexion-munecas-marcos.mp4'), poster: require('./posters/38-flexion-munecas-marcos.jpg') },
  },
  'extension-munecas': {
    mujer: { video: require('./videos/39-extension-munecas-mujer.mp4'), poster: require('./posters/39-extension-munecas-mujer.jpg') },
    marcos: { video: require('./videos/39-extension-munecas-marcos.mp4'), poster: require('./posters/39-extension-munecas-marcos.jpg') },
  },
  'bird-dog': {
    mujer: { video: require('./videos/40-bird-dog-mujer.mp4'), poster: require('./posters/40-bird-dog-mujer.jpg') },
    marcos: { video: require('./videos/40-bird-dog-marcos.mp4'), poster: require('./posters/40-bird-dog-marcos.jpg') },
  },
  'flexiones-pared': {
    mujer: { video: require('./videos/41-flexiones-pared-mujer.mp4'), poster: require('./posters/41-flexiones-pared-mujer.jpg') },
    marcos: { video: require('./videos/41-flexiones-pared-marcos.mp4'), poster: require('./posters/41-flexiones-pared-marcos.jpg') },
  },
  'postura-nino': {
    mujer: { video: require('./videos/42-postura-nino-mujer.mp4'), poster: require('./posters/42-postura-nino-mujer.jpg') },
    marcos: { video: require('./videos/42-postura-nino-marcos.mp4'), poster: require('./posters/42-postura-nino-marcos.jpg') },
  },
  'elevacion-contralateral-prono': {
    mujer: { video: require('./videos/43-elevacion-contralateral-prono-mujer.mp4'), poster: require('./posters/43-elevacion-contralateral-prono-mujer.jpg') },
    marcos: { video: require('./videos/43-elevacion-contralateral-prono-marcos.mp4'), poster: require('./posters/43-elevacion-contralateral-prono-marcos.jpg') },
  },
  'crunch': {
    mujer: { video: require('./videos/44-crunch-mujer.mp4'), poster: require('./posters/44-crunch-mujer.jpg') },
    marcos: { video: require('./videos/44-crunch-marcos.mp4'), poster: require('./posters/44-crunch-marcos.jpg') },
  },
  'crunch-inverso': {
    mujer: { video: require('./videos/45-crunch-inverso-mujer.mp4'), poster: require('./posters/45-crunch-inverso-mujer.jpg') },
    marcos: { video: require('./videos/45-crunch-inverso-marcos.mp4'), poster: require('./posters/45-crunch-inverso-marcos.jpg') },
  },
  'plancha-lateral-rodillas': {
    mujer: { video: require('./videos/46-plancha-lateral-rodillas-mujer.mp4'), poster: require('./posters/46-plancha-lateral-rodillas-mujer.jpg') },
    marcos: { video: require('./videos/46-plancha-lateral-rodillas-marcos.mp4'), poster: require('./posters/46-plancha-lateral-rodillas-marcos.jpg') },
  },
  'plancha-lateral-piernas': {
    mujer: { video: require('./videos/47-plancha-lateral-piernas-mujer.mp4'), poster: require('./posters/47-plancha-lateral-piernas-mujer.jpg') },
    marcos: { video: require('./videos/47-plancha-lateral-piernas-marcos.mp4'), poster: require('./posters/47-plancha-lateral-piernas-marcos.jpg') },
  },
  'elevacion-talones-pared': {
    mujer: { video: require('./videos/48-elevacion-talones-pared-mujer.mp4'), poster: require('./posters/48-elevacion-talones-pared-mujer.jpg') },
    marcos: { video: require('./videos/48-elevacion-talones-pared-marcos.mp4'), poster: require('./posters/48-elevacion-talones-pared-marcos.jpg') },
  },
  'estiramiento-pantorrilla': {
    mujer: { video: require('./videos/49-estiramiento-pantorrilla-mujer.mp4'), poster: require('./posters/49-estiramiento-pantorrilla-mujer.jpg') },
    marcos: { video: require('./videos/49-estiramiento-pantorrilla-marcos.mp4'), poster: require('./posters/49-estiramiento-pantorrilla-marcos.jpg') },
  },
  'estiramiento-pecho': {
    mujer: { video: require('./videos/50-estiramiento-pecho-mujer.mp4'), poster: require('./posters/50-estiramiento-pecho-mujer.jpg') },
    marcos: { video: require('./videos/50-estiramiento-pecho-marcos.mp4'), poster: require('./posters/50-estiramiento-pecho-marcos.jpg') },
  },
  'estiramiento-flexor-cadera-zancada': {
    mujer: { video: require('./videos/51-estiramiento-flexor-cadera-zancada-mujer.mp4'), poster: require('./posters/51-estiramiento-flexor-cadera-zancada-mujer.jpg') },
    marcos: { video: require('./videos/51-estiramiento-flexor-cadera-zancada-marcos.mp4'), poster: require('./posters/51-estiramiento-flexor-cadera-zancada-marcos.jpg') },
  },
  'estiramiento-cadera-90-banco': {
    mujer: { video: require('./videos/52-estiramiento-cadera-90-banco-mujer.mp4'), poster: require('./posters/52-estiramiento-cadera-90-banco-mujer.jpg') },
    marcos: { video: require('./videos/52-estiramiento-cadera-90-banco-marcos.mp4'), poster: require('./posters/52-estiramiento-cadera-90-banco-marcos.jpg') },
  },
  'estiramiento-triceps': {
    mujer: { video: require('./videos/53-estiramiento-triceps-mujer.mp4'), poster: require('./posters/53-estiramiento-triceps-mujer.jpg') },
    marcos: { video: require('./videos/53-estiramiento-triceps-marcos.mp4'), poster: require('./posters/53-estiramiento-triceps-marcos.jpg') },
  },
  'estiramiento-mariposa': {
    mujer: { video: require('./videos/54-estiramiento-mariposa-mujer.mp4'), poster: require('./posters/54-estiramiento-mariposa-mujer.jpg') },
    marcos: { video: require('./videos/54-estiramiento-mariposa-marcos.mp4'), poster: require('./posters/54-estiramiento-mariposa-marcos.jpg') },
  },
  'perro-boca-abajo': {
    mujer: { video: require('./videos/55-perro-boca-abajo-mujer.mp4'), poster: require('./posters/55-perro-boca-abajo-mujer.jpg') },
    marcos: { video: require('./videos/55-perro-boca-abajo-marcos.mp4'), poster: require('./posters/55-perro-boca-abajo-marcos.jpg') },
  },
  'extension-rodilla-sentado': {
    mujer: { video: require('./videos/56-extension-rodilla-sentado-mujer.mp4'), poster: require('./posters/56-extension-rodilla-sentado-mujer.jpg') },
    marcos: { video: require('./videos/56-extension-rodilla-sentado-marcos.mp4'), poster: require('./posters/56-extension-rodilla-sentado-marcos.jpg') },
  },
  'plancha-alta-rotacion': {
    mujer: { video: require('./videos/57-plancha-alta-rotacion-mujer.mp4'), poster: require('./posters/57-plancha-alta-rotacion-mujer.jpg') },
    marcos: { video: require('./videos/57-plancha-alta-rotacion-marcos.mp4'), poster: require('./posters/57-plancha-alta-rotacion-marcos.jpg') },
  },
  'movilidad-tobillo-pared': {
    mujer: { video: require('./videos/58-movilidad-tobillo-pared-mujer.mp4'), poster: require('./posters/58-movilidad-tobillo-pared-mujer.jpg') },
    marcos: { video: require('./videos/58-movilidad-tobillo-pared-marcos.mp4'), poster: require('./posters/58-movilidad-tobillo-pared-marcos.jpg') },
  },
  'equilibrio-una-pierna': {
    mujer: { video: require('./videos/59-equilibrio-una-pierna-mujer.mp4'), poster: require('./posters/59-equilibrio-una-pierna-mujer.jpg') },
    marcos: { video: require('./videos/59-equilibrio-una-pierna-marcos.mp4'), poster: require('./posters/59-equilibrio-una-pierna-marcos.jpg') },
  },
  'marcha-sentado': {
    mujer: { video: require('./videos/60-marcha-sentado-mujer.mp4'), poster: require('./posters/60-marcha-sentado-mujer.jpg') },
    marcos: { video: require('./videos/60-marcha-sentado-marcos.mp4'), poster: require('./posters/60-marcha-sentado-marcos.jpg') },
  },
  'estiramiento-biceps-sentado': {
    mujer: { video: require('./videos/61-estiramiento-biceps-sentado-mujer.mp4'), poster: require('./posters/61-estiramiento-biceps-sentado-mujer.jpg') },
    marcos: { video: require('./videos/61-estiramiento-biceps-sentado-marcos.mp4'), poster: require('./posters/61-estiramiento-biceps-sentado-marcos.jpg') },
  },
};
