# QA 52 · Agente H: Central (candidata-19)

Fecha: 8 dic. 2026. Copia: `C:\Users\marco\cf-noche\a52-H` (`wt/cand19`, c4723f06). Ventana 1366×768.

| # | Prueba | Resultado |
|---|---|---|
| 0 | Red bloqueada antes de abrir (6 salidas probadas) | PASA |
| 0 | `npm ci`, `npx tsc --noEmit`, `npm run build` en coach-app | PASA (ver «Preparación») |
| 1 | Planes por hacer: tipo de plan en cada fila (plan, glúteos, solo rutina, solo dieta, reto) | PASA |
| 1 | Compras de prueba: ocultas; con la casilla salen como «[Prueba]» | PASA |
| 1 | Plan reembolsado en el grupo «Reembolsados» | PASA |
| 1 | Filas con aviso de 2–3 líneas: el texto se sale de la tarjeta y pisa el título siguiente | **FALLA** |
| 2 | Ajustes del plan: la Central muestra el próximo ajuste (día 28, con fecha) | **FALLA** (no está hecho) |
| 3 | Llave cambiada: aviso con los dos códigos y aceptar | PASA |
| 3 | Asistente de la llave en 3 pasos (texto para WhatsApp, comparar, aceptar) | **FALLA** (no está hecho) |
| 4 | «Ver PDF»: genera el PDF en la PC, A4, nada cortado | PASA |
| 4 | Elegir Carta o A4 en la Central | **FALLA** (no hay selector) |
| 4 | PDF etiquetado (L3-40) desde la Central | **FALLA** (la Central no usa esas opciones) |
| 4 | Carta con las opciones de la biblioteca (prueba del arnés) | PASA (612×792, 29 págs., nada cortado) |
| 5 | Cupo: 12 se guarda; -3 y 1000 se rechazan con aviso claro | PASA |
| 5 | Cupo 0: se guarda sin preguntar y dice «3 de 0» | AVISO |
| 5 | Dos planes a la vez: aviso en la fila | PASA |
| 5 | Dos planes a la vez: dentro del plan no hay aviso y «Entregar plan» está activo | **FALLA** |
| 5 | «Ver PDF» de un plan vacío: «Al día 1 no le pusiste comidas ni ejercicios.» | PASA |
| 5 | «Entregar plan» pide confirmación (rechazada: no se envió nada) | PASA |
| 5 | Bloqueo: PIN incorrecto da «PIN incorrecto.» | PASA |
| 5 | «Bloquear ahora» dice «bloqueada porque no se usó durante un rato» | AVISO (texto falso) |
| 6 | Prueba de humo del LEEME (`server/test/central-smoke.test.ts`) | PASA (4/4) |
| 6 | Humo a mano: título, buscador con foco, + Alimento, + Ejercicio, Duplicar día, borrador guardado | PASA |
| 6 | Humo a mano: bloquear, desbloquear, reabrir (abre bloqueada) y el borrador sigue | PASA |
| 6 | Textos en inglés en lista y editor | PASA (ninguno) |
| Z | Nada se entregó ni salió de la PC | PASA |

## Preparación

- `npm ci` real en `coach-app`: bien. npm 11 bloqueó los scripts de instalación: Electron no se descargó (`node_modules/electron/dist` no existe).
- Se usó el binario ya descargado `cand11/coach-app/node_modules/electron/dist/electron.exe`. Es 45.5.0, la misma versión del `package.json` y del `package-lock.json` de la 19.
- `tsc` y el build fallan sin las dependencias de la raíz del repo (coach-app importa `../src`). La raíz tiene el mismo `package-lock.json` que `cand19`, así que se enlazó `a52-H/node_modules` → `cand19/node_modules` (unión, sin copiar). Con eso: `tsc --noEmit` sin errores y build «dist/ listo».
- `npm ci` en `server` para la prueba de humo.

## Lo más grave

1. **Lo «nuevo en la 19» de la Central no está.** Ajustes del plan (L3-05), asistente de la llave (L3-32) y Carta/A4 (L3-47) solo están en la app del teléfono y en `src/lib`. Los commits dicen «es del lote de la Central». `coach-app/src` no tiene `nextAdjustment`, `paper`, `Letter` ni `planPdfPrintOptions`. `docs/CENTRAL_COACH.md` lo marca «pendiente».
   - El servidor simulado mandó `adjustmentDays` y `nextAdjustment`: la Central no los muestra. Solo sale el texto fijo «Para ajustar el plan (cada 28 días…)».
   - La llave cambiada sigue con un botón y una confirmación. No hay pasos, ni texto listo para WhatsApp.
   - `main.ts` imprime siempre `pageSize: 'A4'`, sin `generateTaggedPDF` ni `generateDocumentOutline`.
   - El comentario de `src/lib/planPdf.ts` dice «The Central offers the choice». Hoy no es verdad.
