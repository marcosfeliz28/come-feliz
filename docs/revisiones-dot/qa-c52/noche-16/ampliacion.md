# Ampliación local · C55 · 16-dic-2026

Candidata c59b17ebdf95875097f91d941f9ff776e101525a. Seis suites nuevas en Jest local en serie con los bloqueos de red de la prueba principal. No se accedió a teléfonos, cuentas, tiendas ni servicios externos. **132/133 casos pasan, salida 1.** Estos casos son adicionales a los 460 de local.md.

## 158 · Ayuda para quienes no tienen tarjeta

**PASA 4/4** en src/components/__tests__/noCardNote.test.ts. La selección en src/components/NoCardNote.tsx:12-15 depende del sistema. En iOS menciona Apple y en Android menciona Google Play. Web y otras plataformas no muestran esta indicación. Se verifican textos en español e inglés, sin ofrecer cobro externo ni garantizar que exista otro método, y el catálogo que permite mostrar la ayuda. Ver src/i18n/es.ts:1474-1475. **NO PROBADO** qué medios permite realmente la tienda en una cuenta o país concreto. Seleccionar plataforma e idioma no verifica disponibilidad regional.

## 210 · Tres fotos y piloto de tríceps

**NO PROBADO** el conjunto visual específico. La referencia de cierre del piloto en ENCARGO_PC.md:1358 no acredita los tres originales ni la reproducción del clip. Las pruebas relacionadas de catálogo y selección multimedia obtuvieron 128/129. No identifican por sí solas los cuatro activos y no sustituyen su revisión visual.

**FALLA de formato local reproducida** en src/lib/__tests__/dotPhotos.test.ts:107. El verificador scripts/exercise-photos/apply.mjs:52 compara texto exacto. Git indica i/lf y w/crlf en src/data/higgsfieldSelection.ts. Calculé renderSelectionTs(ctx.higgs,ctx.dot) con loadContext(DEFAULT_ROOT) en memoria. El resultado fue idéntico a git show HEAD:src/data/higgsfieldSelection.ts y al archivo local tras normalizar CRLF a LF. El archivo Windows en bruto difería. SHA-256 del resultado generado y del texto de Git: 4dd98aa9e4e6a9f187523efac133e02443d7a58ee7d10d1ce2f97964115c4217. El diagnóstico no implica fotos perdidas. No ejecuté --regen. Antes de repetir, preferir un checkout de QA con LF.

## 21 y 126 · Disponibilidad de Maestro

Get-Command maestro y where.exe maestro sin resultado. Tampoco encontré el ejecutable en .maestro/bin, directorios comunes de herramientas, Scoop, WinGet, Chocolatey, SDK de QA ni node_modules/.bin. Existe historial en .maestro/tests/2026-12-10_112438 y dependencias bajo .maestro/deps. No se deduce que nunca haya estado instalado. No se ejecutó ningún flujo físico en esta ampliación.

## Evidencia

- src/components/__tests__/exerciseMediaUnified.test.tsx · 32/32
- src/lib/__tests__/dotPhotos.test.ts · 14/15
- src/lib/__tests__/ownExerciseMedia.test.ts · 10/10
- src/lib/__tests__/higgsfieldSelection.test.ts · 69/69
- src/components/__tests__/noCardNote.test.ts · 4/4
- src/lib/__tests__/exerciseVideoIndex.test.ts · 3/3

SHA-256 local del JSON de Jest `a14bd5935530dae6a1d6ac7ab37133716dbd12e552ca2dbd2870894cd9b16a44`. SHA-256 del log `568aa912ca316637c59e71192fc29d715f20976975f1e18e57dae1ed41c82750`.
