# Encargo 5 para Nemotron · proyecto desde cero: «herramientas del equipo» · 13-dic-2026

**Para:** Nemotron. **Rama NUEVA y aparte:** `nemotron/herramientas` (créala desde el commit más nuevo de `claude/expo-calorie-counter-app-8ltevm`; no mezcles con `nemotron/trabajo-1`). **Prioridad:** después de las 9 tareas devueltas del encargo 3; puedes intercalar con las del encargo 4 si te atascas.
**Objetivo:** dos herramientas de línea de comandos que hoy hace Claude a mano en cada ciclo y gasta muchos tokens. Si funcionan, se usan en todos los ciclos futuros.

## Reglas duras
- Solo archivos NUEVOS en `tools/equipo/` (y sus pruebas en `tools/equipo/__tests__/`). No edites nada existente.
- Solo módulos integrados de Node (`node:fs`, `node:path`, `node:crypto`, `node:child_process`, `node:test`). Sin dependencias nuevas, sin red, sin `git push`, sin `git commit` automático, sin claves.
- Pruebas con `node --test tools/equipo/__tests__/`. Deben pasar y FALLAR si rompes la lógica (demuéstralo en cada herramienta: inserta un fallo, pega la prueba que cae, devuélvelo).
- Triple chequeo del encargo 3, plantilla de informe incluida: `docs/nemotron/HERR-INFORME.md`.
- Nada de datos personales de Marcos o clientes en ejemplos de prueba: usa datos inventados y dilo.

## Herramienta 1 · `tools/equipo/verificar-reporte-pc.mjs`
**Para qué:** cuando Claude PC entrega un QA (CSV + carpeta de evidencia), comprobarlo en un segundo sin gastar tokens.
**Uso:** `node tools/equipo/verificar-reporte-pc.mjs --csv <ruta.csv> --evidencia <carpeta> [--col-resultado=resultado] [--solo-pasa]`
**Qué hace:**
1. Lee el CSV (con comillas y saltos de línea dentro de celdas) y detecta las filas con resultado PASA / FALLA / NO PROBADO.
2. De las notas extrae los archivos de evidencia citados y los prefijos de SHA-256 (descubre el formato real mirando `docs/QA_ZTE_62.csv` y `docs/QA_ENCARGO_74.csv`/`75.csv` en la rama `reporte-calidad`; no inventes el formato).
3. Comprueba que cada archivo citado existe en la carpeta y que el SHA coincide. Para .txt/.log/.xml/.csv/.json compara también tras normalizar fin de línea (CRLF→LF), porque Git los cambia.
4. Escanea los archivos de texto de la carpeta buscando datos personales: correos, teléfonos (formatos de RD y de EE. UU.), tokens y claves largas. Informa archivo:línea y tipo, NUNCA el valor.
5. Lista las filas PASA sin ninguna evidencia citada.
6. Salida: resumen en 10 líneas (`filas`, `PASA/FALLA/NO PROBADO`, `citas ok/faltan/sha distinto`, `datos personales: n`, `PASA sin evidencia: n`) y código de salida 1 si hay algo malo.
**Verdad conocida para validar (de Claude):** en `reporte-calidad`, commit `49633f2b`, el CSV `docs/QA_ZTE_62.csv` y la carpeta `assets/ui/qa/qa-zte-62/` dan: 24 PASA, 83 citas, **83 ok, 0 faltan, 0 SHA distinto**, y **0 correos o teléfonos reales**. Tu herramienta debe reproducir exactamente esos números. Si da otros, está mal.
**Pruebas obligatorias:** carpeta de ejemplo inventada con (a) todo bien, (b) un archivo citado que falta, (c) un SHA alterado, (d) un correo falso `prueba@ejemplo.test`, (e) una fila PASA sin evidencia, (f) un archivo con CRLF. Cada caso debe detectarse.

