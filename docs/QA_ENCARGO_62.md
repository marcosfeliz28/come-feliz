# QA encargo 62: auditoría de la evidencia de ChatGPT (Dot)

Fecha: 2026-12-10. Solo archivos locales y git; sin adb, teléfonos ni emuladores.
Detalle completo, con líneas y archivos: `assets/ui/qa/encargo-62/QA_62_AUDITORIA.md`.
Evidencia copiada: `assets/ui/qa/encargo-62/EXTREMAS-1000-20261209/`.

## Resumen

- **APK C22**: SHA-256 `34b751403403563fb2d2f5c837b4194837006a44ae6ddcf1711586b2e0c73a86` y 260 174 345 bytes. Coinciden con lo que dice Dot.
- **Monkey**: 500 eventos inyectados en cada equipo, semillas 120901 (OUKITEL) y 120902 (ZTE), sin CRASH.
- **ANR**: 1, en el OUKITEL, de la app QA (`com.marcosfeliz.comefeliz.qa`). Lo registra el sistema y el motivo es "Application does not have a focused window". No hay traza de hilos.
- **Arranque en frío del OUKITEL**: 10 ciclos con `Status: ok`, pero solo 9 con `TotalTime`. El ciclo 5 no tiene tiempo. Mín 9,398 s, media 9,579 s, máx 9,866 s, calculados con los 9 válidos. Dot dice 10/10 y eso no es correcto.
- **Arranque en frío del ZTE** (medido con C21): 10/10 válidos, mín 2,886 s, media 2,921 s, máx 3,033 s.
- **Datos personales**: 0 líneas quitadas. Aviso: `C22-jest-verbose.log` contiene la ruta `C:\Users\marco\...` en 143 líneas.

## Problemas pendientes de la evidencia

- El SHA del APK instalado en el OUKITEL no tiene extracción que lo respalde.
- La "última candidata disponible = C22" ya no es cierta: existe C23 (creada el 10 de diciembre).
- El ZTE del 9 de diciembre tenía C21. Se actualizó a C22 a las 11:13, así que sus datos de arranque y monkey son de C21.

## Paso 4: C57 S con candidata-23

Informe completo: `assets/ui/qa/encargo-62/C57/QA_62_PASO4.md`.

- Arranque en frío ×10: TotalTime 9 193 / 9 215 / 9 237 ms (mín / media / máx). WaitTime 9 200 / 9 222 / 9 245 ms. 10/10 válidas.
- Unos 2,1 s son de la parte nativa y ~7,1 s (77 %) del splash mientras corre el JavaScript. Inicio ya está dibujado al marcarse «Displayed».
- Monkey semilla 120901 (500 eventos, `--pct-syskeys 0 --throttle 100`): 500 inyectados, sin CRASH ni ANR. El ANR del 9 de diciembre no se repite.
- ¿Por qué 9,2 s frente a 2,9–3,2 s en el ZTE? El C57 S tiene un Unisoc SC9863A (8 núcleos Cortex-A55 a 1,2/1,6 GHz), Android Go de 32 bits y 1,9 GB de RAM. El JS ya viene en bytecode Hermes, y que el código Java no esté precompilado (`status=verify`) solo afecta a la parte nativa. La causa probable es la CPU de 32 bits. Sin datos de hardware del ZTE en esta corrida.

## Comparación con mis medidas anteriores en el C57 S (punto 1 del encargo 64)

| | ChatGPT (c22, 9 dic) | Claude PC c23 (encargo 61) | Claude PC c23 (paso 4) |
|---|---|---|---|
| Arranque en frío | 9,398 / 9,579 / 9,866 s (9 válidas) | 9,2 s | 9,193 / 9,215 / 9,237 s (10 válidas) |
| Monkey | 500 eventos, 1 ANR (semilla 120901) | 3×5000, sin cierres ni ANR | 500 eventos, sin cierres ni ANR (misma semilla) |

- Coincide: el C57 S tarda ~9,2–9,6 s en arrancar en frío con c22 y c23; c23 es ~0,36 s más rápida de media.
- El ANR de ChatGPT no se reprodujo en 15 500 eventos con c23 (misma semilla incluida). Sin evidencia de su causa.
