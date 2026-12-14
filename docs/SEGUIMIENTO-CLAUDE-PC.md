# Seguimiento de Claude PC

Se actualiza al terminar cada tarea y al menos cada 30 minutos. Rama `claude/pc-android-qa-20` (copia en `reporte-calidad`).

Última actualización: 14-dic-2026 22:05 (tanda 83 y 84 en curso). Sin créditos, sin despliegues.

| Tarea | Estado | Evidencia | Siguiente paso | Necesita |
|---|---|---|---|---|
| 81 (candidata 43, ZTE) | Hecho, entregado; punto 3 NO PROBADO | `docs/QA_ENCARGO_81.md`, commit `cf74e515` | — | Claude: decidir fila de Entrenar y el `cmp` de ~8,4 s |
| 82 punto 2 (Atrás con enlaces) | Hecho (medido) | `docs/QA_ENCARGO_82.md` | — | Claude: decidir el arreglo |
| 82 punto 3 (TalkBack) | A medias: árbol PASA; foco real y anuncio del spinner NO PROBADOS | `docs/QA_ENCARGO_82.md` | Oír el anuncio con una persona | Marcos o persona con el teléfono |
| 82 punto 4 (fichas con otra fuente) | A medias: 3 discrepancias | `assets/ui/qa/qa-encargo-82/central/fuentes-whey-82.md` | Revisión profesional | Claude / profesional |
| 82 punto 5 (letra 1,3 y oscuro) | Hecho, PASA | `docs/QA_ENCARGO_82.md` | — | — |
| 82 punto 1 (Central) | A medias: tsc y 57 pruebas PASAN; Central con servidor local NO PROBADA | `docs/QA_ENCARGO_82.md` | Abrir con `wrangler dev` local y capturas | PC (tanda aparte) |
| 83 (candidata 44, 8 videos) | En curso: c44 compilada (sin caché, marcador OK) e instalada en el ZTE; **los 8 videos reproducen en la ficha sin pantalla negra** (cambio periódico en capturas); tamaño: APK 258.581.808 B frente a 244.414.550 B de la C39 (+14,2 MB) | `assets/ui/qa/qa-encargo-83/` (sin subir aún) | Rutina con los 8 (crear una rutina de prueba «QA83 videos» en la app QA) y comprobar los 3 cf-sw15 en la rutina; tamaño instalado de la C39 al restaurar | — |
| 84 (candidata 45, contacto y borrado) | Pendiente (después de la c44) | — | Compilar c45, leer pantalla de diagnósticos y «Borrar todos mis datos» sin confirmar | — |

Notas fijas: teléfono ZTE con la C39 `qa-compras` restaurada al terminar cada prueba; la compilación de Windows puede salir con las banderas QA en falso si hay caché de Metro (se comprueba el marcador `qa-compras-plan-demo` en el bundle antes de usarla).
