import type { ImageSourcePropType } from 'react-native';

/*
 * Approved object pictures (ChatGPT, owner's approvals of 29 Nov 2026; assets/ui/fase2-calidad-global/ENTREGA-APROBADA-OBJETOS-01.md).
 * The bytes are the delivered production files, never recompressed; the large originals and masters are not bundled.
 * Decorative: the text label always sits next to them. the V1 «comidas-guardadas» picture is replaced by V2 and never used.
 */

/**
 * Hoy «Herramientas»: Ayuno (ChatGPT's 512 px WebP derivative, delivered 29 Nov in place of the 1.5 MB PNG), Rutinas (Higgsfield icon, 30 Nov),
 * and P-REV-PROT V1 (approved 29 Nov): Revisión semanal and Proteína por comida, the 168 px files (sharp up to density 3 at 56 dp).
 */
export const TOOL_OBJECTS = {
  fasting: require('../../assets/ui/fase2-calidad-global/hoy-vacios-objetos-v1/ayuno-512.webp') as ImageSourcePropType,
  review: require('../../assets/ui/fase2-calidad-global/p-rev-prot-v1/revision-semanal-168.png') as ImageSourcePropType,
  proteinSplit: require('../../assets/ui/fase2-calidad-global/p-rev-prot-v1/proteina-por-comida-168.png') as ImageSourcePropType,
  routines: require('../../assets/ui/higgsfield-iconos-2026-11-30/rutinas.webp') as ImageSourcePropType,
};

export type EmptyObject = { size1x: ImageSourcePropType; size2x: ImageSourcePropType };

/** Empty states, V2: shown at 112 dp, the 112 px file at density 1 and the 168 px file above it. */
export const EMPTY_OBJECTS: Record<'savedMeals' | 'recipe', EmptyObject> = {
  savedMeals: {
    size1x: require('../../assets/ui/fase2-calidad-global/hoy-vacios-objetos-v2/comidas-guardadas-v2-112.png'),
    size2x: require('../../assets/ui/fase2-calidad-global/hoy-vacios-objetos-v2/comidas-guardadas-v2-168.png'),
  },
  recipe: {
    size1x: require('../../assets/ui/fase2-calidad-global/hoy-vacios-objetos-v2/crear-receta-v2-112.png'),
    size2x: require('../../assets/ui/fase2-calidad-global/hoy-vacios-objetos-v2/crear-receta-v2-168.png'),
  },
};

export const EMPTY_OBJECT_SIZE = 112;

/**
 * H7 V4 (approved «Aprobado», 29 Nov 2026): 48 and 56 px ICONS (not square scene photos) for Ácidos grasos and Probióticos
 * (the `-clean` files only). The app has no compact row that shows a category icon, and the catalog cards stay as they are,
 * so they are registered here and not shown anywhere yet.
 */
export const H7_V4_ICONS = {
  acidos_grasos: {
    48: require('../../assets/ui/fase2-calidad-global/suplementos-categorias-v4/derivados/acidos-grasos-48.png'),
    56: require('../../assets/ui/fase2-calidad-global/suplementos-categorias-v4/derivados/acidos-grasos-56.png'),
  },
  probioticos: {
    48: require('../../assets/ui/fase2-calidad-global/suplementos-categorias-v4/correccion-probioticos-01/derivados/probioticos-clean-48.png'),
    56: require('../../assets/ui/fase2-calidad-global/suplementos-categorias-v4/correccion-probioticos-01/derivados/probioticos-clean-56.png'),
  },
} as const;

/*
 * Higgsfield photoreal objects (gpt_image_2_6, approved by Marcos 29 Nov 2026; assets/ui/higgsfield-objetos-2026-11-29/FICHA.md).
 * Decorative: the label always sits next to them. `row` files are 168 px (56 dp, sharp up to density 3), `empty` files 336 px (112 dp).
 * The 1024 px masters stay in `masters/` and are never required, so they are not bundled.
 */

