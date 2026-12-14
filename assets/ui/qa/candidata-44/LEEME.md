# Candidata 44 (2bcc7d07)

Base: candidata 43 (ebe4b91c). Bundle: `candidata-44-2bcc7d07.bundle` SHA-256 `1e30a9bdb8c57129d8a94f2bfe14e6e6824f0d63cb22002a85bb9417e6bca227`. Aplicar: `git fetch candidata-44-2bcc7d07.bundle wt/cand11:cand44`. Incluye todo de c40 a c43.

Videos nuevos en la app (serie del encargo 77, aprobados por revision de fotogramas de Dot y de Claude): press de pecho en el piso, sentadilla frontal, sentadilla hack, buenos dias con barra libre, remo sentado en polea baja, jalon unilateral, fondos en paralelas, curl predicador con barra. 8 mp4 (14 MB), 8 posters, 8 miniaturas; el bundle pesa unos 15 MB porque lleva los videos.
Cambios de codigo: `exerciseVideoIndex.ts` (+8 ids, ahora 60), y las pruebas `ownExerciseMedia` (35 a 43 videos propios) y `exerciseMediaUnified` (un cf-sw15 con video propio reproduce el video en la rutina; afecta a sentadilla frontal, hack y jalon unilateral, que antes mostraban su par de fotos aprobado).
Verificado (agente + Claude): tsc 0; jest 439 suites, 4721 OK; verify:qa-config y verify:store OK (1725 archivos; 100 de 101 videos propios; el que falta ya faltaba). NO probado en telefono: hay que ver los 8 videos reproducir y que las rutinas con esos tres ejercicios muestren el video.
Decision de Marcos pendiente (no urgente): ¿los tres cf-sw15 muestran video o su par de fotos?
