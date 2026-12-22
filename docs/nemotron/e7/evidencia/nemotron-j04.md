[nvidia_nim/nvidia/nemotron-3-ultra-550b-a55b]
### candidata
Versión de compilación candidata a despliegue (p. ej. `candidata-2`, `candidata-10`) que incluye commits de lotes aprobados (archivos, manifiesto, TS, plan) y se valida en dispositivo antes de producción; la del 7 de diciembre se usa ese día y producción no corre `candidata-10` sino la versión del 24 de noviembre.  
**Fuentes:** docs/DESPLIEGUE-SERVIDOR-2026-12-07.md:13, docs/DESPLIEGUE-SERVIDOR-2026-12-07.md:40, docs/LIBRARY_PDF_CANDIDATE.md:3, docs/INTEGRACION-FOTOS-EJERCICIOS.md:49

### plansPreview
Bandera `FEATURES.plansPreview` que activa la «Vista previa · contenido de ejemplo» de Retos y planes sin compra, encendida en desarrollo y builds `preview` mediante `EXPO_PUBLIC_PLANS_PREVIEW=1` (perfil `preview` de `eas.json`) y desde el 29 de noviembre en todas las builds, pero apagada en la versión de tienda.  
**Fuentes:** docs/AUDITORIA.md:2337, docs/FICHA_TIENDA_BORRADOR.md:40, docs/FICHA_TIENDA_BORRADOR.md:397, docs/PAQUETE_TIENDA.md:380

### RepDB
Servicio de base de datos gratuito (repdb.co, licencia v1.0) usado para la funcionalidad de planes, que **nunca** se incluye en builds de tienda gracias a `metro.store-stubs.js`; su exclusión dependía de `EXPO_PUBLIC_PLANS_PREVIEW` y se sustituye por el aviso «Vista previa · Compra no disponible».  
**Fuentes:** docs/AUDITORIA.md:2614, docs/AUDITORIA.md:2615, docs/AUDITORIA_COMPLETA_CHATGPT.md:55, docs/AUDITORIA_GEMINI.md:22

### sw15
Conjunto de ejercicios (catálogo SW-15) con 167 entradas en `ownExercises()`, 31 pares de poses aprobados (`APPROVED_POSES` + catálogo SW-15) y 28 fichas `cf-sw15-*`; incluye atlas frontal y dorsal (`assets/own-exercises/sw15-atlas/atlas-frente.webp`, `atlas-espalda.webp`) y se audita en rama aislada `wt4/sw15-de77`.  
**Fuentes:** docs/CIFRAS-EJERCICIOS-2026-12-13.md:9, docs/CIFRAS-EJERCICIOS-2026-12-13.md:14, docs/ENTREGA_SW1_SW15_MAPAS_HD.md:20, docs/INTEGRACION-FOTOS-EJERCICIOS.md:18, docs/SALA_CLAUDE_CHATGPT.md:3094

### PREVIEW_BUILD
Constante en tiempo de compilación (`PREVIEW_BUILD = __DEV__ || EXPO_PUBLIC_PLANS_PREVIEW==='1' || EXPO_PUBLIC_PREVIEW_CONTENT==='1'`) que vale true en desarrollo, builds `preview` y app QA, permitiendo plegar código y que Metro excluya módulos (p. ej. canje de códigos) del bundle de tienda.  
**Fuentes:** src/config.ts:131, src/config.ts:135, docs/PAQUETE_TIENDA.md:379

### Dot
Asistente de generación de imágenes (ChatGPT «Dot») que produjo 75 fichas nuevas ES/EN (`own-exercises-extra.json`, ids en `dotSheetIds*.json`) con 81 pares de fotos en `assets/exercises/dot-2026-12` (6 reemplazos `-v2`), y generó el icono de tienda 512×512 (logo C+tenedor+F).  
**Fuentes:** docs/CIFRAS-EJERCICIOS-2026-12-13.md:11, docs/CIFRAS-EJERCICIOS-2026-12-13.md:12, docs/INTEGRACION-FOTOS-EJERCICIOS.md:1, docs/PAQUETE_TIENDA_1.0.md:63

### Higgsfield
Servicio de generación de imágenes (GPT Image 2.6) usado para 3 fotos iniciales de comida (huevo frito, revueltos, aceite) y 12 fotos aprobadas luego en revisión de candidatas; también listado como fuente aprobada para pares de fotos de ejercicios junto a Dot y SW-15, aunque luego se prohíbe su uso en nuevos encargos.  
**Fuentes:** docs/AUDITORIA.md:738, docs/AUDITORIA.md:755, docs/FOTOS_COMIDA_ESTADO.md:9, docs/CIFRAS-EJERCICIOS-2026-12-13.md:14, docs/ENCARGO_CHATGPT_IMAGENES_EJERCICIOS.md:11

### Central
Aplicación Electron para coaches («Central de Marcos» / nombre visible «Central Come Feliz», package `Central de Marcos`) con lógica pura compartida (`assistant.ts`), lado main (`assistantMain.ts`, `main.ts`), canales IPC, envío de broadcasts (`broadcastSend.ts`) y respaldo de cuidados (`careBackup.ts`), todo documentado en `docs/ASISTENTE_COACH_CLAUDE.md`.  
**Fuentes:** coach-app/src/assistant.ts:2, coach-app/src/assistantMain.ts:2, coach-app/src/brand.ts:2, coach-app/src/broadcastSend.ts:4, coach-app/src/careBackup.ts:8
