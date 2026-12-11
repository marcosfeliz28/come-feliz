# QA encargo 63 — ZTE Z2473 — candidata 24 (5d05eb1b)

**Estado: BLOQUEADO — el ZTE (LZ0A56CODE3003563) no está conectado.** `adb devices` solo muestra C57S00000040568 y emulator-5562; se esperó ~8 min sin que apareciera. No se instaló nada ni se tocó ningún otro teléfono.

## Lo que sí se hizo (sin teléfono)
- APK `qa-c24.apk`: SHA-256 f9646c31…3bda — coincide.
- Diff 6c51f042..5d05eb1b: 165 A + 21 M. 53 trios de fotos en `assets/exercises/dot-2026-12/` (inicio, final, miniatura 256×256).
- 3 reemplazos: `cf-sw15-cable-curl`, `cf-sw15-concentration-curl`, `extension-de-cadera-en-maquina`.
- 50 nuevos con ficha ES/EN en `src/data/own-exercises-extra.json`: lista con nombres ES/EN y zona en `logs/fichas_nuevas.txt`.
- Notas del propio LEEME/resultado: `flexiones-rodillas-apoyadas` es 16:9 y su miniatura cuadrada pierde las piernas (la hoja muestra la foto entera); `sentadilla-hack-smith` foto mala reconocida (solo se anota); `dominada-frontal-supina` agarre parece prono.

## Pendiente (requiere el ZTE)
Instalación `install -r`, biblioteca/miniaturas/detalle ES-EN, 3 reemplazados, 16:9, regresión (Hoy, comida, «arroz», Ejercicios, Rutina, Reto, Ajustes), capturas.