2. **Texto encima de texto en «Planes por hacer».** Las filas con aviso («Entregar a más tardar…», «Este cliente ya tiene otro plan abierto…», «Reembolsado: la tienda devolvió el pago…») se aplastan. El texto pisa «Esperando formulario (0)» y «Retos y herramientas por cliente». Capturas 52-10 y 52-50. Causa probable: `.todo-row` es hijo de la columna flex `.log` y se encoge. El arreglo probable es `.log > .todo-row { flex-shrink: 0; }`, igual que ya se hizo con `.log > textarea`.
3. **Dos planes a la vez:** el aviso solo está en la fila. Dentro del plan no se ve, y «Entregar plan» está activo (captura 52-52). No se pulsó. Si el servidor real lo rechaza, el aviso llega tarde.

## Detalle por punto

**1. Lista.** Siete compras normales y una de prueba. Tipos bien escritos: «Solo rutina · 1 mes (4 semanas)», «Plan Glúteos · 2 meses (8 semanas)», «Reto: Reto Secado · 28 días». El plan en curso sale en «Entregados» con «empieza 2026-11-18». Esa fecha va en formato técnico; el resto de la lista usa «8/12/26».

**2. Ajustes del plan.** FALLA: no se muestra (ver «Lo más grave»).

**3. Llave.** El arnés le dio al cliente B una llave nueva **inventada** (`generateBoxKeys`). Sale «La llave de chat de este cliente cambió», con «Código que conocías» y «Código nuevo», y el envío queda bloqueado. Al aceptar (confirmación local) el aviso se va. Falta el asistente de 3 pasos.

**4. PDF.** «Ver PDF» genera el PDF con `printToPDF` en una ventana oculta. Lo guarda (diálogo simulado) e intenta abrirlo (interceptado por el arnés).
- Central: 29 páginas, todas A4 (595×842). El texto del pie llega hasta «29/29». No hay nada cortado (capturas `52-pdf-central-ver-pdf-1-p*.jpg`).
- Misma página con `planPdfPrintOptions('es','letter')` y `@page{size:letter}`: 29 páginas Carta (612×792), mismo texto (1094 frente a 1095 caracteres en la pág. 1) y nada cortado (`52-pdf-lib-letter-1-p*.jpg`). La biblioteca está lista; falta conectarla en la Central.

**5. Avisos.**
- Cupo: «-3» y «1000» → «El cupo debe ser un número entero entre 0 y 500.», bien.
- «0» se guarda sin preguntar y la línea dice «Esta semana: 3 de 0». Con 0 nadie puede comprar un plan. Conviene una confirmación y una frase más clara.
- Plan vacío: «Al día 1 no le pusiste comidas ni ejercicios.», bien (captura 52-53).
- Entregar: la confirmación explica bien qué pasa. El arnés la rechazó y el servidor simulado no recibió ni `plan-put` ni `service-status`.
- Bloqueo: tras «Bloquear ahora» la pantalla dice «bloqueada porque no se usó durante un rato». Es falso cuando se bloquea a mano.

**6. Prueba de humo.**
- `cd server && npx vitest run test/central-smoke.test.ts`: 4 de 4 pasan (`smoke.log`).
- Los pasos a mano del LEEME con el programa real también pasan. «+ Alimento» → «Añadido a Desayuno: … — 150 g.» y «+ Ejercicio» → «Añadido: … 3x12 descanso 60 s». «Duplicar día» pasa de 28 a 29 días y sale «Borrador guardado en esta PC». Al reabrir, la Central abre bloqueada; tras el PIN, el título y los 29 días siguen.

## Detalles menores

- Las cajas de cada comida en el editor muestran 2 líneas: la tercera queda cortada a la vista (captura 52-60). Se puede desplazar.
- En la vista del plan, «Ver PDF» queda gris varios segundos mientras imprime, sin un texto de «Generando…».

## Seguridad de la prueba

- Bloqueo de red comprobado antes de abrir la app. El proxy es 127.0.0.1:9, y fetch, net, http, DNS, tls y webRequest están bloqueados.
- El servidor es simulado en memoria y solo respondió a `threads`, `services`, `plan-limit`, `intake`, `service-history`, `plan-list` y `messages`.
- Diálogos aceptados: plantilla, duplicar día y aceptar la llave inventada. Todo lo demás se rechazó.
- Solo datos inventados. La llave del coach es la de prueba de encargos anteriores, y las llaves de los clientes se generaron en el arnés.
- No hubo commit ni push.

## Archivos

Todo en `assets/ui/qa/encargo-52/central/`:
- Capturas `52-*.jpg` y páginas de los PDF `52-pdf-*.jpg`.
- Script `run52.js`, arnés `harness52.ts` y `build52.js`, y `pdfcheck52.py`.
- Resultados `results52.json`, `pdfcheck52.json`, `run52.log` y `smoke.log`.

Nota sobre `results52.json`: la comprobación «Ver PDF de un plan vacío» tomó otro texto de error (el de la barra lateral). El aviso correcto se comprobó en la captura 52-53.
