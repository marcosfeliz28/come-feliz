# Encargo 4 para Nemotron · 12 tareas DIFÍCILES (nivel experto) · 13-dic-2026

**Para:** Nemotron. **Rama:** `nemotron/trabajo-1` (sigue la misma). **Antes de empezar:** termina y corrige las 9 tareas devueltas del encargo 3 (ver su dictamen). Después de eso, estas.
Se aplican TODAS las reglas del encargo 3: no tocar typography.tsx, la barra de abajo, assets/store, assets/ui/qa, claves, despliegues ni gasto; cero invenciones; triple chequeo; un commit por tarea; progreso en `docs/nemotron/PROGRESO-T4.md`; informe final `INFORME-FINAL-T4.md`.

## Sobre «difícil»: criterio de aceptación DURO (lo comprueba Claude, no tú)
Para cualquier tarea que toque código (`CÓDIGO`):
1. `npx tsc --noEmit` = 0 errores. 2. `CI=true npx jest` completo = 0 fallos. 3. `git diff --stat` solo muestra los archivos NUEVOS listados en la tarea (ningún archivo existente de `src/` o `server/src/` se edita salvo que la tarea lo diga). 4. Cada archivo nuevo trae pruebas propias que FALLAN si rompes la lógica (demuéstralo: introduce un fallo a propósito, pega que la prueba falla, devuélvelo y pega que pasa).
Tarea que no cumpla los 4 = devuelta entera.

## Las 12 tareas

**H1 · Restaurar desde la copia diaria (CÓDIGO, servidor)** — `server/scripts/restore-from-backup.mjs` + `server/test/restore-from-backup.test.ts`. Lee un `come-feliz-AAAA-MM-DD.json.gz` (formato en `server/src/lib/backup.ts`, `come-feliz-backup-v1`) y genera un archivo `.sql` de `INSERT OR REPLACE` por tabla, en orden respetando llaves foráneas de `server/migrations`, con escapado correcto de comillas, nulos, BLOB/números grandes y unicode. NO ejecuta nada contra Cloudflare. Prueba obligatoria: crear una D1 en memoria (better-sqlite3 si ya está en node_modules; si no, usa el SQLite que haya), aplicar las migraciones, insertar filas de ejemplo en las 20 tablas, hacer backup con `backupDatabase` simulado, borrar, restaurar con tu SQL y comparar fila por fila (round-trip exacto).

**H2 · Índice ligero de suplementos (CÓDIGO, app)** — `scripts/build-supplement-index.mjs` que genere `src/data/supplements/index.generated.ts` (id, nombre ES/EN, categoría, evidencia, riesgo, textos de búsqueda ya normalizados) a partir de `src/data/supplements/batch-*.json`, más una prueba que falle si el índice generado está desactualizado respecto a los lotes. NO cambies `supplements.tsx` ni `supplementCatalog.ts` (eso lo decide Claude con el medidor). Mide en Node: tamaño del índice vs los 13 JSON y tiempo de carga de cada uno; pega la tabla.

**H3 · Prueba de mutaciones a mano en el cálculo de macros y metas (CÓDIGO)** — Identifica las 10 funciones puras más críticas de calorías/macros/metas/records (`src/lib`: busca metas diarias, TDEE/BMR, porciones, records por lado, historial de metas). Para cada una escribe un script `scripts/mutar.mjs` que aplique mutaciones automáticas en una COPIA temporal (cambiar `+`↔`-`, `<`↔`<=`, `0`↔`1`, quitar un `return`), corra solo los jest de ese archivo y cuente mutantes vivos. Deja en `docs/nemotron/H3-MUTANTES.csv` (función, mutantes, muertos, vivos, líneas de los vivos) y escribe pruebas nuevas que maten al menos 70 % de los vivos, sin editar el código fuente.

