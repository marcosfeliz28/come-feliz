# Bloque G · Accesibilidad · 8 tareas

Base `4b3d01bd`, rama `nemotron/trabajo-c51`, 21-dic-2026.
**Totales del bloque: HECHA 1 · PARCIAL 0 · NO VERIFICADO 7.**

### G01 · Orden de foco con teclado en las 10 pantallas principales — **NO VERIFICADO**
V1–V5: NO VERIFICADO (requiere dispositivo o emulador).

### G02 · Toques de 44 dp medidos en el elemento pulsable — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### G03 · Anuncios de TalkBack al guardar, borrar y en errores — **NO VERIFICADO**
V1–V5: NO VERIFICADO (requiere dispositivo).

### G04 · Imágenes decorativas ocultas e informativas con descripción — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### G05 · Textos a escala 2,0 sin `WordFitText` — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### G06 · Pantallas con colores fijos que no cambian con el tema — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### G07 · Animaciones que no respetan el movimiento reducido — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `e7-evidencia.mjs g07` → 2 archivos animan sin mirar el movimiento reducido en su propio código: `src/components/Confetti.tsx` y `src/components/ExerciseImage.tsx` |
| V2 | PASA | Mismo sha256 `0c9c51a2112b` |
| V3 | PASA | Una copia con `withTiming(1)` y sin mirar el movimiento reducido → detectada |
| V4 | PASA | Los 2 lo respetan **desde quien los llama**: `src/app/(tabs)/today.tsx:650` solo pinta `<Confetti>` si `!reducedMotion` (y si las celebraciones están activadas); `src/app/exercise.tsx:40` lee `useReducedMotion()` y `:67` solo pasa `playing` cuando no hay movimiento reducido, salvo que la persona lo pida con el botón (`:73`) |
| V5 | PASA | Revisión por otra vía: `git grep "<Confetti"` = 1 uso (`today.tsx:651`); `ExerciseImage … playing=` solo se usa en `exercise.tsx:108` (el otro `playing=` de `chatView.tsx:471` es de audio) |

Corrección propia: la primera versión del script marcaba 5 archivos porque su expresión no reconocía `useReducedMotion` (`LogoCEntrance`, `ScanOverlay` y `Sw15BodyMap` sí lo usan). Se corrigió.
Resultado: no se encontró ninguna animación que ignore el movimiento reducido.

### G08 · Cada campo con etiqueta y error asociado — **NO VERIFICADO**
V1–V5: NO VERIFICADO.
