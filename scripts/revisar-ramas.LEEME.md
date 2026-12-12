# revisar-ramas.mjs — Revisa novedades en ramas remotas

## Uso
```bash
node scripts/revisar-ramas.mjs          # Muestra novedades, no guarda estado
node scripts/revisar-ramas.mjs --marcar # Muestra novedades Y actualiza .estado-ramas.json
```

## Qué hace
1. Para cada rama en la lista fija (7 ramas), hace `git fetch` con refspec completo.
2. Compara el commit remoto actual con el guardado en `.estado-ramas.json` (local, no se sube al repo).
3. Imprime por rama:
   - Si hay novedad: hash corto, fecha, asunto (≤100 chars), nº commits, nº archivos, top 5 archivos relevantes (prioridad: `docs/entregas*`, `assets/`, `src/`).
   - Si no hay novedad: «sin novedades (hash)».
   - Si error fetch: «error fetch (sin red o rama inexistente)».
4. Salida total ≤ 40 líneas.
5. Con `--marcar`: actualiza `.estado-ramas.json` (añádelo a `.gitignore`).

## Ramas vigiladas
`chatgpt/entrega-total`, `chatgpt/visual`, `claude/pc-android-qa-20`, `reporte-calidad`, `claude/pc-imagenes-letras`, `nemotron/trabajo-1`, `claude/expo-calorie-counter-app-8ltevm`.

## Reglas
- Nunca hace push, nunca borra ramas, nunca usa `--force`.
- Si rama no existe o no hay red: imprime una línea y sigue.
- `.estado-ramas.json` es local (añade a `.gitignore`).

## Prueba
```bash
# 1. Repo temporal de prueba
mkdir /tmp/test-ramas && cd /tmp/test-ramas && git init
git commit --allow-empty -m "base"
git branch rama1
git commit --allow-empty -m "commit en rama1" -- rama1
# Ejecutar script desde repo real apuntando a este remoto temporal
# Debería detectar la novedad en rama1

# 2. Test unitario incluido: scripts/revisar-ramas.test.mjs
node --test scripts/revisar-ramas.test.mjs
```

## Cómo comprobar en repo real
1. `node scripts/revisar-ramas.mjs --marcar` → guarda estado actual.
2. Esperar a que alguien empuje a alguna rama vigilada.
2. `node scripts/revisar-ramas.mjs` → debe mostrar la novedad.
3. `node scripts/revisar-ramas.mjs --marcar` → segunda vez dice «sin novedades» en todas.
4. Comparar con `git log --oneline origin/<rama>` a mano.