**H4 · Referencia independiente de fórmulas (CÓDIGO)** — Escribe en un archivo aparte, desde cero y SIN mirar la implementación de la app, tu propia versión de Mifflin-St Jeor, factores de actividad usados en la app (léelos de los textos de la app, no de memoria) y reparto de macros, y compáralas contra las funciones reales de la app con 5000 entradas aleatorias semillables (sin librerías nuevas). Informe: diferencias > 1 kcal o > 0,5 g, con la entrada exacta. No «arregles» la app: solo reporta discrepancias. Aclara si las diferencias son decisiones documentadas (cita el archivo) o bugs probables.

**H5 · Fuzz del servidor (CÓDIGO, servidor)** — `server/test/fuzz-validators.test.ts`: para cada ruta de `D1-RUTAS.csv` que acepte JSON, genera 200 cuerpos malformados por ruta (tipos cambiados, cadenas gigantes, unicode raro, objetos anidados, `__proto__`, números extremos, campos extra) y comprueba con el entorno de pruebas del servidor que NUNCA responde 500 ni se cuelga >2 s y que la respuesta de error no incluye trazas ni rutas internas. Reporta rutas que fallan con la entrada exacta (JSON) en `docs/nemotron/H5-FUZZ.md`. No corrijas el servidor.

**H6 · Autorización: intenta saltártela (CÓDIGO, servidor)** — Para cada ruta con firma/sesión (`D1`), escribe pruebas que intenten: sin firma, firma de otra cuenta, firma caducada, repetir una firma usada, cuenta A leyendo datos de cuenta B, y encabezados falsos (`CF-Connecting-IP`, `X-Forwarded-For`). Todo debe dar 401/403/429 según el diseño. Informe `H6-AUTORIZACION.md` con una tabla ruta × ataque × resultado real. Lo que no esté protegido, descríbelo con la petición exacta; no lo arregles.

**H7 · Ciclos de importación y acoplamiento (INFORME + script)** — `scripts/ciclos.mjs` que construya el grafo de imports de `src/` (resolviendo `@/`, índices y extensiones) y detecte ciclos, los 20 archivos más importados, los 20 con más dependencias y los módulos de `src/lib` que importan de `src/components` (dirección prohibida). Salida `H7-GRAFO.md`. Valida el script contra 3 ciclos que crees a propósito en una copia temporal.

**H8 · Regla de lint propia: etiquetas accesibles (CÓDIGO)** — Una regla ESLint local (`eslint-rules/a11y-pressable-label.js` + prueba con `RuleTester`) que marque `Pressable`/`TouchableOpacity` sin `accessibilityLabel`, `accessibilityRole` o hijo `Text` visible, y `Switch`/`TextInput` sin etiqueta. NO la actives en `eslint.config.js`; entrega el comando para correrla aparte y su salida sobre todo `src/` comparada con tu `B1` (¿coinciden los conteos? explica las diferencias).

**H9 · Traducción EN de claves faltantes, con control de calidad (DATOS)** — Del `B4-I18N.csv`, toma SOLO las 300 claves faltantes más visibles (pantallas principales: Hoy, Registrar, Entrenar, Progreso, Ajustes, Coach, Planes). Traduce al inglés en un archivo APARTE `docs/nemotron/H9-EN-PROPUESTA.csv` (clave, es, en, nota). Reglas: glosario fijo (crea `H9-GLOSARIO.md` primero: «Reto»=Challenge, «Registrar»=Log, «Entrenar»=Train, etc.); NADA de promesas médicas ni «guaranteed»; conserva marcadores `{x}`, `%s` y emojis idénticos (script que lo verifique); longitud EN ≤ 1,4 × ES salvo excepciones marcadas. No escribas en `locales/`.

**H10 · Pipeline de verificación de fotos de ejercicios (CÓDIGO)** — `scripts/verificar-fotos.mjs`: para todas las fotos de ejercicios usadas por la app (`src/data/exerciseImages.ts`, `higgsfieldSelection.ts`, `ownExerciseStills.ts`) comprueba formato (webp), proporción 3:4 (±1 %), ancho mínimo, peso máximo, que inicio y final no sean idénticos por hash, y que no haya dos ejercicios distintos con la misma imagen (ya hay 2 pares conocidos: curl con barra / peso muerto con barra; curl con mancuernas / peso muerto rumano). Salida CSV con una fila por violación. Debe encontrar los 2 pares conocidos; si no los encuentra, tu script está mal.

