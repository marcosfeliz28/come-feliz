# Seguimiento de Claude PC

Se actualiza al terminar cada tarea y al menos cada 30 minutos. Rama `claude/pc-android-qa-20` (copia en `reporte-calidad`).

Última actualización: 14-dic-2026 10:25. Sin créditos, sin despliegues.

| Tarea | Estado | Evidencia | Siguiente paso | Necesita |
|---|---|---|---|---|
| 81 (candidata 43, ZTE) | Hecho, entregado; punto 3 NO PROBADO | `docs/QA_ENCARGO_81.md`, commit `cf74e515` | — | Claude: decidir fila de Entrenar y el `cmp` de ~8,4 s |
| 82 punto 2 (Atrás con enlaces) | Hecho (medido) | `docs/QA_ENCARGO_82.md` | — | Claude: decidir el arreglo |
| 82 punto 3 (TalkBack) | A medias: árbol PASA; foco real y anuncio del spinner NO PROBADOS | `docs/QA_ENCARGO_82.md` | Oír el anuncio con una persona | Marcos o persona con el teléfono |
| 82 punto 4 (fichas con otra fuente) | A medias: 3 discrepancias | `assets/ui/qa/qa-encargo-82/central/fuentes-whey-82.md` | Revisión profesional | Claude / profesional |
| 82 punto 5 (letra 1,3 y oscuro) | Hecho, PASA | `docs/QA_ENCARGO_82.md` | — | — |
| 82 punto 1 (Central) | A medias: tsc y 57 pruebas PASAN; Central con servidor local NO PROBADA | `docs/QA_ENCARGO_82.md` | Abrir con `wrangler dev` local y capturas | PC (tanda aparte) |
| 83 (candidata 44, 8 videos) | HECHO: 8 videos reproducen en ficha; los 8 muestran video en rutina (sin par de fotos); APK +14,2 MB / instalada +13,5 MB vs C39 | `docs/QA_ENCARGO_83.md`, `assets/ui/qa/qa-encargo-83/` | Salvedad: reproducción en rutina solo medida en 1 de 8 | — |
| 84 (candidata 45) | HECHO: correo `soporte@comefeliz.app` y texto nuevo de borrado verificados (sin confirmar nada) | `docs/QA_ENCARGO_84.md`, `assets/ui/qa/qa-encargo-84/` | — | — |

Notas fijas: teléfono ZTE con la C39 `qa-compras` restaurada al terminar cada prueba; la compilación de Windows puede salir con las banderas QA en falso si hay caché de Metro (se comprueba el marcador `qa-compras-plan-demo` en el bundle antes de usarla).
| 85 (candidata 46) | HECHO en ZTE: pasos 1–7 de rutina reproducen, Mi plan abre, Suplementos 0,71–0,77 s, enlace creatina vuelve a Inicio, C39 restaurada. Central local: difusión y envío individual PASA; Electron y conteos NO PROBADO | `docs/QA_ENCARGO_85.md`, `assets/ui/qa/qa-encargo-85/` | — | — |
| 86 / 85b (C46 y C51) | HECHO en ZTE y OUKITEL: 52 de 58 videos PASAN en rutina (Plancha no concluyente); 5 sin botón de demostración en rutina (NO PASA, en los 2 teléfonos); conteos de Diagnóstico C51 1/1 antes y después de «Gestionar mis datos» PASA (C46→C51 NO PROBADO); Central con interfaz real OK (1 reintento por 401 coach_replay); Diferencia OK; C39 restaurada en ambos. Informe `docs/QA_ENCARGO_86.md`. |
