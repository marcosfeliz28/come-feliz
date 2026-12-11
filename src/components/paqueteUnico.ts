import type { ImageSourcePropType } from 'react-native';

import { useIsLight } from '../theme';
import { REALISTAS, type EmptyObject } from './approvedObjects';

/*
 * P-PAQUETE-UNICO (ChatGPT, 30 Nov 2026; assets/ui/paquete-unico-2026-11-30/FICHA.md). The bytes are the package's files, never recompressed
 * or resized; each one is checked against the package's SHA256SUMS.txt by src/__tests__/paqueteUnico.test.ts. Decorative: the row's text
 * always sits next to them.
 */

type Pair = { light: ImageSourcePropType; dark: ImageSourcePropType };

/** A1–A3 (P-PC14): transparent objects with a light and a dark variant (the dark one has its floor removed). 168 px, shown at 56 dp. */
export const PAQUETE_THEMED: Record<'tuMes' | 'semaforo' | 'diagnostico', Pair> = {
  tuMes: {
    light: require('../../assets/ui/paquete-unico-2026-11-30/A-C/A1-tu-mes/master-transparent-light-168.webp'),
    dark: require('../../assets/ui/paquete-unico-2026-11-30/A-C/A1-tu-mes/master-transparent-dark-168.webp'),
  },
  semaforo: {
    light: require('../../assets/ui/paquete-unico-2026-11-30/A-C/A2-semaforo/master-transparent-light-168.webp'),
    dark: require('../../assets/ui/paquete-unico-2026-11-30/A-C/A2-semaforo/master-transparent-dark-168.webp'),
  },
  diagnostico: {
    light: require('../../assets/ui/paquete-unico-2026-11-30/A-C/A3-diagnostico/master-transparent-light-168.webp'),
    dark: require('../../assets/ui/paquete-unico-2026-11-30/A-C/A3-diagnostico/master-transparent-dark-168.webp'),
  },
};

/**
 * Contraste V2 (ChatGPT, encargo 19; Marcos: «Perfecto! Aprobadas todas», 30 Nov 2026), SOLO para probar en teléfono; ficha en
 * assets/ui/paquete-unico-2026-11-30/contraste-v2/FICHA.md. Each piece replaces only its approved variant; the other variant stays as it was.
 * Metro picks `x.png` (1x) or `x@3x.png` (168 px, the package's own derivative of the same master) by itself.
 * - crear alimento: dark, 44 dp (Registrar chip). - crear receta: light, 44 dp (Registrar chip).
 * - semáforo and diagnóstico: dark, 56 dp (Ajustes). The semáforo V2 is NOT approved at 44 dp: it is only drawn at 56 (SwitchRow of Ajustes).
 */
export const CONTRASTE_V2 = {
  crearAlimentoDark: require('../../assets/ui/paquete-unico-2026-11-30/contraste-v2/crear-alimento-dark-v2.png') as ImageSourcePropType,
  crearRecetaLight: require('../../assets/ui/paquete-unico-2026-11-30/contraste-v2/crear-receta-light-v2.png') as ImageSourcePropType,
  semaforoDark: require('../../assets/ui/paquete-unico-2026-11-30/contraste-v2/semaforo-dark-v2.png') as ImageSourcePropType,
  diagnosticoDark: require('../../assets/ui/paquete-unico-2026-11-30/contraste-v2/diagnostico-dark-v2.png') as ImageSourcePropType,
};

/** The A1–A3 picture of the current scheme. Call it at the top of the component (it reads the theme). */
export function usePaqueteThemed(): Record<keyof typeof PAQUETE_THEMED, ImageSourcePropType> {
  const light = useIsLight();
  const pick = (p: Pair) => (light ? p.light : p.dark);
  return {
    tuMes: pick(PAQUETE_THEMED.tuMes),
    // Realistic objects of 11 Dec 2026 (transparent, the same in light and dark) in place of the toy-like A2/A3 pictures.
    semaforo: REALISTAS.semaforo,
    diagnostico: REALISTAS.estetoscopio,
  };
}

/** The «Crear alimento» / «Crear receta» chip pictures (44 dp) of the current scheme: V2 only in the approved variant. */
export function crearChipObjects(light: boolean): { alimento: ImageSourcePropType; receta: ImageSourcePropType } {
  return {
    alimento: light ? PAQUETE_OBJECTS.crearAlimento.row : CONTRASTE_V2.crearAlimentoDark,
    receta: light ? CONTRASTE_V2.crearRecetaLight : PAQUETE_OBJECTS.crearReceta.row,
  };
}

const obj = (row: ImageSourcePropType, empty: ImageSourcePropType) => ({ row, empty: { size1x: empty, size2x: empty } as EmptyObject });