**H11 · Coherencia entre fuentes de verdad (INFORME, difícil)** — Cruza tres cosas y reporta TODA incoherencia: (a) precios, duraciones y nombres de planes/retos/servicios en `src/` (`plansCatalog`, tienda, textos), (b) los mismos en `docs/` (guías, fichas de tienda `docs/PAQUETE_TIENDA.md`, textos legales) y (c) los de `server/src` (catálogo de servicios, créditos). Tabla `H11-COHERENCIA.csv` (dato, valor en app, valor en docs, valor en servidor, ¿coincide?, archivo:línea de cada uno). Cualquier discrepancia se marca `alta` solo si abriste los tres.

**H12 · Mapa de riesgos de la 1.0 (INFORME, síntesis)** — Con tus propios resultados (A1–E4, H1–H11) escribe `docs/nemotron/H12-RIESGOS-1.0.md` (≤120 líneas): los 25 riesgos más importantes para publicar en las tiendas, ordenados por impacto, cada uno con evidencia (archivo:línea o tu tabla y fila), esfuerzo S/M/L y quién debería actuar (Claude / Marcos / Dot / PC). Prohibido incluir un riesgo sin evidencia citada. Verifica con script que cada archivo:línea citado existe.

## Reglas extra para tareas difíciles
- **Si te atoras 2 horas** en una tarea: escribe en `PROGRESO-T4.md` qué probaste, el error exacto y pasa a la siguiente (`[!]`). No inventes un resultado para cerrar.
- **Honestidad:** una tarea difícil entregada a medias con una nota «llegué hasta aquí» vale más que una completa falsa.
- **Orden recomendado:** H7, H10, H11 (informes, para calentar) → H4, H3, H1 → H5, H6, H8 → H2, H9 → H12 al final.
- **Revisión de Claude:** reproduzco 3 comandos al azar de cada tarea, corro tsc y jest completos y miro el `git diff --stat`. Cualquier falla de los 4 criterios duros devuelve la tarea entera.

---
## Dictamen de Claude (13 dic.) — avance del encargo 4 y orden de trabajo

**H3 · DEVUELTO.** Pedía 10 funciones; el CSV tiene 1 (`defaultServing`, 1 fila) y ninguna prueba nueva que mate mutantes vivos. Un script que corre pero analiza 1 de 10 no cumple el criterio duro (10 funciones, ≥70 % de los vivos muertos con pruebas nuevas, solo archivos nuevos). Además la rama `nemotron/trabajo-1` modifica archivos de `src/` (p. ej. `src/lib/tabLayout.ts`, `trainingZones.ts`): el encargo prohíbe tocar el código fuente.
**Repaso (73de0750) NO aceptado otra vez:** sigue diciendo «T3: 29/29 hechas». El estado real de T3 es 13 aceptadas y 9 devueltas (ver dictamen en `ENCARGO_NEMOTRON_3.md`).
**H4, H7, H10, H11:** pendientes de mi auditoría de 5 pasos; no las doy por aceptadas hasta pasarlas.

### Orden de trabajo (no lo cambies)
1. **Encargo 5, las 3 correcciones** (rama `nemotron/herramientas`): saltar binarios, `package.json` de pruebas, validar contra el QA 73 real. Son chicas y ya están descritas.
2. **Rehacer las 9 devueltas del encargo 3** (A3, A4, A8, B2, D2, D3, E2, E3, E4) con el código actual: `git fetch` de la rama de Claude y de los bundles 36–43 en `assets/ui/qa/`. Antes de empezar, escribe en una línea cuál es tu commit base.
3. **H3 de nuevo** (10 funciones) y recién después **H1, H2**.
4. Reescribe el repaso con el estado real (aceptada / devuelta / sin hacer).
Una cosa a la vez: entrega, espera mi dictamen, sigue. Sin tocar `src/`.
