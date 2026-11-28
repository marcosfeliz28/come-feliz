# Auditoría Servicios, planes y retos · 28-nov-2026

Captura sin cambios en src/. Commit ac82be8. Build: Web export, EXPO_PUBLIC_PLANS_PREVIEW=1 (FEATURES.plansPreview=true, atlas3d=true; plansStore=false, chat=false), `npx expo export --platform web --clear`, servido en estático. Chromium (Playwright), deviceScaleFactor 2, JPEG calidad 95, sin cuantizar. Onboarding completado antes (ruta «nutrición», perfil de ejemplo: Ana, 1985, 165 cm, 72 kg).

## Errores visibles
1. **Texto partido a mitad de palabra**: «TRANSFORMACI / ÓN» en la tarjeta oscura de Marcos (320 px) → `coach-es-light-320-s2.jpg`.
2. **Texto partido a mitad de palabra**: «CONTENID / O DE EJEMPLO» en la tarjeta «Vista previa · Retos y planes» (320 px); la columna de texto queda muy estrecha junto a la miniatura «21», con «Retos y planes» y la descripción en 4-6 líneas → `coach-es-light-320-s2.jpg`, `coach-es-light-320-s3.jpg`.
3. **Solape**: la barra fija «Ver servicios» tapa filas de la pestaña Coach (la fila «Mensajes» queda cortada bajo la barra en la vista inicial, y el contenido de abajo en todos los scrolls) → `coach-es-light-390.jpg`, `coach-en-light-390.jpg`, `coach-es-dark-390.jpg`, `coach-es-light-320.jpg`.
4. **Pantalla vacía**: «Mi plan» y «Chat» muestran solo la cabecera (hoja + «Come Feliz» + avatar «A») y un cuerpo en blanco, sin mensaje de estado (chat y mi plan van tras FEATURES.chat=false) → `mi-plan-*.jpg`, `chat-*.jpg` (todas las variantes).
5. **Línea huérfana**: «Total del día: … G 29 / g», la unidad «g» queda sola en una línea → `reto-ejemplo-activo-es-light-390.jpg`.
6. **Inconsistencia visual**: Premium usa otra cabecera (hoja + avatar «A») y otro estilo de botones/tarjetas que el resto del área editorial (Atrás + COME FELIZ) → `premium-es-light-390.jpg` y variantes.
7. **Inconsistencia de contenido**: en Coach, «Retos» dice «Pronto» pero /plans abre el reto de 21 días en vista previa → `coach-es-light-390.jpg`, `servicios-es-light-390.jpg`.
8. **Consentimiento de elegibilidad**: la casilla queda alineada con la segunda línea del texto, no con la primera → `elegibilidad-resultado-es-light-390.jpg`.
9. Sin hallazgos de: scroll horizontal (comprobado por script en todas las capturas), imágenes rotas, líneas sueltas, español en EN (revisado el texto de todas las capturas EN).

## No se pudo capturar
- **Formulario de ingreso (intake)**: solo la entrada sin plan («No encontramos este plan en tu teléfono»). Con vista previa no se puede comprar un plan (plansStore=false, chat=false), así que no existe un servicio en estado form_pending ni cuenta vinculada: no hay preguntas, interacción, resumen ni error de envío.
- **Chat y Mi plan/seguimiento**: la pantalla sale en blanco con FEATURES.chat=false (apagado también en la tienda). Se capturó ese estado.
- La guía de ejemplo (iniciada) solo se capturó en ES claro 390.

