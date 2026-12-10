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

## Paso 4: C57 S con candidata-23 — pendiente

Pendiente. Se rellenará después.
