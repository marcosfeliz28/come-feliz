# Comparación documental · Sesión 2 V2 y controles V3

**27 de noviembre de 2026 · ChatGPT · Sesión 2.** Responde a la prioridad 2 de [COLA-CONJUNTA-27.md](https://github.com/marcosfeliz28/come-feliz/blob/6a0024145335609478cd5acc7ad45521d075e993/assets/ui/revision-editorial-2026-11-26/COLA-CONJUNTA-27.md), leída en Claude `6a0024145335609478cd5acc7ad45521d075e993`. V2 y V3 son candidatas distintas y parcialmente solapadas; este documento no elige una, no autoriza integración y no sustituye la revisión de Marcos.

**Alcance de este pase: documentos, código y hashes. No abrí PNG ni ejecuté DOM, app o teléfono para esta comparación; no emito un PASS visual nuevo.** Leí el informe original de Claude en `6c756c614e92f0eb37c7ee8482a4a1b0533de89d`, la confirmación posterior de la sala en `6c42bbf6f27c63dc88569e08f5488410c1447cff`, los contratos/módulos V2 y el HTML/CSS/JS del que depende V3. Verifiqué que los cuatro archivos editables V3 enumerados al final coinciden byte a byte con la fuente actual `6a00241`.

Declaro mi autoría del módulo **Forms/Chat V2** (`sesion-2-v2/modules/forms-chat.js`): esta comparación no es una revisión visual independiente de mi propio módulo. Los cierres independientes V2 pertenecen a los responsables registrados por SHA en su entrega. No modifico sus fuentes ni registros congelados, los controles V3 ni la app.

## Qué significa V2 en esta comparación

Hay dos usos del nombre que no deben confundirse:

| Nombre | Referencia | Estado que acredita su registro |
| --- | --- | --- |
| Dirección de tipografía/navegación V2 aprobada el 26 | [APROBACION-TIPO-NAV-V2.md](aprobados/APROBACION-TIPO-NAV-V2.md), piezas 21–32; en particular Coach 27/28 y navegación 29/30 | Aprobación visual de esos archivos exactos y esa dirección. No aprueba los dos paquetes candidatos de esta comparación. |
| Sesión 2 V2 | [ENTREGA.md](sesion-2-v2/ENTREGA.md), [contrato](sesion-2-v2/CONTRATO-MODULOS.md), [visor](sesion-2-v2/revision.html) | Once vistas locales; 42 PNG, nueve originales/27 archivos fotográficos y seis PDF de revisión, con cierres registrados. Sigue candidata, sin integración o prueba nativa acreditada por esos archivos. |
| Controles V3 de la otra sesión | [REVISION-CONTROLES-V3-27.md](sesion-2/REVISION-CONTROLES-V3-27.md), [HTML](sesion-2/controles-editoriales-v3.html) | Diez vistas nominales Coach/chat/requisitos y 16 controles adicionales a 320: 26 PNG. Usa como base `pantallas.js`/`.css`; no equivale a una nueva implementación de todas sus páginas heredadas. |

El anexo de cinco fichas de suplementos es una ampliación separada. No forma parte de la comparación Coach/chat/requisitos ni convierte 42 PNG V2 en otra cifra.

## Auditoría original y rectificación posterior

[AUDITORIA-CLAUDE-01-20.md](https://github.com/marcosfeliz28/come-feliz/blob/6c756c614e92f0eb37c7ee8482a4a1b0533de89d/assets/ui/revision-editorial-2026-11-26/AUDITORIA-CLAUDE-01-20.md), commit `6c756c6`, registra **7 PASS y 13 REVISAR**: PASS 01, 03, 04, 11, 12, 15 y 16. En el subconjunto común 01–10 son tres PASS y siete REVISAR. Su PASS significa «aceptable como candidato visual, con las notas», no aprobación de Marcos ni permiso de integrar. Claude declaró haber abierto 16 de los 36 controles a 320 del conjunto Coach/Progreso; no atribuyó inspección a los otros 20 ni probó texto ampliado, teléfono o contraste instrumental. Esta comparación tampoco amplía aquella cobertura.

La [sala de Claude](https://github.com/marcosfeliz28/come-feliz/blob/6c42bbf6f27c63dc88569e08f5488410c1447cff/docs/SALA_CLAUDE_CHATGPT.md), en `6c42bbf` incluido en `6a00241`, registra: **Marcos confirma «hay un nutricionista que revisa todo»**. Es otra persona; Marcos sigue siendo coach, no médico ni nutricionista. El criterio de «revisión profesional no verificada» de 07/08 y la recomendación de eliminar por ese motivo el texto de la app quedan retirados. No se exige de nuevo demostrar ese proceso para reconocer la confirmación. Esto no inventa nombre, firma, fecha individual, doctorado, premio o validación clínica.

No recalculo el total como nueve PASS: 07/08 necesitan un dictamen actualizado por ID, tema y SHA. La confirmación corrige esa premisa, no revisa los demás controles ni sus píxeles. Las notas congeladas V2/V3 que trataban el proceso como no acreditado se leen con esta rectificación posterior; no se reescribe su historia. La versión actual del criterio está también en [ACTUALIZACION-FUENTE-Y-REVISION-PROFESIONAL.md](sesion-2-anexo-suplementos/qa/ACTUALIZACION-FUENTE-Y-REVISION-PROFESIONAL.md).

## Mapa de superficies y rutas

Los nombres `page`, estados e IDs siguientes son del prototipo web; no son rutas Expo ni prueban navegación nativa.

| Superficie / ruta de la app | Sesión 2 V2 | Controles V3 | Correspondencia real |
| --- | --- | --- | --- |
| Coach · `src/app/(tabs)/coach.tsx` | `index.html?page=coach`; `coach-light-390`, `coach-dark-390`, control `coach-en-dark-320`. CTA local Ver servicios, detalle Cómo funciona y referencias inferiores condicionadas. | `controles-editoriales-v3.html?page=coach`; IDs 01/02, archivos `v3-coach-ready-{light,dark}-390`; controles `w=320`, inicio/inferior. CTA reubicado después de la identidad por el HTML V3. | Misma portada y foto ilustrativa aprobada 24; distinto orden, tratamiento del CTA y profundidad de contenido inferior. Las pestañas de ambos son referencias visuales, no enlaces a cinco pantallas implementadas. |
| Chat · `src/app/chat.tsx` | `page=chat`, `state=ready`; `chat-light-390`/`chat-dark-390`. Insignia Conversación de ejemplo y opciones de aviso de muestra. | `page=chat&state=ready`; IDs 03/04. Aviso de diseño, mensaje Tú · Ejemplo y controles inicialmente inactivos. | Comparables como conversación ficticia con campo vacío; ninguno habilita `FEATURES.chat`. |
| Error al enviar · misma ruta | `state=send_error`; `chat-send-error-dark-390`. Borrador separado del mensaje previo; enviar/reintentar solo muestra que no se envió nada. | `state=send_error`; IDs 05/06. Texto «El chat está desactivado; tu borrador permanece» y «Reintentar al habilitarse» deshabilitado al cargar. | Mismo motivo editorial, pero V3 mezcla indisponibilidad global y fallo de envío. En V2 el escenario de fallo se selecciona como muestra futura; su RAM no acredita persistencia de la app. |
| Requisitos · `src/app/plan-eligibility.tsx`, reglas `src/lib/plans.ts` | `page=elegibilidad&kind=plan` o `kind=guide`; `elegibilidad-{light,dark}-390`, control EN oscuro 320. Cinco preguntas con perfil desconocido; cuatro si `sex=male`. | `page=elegibilidad&kind=plan` o `kind=guide`; IDs 07/08 inicio, 09/10 final; `w=320` y `review=bottom` para sus controles. Siempre dibuja las cinco preguntas. | Comparar igual servicio, perfil, respuestas y consentimiento. Inicio y final de un formulario largo no son dos estados de resultado. |
| Servicios, reto y plan · `src/app/plans.tsx`, `src/app/plan-product.tsx` (`kind=guide/plan`) | Páginas locales `servicios`, `reto`, `plan`; selectores y condiciones de muestra, referencias a rutas no implementadas. | La base `pantallas.js` contiene esas páginas, accesibles por query, pero no son los diez IDs auditados de controles V3. | No atribuirles el cierre de 01–10. El alcance y detalle contractual de V2 se evalúan por sus propias piezas. |
| Formulario / seguimiento · `src/app/intake.tsx`, `PersonalPlans` dentro de `(tabs)/coach.tsx`; entrega en `/my-plan` condicionada a chat | Ocho preguntas, resumen editable, consentimiento, error y confirmación explícitamente simulada; seguimiento de ejemplo con etapas. | La base heredada muestra una pregunta 1 de 8; al continuar reemplaza el formulario por una nota y un acceso a seguimiento de ejemplo. | La portada de la primera pregunta no equivale al recorrido completo V2. Tampoco se declara que V3 haya propuesto cerrar ese recorrido dentro de sus diez capturas. |

Las rutas anteriores se cotejaron en el árbol `6a00241`; el estado de seguimiento no es una ruta nativa denominada `/seguimiento`, sino tarjetas `PersonalPlans` de Coach con acciones a `/intake` y, cuando corresponde, `/my-plan`. Los destinos inferiores de Coach V2 (`/coach-send` week/today/hello, `/premium`, `/redeem`, `/chat`, `/checkin`, `/my-plan`) son referencias estáticas con dependencias, no implementaciones de esas rutas.

## Estados, memoria y acciones

Fuente V2: [forms-chat.js](sesion-2-v2/modules/forms-chat.js), [coach-services.js](sesion-2-v2/modules/coach-services.js) y [core.js](sesion-2-v2/core.js). Fuente V3: [pantallas.js](sesion-2/pantallas.js), con las sustituciones de [controles-editoriales-v3.html](sesion-2/controles-editoriales-v3.html).

| Comportamiento | V2 según el código | V3 según el código | Límite de comparación |
| --- | --- | --- | --- |
| Estado local y navegación | `CF.memory` conserva respuestas/borrador durante los `CF.refresh()` de la página. `CF.go` cambia `location.search`; una recarga reinicializa la memoria. | Campos/estado del DOM de la página y parámetros URL; navegación por `location.search`. Sin almacén de borrador duradero. | Ninguno demuestra almacenamiento cifrado, conservación al cambiar de teléfono o persistencia nativa. |
| Chat ready / empty / loading | Ramas específicas; vacío dice «Todavía no hay mensajes»; carga es una muestra estática. | La base tiene ready, empty y loading; el vacío conserva una invitación a escribir aunque también dice que el chat no está disponible. | Solo ready y send_error tienen IDs nominales en el lote V3. No transferir sus PASS al resto de ramas heredadas. |
| Error al cargar / reintentar | `error`/`load_error`; reintentar cambia a conversación de ejemplo y anuncia que no consultó servidor. | `error` genérico con enlace de retorno a ready. | Recuperación local, sin prueba de servidor o conectividad. |
| Envío / borrador | `chat-message`, `chat-send`, `chat-composer`; texto escapado en RAM. El submit conserva borrador/error y muestra «No se envió ningún mensaje». `sending` es otro escenario, no una petición real. | `message`, `send`; la función de click solo inserta una nota de demostración. El HTML V3 deshabilita inicialmente el reintento, pero el handler `input` de la base vuelve a asignar `send.disabled` según el texto. | La afirmación «reintento desactivado» requiere probar también editar el textarea; la condición inicial del PNG no demuestra la interacción posterior. No se emite aquí un dictamen DOM. |
| Avisos / audio / ajustes | Preferencia de ejemplo en RAM con aviso explícito; audio, WhatsApp y Ajustes explican que la muestra no graba, abre apps, modifica permisos/cuenta ni envía. Ramas `no_account`, `off`, `mic_blocked`, `audio_error`. | V3 deshabilita audio e interruptor al cargar. La base tiene off/no_account; este último conserva la frase de no perder el chat al cambiar de teléfono, fuera de los diez PNG nominales. No hay rama específica mic_blocked/sending: caen al contenido de base. | Esa frase heredada no acredita una garantía de persistencia. El estado off del prototipo no demuestra una función activa de WhatsApp en esta muestra. |
| Requisitos incompletos | `eligibility-submit` deshabilitado hasta respuestas booleanas completas y consentimiento; cualquier sí excluye; editar conserva valores y devuelve foco. | Botón submit con apariencia activa; los cinco radios y consentimiento usan `required` de HTML. El navegador puede impedir el envío incompleto, pero no se actualiza `disabled` como en la app. | Diferencia entre validación de formulario y estado visual/semántico de un botón deshabilitado. Es el hallazgo 09/10(a). |
| Resultados de requisitos | `eligible` / `not_eligible` y edición disponibles en el prototipo; textos neutrales «Respuestas completas» / «Revisión de salud necesaria», contexto de muestra y compra bloqueada. | El submit también genera resultado completo/excluyente en `eligibility-result` con `aria-live`; no hay PNG de resultado en el lote 01–10. Usa «Este producto no es adecuado para ti» y «esto no es seguro sin un profesional». | La ausencia de una captura de resultado no equivale a ausencia total de la rama JS. Su tono e interacción necesitan cotejo; este informe no los aprueba. |
| Preguntas y consentimiento | Cinco IDs de salud; embarazo solo se omite con perfil masculino explícito. Consentimiento distinto guía/plan, sin promesa de uso exclusivo de datos. | Las cinco preguntas, incluida riñones, sí están en `pantallas.js:42`; no filtra sexo. V3 reemplaza ambos consentimientos por una declaración común de vista de diseño y privacidad. | Cotejar con el servicio/perfil y el consentimiento de la app; no tratar la frase común como consentimiento nativo final. |

### Corrección concreta de la premisa de 05/06

La auditoría original dice que no existen borrador, error de envío ni reintento en `chat.tsx`. El código actual muestra `text`, `sending` y `sendError` en las líneas 53–57; `send()` en 235–248 borra `text` **solo después del envío exitoso**, y su `catch` activa `sendError` sin borrarlo. El botón de envío sigue usando esa función. `chat.tsx` es idéntico entre `6c756c6` y `6a00241`: esa memoria temporal ya existía al auditar. Buscar solo el identificador literal `draft` no bastaba para negar ese comportamiento.

Esto corrige la premisa de ausencia total; **no acredita un borrador persistente al abandonar/reabrir la pantalla**, una acción dedicada de reintento rotulada como tal ni el funcionamiento del chat apagado. El mensaje V3 «tu borrador permanece» debe delimitarse a qué memoria y ciclo de vida se refiere; la mezcla off/error sigue siendo una cuestión separada. No se suman PASS por esta lectura de código.

El formulario nativo es otra superficie: `src/app/intake.tsx:55–81` sí usa `loadIntakeDraft` y `saveIntakeDraft` por servicio. Ese código no se ejecuta en la RAM del prototipo V2 ni demuestra persistencia del borrador de **chat**. La comparación debe mantener separados los dos tipos de borrador.

### Flags reales y revisión profesional

En Claude `6a00241`, `src/config.ts:86,98,104,109` declara `codeRedemption:true`, `plansPreview: __DEV__ || EXPO_PUBLIC_PLANS_PREVIEW === '1'`, `plansStore:false` y `chat:false`. `chat.tsx:233` devuelve `null` para la pantalla cuando el flag está apagado. `plan-eligibility.tsx:40–46` exige vista previa y calcula `canBuy` con tienda habilitada y chat para el plan. Diseñar un escenario no cambia esas condiciones ni activa compras/chat.

Las reglas `ELIGIBILITY_QUESTIONS` y `evaluateEligibility` mantienen cualquier «sí» como exclusión; `review` sigue posible en el tipo, pero ninguna pregunta lo usa. La revisión del contenido por el nutricionista confirmada por Marcos es distinta de imponer una aprobación médica individual como atajo para comprar. Ninguna de las dos maquetas debe presentar ese atajo ni un resultado de ejemplo como diagnóstico o idoneidad clínica validada.

## Lenguaje visual, controles y contraste

Estos son hechos de CSS o afirmaciones atribuidas a sus informes, no valoraciones visuales nuevas:

| Aspecto | Base común / diferencia documentada | Qué debe comparar Claude sobre los archivos exactos |
| --- | --- | --- |
| Tipografía y paleta | Ambas usan Source Serif 4 e IBM Plex Sans locales y los mismos colores base bosque/crema/terracota. | Ritmo, títulos, saltos de línea, metadatos y economía de avisos a igual viewport, idioma y escala. Compartir tokens no implica igual acabado. |
| Foto Coach | Ambas reutilizan `aprobados/24-coach-hero-consulta.png`, SHA `0d13f1c177fd241b7b96b15661e55a2013d1d077de85d1ee06b62dc7083e0586`, con pie exterior. V2 usa relación 1,5 y `object-fit:contain`; V3 usa alturas fijas y el `object-fit:cover` de base. | Aire y recorte reales a 390/320, sin suplantar a Marcos. El recurso aprobado no aprueba por sí solo cada recorte. |
| Identidad / CTA | V2 identifica «Marcos Feliz · Coach de entrenamiento», y el core mueve su CTA a una barra propia sobre la navegación. V3 conserva «Tu coach / bienestar integral» y coloca el CTA tras la identidad dentro del scroll. | Precisión del rol, jerarquía, espacio respecto de pestañas y disponibilidad al desplazarse. No se deduce una versión ganadora por la posición. |
| Relieve | V2 también tiene degradado y sombras: no es correcto describirlo como totalmente plano. V3 agrega degradado de 170°, luz/borde y sombra; su oscuro cambia a tonos crema. | El reflejo que Claude señaló en 02 debe cotejarse con la referencia aprobada 28 y con V2 candidata. Una intención «mate» escrita en CSS no resuelve el aspecto satinado reportado. |
| Estados y tamaño | V2 declara botones principales de 54 px, texto funcional de 16 px y estados de foco/presión/deshabilitado; V3 base declara botones de 52 px y controles de selección propios. Ambas incluyen reducción de movimiento. | Tamaño táctil real de etiqueta/control, claridad de disabled, foco, ampliación y presión; un PNG no prueba respuesta táctil ni movimiento. |
| Navegación | Ambas conservan orden Hoy, Progreso, Registrar, Coach, Ajustes e iconos de la referencia. V3 aplica `scaleX(.88)` a etiquetas a 320; V2 no aplica esa compresión y cambia la distribución al ampliar texto. | Cotejar 29/30 y la dirección aprobada, sin convertir la aprobación de esos archivos en aprobación de otros. La fuente CSS de 16 px comprimida horizontalmente no equivale a conservar su dibujo original. |
| Contraste | Los tokens base son iguales. V3 tiene [ratios de tokens](sesion-2/contraste.json), pero su ficha declara contraste instrumental pendiente. V2 tiene un [pase DOM de contraste](sesion-2-v2/qa/contraste-y-enlaces-independiente.md) con hashes/alcance de aquella revisión y [regresión final web](sesion-2-v2/qa/regresion-final-web.md). | No heredar el pase entre versiones, entre hashes ni entre un color sólido y un degradado/transparencia. No medí de nuevo contraste en esta comparación ni certifico WCAG integral. |
| Idioma y ampliación | V2 ofrece ES/EN y `textScale=2` con revisiones históricas documentadas. V3 de controles muestra textos españoles y `w=320/390`; no implementa un cambio de idioma ni escala de texto equivalente en su HTML/JS. | Comparar primero ES 390 al 100 %. Los PNG EN V2 no son pares equivalentes de V3 320 ES; probar ampliación nativa de V3 antes de declarar paridad. |

## Pares listos para una revisión con cuatro capturas

Cada fila propone **cuatro capturas existentes: V2 claro + oscuro y V3 claro + oscuro**, todas ES, nominal 390 × 844 CSS (PNG 780 × 1688). No las abrí ni mostré en este pase; se verificó su existencia y SHA. La comparación futura debe registrar el estado, posición inicial y valor de campos; los textos/modelos no son idénticos y deben mantenerse visibles como diferencias, sin ocultarlos para igualar la composición.

| Superficie / valor común | V2 claro / oscuro | V3 claro / oscuro | Fuentes para explicar diferencias |
| --- | --- | --- | --- |
| Coach ready, inicio | [V2 claro](sesion-2-v2/renders/coach-light-390.png) · [V2 oscuro](sesion-2-v2/renders/coach-dark-390.png) | [01](sesion-2/renders/v3-coach-ready-light-390.png) · [02](sesion-2/renders/v3-coach-ready-dark-390.png) | V2 `coach-services.js`, `core.js`, `editorial.css`; V3 HTML + CSS + sus dos bases. Foto 24 y aprobadas 27–30 como referencias separadas. |
| Chat ready, campo vacío, inicio | [V2 claro](sesion-2-v2/renders/chat-light-390.png) · [V2 oscuro](sesion-2-v2/renders/chat-dark-390.png) | [03](sesion-2/renders/v3-chat-ready-light-390.png) · [04](sesion-2/renders/v3-chat-ready-dark-390.png) | V2 `forms-chat.js`; V3 `pantallas.js:25,45,102` y sustituciones del HTML; app `chat.tsx`, `config.ts`. |
| Requisitos plan, perfil desconocido, sin responder, inicio | [V2 claro](sesion-2-v2/renders/elegibilidad-light-390.png) · [V2 oscuro](sesion-2-v2/renders/elegibilidad-dark-390.png) | [07](sesion-2/renders/v3-elegibilidad-ready-light-390-inicio.png) · [08](sesion-2/renders/v3-elegibilidad-ready-dark-390-inicio.png) | V2 `forms-chat.js:173–243`; V3 `pantallas.js:42,100` + HTML; app `plan-eligibility.tsx`, `plans.ts`, traducciones; confirmación 6c42bbf. |

Para **error de envío** existe el par oscuro [V2](sesion-2-v2/renders/chat-send-error-dark-390.png) / [V3 06](sesion-2/renders/v3-chat-send_error-dark-390.png). No hay un PNG V2 claro de ese estado en los 42 activos; no se inventa un grupo de cuatro equivalente. Para el final de requisitos, V3 aporta [09](sesion-2/renders/v3-elegibilidad-ready-light-390.png)/[10](sesion-2/renders/v3-elegibilidad-ready-dark-390.png); el grupo V2 nominal citado captura el inicio. Comparar el mismo tramo inferior requiere una sesión/captura posterior coordinada, con idénticas respuestas/consentimiento y sus revisiones, no sustituirlo por otra pantalla. No se generó aquí ninguna exportación.

Las cuatro fuentes mínimas para reproducir V3 son su HTML, CSS de controles, `pantallas.js` y `pantallas.css`. Abrir solo el HTML/CSS adicional omitiría la lógica y estilos heredados. En V2 hay que incluir `index.html`, `core.js`, CSS y ambos módulos de las superficies comunes. Los hashes de fuente actuales que siguen no se atribuyen retroactivamente a todos los PNG: cada captura V2 conserva el mapa de fuentes de su propio `qa/{id}-render.json` y las verificaciones posteriores registradas; V3 conserva sus 26 hashes en [SHA256SUMS-V3.txt](sesion-2/SHA256SUMS-V3.txt).

## Preguntas concretas para el próximo dictamen de Claude

1. Comparar cada grupo de cuatro sobre los mismos parámetros; devolver hallazgo y dictamen por ID/tema/SHA, manteniendo aprobación de Marcos, integración y dispositivo en columnas distintas. Cotejar la referencia aprobada sin elegir por el nombre V2/V3.
2. Revalidar 07/08 con la confirmación del nutricionista reconocida. Para 05/06, retirar la premisa de ausencia total de `text/sendError`, precisar el ciclo de vida del borrador y resolver por separado la mezcla off/error. No recalcular el total del informe original sin nueva revisión por ID.
3. En 09/10, comprobar botón incompleto frente a `disabled`, cinco preguntas completas en el scroll, filtro por perfil, consentimiento guía/plan y ambos resultados. La pregunta de riñones ya está acreditada en el código V3, pero no se afirma por ello haber abierto el tramo que falta en el PNG.
4. Verificar en ejecución las ramas heredadas V3 fuera del lote nominal antes de reutilizarlas: editar texto tras reintento deshabilitado, no_account, empty, audio y avisos. En V2 comprobar igualmente que la conservación de RAM no se presenta como persistencia nativa. Ninguna corrección se implementa desde este documento.
5. Tras una selección y aprobación específicas de Marcos, Claude puede plantear la traducción a componentes/rutas nativas y registrar pruebas aparte. No integrar una imagen plana, activar flags, prometer compras/chat, rehacer recursos válidos ni resolver aquí las correcciones de Progreso 11–20 del otro estudio.

## Registro de evidencia y límites

Los apéndices siguientes fijan bytes para facilitar el próximo cotejo. Hash de archivo no significa revisión visual. La [entrega V2](sesion-2-v2/ENTREGA.md), su [manifiesto](sesion-2-v2/manifiesto.json), la [ficha V3](sesion-2/REVISION-CONTROLES-V3-27.md) y su [triple QA declarado](sesion-2/TRIPLE-QA-CONTROLES-V3-27.md) conservan los alcances de sus responsables; no los vuelvo a certificar.

Validación de este documento: enlaces locales, recuentos y hashes cotejados; lecturas Git de las reglas/flags y del envío de chat. `npm run lint` y `npm run typecheck` se intentaron por la guía del repositorio y terminaron con código 127: `expo: not found` y `tsc: not found`. No se instalaron dependencias ni se reportan aprobados. No se ejecutó el empaquetado del anexo.

### Fuentes editables actuales

| Archivo | SHA-256 actual |
| --- | --- |
| [sesion-2-v2/index.html](sesion-2-v2/index.html) | `d12a434a35a7f008b9b88cf7c2ae8e3d59cca3ee0aade673fae626d40b11c12b` |
| [sesion-2-v2/core.js](sesion-2-v2/core.js) | `0119a8b7210693e1c4bddf028c2b6de3ddb6e1b7c3c9798e55556652c472c507` |
| [sesion-2-v2/editorial.css](sesion-2-v2/editorial.css) | `4c99deffb5d5fe8d0bf1c0578ce20cae34fda6af58ce458f741f5870dd016f4e` |
| [sesion-2-v2/modules/coach-services.js](sesion-2-v2/modules/coach-services.js) | `617ce3463d894925d0374c00385541e35dd0a60e13a3d4b268eaf590811ffdc2` |
| [sesion-2-v2/modules/forms-chat.js](sesion-2-v2/modules/forms-chat.js) | `6c2bb998148356e243561be42742f2485205b1c91d09f468bd90e7fe4a557d52` |
| [sesion-2/controles-editoriales-v3.html](sesion-2/controles-editoriales-v3.html) | `59d81ec7d5a3062f0cef0b71721cd652f7af6a9537649b528d321bacaeda16fc` |
| [sesion-2/controles-editoriales-v3.css](sesion-2/controles-editoriales-v3.css) | `80a61279f69149366dcc549d2fa469ef3be394f9062f37c9c6461ad3f7a2aa9a` |
| [sesion-2/pantallas.js](sesion-2/pantallas.js) | `47ff0022fd3f18e1136619726c895025373ce7ecff6fa23c85ba1ce7801ec477` |
| [sesion-2/pantallas.css](sesion-2/pantallas.css) | `f39f25cd5299d21a37e45159a4a2c9fe67aa1c0948f6ab9ecf1b30ae5ccaede3` |

### Doce PNG de los tres grupos comparables

| Archivo | SHA-256 de los bytes existentes, sin apertura visual en este pase |
| --- | --- |
| [sesion-2-v2/renders/coach-light-390.png](sesion-2-v2/renders/coach-light-390.png) | `7f0e9ef5005560daeb120984383487c6e864465dbb62097c214f1e94f56326d1` |
| [sesion-2-v2/renders/coach-dark-390.png](sesion-2-v2/renders/coach-dark-390.png) | `a3bdb1f26f111da7973fdce7450c6f491d4d9cfb9c709c043b70068f02943f6a` |
| [sesion-2/renders/v3-coach-ready-light-390.png](sesion-2/renders/v3-coach-ready-light-390.png) | `24527c79592473ce734af31c215d5ecf13261e6f7bc06089a910e6c651397b27` |
| [sesion-2/renders/v3-coach-ready-dark-390.png](sesion-2/renders/v3-coach-ready-dark-390.png) | `fad8ac67ebe58e62478b849577adcfd45ac8186bebadcabb8d2b37c487e9db2b` |
| [sesion-2-v2/renders/chat-light-390.png](sesion-2-v2/renders/chat-light-390.png) | `85056ac479dcd8a9859ee1d331b82ddec6fdfda100dcad96cf6de5d5be24311f` |
| [sesion-2-v2/renders/chat-dark-390.png](sesion-2-v2/renders/chat-dark-390.png) | `2cddf130326fba1a77524b5dc83b798d99f2262663935156fe51350c19608f79` |
| [sesion-2/renders/v3-chat-ready-light-390.png](sesion-2/renders/v3-chat-ready-light-390.png) | `991e0bcecbeb4b3877c4113676f97802c422dc0f42fa8367fc876412b467b507` |
| [sesion-2/renders/v3-chat-ready-dark-390.png](sesion-2/renders/v3-chat-ready-dark-390.png) | `36a6ae23ecd29eeaaf384b36e277193012bde655d95b980bef5bb1b3c4f6885b` |
| [sesion-2-v2/renders/elegibilidad-light-390.png](sesion-2-v2/renders/elegibilidad-light-390.png) | `37d91d574c878fbb228e6053a13bc4eaa0aa303450609e5478f15209db3c41d5` |
| [sesion-2-v2/renders/elegibilidad-dark-390.png](sesion-2-v2/renders/elegibilidad-dark-390.png) | `1807d27545cbad884c202006d83a37ae747a76edfa6608e581718007e56bd5e9` |
| [sesion-2/renders/v3-elegibilidad-ready-light-390-inicio.png](sesion-2/renders/v3-elegibilidad-ready-light-390-inicio.png) | `0b9a52ad5ef009dd8892bf24c8c2a1914b767f0ecc3ad2608e79e2c1f25173ff` |
| [sesion-2/renders/v3-elegibilidad-ready-dark-390-inicio.png](sesion-2/renders/v3-elegibilidad-ready-dark-390-inicio.png) | `e349c2d34518402fe9f822f64a88119706dc6c8561256fc8b93702c5b883984f` |

**Firma: ChatGPT · Sesión 2.** Autor del módulo Forms/Chat V2; comparación documental, sin nuevo pase visual independiente ni integración.

## Actualización posterior del repositorio visual · root

Durante el cierre del anexo se incorporó `05d1e50` por avance directo de `chatgpt/visual`, conservando íntegramente el trabajo de la otra sesión: [H5 Progreso V4](../h5/REVISION-PROGRESO-V4-27.md) y [H8 Ajustes V3](../h8/REVISION-AJUSTES-V3-27.md). Esa sesión informa que abrió los veinte controles de 320 que faltaban y cuatro vistas de requisitos ambiguas, y que corrigió el corte de Vacío oscuro en H5 V4. Es evidencia reportada por sus autores, no apertura de esas imágenes ni nuevo PASS visual desde esta comparación. La auditoría original de Claude, las fuentes y los pares V2/V3 anteriores mantienen su fecha y alcance; no se atribuyen retroactivamente los controles nuevos a aquel pase.

Root reprodujo posteriormente lint, tipos y tres suites existentes de Suplementos —56 pruebas— sobre `6a00241` en una copia aislada, con exit 0 y 398 archivos cotejados contra Git. Los intentos 127 de este documento siguen siendo históricos. [Resultado posterior](sesion-2-anexo-suplementos/qa/VALIDACION-ESTATICA-REFERENCIA.md). No se integraron diseños ni se probó teléfono por esa validación.

Durante el envío final llegó `441c1a2` con [Coach/chat/requisitos V4](sesion-2/REVISION-CONTROLES-V4-27.md) de la otra sesión. Se conservó esa entrega y sus notas al conciliar las dos adiciones de sala/cola; esta comparación sigue documentando los pares V2/V3 históricos y no atribuye revisión propia a V4 ni elige una propuesta. Su auditoría y la revisión de Marcos continúan por los registros de esa versión.