## Capturas
| archivo | ruta | estado | idioma | tema | viewport | scroll | commit | build |
|---|---|---|---|---|---|---|---|---|
| chat-en-light-390.jpg | /chat | Chat con el coach (FEATURES.chat=false) | EN | claro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| chat-es-dark-390.jpg | /chat | Chat con el coach (FEATURES.chat=false) | ES | oscuro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| chat-es-light-320.jpg | /chat | Chat con el coach (FEATURES.chat=false) | ES | claro | 320×700 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| chat-es-light-390.jpg | /chat | Chat con el coach (FEATURES.chat=false) | ES | claro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-en-light-390-s1.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | EN | claro | 390×844 | 581/1091 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-en-light-390-s2.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | EN | claro | 390×844 | 1091/1091 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-en-light-390.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | EN | claro | 390×844 | 0/1091 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-es-dark-390-s1.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | ES | oscuro | 390×844 | 581/1097 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-es-dark-390-s2.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | ES | oscuro | 390×844 | 1097/1097 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-es-dark-390.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | ES | oscuro | 390×844 | 0/1097 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-es-light-320-s1.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | ES | claro | 320×700 | 459/1533 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-es-light-320-s2.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | ES | claro | 320×700 | 918/1533 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-es-light-320-s3.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | ES | claro | 320×700 | 1377/1533 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-es-light-320.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | ES | claro | 320×700 | 0/1533 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-es-light-390-s1.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | ES | claro | 390×844 | 581/1097 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-es-light-390-s2.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | ES | claro | 390×844 | 1097/1097 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| coach-es-light-390.jpg | /coach (pestaña Coach) | Coach, arriba y con scroll | ES | claro | 390×844 | 0/1097 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-no-elegible-en-light-390.jpg | /plan-eligibility?product=guide_cut | Resultado con una respuesta «Sí» (no elegible / revisión), scroll al final | EN | claro | 390×844 | final | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-no-elegible-es-dark-390.jpg | /plan-eligibility?product=guide_cut | Resultado con una respuesta «Sí» (no elegible / revisión), scroll al final | ES | oscuro | 390×844 | final | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-no-elegible-es-light-320.jpg | /plan-eligibility?product=guide_cut | Resultado con una respuesta «Sí» (no elegible / revisión), scroll al final | ES | claro | 320×700 | final | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-no-elegible-es-light-390.jpg | /plan-eligibility?product=guide_cut | Resultado con una respuesta «Sí» (no elegible / revisión), scroll al final | ES | claro | 390×844 | final | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-respondida-en-light-390-s1.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, todo «No» y consentimiento marcado | EN | claro | 390×844 | 703/703 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-respondida-en-light-390.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, todo «No» y consentimiento marcado | EN | claro | 390×844 | 0/703 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-respondida-es-dark-390-s1.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, todo «No» y consentimiento marcado | ES | oscuro | 390×844 | 717/736 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-respondida-es-dark-390.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, todo «No» y consentimiento marcado | ES | oscuro | 390×844 | 0/736 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-respondida-es-light-320-s1.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, todo «No» y consentimiento marcado | ES | claro | 320×700 | 595/1015 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-respondida-es-light-320.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, todo «No» y consentimiento marcado | ES | claro | 320×700 | 0/1015 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-respondida-es-light-390-s1.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, todo «No» y consentimiento marcado | ES | claro | 390×844 | 717/736 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-respondida-es-light-390.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, todo «No» y consentimiento marcado | ES | claro | 390×844 | 0/736 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-resultado-en-light-390.jpg | /plan-eligibility?product=guide_cut | Resultado «Puedes seguir» (elegible), con scroll al final | EN | claro | 390×844 | final | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-resultado-es-dark-390.jpg | /plan-eligibility?product=guide_cut | Resultado «Puedes seguir» (elegible), con scroll al final | ES | oscuro | 390×844 | final | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-resultado-es-light-320.jpg | /plan-eligibility?product=guide_cut | Resultado «Puedes seguir» (elegible), con scroll al final | ES | claro | 320×700 | final | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-resultado-es-light-390.jpg | /plan-eligibility?product=guide_cut | Resultado «Puedes seguir» (elegible), con scroll al final | ES | claro | 390×844 | final | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-vacia-en-light-390-s1.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, sin responder | EN | claro | 390×844 | 703/703 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-vacia-en-light-390.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, sin responder | EN | claro | 390×844 | 0/703 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-vacia-es-dark-390-s1.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, sin responder | ES | oscuro | 390×844 | 717/736 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-vacia-es-dark-390-s2.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, sin responder | ES | oscuro | 390×844 | 736/736 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-vacia-es-dark-390.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, sin responder | ES | oscuro | 390×844 | 0/736 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-vacia-es-light-320-s1.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, sin responder | ES | claro | 320×700 | 595/1015 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-vacia-es-light-320-s2.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, sin responder | ES | claro | 320×700 | 1015/1015 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-vacia-es-light-320.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, sin responder | ES | claro | 320×700 | 0/1015 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-vacia-es-light-390-s1.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, sin responder | ES | claro | 390×844 | 717/736 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-vacia-es-light-390-s2.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, sin responder | ES | claro | 390×844 | 736/736 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| elegibilidad-vacia-es-light-390.jpg | /plan-eligibility?product=guide_cut | Elegibilidad, sin responder | ES | claro | 390×844 | 0/736 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| formulario-entrada-en-light-390.jpg | /intake?serviceId=<id inexistente> | Formulario sin plan en el teléfono (estado alcanzable en vista previa) | EN | claro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| formulario-entrada-es-dark-390.jpg | /intake?serviceId=<id inexistente> | Formulario sin plan en el teléfono (estado alcanzable en vista previa) | ES | oscuro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| formulario-entrada-es-light-320.jpg | /intake?serviceId=<id inexistente> | Formulario sin plan en el teléfono (estado alcanzable en vista previa) | ES | claro | 320×700 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| formulario-entrada-es-light-390.jpg | /intake?serviceId=<id inexistente> | Formulario sin plan en el teléfono (estado alcanzable en vista previa) | ES | claro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| mi-plan-en-light-390.jpg | /my-plan | Mi plan / seguimiento (FEATURES.chat=false) | EN | claro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| mi-plan-es-dark-390.jpg | /my-plan | Mi plan / seguimiento (FEATURES.chat=false) | ES | oscuro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| mi-plan-es-light-320.jpg | /my-plan | Mi plan / seguimiento (FEATURES.chat=false) | ES | claro | 320×700 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| mi-plan-es-light-390.jpg | /my-plan | Mi plan / seguimiento (FEATURES.chat=false) | ES | claro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| plan-en-light-390-s1.jpg | /plan-product?kind=plan | Plan personalizado (8 semanas por defecto) | EN | claro | 390×844 | 687/687 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| plan-en-light-390.jpg | /plan-product?kind=plan | Plan personalizado (8 semanas por defecto) | EN | claro | 390×844 | 0/687 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| plan-es-dark-390-s1.jpg | /plan-product?kind=plan | Plan personalizado (8 semanas por defecto) | ES | oscuro | 390×844 | 687/687 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| plan-es-dark-390.jpg | /plan-product?kind=plan | Plan personalizado (8 semanas por defecto) | ES | oscuro | 390×844 | 0/687 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| plan-es-light-320-s1.jpg | /plan-product?kind=plan | Plan personalizado (8 semanas por defecto) | ES | claro | 320×700 | 595/964 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| plan-es-light-320-s2.jpg | /plan-product?kind=plan | Plan personalizado (8 semanas por defecto) | ES | claro | 320×700 | 964/964 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| plan-es-light-320.jpg | /plan-product?kind=plan | Plan personalizado (8 semanas por defecto) | ES | claro | 320×700 | 0/964 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| plan-es-light-390-s1.jpg | /plan-product?kind=plan | Plan personalizado (8 semanas por defecto) | ES | claro | 390×844 | 687/687 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| plan-es-light-390.jpg | /plan-product?kind=plan | Plan personalizado (8 semanas por defecto) | ES | claro | 390×844 | 0/687 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| premium-en-light-390-s1.jpg | /premium | Premium / Planes | EN | claro | 390×844 | 381/381 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| premium-en-light-390.jpg | /premium | Premium / Planes | EN | claro | 390×844 | 0/381 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| premium-es-dark-390-s1.jpg | /premium | Premium / Planes | ES | oscuro | 390×844 | 429/429 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| premium-es-dark-390.jpg | /premium | Premium / Planes | ES | oscuro | 390×844 | 0/429 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| premium-es-light-320-s1.jpg | /premium | Premium / Planes | ES | claro | 320×700 | 544/737 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| premium-es-light-320-s2.jpg | /premium | Premium / Planes | ES | claro | 320×700 | 737/737 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| premium-es-light-320.jpg | /premium | Premium / Planes | ES | claro | 320×700 | 0/737 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| premium-es-light-390-s1.jpg | /premium | Premium / Planes | ES | claro | 390×844 | 429/429 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| premium-es-light-390.jpg | /premium | Premium / Planes | ES | claro | 390×844 | 0/429 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-ejemplo-activo-es-light-390-s1.jpg | /guide | Guía de ejemplo iniciada (día 1) | ES | claro | 390×844 | 717/3925 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-ejemplo-activo-es-light-390-s2.jpg | /guide | Guía de ejemplo iniciada (día 1) | ES | claro | 390×844 | 1434/3925 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-ejemplo-activo-es-light-390-s3.jpg | /guide | Guía de ejemplo iniciada (día 1) | ES | claro | 390×844 | 2151/3925 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-ejemplo-activo-es-light-390.jpg | /guide | Guía de ejemplo iniciada (día 1) | ES | claro | 390×844 | 0/3925 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-ejemplo-asignado-es-light-390.jpg | /guide | Guía de ejemplo recién abierta (sin iniciar) | ES | claro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-en-light-390-s1.jpg | /plan-product?kind=guide | Reto de 21 días | EN | claro | 390×844 | 467/467 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-en-light-390.jpg | /plan-product?kind=guide | Reto de 21 días | EN | claro | 390×844 | 0/467 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-es-dark-390-s1.jpg | /plan-product?kind=guide | Reto de 21 días | ES | oscuro | 390×844 | 513/513 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-es-dark-390.jpg | /plan-product?kind=guide | Reto de 21 días | ES | oscuro | 390×844 | 0/513 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-es-light-320-s1.jpg | /plan-product?kind=guide | Reto de 21 días | ES | claro | 320×700 | 595/767 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-es-light-320-s2.jpg | /plan-product?kind=guide | Reto de 21 días | ES | claro | 320×700 | 767/767 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-es-light-320.jpg | /plan-product?kind=guide | Reto de 21 días | ES | claro | 320×700 | 0/767 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-es-light-390-s1.jpg | /plan-product?kind=guide | Reto de 21 días | ES | claro | 390×844 | 513/513 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| reto-es-light-390.jpg | /plan-product?kind=guide | Reto de 21 días | ES | claro | 390×844 | 0/513 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| servicios-en-light-390.jpg | /plans | Servicios (hub) | EN | claro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| servicios-es-dark-390.jpg | /plans | Servicios (hub) | ES | oscuro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
| servicios-es-light-320-s1.jpg | /plans | Servicios (hub) | ES | claro | 320×700 | 161/161 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| servicios-es-light-320.jpg | /plans | Servicios (hub) | ES | claro | 320×700 | 0/161 px | ac82be8 | preview (PLANS_PREVIEW=1) |
| servicios-es-light-390.jpg | /plans | Servicios (hub) | ES | claro | 390×844 | sin scroll | ac82be8 | preview (PLANS_PREVIEW=1) |
