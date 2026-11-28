# Cotejo documental independiente · Formulario y requisitos

**PASS documental limitado tras corregir una cita de interfaz y dos omisiones de contexto.** C15–C20 y G03/G04 distinguen la decisión profesional del funcionamiento técnico. Los hallazgos iniciales y su resolución se conservan abajo; las decisiones de contenido sanitario siguen pendientes del profesional y de producto.

Responsable: ChatGPT · Sesión 2 · `/root/editorial_forms_chat`. Fuente fija: `e6afdec242768716d3714ae90ee2314f1d277e5b`. Matriz inicial examinada: SHA-256 `9db9ad925587a7c29c2a21c43d4c5d8fde9b359f0681539b0337463ef4befb1b`; matriz corregida y releída: `ec9659e4779cb014aa2e15c9fff1192f58e869bf6f5ac5fe7d7e09af748388bf`. Alcance: lectura de fuente Git, textos del paquete y registros de pruebas ya existentes; cero pruebas nuevas, imágenes, PDF, acceso de servidor o cambios de implementación. Soy autor del módulo Forms V2 y de la reproducción histórica; este cotejo documental del paquete no es revisión visual independiente de esos trabajos ni aprobación sanitaria.

## F01 · G03 citaba el helper antiguo · resuelto

La versión inicial citaba «Marca la casilla para poder enviar.» / «Tick the box to be able to send.» (`intake.confirmHint`). La pantalla actual no usa esa clave: `src/app/intake.tsx:286` renderiza `intake.confirmNeeded`, solo cuando `!confirmed`.

La matriz corregida cita «La confirmación es necesaria para continuar.» / «Confirmation is required to continue.» y usa el ancla `confirmNeeded`: resuelto sin modificar la app. La confirmación de alcance profesional es otra frase: se obtiene de `intakeConfirmation(locale)` en la línea 277 y ya está recogida por G02. Conviene enlazar G02 desde C15; la ayuda operativa no sustituye esa confirmación.

## F02 · C15 no reproducía todas las opciones y obligatoriedad · resuelto

Los ocho enunciados ES/EN coincidían con la fuente. Sin embargo, C15 preguntaba si bastaban las «preguntas, opciones, obligatoriedad y ayudas», mientras solo incluía los enunciados. C16 aportaba las opciones de comidas y C17 la ayuda de alergias, pero faltaban las demás opciones y el contrato completo de obligatoriedad. La matriz corregida ya incluye los ocho campos con tipo, obligatoriedad, todas las opciones y ayuda: resuelto documentalmente.

`src/lib/intakeQuestions.ts:16–25` establece seis respuestas obligatorias: objetivo, experiencia, días, lugar, comidas y alergias. `no_come` y `limitaciones` son texto opcional. Las cinco primeras son selección única; alergias es sí/no. Solo alergias tiene ayuda específica en estos textos. Para que la revisión sea autosuficiente, añadir o adjuntar esos datos de la versión exacta y las opciones siguientes:

| Campo | ES literal | EN literal |
| --- | --- | --- |
| objetivo | Bajar grasa; Ganar músculo; Mantenerme y sentirme mejor | Lose body fat; Build muscle; Maintain and feel better |
| experiencia | Ninguna; Algo (menos de 6 meses); Bastante (más de 6 meses) | None; Some (less than 6 months); A lot (more than 6 months) |
| dias | 2; 3; 4; 5 o más | 2; 3; 4; 5 or more |
| lugar | En casa sin equipo; En casa con algo de equipo; En el gimnasio | At home without equipment; At home with some equipment; At the gym |
| comidas | 3; 4; 5 | 3; 4; 5 |

Preguntas concretas para la revisión de suficiencia, sin imponer una pauta: ¿cómo se responde con exactamente seis meses de experiencia, dado que las opciones dicen menos/más de seis? ¿El público previsto puede entrenar cero o un día o comer fuera de 3/4/5, y cómo debe declarar esa realidad? Son límites de cobertura y claridad del cuestionario, no diagnósticos ni recomendaciones de frecuencia.

C17 identifica correctamente que la respuesta afirmativa a alergias remite a `limitaciones`, que es opcional y pregunta por lesión/otros asuntos. La pregunta al profesional debe resolver qué información es indispensable y el procedimiento previo al plan, no dar por suficiente el sí/no. C18 también delimita correctamente que completar el formulario no acredita aptitud para entrenar. La definición de derivación o autorización para ejercicio debe respetar el alcance de cada profesional; este paquete no acredita diagnóstico ni autorización médica.

## F03 · G04 omitía dos afirmaciones vigentes de requisitos · resuelto

La primera versión de G04 recogía el subtítulo del formulario y «Marcos está preparando tu plan». Faltaban dos textos actuales de elegibilidad que afectan al mismo proceso de datos y alcance del consentimiento; la matriz corregida ya los incluye:

- `plans.eligibility.intro`: «Unas preguntas de salud para saber si esto es para ti. Tus respuestas no salen del teléfono.» / «A few health questions to see if this is for you. Your answers don’t leave your phone.».
- `plans.eligibility.consentPlan`: «Entiendo que el plan lo arma un coach, no un médico, y que mis respuestas se usarán solo para prepararlo.» / «I understand the plan is made by a coach, not a doctor, and my answers will only be used to prepare it.».

