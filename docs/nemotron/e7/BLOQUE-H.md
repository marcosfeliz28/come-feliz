# Bloque H · Tiendas y lanzamiento · 8 tareas

Base `4b3d01bd`, rama `nemotron/trabajo-c51`, 21-dic-2026.
**Totales del bloque: HECHA 0 · PARCIAL 1 · NO VERIFICADO 7.**

### H01 · Requisitos de Google Play para cuenta de empresa, con fuente oficial y fecha — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se consultaron las fuentes oficiales (regla: nada de memoria sin fuente).

### H02 · Requisitos de Apple para organización — **NO VERIFICADO**
V1–V5: NO VERIFICADO, por el mismo motivo.

### H03 · Formulario de seguridad de datos de Google según el código — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### H04 · Etiqueta de privacidad de Apple según el código — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### H05 · Permisos de Android declarados frente a usados — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Punto de partida: los permisos bloqueados están en `app.config.ts:146-150` (`SYSTEM_ALERT_WINDOW`, `ACCESS_ADSERVICES_*` y `RECORD_AUDIO` si el chat no va en la compilación), y en `:326-330` los de la app de QA. Falta comparar con el manifiesto final que genera la compilación.

### H06 · Anuncios: solo un banner discreto, y dónde aparece — **PARCIAL**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `git grep -n -E "<BannerAd|<AdBanner|InterstitialAd|RewardedAd|AppOpenAd"` → el banner aparece en **2 pantallas**: `src/app/(tabs)/today.tsx:548` (Hoy) y `src/app/(tabs)/progress.tsx:352` (Progreso). No hay anuncios intersticiales, con recompensa ni de apertura |
| V2 | PASA | `git grep -i "interstitial\|rewarded\|appOpen"` en `src` (sin pruebas) → 0 |
| V3 | NO VERIFICADO | — |
| V4 | PASA | `src/components/AdBanner.tsx:62-67`: `BannerAd` de tamaño `ANCHORED_ADAPTIVE_BANNER`, no personalizado si la persona lo eligió (`requestNonPersonalizedAdsOnly`). No sale nada si falta el SDK o el id del bloque (`:57`) |
| V5 | NO VERIFICADO | No se comprobó en el dispositivo cómo se ve |

### H07 · Textos de la ficha de tienda sin frases prohibidas — **NO VERIFICADO**
V1–V5: NO VERIFICADO. El borrador está en `docs/FICHA_TIENDA_BORRADOR.md` y no se pasó por el filtro de D01.

### H08 · Capturas necesarias por tamaño — **NO VERIFICADO**
V1–V5: NO VERIFICADO.
