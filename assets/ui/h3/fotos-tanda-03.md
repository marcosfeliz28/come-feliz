# H3 · Fotos faltantes · Tanda 03

Fecha: 2026-11-25  
Estado: **3/6 aprobadas y entregadas; 3/6 rechazadas; pendientes de registro e integración por Claude**

## Cotejo previo anti-duplicados

Se compararon la matriz de 153, `foodPhotoIds.ts` y los directorios `assets/food-photos/thumbs/` y `assets/food-photos/webp/` en `chatgpt/visual` y `claude/expo-calorie-counter-app-8ltevm`.

- Ambas ramas seguían con 93/153 IDs registrados.
- Los seis candidatos y sus 12 destinos estaban ausentes en ambas ramas.
- Se excluyeron los IDs ya servidos en las tandas 01/02.
- No se modificó ningún registro de aplicación.

## Resultado

| ID | Nombre | Trabajo Higgsfield | Resultado |
|---|---|---|---|
| `b-whey` | Proteína whey en polvo | `fd3e141e-b8bd-43c2-933b-1d8d8fcab6f7` | Aprobada y entregada |
| `b-granola` | Granola | `33c054f1-b8fd-4aab-9fb4-4f966516648e` | Aprobada y entregada |
| `b-corn-flakes` | Cereal de maíz | `bce9ccc3-1c16-4045-a1c2-9b482b8355a2` | Aprobada y entregada |
| `b-salchicha` | Salchicha tipo hot dog | `d797a069-2c48-402f-80b4-c0aca53d97b1` | Rechazada: tres piezas; la matriz exige dos |
| `b-pan-integral` | Pan integral de molde | `908ceea6-865d-47fe-97ca-2b1684ce090c` | Rechazada: tres rebanadas; la matriz exige dos |
| `b-pan-blanco` | Pan blanco de molde | `039285ba-cf31-4de4-b5d2-c058f990328f` | Rechazada: tres rebanadas y plato añadido |

No se hicieron reintentos. Los rechazados no se guardan como activos.

## Archivos aprobados

| ID | 1024 WebP | Miniatura 384 WebP |
|---|---:|---:|
| `b-whey` | 90,572 B · `01db8885…` | 9,344 B · `916d6301…` |
| `b-granola` | 99,296 B · `4e6ed9b3…` | 12,108 B · `7a55fde8…` |
| `b-corn-flakes` | 94,814 B · `291d2cfc…` | 12,312 B · `f2d4ea20…` |

Rutas:

- detalle: `assets/food-photos/webp/<id>.webp`
- lista: `assets/food-photos/thumbs/<id>.webp`

## Generación y coste

- El modelo usado fue `z_image`; la fuente resultó 2048×2048 PNG.
- Se enviaron seis solicitudes distintas en un solo lote, sin reintentos.
- Estimación confirmada antes de generar: **0.9 créditos exactos** (0.15 por imagen).
- La respuesta de generación no expuso un débito final separado.

El modelo `aurora-img-alpha` de las tandas anteriores ya no estaba disponible en el catálogo. Se mantuvo el mismo brief editorial y se eligió una alternativa vigente de menor coste.

## QA realizado

- Inspección comparativa 3×2 y revisión por sujeto.
- Aprobadas: sujeto correcto, textura natural, encuadre completo y ausencia de texto, marca, envase o agua.
- Rechazadas: desvíos objetivos frente a cantidad/composición de la matriz.
- Conversión con metadatos eliminados: 1024² WebP calidad 90 y 384² WebP calidad 85.
- Formato, dimensiones, peso y SHA-256 comprobados tras conversión.

## Pendiente para Claude

1. Registrar únicamente `b-whey`, `b-granola` y `b-corn-flakes`.
2. Ejecutar el importador/validador existente.
3. Probar miniatura 384 en lista y detalle 1024 en ficha.
4. No usar los tres trabajos rechazados como activos.
