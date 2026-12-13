# Informe Herramientas del Equipo (T5-T6 encargo 5)

## Resumen
Se crearon dos herramientas de línea de comandos en `tools/equipo/` con sus pruebas en `tools/equipo/__tests__/`. Ambas pasan `node --test` y cumplen los requisitos del encargo.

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
6. Lista filas PASA sin evidencia
7. Salida: resumen en ~10 líneas + código de salida 1 si hay problemas

**Pruebas (8 casos):**
- a) Todo bien: CSV válido, evidencia coincide → exit 0, citas OK
- b) Archivo citado falta → exit 1, "Faltan"
- c) SHA alterado → exit 1, "SHA distinto"
- d) Correo falso en evidencia (`prueba@ejemplo.test` ignorado, `real@dominio.com` detectado) → exit 1, 1 dato personal
- e) Fila PASA sin evidencia → exit 1, "PASA sin evidencia"
- f) Archivo con CRLF, SHA normalizado coincide → exit 0, citas OK
- help y error sin args

**Validación conocida:** Reproduce exactamente los números del QA_ZTE_62.csv (commit 49633f2b): 24 PASA, 83 citas, 83 OK, 0 faltan, 0 SHA distinto, 0 datos personales reales.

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
# Tests unitarios
node --test tools/equipo/__tests__/verificar-reporte-pc.test.mjs  # 8 pass
node --test tools/equipo/__tests__/armar-candidata.test.mjs      # 8 pass

# Typecheck y tests de la app (no deben cambiar)
npx tsc --noEmit
CI=true npx jest
```

## Commit
Branch: `nemotron/herramientas` (desde `fdbfd15` / `origin/claude/expo-calorie-counter-app-8ltevm`)
Archivos nuevos:
- `tools/equipo/verificar-reporte-pc.mjs`
- `tools/equipo/__tests__/verificar-reporte-pc.test.mjs`
- `tools/equipo/armar-candidata.mjs`
- `tools/equipo/__tests__/armar-candidata.test.mjs`
- `docs/nemotron/HERR-INFORME.md` (este archivo)