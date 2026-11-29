import type { ImageSourcePropType } from 'react-native';

/**
 * The eleven owner-approved icons of «Añadir comida» (Marcos: «aprobado», sala 948d89c).
 * Files and SHA-256 values: assets/icons/registrar/ and its sha256.json, checked by the tests.
 *
 * - Four 3D objects (PNG 56/112/168 as @1x/@2x/@3x): the three big tiles and «Arma tu plato».
 * - Seven glyphs (SVG, drawn in src/components/RegistrarGlyph.tsx) at 20 to 24 points: five chips,
 *   the Favoritos tab and the search magnifier. «Arma tu plato» also has a glyph, for when it is a chip.
 * The images are decorative: the visible text stays the accessible name.
 */
export const REGISTRAR_ICON_IDS = [
  'registrar-voz',
  'registrar-foto-ia',
  'registrar-escanear',
  'registrar-arma-tu-plato',
  'registrar-foto-para-despues',
  'registrar-favoritos',
  'registrar-comidas-guardadas',
  'registrar-copiar-dia',
  'registrar-crear-alimento',
  'registrar-crear-receta',
  'registrar-buscar',
] as const;

export type RegistrarIconId = (typeof REGISTRAR_ICON_IDS)[number];

/**
 * The three big tiles show Higgsfield photographs (29 Nov 2026, higgsfield-fotos-2026-11-29/registrar: trimmed transparent WebP at 56/112/168 px);
 * «Arma tu plato» keeps its approved object. Metro picks @2x/@3x by itself from `registrar-x.webp` / `registrar-x.png`.
 */
export const REGISTRAR_ART = {
  'registrar-escanear': require('../../assets/ui/higgsfield-fotos-2026-11-29/registrar/registrar-escanear.webp') as ImageSourcePropType,
  'registrar-foto-ia': require('../../assets/ui/higgsfield-fotos-2026-11-29/registrar/registrar-foto-ia.webp') as ImageSourcePropType,
  'registrar-voz': require('../../assets/ui/higgsfield-fotos-2026-11-29/registrar/registrar-voz.webp') as ImageSourcePropType,
  'registrar-arma-tu-plato': require('../../assets/icons/registrar/registrar-arma-tu-plato.png') as ImageSourcePropType,
} as const;

export type RegistrarArtId = keyof typeof REGISTRAR_ART;

/** Side of the 3D object in a big tile, in points (the 56 px export is @1x). */
export const REGISTRAR_TILE_ART = 56;
/** Side of the 3D object in the full-width «Arma tu plato» row (the approved sample draws it at 48). */
export const REGISTRAR_ROW_ART = 48;
/** Side of the glyphs in chips, the tab and the search box (approved range 20 to 24). */
export const REGISTRAR_GLYPH = 23;
