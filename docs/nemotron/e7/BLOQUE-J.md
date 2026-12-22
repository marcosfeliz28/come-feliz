# Bloque J · Documentación y equipo · 8 tareas

Base `4b3d01bd`, rama `nemotron/trabajo-c51`, 21-dic-2026.
**Totales del bloque: HECHA 0 · PARCIAL 3 · NO VERIFICADO 5.**

### J01 · Guía para colaborador nuevo, verificada desde una copia limpia — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Lo que sí se comprobó al preparar este encargo, útil para esa guía:
1. En Windows, `git clone` falla con «Filename too long» en 117 archivos de `assets/ui/revision-editorial-*`. Arreglo: `git config core.longpaths true` y `git reset --hard HEAD` en el clon. Probablemente era la causa de los «assets faltantes» del clon anterior.
2. Con `core.autocrlf=true` (lo trae Git para Windows), `src/lib/__tests__/dotPhotos.test.ts` falla porque el TS generado no coincide con su manifiesto. Con el archivo en LF pasa (15/15).
3. `src/theme/__tests__/androidFontWeights.test.ts:72` corta las rutas por `/` y en Windows llegan con `\`: falla solo en Windows.
4. Dos pruebas del servidor tardan 5–6 s y superan el límite de 5 s (ver F08).

### J02 · Mapa de pantallas con rutas y archivos — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### J03 · Mapa de tablas y qué pantalla las usa — **NO VERIFICADO**
V1–V5: NO VERIFICADO. La lista de tablas del servidor (43 creadas en migraciones; 22 respaldadas y 20 excluidas con motivo) está en BLOQUE-E, E01.

### J04 · Glosario (candidata, plansPreview, RepDB, sw15…) — **PARCIAL**
`docs/GLOSARIO.md` no contiene ninguno de los 4 términos (`grep -c` = 0 para cada uno). Nemotron redactó un borrador con citas (`evidencia/nemotron-j04.md`). Claude comprobó cada cita:
| Término | Veredicto | Evidencia |
|---|---|---|
| PREVIEW_BUILD | CORRECTO | `src/config.ts:131` |
| plansPreview | CORRECTO | `src/config.ts:196` (`plansPreview: PREVIEW_BUILD`); apagado en tienda según `docs/AUDITORIA.md:2337` |
| Higgsfield | CORRECTO | `docs/FOTOS_COMIDA_ESTADO.md:9` (12 fotos, GPT Image 2.6) y `docs/AUDITORIA.md:738` |
| Central | CORRECTO | `coach-app/src/*` |
| candidata | PARCIAL | Sí es la versión candidata que se valida antes de producción (`docs/DESPLIEGUE-SERVIDOR-2026-12-07.md:13`); lo de «producción corre la del 24 de noviembre» no se comprobó |
| RepDB | **FALSO** | Nemotron dice «servicio de base de datos usado para la funcionalidad de planes». Es la base gratuita de **ejercicios, dibujos y textos** (`src/i18n/en.ts:3638`; `docs/AUDITORIA.md:2614`, «RepDB, versión gratuita, repdb.co») |
| sw15 | DUDOSO | Atribuye a «SW-15» las 167 fichas de Explorar; la cita (`docs/CIFRAS-EJERCICIOS-2026-12-13.md:9`) habla de `ownExercises()`, no de que todas sean SW-15 |
| Dot | NO VERIFICADO | Lo de las 75 fichas está respaldado (`CIFRAS-EJERCICIOS…:11`); que Dot sea «ChatGPT» no aparece en la cita |

V1 (borrador) PASA · V2 NO VERIFICADO · V3 NO VERIFICADO · V4 (lectura de cada cita) PASA · V5 (cruce con `en.ts`) PASA. No se tocó `GLOSARIO.md`: añadir las entradas corregidas queda como propuesta.

### J05 · Banderas (`FEATURES`) y qué enciende cada una — **PARCIAL**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `src/config.ts:160`, `FEATURES`, con **8** banderas: `qaDemoPlan` (`:165`), `qaMacrosAdvanced` (`:171`, solo sin API ni claves de tienda), `coachMessages` (`:187`, `false`), `plansPreview` (`:196`, = `PREVIEW_BUILD`), `plansStore` (`:202`, `false`), `chat` (`:212`, `EXPO_PUBLIC_CHAT_ENABLED`), `atlas3d` (`:218`, desarrollo o `PLANS_PREVIEW=1`), `freezeOnBlur` (`:225`) |
| V2 | NO VERIFICADO | — |
| V3 | NO VERIFICADO | — |
| V4 | PASA | Uso por bandera (`git grep -o "FEATURES\.[a-zA-Z0-9]*"`): plansPreview 44, chat 40, plansStore 29, qaDemoPlan 7, coachMessages 3, qaMacrosAdvanced 2, freezeOnBlur 2, atlas3d 2 |
| V5 | PASA | El primer conteo salió con 7 y una bandera `atlas` que no existía: el patrón cortaba en el dígito. Corregido: `atlas3d` en `src/app/workout.tsx:53` y `src/components/Atlas3D.tsx:35` |

Falta, para dar la tarea por hecha: qué pantalla enciende cada una.

### J06 · Scripts de `package.json` y para qué sirven — **PARCIAL**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | 11 scripts: `start`, `eas-build-post-install` (revisa los derechos de las fotos de suplementos en producción), `android`, `ios`, `test` (jest), `typecheck` (tsc), `lint`, `doctor`, `check:supplement-links`, `verify:qa-config`, `verify:store` |
| V2 | PASA | Mismo sha256 `c0af4934e549` |
| V3 | PASA | Una copia con un solo script → `scripts: 1` |
| V4 | PASA | `package.json`, campo `scripts` |
| V5 | PASA | `node -e` con `require("./package.json")` = 11 |

Ejecutados: solo `typecheck` (exit 0) y `test` (ver la línea base). Faltan `verify:qa-config` y `verify:store`, que exporta el paquete de Android (pesado y escribe la salida de la compilación). `check:supplement-links` pide cada URL de las fuentes de suplementos a sitios de terceros (`scripts/check-supplement-links.mjs:9`) y escribe un reporte en `docs/reportes/`: no se corrió, porque el encargo pide no abrir sitios de terceros en masa.

### J07 · Historial de decisiones de Marcos con fecha y fuente — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### J08 · Índice de los informes de Dot y Nemotron con su estado — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Ubicaciones encontradas: `docs/revisiones-dot/`, `docs/REVISION-LOTE-DOT-2026-12-12.md`, `docs/nemotron/T3-RESUMEN.md` y esta carpeta `docs/nemotron/e7/`.