Se recogen como afirmaciones por comprobar por Marcos/producto, junto con los destinatarios y el proceso real, y se distingue expresamente la recogida local de requisitos del formulario que se envía. La confirmación de Marcos de que hay un nutricionista revisor no demuestra por sí misma que ese profesional tenga acceso técnico al formulario; tampoco demuestra una vulneración de privacidad. No corresponde pedir al nutricionista que certifique almacenamiento, cifrado o exclusividad de lectores.

Como contexto de límites de salud, C19 incorpora ahora la nota general y el consentimiento de guía; G04 recoge el de plan. No se confunden con el checkbox de envío de Intake:

- Guía: «Entiendo que la guía es orientativa y no sustituye a mi médico ni a un nutricionista.» / «I understand the guide is general guidance and doesn’t replace my doctor or a dietitian.».
- Plan: el consentimiento citado arriba, con su cláusula de uso de respuestas separada para revisión de producto.
- Nota: «Esto no sustituye una consulta médica.» / «This does not replace a medical consultation.».

Estos son textos existentes para revisar; no son reemplazos autorizados ni hechos de privacidad verificados en este pase.

## C19/C20 · Alcance correctamente descrito, sin decisión clínica nueva

Las cinco preguntas de requisitos y los resultados citados coinciden con la fuente. `ELIGIBILITY_VERSION` es `ejemplo-2026-10-03`; todas las preguntas vigentes tienen efecto `exclude`. `needs_review` existe en el tipo/evaluador, pero ninguna pregunta actual la activa. No se abre una vía de compra por revisión.

La pregunta de embarazo se omite solo si `profile.sex === 'male'`; permanece con perfil desconocido. Hacer explícito ese sentido evita entender «se filtra por sex:male» al revés. La suficiencia de población, exclusiones y redacción sigue pendiente de la revisión profesional/producto; este cotejo no determina qué reglas sanitarias deben implantarse.

C20 ya identifica el riesgo semántico de «esto es para ti» y «esto no es seguro sin un profesional». La diferencia con V2 es real: el diseño editable usa «Respuestas completas» / «Answers complete» y, para exclusión, «Tus respuestas activaron una restricción de esta vista previa…». Son alcances distintos de la muestra y la app. No imponer por esta auditoría un reemplazo ni llamar al resultado aprobación sanitaria.

## G03 · Regresión corregida, no pendiente de revisión clínica

La reproducción histórica en `e2832b5` tuvo 27 pruebas nativas PASS y cinco controles adicionales PASS/una regresión FAIL. El fix Claude `817e65932d6436c60b5206f520609d3a83fbfe9d` está en e6afdec: invalida `draftOk` al editar (`intake.tsx:120`) y al iniciar una escritura nueva (`:88`), manteniendo guardado asíncrono y guarda `live`.

El [retest existente](../sesion2-imagenes-suplementos-2026-11-28/validacion-formulario/retest-e6afdec/README.md) registra **6/6 del mismo driver y 8/8 de la suite nativa Intake**. No se repitieron aquí ni se extrapolan a todas las suites, persistencia física, EN o dispositivo. G03 acierta al marcarlo como antecedente técnico corregido. Corregir su cita del helper no reabre ni convierte ese fallo de estado en problema de contenido sanitario. No se atribuye una captura nueva al arreglo.

## Trazabilidad comprobada

Los cinco SHA de fuente de los ID revisados coinciden con los blobs leídos de e6afdec:

| Fuente | SHA-256 |
| --- | --- |
| `src/lib/intakeQuestions.ts` | `d776555ec673eb61bcc6eb52fa104395b3c466d1a28188483762163b6b14ec7d` |
| `src/lib/plans.ts` | `e93292e1ee3b244d1bb8e34c165f07913f5fe95d718e90822e8e03348c0e1b25` |
| `src/app/intake.tsx` | `d17dd0a1e46ac78d121bca2e0d6c190e5091d94cd518c562ce4cd21a451eda48` |
| `src/i18n/es.ts` | `5548db789c1a57f2844d803219f5ef97778f03b1af40977b637d85b636ac25f9` |
| `src/i18n/en.ts` | `7778aa8ffff5434bd79f5bd3e38c3382bc2b6eb7588c6f6afbb36860475eb90d` |

## Reverificación del contexto final

Releí la última incorporación de C19: `notMedical`, `consentGuide` literales ES/EN y la precisión de embarazo con perfil desconocido frente a `male` coinciden con la fuente. La matriz final de este corte lleva SHA-256 `097486326fef640f7f57c23e5398e8ce60a8b5821c18dc8fc0c24f57719e2246`; conserva los tres ajustes anteriores. El subconjunto exacto C15–C20/G03/G04 tiene SHA-256 `90f8e2c70cbfd3bc68668259ce3d059a465da4f84a9f7de01f584536a721f24b` al serializar sus ocho objetos ordenados por ID con JSON UTF-8, claves ordenadas, `ensure_ascii=False` y separadores `(',', ':')`. Así se distingue este alcance aunque después cambien otros ID del paquete.

No queda un error literal documental abierto en los ocho ID revisados. Las decisiones sanitarias, de destinatarios/proceso y los límites de uso continúan pendientes; este PASS no las resuelve. No edité la matriz ni los documentos de salud/general, ni repetí cotejos de imágenes o pruebas de app. Las preguntas al profesional reconocen la revisión confirmada por Marcos y solicitan resolución de esta versión concreta; no la reemplazan ni inventan credenciales o aprobación de todo el catálogo.
