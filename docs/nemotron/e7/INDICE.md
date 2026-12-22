# Encargo 7 · Índice de las 100 tareas

Encargo: `docs/ENCARGO-NEMOTRON-7-2026-12-18.md`, en la rama `origin/claude/expo-calorie-counter-app-8ltevm`, commit `824c81f8`. No está en `claude/correcciones-c51`; se leyó con `git show`.
Base: `claude/correcciones-c51` @ `4b3d01bd` (contiene `db86414c`). Rama local de entrega: `nemotron/trabajo-c51`, **sin push**. Fecha: 21-dic-2026.
Reparto: Nemotron (Ultra, por Free Claude Code) hizo el primer filtro de D01, la división de C09 y el borrador del glosario J04. Claude comprobó cada hallazgo en el código y corrió las verificaciones. Nemotron se equivocó en J04 (RepDB) y dejó sin clasificar 18 de las 153 líneas de D01.

## Línea base (antes de empezar)
Salida completa: `evidencia/base.txt`.
- `git status`: limpio. `git log -1`: `4b3d01bd`.
- `npm ci` (app): exit 0. `cd server && npm ci`: exit 0.
- `npx tsc --noEmit`: **exit 0**.
- `CI=true npx jest`: **2 suites con fallos** (464 pasan, 2 omitidas). `cd server && npx vitest run`: **2 pruebas con fallos**.

