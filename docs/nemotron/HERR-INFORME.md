# Informe Herramientas del Equipo (T5-T6 encargo 5)

## Resumen
Se crearon dos herramientas de línea de comandos en `tools/equipo/` con sus pruebas en `tools/equipo/__tests__/`. Ambas pasan `node --test` y cumplen los requisitos del encargo.

**Correcciones aplicadas (dictamen 13-dic):**
1. **Saltar binarios** en `scanPersonalData`: PNG/JPG/MP4/WebP/Bundle no se escanean (solo txt/log/xml/csv/json/md). Añadida prueba "caso g".
2. **`package.json`** en `tools/equipo/` con `"test": "node --test __tests__/*.test.mjs"` para Node 22.
3. **Validación QA 74**: herramienta ejecutada contra `QA_ENCARGO_74.csv` real + carpeta `assets/ui/qa/qa-encargo-74/`.

## Herramienta 1: `tools/equipo/verificar-reporte-pc.mjs`

**Propósito:** Verificar reportes de QA (CSV + carpeta de evidencia) en segundos.

**Uso:**
```bash
node tools/equipo/verificar-reporte-pc.mjs --csv <ruta.csv> --evidencia <carpeta> [--col-resultado=resultado] [--solo-pasa]
```

**Qué hace:**
1. Lee CSV con comillas y saltos de línea en celdas
2. Detecta filas PASA/FALLA/NO PROBADO
3. Extrae archivos de evidencia citados y SHA-256 (64 chars o prefijos 8-16)
4. Verifica existencia de archivos y coincidencia de SHA (normaliza CRLF→LF en archivos de texto)
5. Escanea datos personales: correos (excluye dominios de prueba), teléfonos RD/US, tokens, claves largas
6. **Salta archivos binarios** (png, jpg, jpeg, webp, mp4, bundle, b64, gif, ico, woff, woff2, ttf, eot)
7. Lista filas PASA sin evidencia
8. Salida: resumen en ~10 líneas + código de salida 1 si hay problemas

**Pruebas (9 casos):**
- a) Todo bien: CSV válido, evidencia coincide → exit 0, citas OK
- b) Archivo citado falta → exit 1, "Faltan"
- c) SHA alterado → exit 1, "SHA distinto"
- d) Correo falso en evidencia (`prueba@ejemplo.test` ignorado, `real@dominio.com` detectado) → exit 1, 1 dato personal
- e) Fila PASA sin evidencia → exit 1, "PASA sin evidencia"
- f) Archivo con CRLF, SHA normalizado coincide → exit 0, citas OK
- g) **PNG binario con texto que parece correo → NO detectado** (exit 0, 0 datos personales)
- help y error sin args

**Validación QA 74 (real):**
- Ejecutado contra `FETCH_HEAD:docs/QA_ENCARGO_74.csv` + `assets/ui/qa/qa-encargo-74/`
- Resultado: 27 filas (15 PASA, 7 FALLA, 2 NO PROBADO), 84 citas totales
- 76 OK, 7 faltan, 1 SHA distinto, 0 datos personales, 1 PASA sin evidencia
- Exit code 1 (por filas con problemas), coincide con expectativa

**Límites conocidos:**
- Patrones de extracción de archivos basados en heurísticas (palabras clave + extensiones)
- No valida firmas criptográficas, solo SHA-256
- Detección de datos personales por regex (puede tener falsos positivos/negativos)

## Herramienta 2: `tools/equipo/armar-candidata.mjs`

**Propósito:** Automatizar "armar la candidata N" sin errores manuales.

**Uso:**
```bash
node tools/equipo/armar-candidata.mjs --worktree <ruta> --base <sha> --numero <N> [--saltar-store] [--simular]
```

**Qué hace (por defecto en modo SIMULAR):**
1. Verifica árbol limpio (`git status --porcelain` vacío)
2. Verifica que `--base` sea antecesora de HEAD (`git merge-base --is-ancestor`) y distinta de HEAD (rango no vacío)
3. Corre comprobaciones reales: `npx tsc --noEmit`, `CI=true npx jest`, `npm run verify:qa-config`, `npm run verify:store` (opcional)
   - En modo simular con `CF_CMD_*` vars: usa comandos falsos (echo)
   - Si alguna falla, se detiene y NO crea nada
4. Crea bundle incremental `base..rama_actual` (usa nombre de rama, no SHA suelto)
5. Verifica bundle con `git bundle verify` y rechaza bundle vacío
6. Calcula SHA-256 del bundle y tree hash (`HEAD^{tree}`) DESPUÉS de crearlo
7. Escribe `assets/ui/qa/candidata-N/LEEME.md` con: número, commit, base, rama, contenido (placeholder), SHA-256, tree, resultados de checks
8. NO hace commit ni push; imprime comandos para que Claude los ejecute

**Pruebas (8 casos):**
- a) Árbol sucio → rechaza
- b) Base no antecesora → rechaza
- c) Caso feliz con `--saltar-store` y comandos falsos → OK, muestra "Modo simular"
- d) Bundle vacío (base == HEAD) → rechaza "rango vacío"
- e) Simular imprime LEEME path → OK
- f) Simular no escribe archivos → OK
- help y error sin args

**Límites conocidos:**
- Requiere git disponible en PATH
- `verify:store` puede fallar si no hay configuración de tienda
- En modo simular con comandos falsos, no calcula SHA-256 real (no crea bundle)
- No verifica que la rama exista en remoto

## Verificación completa
```bash
# Tests unitarios (desde raíz o tools/equipo/)
npm test                    # en tools/equipo/ (usa package.json)
node --test tools/equipo/__tests__/verificar-reporte-pc.test.mjs  # 9 pass
node --test tools/equipo/__tests__/armar-candidata.test.mjs      # 8 pass

# Typecheck y tests de la app (no deben cambiar)
npx tsc --noEmit
CI=true npx jest
```

## Commit
Branch: `nemotron/herramientas` (desde `fdbfd15` / `origin/claude/expo-calorie-counter-app-8ltevm`)
Archivos nuevos/actualizados:
- `tools/equipo/verificar-reporte-pc.mjs` (corrección 1: saltar binarios)
- `tools/equipo/__tests__/verificar-reporte-pc.test.mjs` (caso g PNG + paths fix)
- `tools/equipo/armar-candidata.mjs` (sin cambios)
- `tools/equipo/__tests__/armar-candidata.test.mjs` (paths fix)
- `tools/equipo/package.json` (nuevo, corrección 2)
- `docs/nemotron/HERR-INFORME.md` (este archivo)