/** Leading pictures for list rows (56 dp). */
export const HIGGSFIELD_OBJECTS = {
  wins: require('../../assets/ui/higgsfield-objetos-2026-11-29/logros-168.webp') as ImageSourcePropType,
  supplements: require('../../assets/ui/higgsfield-objetos-2026-11-29/suplementos-168.webp') as ImageSourcePropType,
  workout: require('../../assets/ui/higgsfield-objetos-2026-11-29/entrenamiento-168.webp') as ImageSourcePropType,
  measurements: require('../../assets/ui/higgsfield-objetos-2026-11-29/medidas-168.webp') as ImageSourcePropType,
  nutritionGoals: require('../../assets/ui/higgsfield-objetos-2026-11-29/metas-nutricion-168.webp') as ImageSourcePropType,
  backupUp: require('../../assets/ui/higgsfield-objetos-2026-11-29/respaldo-subir-168.webp') as ImageSourcePropType,
  backupDown: require('../../assets/ui/higgsfield-objetos-2026-11-29/respaldo-bajar-168.webp') as ImageSourcePropType,
  privacy: require('../../assets/ui/higgsfield-objetos-2026-11-29/privacidad-168.webp') as ImageSourcePropType,
  news: require('../../assets/ui/higgsfield-objetos-2026-11-29/novedades-168.webp') as ImageSourcePropType,
  legal: require('../../assets/ui/higgsfield-objetos-2026-11-29/legal-168.webp') as ImageSourcePropType,
  advancedOptions: require('../../assets/ui/higgsfield-objetos-2026-11-29/opciones-avanzadas-168.webp') as ImageSourcePropType,
  healthNotice: require('../../assets/ui/higgsfield-objetos-2026-11-29/aviso-salud-168.webp') as ImageSourcePropType,
};

const both = (src: ImageSourcePropType): EmptyObject => ({ size1x: src, size2x: src });

/** Empty states (112 dp): the 336 px file for every density. */
export const HIGGSFIELD_EMPTY: Record<
  | 'wins' | 'workout' | 'stats' | 'favorites' | 'recent' | 'createFood' | 'emptyPlate' | 'pendingPhotos' | 'records'
  | 'recordsCompare' | 'copyMeal' | 'whatToEat' | 'measurements',
  EmptyObject
> = {
  wins: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/logros-336.webp')),
  workout: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/entrenamiento-336.webp')),
  stats: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/estadisticas-336.webp')),
  favorites: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/favoritos-336.webp')),
  recent: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/recientes-336.webp')),
  createFood: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/crear-alimento-336.webp')),
  emptyPlate: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/plato-vacio-336.webp')),
  pendingPhotos: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/fotos-pendientes-336.webp')),
  records: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/record-336.webp')),
  recordsCompare: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/records-comparar-336.webp')),
  copyMeal: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/copiar-comida-336.webp')),
  whatToEat: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/que-comer-336.webp')),
  measurements: both(require('../../assets/ui/higgsfield-objetos-2026-11-29/medidas-vacio-336.webp')),
};

const t3 = (row: ImageSourcePropType, empty: ImageSourcePropType) => ({ row, empty: both(empty) });

/** Photoreal objects, tanda 3 (Higgsfield, approved by Marcos 29 Nov 2026), keyed by row of the phone inventory. One table so any item can be swapped (ChatGPT, plugin). */
export const TANDA3_OBJECTS = {
  inv01: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/agenda-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/agenda-336.webp')), // agenda
  inv02: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/bombilla-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/bombilla-336.webp')), // bombilla
  inv03: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/zapatillas-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/zapatillas-336.webp')), // zapatillas
  inv04: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/fosforo-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/fosforo-336.webp')), // fosforo
  inv05: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/campana-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/campana-336.webp')), // campana
  inv08: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/foto-plato-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/foto-plato-336.webp')), // foto-plato
  inv09: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/recipiente-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/recipiente-336.webp')), // recipiente
  inv13: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/calendario-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/calendario-336.webp')), // calendario
  inv14: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/cadena-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/cadena-336.webp')), // cadena
  inv15: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/libreta-casillas-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/libreta-casillas-336.webp')), // libreta-casillas
  inv16: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/cuaderno-mancuerna-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/cuaderno-mancuerna-336.webp')), // cuaderno-mancuerna
  inv17: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/camara-instantanea-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/camara-instantanea-336.webp')), // camara-instantanea
  inv18: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/zapatilla-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/zapatilla-336.webp')), // zapatilla
  inv19: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/dos-cuadernos-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/dos-cuadernos-336.webp')), // dos-cuadernos
  inv20: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/cuaderno-marcador-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/cuaderno-marcador-336.webp')), // cuaderno-marcador
  inv21: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/vaso-agua-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/vaso-agua-336.webp')), // vaso-agua
  inv22: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/plato-proteina-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/plato-proteina-336.webp')), // plato-proteina
  inv25: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/tabla-plan-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/tabla-plan-336.webp')), // tabla-plan
  inv26: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/copa-bronce-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/copa-bronce-336.webp')), // copa-bronce
  inv27: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/telefono-mensaje-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/telefono-mensaje-336.webp')), // telefono-mensaje
  inv28: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/libro-mancuerna-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/libro-mancuerna-336.webp')), // libro-mancuerna
  inv29: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/tarjeta-id-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/tarjeta-id-336.webp')), // tarjeta-id
  inv30: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/llave-escudo-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/llave-escudo-336.webp')), // llave-escudo
  inv31: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/archivador-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/archivador-336.webp')), // archivador
  inv32: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/reloj-arena-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/reloj-arena-336.webp')), // reloj-arena
  inv33: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/lampara-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/lampara-336.webp')), // lampara
  inv34: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/estrella-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/estrella-336.webp')), // estrella
  inv35: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/toalla-botella-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/toalla-botella-336.webp')), // toalla-botella
  inv36: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/bascula-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/bascula-336.webp')), // bascula
  inv37: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/libro-recetas-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/libro-recetas-336.webp')), // libro-recetas
  inv38: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/despertador-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/despertador-336.webp')), // despertador
  inv39: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/confeti-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/confeti-336.webp')), // confeti
  inv40: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/semaforo-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/semaforo-336.webp')), // semaforo
  inv41: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/antifaz-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/antifaz-336.webp')), // antifaz
  inv43a: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/taza-desayuno-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/taza-desayuno-336.webp')), // taza-desayuno
  inv43b: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/plato-almuerzo-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/plato-almuerzo-336.webp')), // plato-almuerzo
  inv43c: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/cena-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/cena-336.webp')), // cena
  inv45: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/almohada-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/almohada-336.webp')), // almohada
  inv46: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/reloj-pulsera-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/reloj-pulsera-336.webp')), // reloj-pulsera
  inv47: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/usb-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/usb-336.webp')), // usb
  inv48: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/lupa-plato-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/lupa-plato-336.webp')), // lupa-plato
  inv49: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/marco-vacio-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/marco-vacio-336.webp')), // marco-vacio
  inv50: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/despensa-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/despensa-336.webp')), // despensa
  inv51: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/ingredientes-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/ingredientes-336.webp')), // ingredientes
  inv52: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/libreta-blanco-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/libreta-blanco-336.webp')), // libreta-blanco
  inv53: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/tarjeta-regalo-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/tarjeta-regalo-336.webp')), // tarjeta-regalo
  inv54: t3(require('../../assets/ui/higgsfield-tanda3-2026-11-29/etiqueta-168.webp'), require('../../assets/ui/higgsfield-tanda3-2026-11-29/etiqueta-336.webp')), // etiqueta
};

