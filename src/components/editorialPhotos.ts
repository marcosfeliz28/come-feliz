import type { ImageSourcePropType } from 'react-native';

/**
 * ChatGPT's six approved photos of 26 Nov 2026 (originals and SHA-256 in
 * assets/ui/revision-editorial-2026-11-26/APROBADOS-CLAROS-Y-FOTOS.md), resized to app sizes (WebP, 1024 and 512 wide).
 * The same photo is used in light and dark. Never retouched.
 */
export const ED_PHOTOS = {
  /** 06 · walking on the seafront: «Hoy». */
  walk: { large: require('../../assets/ui/fotos/caminata-1024.webp'), small: require('../../assets/ui/fotos/caminata-512.webp'), ratio: 1122 / 1402 },
  /** 07 · Dominican plate: «Registrar» and «Tu comida de hoy» when nothing is logged yet. */
  plate: { large: require('../../assets/ui/fotos/plato-dominicano-1024.webp'), small: require('../../assets/ui/fotos/plato-dominicano-512.webp'), ratio: 1536 / 1024 },
  /** 08 · running: «Progreso». */
  run: { large: require('../../assets/ui/fotos/carrera-1024.webp'), small: require('../../assets/ui/fotos/carrera-512.webp'), ratio: 1536 / 1024 },
  /** 09 · coach and client with a tablet: «Coach» (generic people, never the coach). */
  coach: { large: require('../../assets/ui/fotos/consulta-coach-1024.webp'), small: require('../../assets/ui/fotos/consulta-coach-512.webp'), ratio: 1536 / 1024 },
  /** 10 · phone, glass and notebook: «Ajustes». */
  settings: { large: require('../../assets/ui/fotos/ajustes-objetos-1024.webp'), small: require('../../assets/ui/fotos/ajustes-objetos-512.webp'), ratio: 1536 / 1024 },
  /** 11 · shoe, dumbbell and water: «Metas» in «Progreso». */
  goals: { large: require('../../assets/ui/fotos/meta-objetos-1024.webp'), small: require('../../assets/ui/fotos/meta-objetos-512.webp'), ratio: 1536 / 1024 },
  /** 23 · jogger on the Malecón (SHA-256 f16513a6…): «Progreso» hero, v2. Illustrative scene. */
  progressHero: { large: require('../../assets/ui/fotos/progreso-rd-1024.webp'), ratio: 1536 / 1024 },
  /** 24 · illustrative coaching session (SHA-256 0d13f1c1…): «Coach» hero, v2. Fictitious people, never Marcos. */
  coachHero: { large: require('../../assets/ui/fotos/coach-consulta-1024.webp'), ratio: 1536 / 1024 },
  /** Coach · Marcos and Génesis standing (owner-approved retouch «Coach-de-pie-retoque-atletico», SHA-256 02177fd7…): «Coach» hero, v3. Real people, owner approved for this screen only. */
  coachPortrait: { large: require('../../assets/ui/coach-retrato/coach-marcos-genesis-1536.webp'), small: require('../../assets/ui/coach-retrato/coach-marcos-genesis-1024.webp'), ratio: 1536 / 1024 },
  /** 21 · woman seen from behind (SHA-256 2a5e58a1…): «Dorsales» hero, v2. */
  lats: { large: require('../../assets/ui/fotos/dorsales-espalda-1024.webp'), ratio: 1536 / 1024 },
  /** 22 · short side plank (SHA-256 7adc668b…): «Oblicuos» hero. Registered; the app has no obliques view yet. */
  obliques: { large: require('../../assets/ui/fotos/oblicuos-corto-1024.webp'), ratio: 1536 / 1024 },
} as const satisfies Record<string, { large: ImageSourcePropType; small?: ImageSourcePropType; ratio: number }>;
