import type { ImageSourcePropType } from 'react-native';

/*
 * Approved object pictures (ChatGPT, owner's approvals of 29 Nov 2026; assets/ui/fase2-calidad-global/ENTREGA-APROBADA-OBJETOS-01.md).
 * The bytes are the delivered production files, never recompressed; the large originals and masters are not bundled.
 * Decorative: the text label always sits next to them. the V1 «comidas-guardadas» picture is replaced by V2 and never used.
 */

/**
 * Hoy «Herramientas»: Ayuno (ChatGPT's 512 px WebP derivative, delivered 29 Nov in place of the 1.5 MB PNG), Rutinas (56 px),
 * and P-REV-PROT V1 (approved 29 Nov): Revisión semanal and Proteína por comida, the 168 px files (sharp up to density 3 at 56 dp).
 */
export const TOOL_OBJECTS = {
  fasting: require('../../assets/ui/fase2-calidad-global/hoy-vacios-objetos-v1/ayuno-512.webp') as ImageSourcePropType,
  review: require('../../assets/ui/fase2-calidad-global/p-rev-prot-v1/revision-semanal-168.png') as ImageSourcePropType,
  proteinSplit: require('../../assets/ui/fase2-calidad-global/p-rev-prot-v1/proteina-por-comida-168.png') as ImageSourcePropType,
  routines: require('../../assets/ui/fase2-calidad-global/hoy-vacios-objetos-v1/rutinas-56.png') as ImageSourcePropType,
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