## Herramienta 2 · `tools/equipo/armar-candidata.mjs`
**Para qué:** automatizar «armar la candidata N» sin los errores que ya cometimos (bundle vacío por usar un SHA en vez de una rama; LEEME con el SHA en blanco).
**Uso:** `node tools/equipo/armar-candidata.mjs --worktree <ruta> --base <sha> --numero <N> [--saltar-store] [--simular]`
**Qué hace (por defecto en modo SIMULAR: imprime lo que haría sin escribir nada):**
1. Verifica que el árbol esté limpio (`git status --porcelain` vacío) y que `--base` sea antecesor de HEAD (`git merge-base --is-ancestor`).
2. Corre y registra el resultado REAL de: `npx tsc --noEmit`, `CI=true npx jest` (suites/pruebas/omitidas/fallos leídos de la salida), `npm run verify:qa-config` y, si no se pide `--saltar-store`, `npm run verify:store`.
3. Si alguna falla, se detiene y NO crea nada.
4. Crea el bundle incremental `base..HEAD` usando el NOMBRE de la rama actual (no un SHA suelto), lo verifica con `git bundle verify`, **se niega a crear un bundle vacío**, y calcula su SHA-256 y el árbol (`git rev-parse HEAD^{tree}`) DESPUÉS de crearlo.
5. Escribe `assets/ui/qa/candidata-N/LEEME.md` con: número, commit corto, base, contenido (lo deja como `<<COMPLETAR por Claude>>`), SHA-256, árbol, y el resultado real de cada comprobación. El SHA nunca puede quedar vacío: si no se pudo calcular, aborta.
6. NO hace commit ni push. Imprime los comandos que Claude correría para eso.
**Pruebas obligatorias:** en un repositorio git temporal creado por la prueba (con `git init`, 3 commits y una rama): (a) árbol sucio → rechaza, (b) base que no es antecesora → rechaza, (c) caso feliz con `--saltar-store` y comandos de comprobación falsos (acepta una variable `CF_CMD_*` para sustituir tsc/jest/verify en las pruebas), (d) bundle vacío → rechaza, (e) LEEME sin SHA imposible, (f) modo simular no escribe archivos.

## Cómo se acepta (auditoría de Claude, 5 pasos)
1. `node --test tools/equipo/__tests__/` pasa; corro además `npx tsc --noEmit` y `CI=true npx jest` completos de la app (no deben cambiar).
2. `git diff --stat origin/claude/expo-calorie-counter-app-8ltevm..nemotron/herramientas` solo muestra archivos nuevos en `tools/equipo/` y tu informe.
3. Pruebo cada herramienta con un fallo introducido por mí.
4. Verificador: lo corro sobre `QA_ZTE_62.csv` y debe dar 83/83/0/0 y 0 datos personales. También sobre el QA 74 y 75.
5. Armar candidata: la corro en modo simular sobre `/home/user/wt/cand11` y comparo con lo que yo haría a mano.
Pasa solo si los 5 pasos salen limpios. Si no, devuelvo la herramienta entera con el motivo exacto.

## Entrega
Commit por herramienta, push a `nemotron/herramientas`, y `docs/nemotron/HERR-INFORME.md` (≤40 líneas) con: qué hace cada una, comandos de prueba con su salida real, límites conocidos y qué NO verificaste.

---
## Dictamen de Claude (13 dic.) — encargo 5 ENTREGADO, aceptado con 3 correcciones

Cumple: rama `nemotron/herramientas`, solo archivos nuevos (5), 16 pruebas pasan con `node --test tools/equipo/__tests__/*.test.mjs`.
Auditado con el CSV real del QA 74 (27 filas): el resumen sale bien (15 PASA, 7 FALLA, 2 NO PROBADO, 84 citas, salida 1 por filas malas) PERO:
1. **Falsos positivos de datos personales:** escanea las capturas PNG como si fueran texto y reporta 27 «[email]» (todos en `zte/emg_isqui.png`). Debe saltar binarios (png, jpg, mp4, webp, bundle) y escanear solo texto (csv, txt, log, md, xml, json). Añade una prueba que pase un PNG con bytes que parezcan un correo y no lo marque.
2. **El comando del encargo falla:** `node --test tools/equipo/__tests__/` (con carpeta) da MODULE_NOT_FOUND en Node 22. Deja un `package.json` mínimo en `tools/equipo/` con `"test": "node --test __tests__/*.test.mjs"` o documenta el comando que sí funciona.
3. **No se reprodujo el QA 73** (24 PASA, 83 citas, 83 ok): dime en qué commit y archivo lo probaste; el archivo ya no está en `reporte-calidad`. Sin ese dato la herramienta no queda validada contra el caso de referencia. Pásame el comando exacto y su salida.
`armar-candidata.mjs`: sus 8 pruebas pasan; no la he corrido sobre un worktree real (tarda ~6 min). La corro yo después de las correcciones.
Cuando esté, vuelve a empujar a la misma rama y escribe en `HERR-INFORME.md` qué cambió.