/** Higgsfield icons (30 Nov 2026, assets/ui/higgsfield-iconos-2026-11-30/FICHA.md): 168 px, shown at 56 dp (32 dp in buttons). «rutinas» is TOOL_OBJECTS.routines. */
export const HIGGSFIELD_ICONS = {
  soporte: require('../../assets/ui/higgsfield-iconos-2026-11-30/soporte.webp') as ImageSourcePropType,
  queSale: require('../../assets/ui/higgsfield-iconos-2026-11-30/que-sale.webp') as ImageSourcePropType,
  politica: require('../../assets/ui/higgsfield-iconos-2026-11-30/politica.webp') as ImageSourcePropType,
  fuentes: require('../../assets/ui/higgsfield-iconos-2026-11-30/fuentes.webp') as ImageSourcePropType,
  termineDia: require('../../assets/ui/higgsfield-iconos-2026-11-30/termine-dia.webp') as ImageSourcePropType,
  pesoHoy: require('../../assets/ui/higgsfield-iconos-2026-11-30/peso-hoy.webp') as ImageSourcePropType,
  resumenEnviar: require('../../assets/ui/higgsfield-iconos-2026-11-30/resumen-enviar.webp') as ImageSourcePropType,
  eligesCompartir: require('../../assets/ui/higgsfield-iconos-2026-11-30/eliges-compartir.webp') as ImageSourcePropType,
  comoFunciona: require('../../assets/ui/higgsfield-iconos-2026-11-30/como-funciona.webp') as ImageSourcePropType,
  mensajes: require('../../assets/ui/higgsfield-iconos-2026-11-30/mensajes.webp') as ImageSourcePropType,
  verPlanes: require('../../assets/ui/higgsfield-iconos-2026-11-30/ver-planes.webp') as ImageSourcePropType,
  codigo: require('../../assets/ui/higgsfield-iconos-2026-11-30/codigo.webp') as ImageSourcePropType,
  avisoCoach: require('../../assets/ui/higgsfield-iconos-2026-11-30/aviso-coach.webp') as ImageSourcePropType,
};

/**
 * Servicios V3 icons (ChatGPT/Higgsfield, approved by Marcos; assets/plans/servicios-v3/ENTREGA-CLAUDE.md). Official 56/112/168 px RGBA PNGs, byte-exact,
 * served by density through runtime/<name>.png, @2x, @3x (copies of the 56/112/168 files). Decorative: the row title stays next to them.
 */
export const SERVICIOS_V3: Record<'trofeo' | 'checklist' | 'gluteos', ImageSourcePropType> = {
  trofeo: require('../../assets/plans/servicios-v3/runtime/trofeo.png'),
  checklist: require('../../assets/plans/servicios-v3/runtime/checklist.png'),
  gluteos: require('../../assets/plans/servicios-v3/runtime/gluteos.png'),
};