/** F 60–64 and 67–75: transparent objects, `row` 168 px (56 dp) and `empty` 336 px (112 dp, the same file for every density). */
export const PAQUETE_OBJECTS = {
  /** 60 Arma tu plato (Registrar). */
  plato: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/60-plato-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/60-plato-336.webp')),
  /** 61 Copiar de otro día (Registrar). */
  copiarDia: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/61-copiar-dia-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/61-copiar-dia-336.webp')),
  /** 62 Crear alimento (Registrar). */
  crearAlimento: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/62-crear-alimento-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/62-crear-alimento-336.webp')),
  /** 63 Crear receta (Registrar). */
  crearReceta: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/63-crear-receta-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/63-crear-receta-336.webp')),
  /** 64 Buscar (Registrar). */
  buscar: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/64-buscar-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/64-buscar-336.webp')),
  /** 67 Rama verde decorativa: registered, not used anywhere yet (adorno de cabeceras). */
  rama: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/67-rama-real-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/67-rama-real-336.webp')),
  /** 68 Sin resultados (búsqueda de alimentos). */
  sinResultados: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/68-sin-resultados-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/68-sin-resultados-336.webp')),
  /** 69 Búsqueda vacía (búsqueda de alimentos, antes de escribir). */
  busquedaVacia: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/69-busqueda-vacia-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/69-busqueda-vacia-336.webp')),
  /** 70 Bajar peso (objetivo). */
  bajarPeso: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/70-bajar-peso-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/70-bajar-peso-336.webp')),
  /** 71 Mantener peso (objetivo). */
  mantenerPeso: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/71-mantener-peso-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/71-mantener-peso-336.webp')),
  /** 72 Subir peso o músculo (objetivo). */
  ganarMusculo: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/72-ganar-musculo-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/72-ganar-musculo-336.webp')),
  /** 73 Modo simple (elegir modo). */
  modoSencillo: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/73-modo-sencillo-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/73-modo-sencillo-336.webp')),
  /** 74 Modo avanzado (elegir modo). */
  modoAvanzado: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/74-modo-avanzado-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/74-modo-avanzado-336.webp')),
  /** 75 Plan PDF (Coach → «Mi plan»). */
  planPdf: obj(require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/75-plan-pdf-168.webp'), require('../../assets/ui/paquete-unico-2026-11-30/F-objetos/75-plan-pdf-336.webp')),
};

/**
 * Logo C layers (C1) on the 1024 px canvas of the master, and the master itself. `master` is the exact approved logo; the layers add up to it.
 * Used by `LogoCEntrance` (guion C2 = SPEC-MOVIMIENTO-LOGO-C.md).
 */
export const LOGO_C_LAYERS = {
  master: require('../../assets/brand-c/motion/00-logo-C-exacto-1024.png') as ImageSourcePropType,
  c: require('../../assets/brand-c/motion/01-C-sola-1024.png') as ImageSourcePropType,
  f: require('../../assets/brand-c/motion/02-F-sola-1024.png') as ImageSourcePropType,
  shadow: require('../../assets/brand-c/motion/03-sombra-1024.png') as ImageSourcePropType,
  glint: require('../../assets/brand-c/motion/04-brillo-1024.png') as ImageSourcePropType,
};

/**
 * Registered but NOT wired (and NOT required: large PNGs must not enter the bundle). The files are in the package folder; where they would go
 * is in FICHA.md. `path` is relative to assets/ui/paquete-unico-2026-11-30/.
 */
export const PAQUETE_PENDING = {
  /** 65 and 66: 2D muscle maps, front and back (Ejercicios → elegir zona). The 3D atlas stays as it is. */
  anatomiaFrontal: { id: '65', path: 'F-anatomia/65-anatomia-frontal.png', next: 'Ejercicios → elegir zona (apoyo 2D junto al atlas)' },
  anatomiaPosterior: { id: '66', path: 'F-anatomia/66-anatomia-posterior.png', next: 'Ejercicios → elegir zona (apoyo 2D junto al atlas)' },
  /** G2: photo of the Dominican plate for «Tu día, de un vistazo» (G1 puts it full-bleed behind the card: a redesign of Hoy). */
  platoDominicano: { id: 'G2', path: 'G/G2-plato-dominicano-1200x800.png', next: 'Hoy → tarjeta «Tu día, de un vistazo» (rediseño de Hoy según G1)' },
  platoDominicanoCuadrado: { id: 'G2', path: 'G/G2-plato-dominicano-800x800.png', next: 'recorte cuadrado de G2' },
} as const;

/**
 * D1: foto de Marcos (aprobada por Marcos, 1 dic 2026: «Usa esta y mándasela a Claude»; assets/ui/foto-marcos-bienvenida/ENTREGA.md). Cuerpo entero.
 * La foto va completa (nunca se recorta): 704 × 568 en pantallas anchas, 292 × 200 en las estrechas. Sin texto dentro; decorativa.
 */
export const D1_CAMINATA = {
  light: {
    large: require('../../assets/ui/foto-marcos-bienvenida/marcos-bienvenida-claro-704x568.webp') as ImageSourcePropType,
    compact: require('../../assets/ui/foto-marcos-bienvenida/marcos-bienvenida-claro-292x200.webp') as ImageSourcePropType,
  },
  dark: {
    large: require('../../assets/ui/foto-marcos-bienvenida/marcos-bienvenida-oscuro-704x568.webp') as ImageSourcePropType,
    compact: require('../../assets/ui/foto-marcos-bienvenida/marcos-bienvenida-oscuro-292x200.webp') as ImageSourcePropType,
  },
} as const;
/** Ratios of the two files (width / height), so the frame keeps the photo whole. */
export const D1_RATIO = { large: 704 / 568, compact: 292 / 200 } as const;
/** Below this window width (dp) the compact 292 × 200 file is used. */
export const D1_COMPACT_BELOW = 360;