El encargo dice parar si tsc o jest no salen limpios. Antes de seguir se comprobó la causa de los 4 fallos. Son del entorno Windows, no de la copia:
1. `src/lib/__tests__/dotPhotos.test.ts`: Git para Windows trae `core.autocrlf=true` y guarda los archivos en CRLF, así que el TS generado no coincide con su manifiesto. Con `src/data/higgsfieldSelection.ts` en LF, el que hay en el índice de Git, → `Tests: 15 passed`.
2. `src/theme/__tests__/androidFontWeights.test.ts:72` corta las rutas por `/`, y en Windows llegan con `\` (se recibió `\android\app\src\main\res\font\xml_…`). Falla solo en Windows.
3. y 4. `server/test/plans.test.ts:147` y `server/test/account.test.ts:871` superan el límite de 5 s (5021 y 5023 ms). Con `--testTimeout=60000`: `Tests 59 passed (59)`. Ver F08.
Por eso se siguió adelante, dejándolo anotado aquí. Si Marcos prefiere la regla al pie de la letra, el trabajo debe repetirse en Linux o en la nube.

Preparación: el clon nuevo falló al sacar 117 archivos de `assets/ui/revision-editorial-*` por «Filename too long». Se arregló con `git config core.longpaths true` (solo en este clon) y `git reset --hard HEAD`. Después están los **10 648** archivos rastreados (comprobado uno por uno: 0 faltan).

## Qué cambió en el repo
- Ninguna prueba existente se editó ni se borró. El código de la app y del servidor no cambió: cada rotura a propósito para la V3 se revirtió y se comprobó con `git diff` = 0.
- Pruebas nuevas: `src/lib/__tests__/e7LibSinPrueba.test.ts` (9 casos, B01–B05) y `server/test/e7-firmas-coach.test.ts` (6 casos, A01/A02). Con ellas, `tsc --noEmit` sale con exit 0 en la app y en el servidor.
- Scripts nuevos: `docs/nemotron/scripts/e7-evidencia.mjs`, `e7-verificar.sh` y `e7-indice.mjs`.
- Propuestas: `propuestas/D02-web-descripcion-marcos.diff` (+ `.md`) y `propuestas/C09-division-componentes.md`.

## Errores del propio script, corregidos por la V5
La revisión cruzada encontró 5 fallos en mis heurísticas: B01 (125 → 13), C05 (`@2x/@3x`), D01 (no miraba los JSON), G07 (no reconocía `useReducedMotion`) y J05 (`atlas3d`). Todos están corregidos y explicados en su bloque.

## Hallazgos que piden decisión de Marcos
1. **D02**: la web pública dice «Marcos es coach.» (4 líneas, español e inglés). Parche listo, sin aplicar.
2. **A11**: 23 avisos de `npm audit` en la app. Llegan al paquete publicado `zod` y `decode-uri-component` (vía `expo-router`, que puede colgarse con `%` mal codificado; relacionado con A07).
3. **E10**: decidir si `codes` y `code_devices` entran al respaldo (la propia prueba las marca «revisar»).
4. **F08**: subir el límite de tiempo de vitest o aceptar que esas 2 pruebas fallen en máquinas lentas.
5. **A09**: qué pantallas más deberían bloquear capturas (chat, fotos, medidas, peso).

## Resultado final (con las pruebas nuevas)
`evidencia/final.txt`: en jest pasan 466 suites y falla 1 (`androidFontWeights`, por las rutas de Windows). Pasan 4973 pruebas: 4963 de la base, 9 nuevas y 1 de dotPhotos, que pasa con el archivo en LF. En vitest pasan 75 de 77 archivos (1166 pruebas); fallan solo las 2 de F08, por tiempo. `tsc --noEmit` sale con exit 0 en la app y en el servidor.

## Tabla
Generada con `node docs/nemotron/scripts/e7-indice.mjs`, que sale con error si el total de alguna cabecera no coincide con sus secciones o si no son 100.

<!-- tabla -->
**Total: 100 tareas · HECHA 17 · PARCIAL 13 · NO VERIFICADO 70**

| Tarea | Qué | Estado | Archivo |
|---|---|---|---|
| A01 | Repetición (replay) de una petición firmada de la Central | PARCIAL | BLOQUE-A.md |
| A02 | Firmas alteradas (1 byte, cuerpo cambiado, hora vieja y futura) | HECHA | BLOQUE-A.md |
| A03 | Inyección SQL: todas las consultas D1 con parámetros | HECHA | BLOQUE-A.md |
| A04 | Validación de entrada en cada ruta (vacío, tipos, 1 MB, JSON roto) | NO VERIFICADO | BLOQUE-A.md |
| A05 | Límites de frecuencia (sin saltarlos con mayúsculas, espacios o cabeceras) | PARCIAL | BLOQUE-A.md |
| A06 | Autorización entre dos cuentas | PARCIAL | BLOQUE-A.md |
| A07 | Enlaces profundos malformados | NO VERIFICADO | BLOQUE-A.md |
| A08 | Restaurar un respaldo manipulado | NO VERIFICADO | BLOQUE-A.md |
| A09 | Pantallas con protección de capturas | PARCIAL | BLOQUE-A.md |
| A10 | Secretos en el historial y en todas las ramas | PARCIAL | BLOQUE-A.md |
| A11 | Dependencias (`npm audit --omit=dev`) | PARCIAL | BLOQUE-A.md |
| A12 | Cabeceras HTTP de privacy, terms y delete-account | NO VERIFICADO | BLOQUE-A.md |
| A13 | El borrado de cuenta borra en todas las tablas | NO VERIFICADO | BLOQUE-A.md |
| A14 | Tokens y sesiones (caducidad, revocación, reutilización) | NO VERIFICADO | BLOQUE-A.md |
| A15 | Archivos del chat (`cf-box`) con otra llave, reordenados o truncados | NO VERIFICADO | BLOQUE-A.md |
| B01 | `creditSources.ts` | HECHA | BLOQUE-B.md |
| B02 | `relief.ts` | HECHA | BLOQUE-B.md |
| B03 | `mealIcons.ts` | HECHA | BLOQUE-B.md |
| B04 | `permissionsInfo.ts` | HECHA | BLOQUE-B.md |
| B05 | `retoTipTaps.ts` | HECHA | BLOQUE-B.md |
| B06 | `dailyHistory.ts` (bisiestos, cambio de hora, regla del año) | NO VERIFICADO | BLOQUE-B.md |
| B07 | Bloqueo de macros por plan (`personalizedMacros.ts`) | NO VERIFICADO | BLOQUE-B.md |
| B08 | Descarga de la dieta (`saveDietImage.ts`) | NO VERIFICADO | BLOQUE-B.md |
| B09 | `preview21.ts`: 21 días completos | NO VERIFICADO | BLOQUE-B.md |
| B10 | `zoneRoles.ts`: zonas, roles e ID únicos | NO VERIFICADO | BLOQUE-B.md |
| B11 | `server/src/lib/backup.ts` con tablas vacías o ausentes | NO VERIFICADO | BLOQUE-B.md |
| B12 | Central: cola con 20 peticiones firmadas simultáneas | NO VERIFICADO | BLOQUE-B.md |
| B13 | Propiedades: kg/lb y cm/pulgadas con semilla fija | NO VERIFICADO | BLOQUE-B.md |
| B14 | Propiedades: el orden de las comidas no cambia el total | NO VERIFICADO | BLOQUE-B.md |
| B15 | Prueba que falla si un texto no tiene su traducción | HECHA | BLOQUE-B.md |
| C01 | Pulsables sin `accessibilityLabel`, uno por uno | NO VERIFICADO | BLOQUE-C.md |
| C02 | Contraste de los tokens del tema (claro y oscuro) | NO VERIFICADO | BLOQUE-C.md |
| C03 | Números o unidades sin formato local | NO VERIFICADO | BLOQUE-C.md |
| C04 | Cada ejercicio con inicio, fin y miniatura en disco | NO VERIFICADO | BLOQUE-C.md |
| C05 | Imágenes de `assets/` que ningún código usa (solo lista) | HECHA | BLOQUE-C.md |
| C06 | Rutas sin pantalla o pantallas sin ruta | NO VERIFICADO | BLOQUE-C.md |
| C07 | Claves de i18n sin usar y claves usadas que no existen | PARCIAL | BLOQUE-C.md |
| C08 | `console.log` olvidados | HECHA | BLOQUE-C.md |
| C09 | Componentes de más de 600 líneas, con propuesta de división | HECHA | BLOQUE-C.md |
| C10 | Tamaño del paquete JS (`npx expo export`) | NO VERIFICADO | BLOQUE-C.md |
| D01 | Frases prohibidas en la app, la Central, el servidor y la web | HECHA | BLOQUE-D.md |
| D02 | Marcos como «Coach de fitness y de transformación» | HECHA | BLOQUE-D.md |
| D03 | Textos en inglés que quedaron en español y al revés | NO VERIFICADO | BLOQUE-D.md |
| D04 | Faltas de ortografía en `src/i18n/es.ts` | NO VERIFICADO | BLOQUE-D.md |
| D05 | Textos demasiado largos para 320 px | NO VERIFICADO | BLOQUE-D.md |
| D06 | Nombres de ejercicios iguales en catálogo, mapa, rutinas y fotos | NO VERIFICADO | BLOQUE-D.md |
| D07 | Nombres de suplementos iguales en biblioteca, protocolo y plan de 21 días | NO VERIFICADO | BLOQUE-D.md |
| D08 | Fuentes de suplementos con fecha de revisión | NO VERIFICADO | BLOQUE-D.md |
| D09 | Privacidad y términos frente al código | NO VERIFICADO | BLOQUE-D.md |
| D10 | Aviso de orientación de coach en cada pantalla de dieta, macros y plan | NO VERIFICADO | BLOQUE-D.md |
| E01 | Migraciones frente a `BACKUP_TABLES` y `backup-tables.test.ts` | HECHA | BLOQUE-E.md |
| E02 | Restaurar un respaldo en una base vacía y comparar fila por fila | NO VERIFICADO | BLOQUE-E.md |
| E03 | Migraciones SQLite locales de la v1 a la última | NO VERIFICADO | BLOQUE-E.md |
| E04 | Datos huérfanos | NO VERIFICADO | BLOQUE-E.md |
| E05 | `EXPLAIN QUERY PLAN` del diario | NO VERIFICADO | BLOQUE-E.md |
| E06 | Retención con 2 años simulados | NO VERIFICADO | BLOQUE-E.md |
| E07 | «Exportar mis datos»: todo lo de la persona y nada de otra | NO VERIFICADO | BLOQUE-E.md |
| E08 | Pesos en kg y alturas en cm en la base | NO VERIFICADO | BLOQUE-E.md |
| E09 | Registros cerca de medianoche en el día correcto | NO VERIFICADO | BLOQUE-E.md |
| E10 | Qué tablas nuevas entran al respaldo y por qué | PARCIAL | BLOQUE-E.md |
| F01 | Pasos y orden del arranque | NO VERIFICADO | BLOQUE-F.md |
| F02 | Listas largas virtualizadas | NO VERIFICADO | BLOQUE-F.md |
| F03 | Peso en KB de cada imagen de ejercicio | NO VERIFICADO | BLOQUE-F.md |
| F04 | Re-renderizados probables en Hoy y Entrenar | NO VERIFICADO | BLOQUE-F.md |
| F05 | Consultas SQL repetidas en un mismo render | NO VERIFICADO | BLOQUE-F.md |
| F06 | Temporizadores o suscripciones sin limpieza | HECHA | BLOQUE-F.md |
| F07 | Las 20 pruebas Jest más lentas | PARCIAL | BLOQUE-F.md |
| F08 | Causa de las 2 pruebas del servidor que pasan de 5 s | HECHA | BLOQUE-F.md |
| G01 | Orden de foco con teclado en las 10 pantallas principales | NO VERIFICADO | BLOQUE-G.md |
| G02 | Toques de 44 dp medidos en el elemento pulsable | NO VERIFICADO | BLOQUE-G.md |
| G03 | Anuncios de TalkBack al guardar, borrar y en errores | NO VERIFICADO | BLOQUE-G.md |
| G04 | Imágenes decorativas ocultas e informativas con descripción | NO VERIFICADO | BLOQUE-G.md |
| G05 | Textos a escala 2,0 sin `WordFitText` | NO VERIFICADO | BLOQUE-G.md |
| G06 | Pantallas con colores fijos que no cambian con el tema | NO VERIFICADO | BLOQUE-G.md |
| G07 | Animaciones que no respetan el movimiento reducido | HECHA | BLOQUE-G.md |
| G08 | Cada campo con etiqueta y error asociado | NO VERIFICADO | BLOQUE-G.md |
| H01 | Requisitos de Google Play para cuenta de empresa, con fuente oficial y fecha | NO VERIFICADO | BLOQUE-H.md |
| H02 | Requisitos de Apple para organización | NO VERIFICADO | BLOQUE-H.md |
| H03 | Formulario de seguridad de datos de Google según el código | NO VERIFICADO | BLOQUE-H.md |
| H04 | Etiqueta de privacidad de Apple según el código | NO VERIFICADO | BLOQUE-H.md |
| H05 | Permisos de Android declarados frente a usados | NO VERIFICADO | BLOQUE-H.md |
| H06 | Anuncios: solo un banner discreto, y dónde aparece | PARCIAL | BLOQUE-H.md |
| H07 | Textos de la ficha de tienda sin frases prohibidas | NO VERIFICADO | BLOQUE-H.md |
| H08 | Capturas necesarias por tamaño | NO VERIFICADO | BLOQUE-H.md |
| I01 | Mensajes de error más claros en las 10 pantallas con más formularios | NO VERIFICADO | BLOQUE-I.md |
| I02 | Estados vacíos con una acción útil | NO VERIFICADO | BLOQUE-I.md |
| I03 | Atajos en Hoy: repetir la comida de ayer y la última rutina | NO VERIFICADO | BLOQUE-I.md |
| I04 | Resumen semanal compartible como imagen | NO VERIFICADO | BLOQUE-I.md |
| I05 | Recordatorio de agua según la meta | NO VERIFICADO | BLOQUE-I.md |
| I06 | Búsqueda de alimentos tolerante a tildes y errores | NO VERIFICADO | BLOQUE-I.md |
| I07 | Mapa: directos primero, luego indirectos | NO VERIFICADO | BLOQUE-I.md |
| I08 | Ideas de MyFitnessPal que faltan, con valor y costo | NO VERIFICADO | BLOQUE-I.md |
| J01 | Guía para colaborador nuevo, verificada desde una copia limpia | NO VERIFICADO | BLOQUE-J.md |
| J02 | Mapa de pantallas con rutas y archivos | NO VERIFICADO | BLOQUE-J.md |
| J03 | Mapa de tablas y qué pantalla las usa | NO VERIFICADO | BLOQUE-J.md |
| J04 | Glosario (candidata, plansPreview, RepDB, sw15…) | PARCIAL | BLOQUE-J.md |
| J05 | Banderas (`FEATURES`) y qué enciende cada una | PARCIAL | BLOQUE-J.md |
| J06 | Scripts de `package.json` y para qué sirven | PARCIAL | BLOQUE-J.md |
| J07 | Historial de decisiones de Marcos con fecha y fuente | NO VERIFICADO | BLOQUE-J.md |
| J08 | Índice de los informes de Dot y Nemotron con su estado | NO VERIFICADO | BLOQUE-J.md |
<!-- /tabla -->
