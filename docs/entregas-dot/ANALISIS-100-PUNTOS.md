# ANÁLISIS DE LOS 100 PUNTOS

**Fecha:** 2026-12-09  
**Alcance:** lectura y análisis estático; sin créditos, sin ejecutar la app, sin consolas, sin pruebas de explotación, sin escaneos activos y sin cambios en la app.  
**Pedido:** `docs/PEDIDO-100-PUNTOS-DOT-2026-12-09.md` (blob verificado `5ab60a8f54add3e64252530196e64d555d6c19f0`).  
**Resultado:** 16 PROBLEMA · 17 OK · 67 NO VERIFICABLE. Se respondieron 100/100 IDs únicos.

## Problemas primero

### Críticos / bloquean una aprobación

1. **La evidencia de código no corresponde íntegramente a candidata 22.** `docs/paquete-codigo/INDICE.md:3-4` dice candidata 18; además excluye inglés, catálogos, plantillas y medios (`:75-77`). C22 existe como bundle incremental con cabeza y árbol declarados (`assets/ui/qa/candidata-22/LEEME.md:3-4`), pero ese commit no es direccionable desde la API usada en esta revisión. Por eso ningún punto dependiente de esos artefactos se da por aprobado.
2. **Privacidad de tiendas no está lista para pegar.** El propio paquete la llama borrador no aprobado y exige cotejo con la build firmada (`docs/PAQUETE_TIENDA_1.0.md:132-154`). Siguen pendientes WhatsApp, correo del usuario, retención del PDF y borrado (`docs/SALA_CLAUDE_CHATGPT.md:4256-4265`).
3. **La implementación accesible de Alta en proteína no coincide con el pedido.** El pedido exige 40/25/35; la fuente accesible usa 50/23/resto y topes muy altos (`src/lib/nutrition.ts:49-86`). Debe resolverse la decisión antes de publicar.
4. **El camino “sin sexo” no existe en la fuente accesible.** `Sex` solo admite `male|female` (`src/lib/types.ts:115,146`), por lo que no se demuestra el mínimo de 1200 solicitado para “sin sexo”.
5. **La protección del panel puede provocar bloqueo global.** El contador global de 100 fallos/hora permite indisponibilidad causada por terceros (`server/src/routes/admin.ts:11-16,24-55`). Poner una barrera de acceso perimetral y conservar límites por origen.

### Altos

- Declaraciones de anuncios incompletas: máximo G, categorías sensibles, SKAdNetwork y comprobación Apple 2.5.18 (`docs/PAQUETE_TIENDA_1.0.md:216-231`).
- Borrado, WhatsApp y los dos correos no están descritos de forma final y coherente (puntos 7, 9 y 10).
- Las seis fichas de suplementos siguen abiertas (`docs/SALA_CLAUDE_CHATGPT.md:4245-4250`).
- 26 de 28 miniaturas SW15 fueron señaladas como muy oscuras (`docs/SALA_CLAUDE_CHATGPT.md:4217`).
- Falta el texto explícito de estimación para fotos con IA (`docs/SALA_CLAUDE_CHATGPT.md:4311`).

### Medios / de lanzamiento

- Arte de tienda aún usa el logo viejo (`docs/PAQUETE_TIENDA_1.0.md:59-70`).
- El paquete de publicación conserva numerosos pasos sin ejecutar (`:249-276`).
- No existe un juego documentado de respuestas de soporte para reseñas/reportes.

## Metodología y registro de pasos

1. Leí el último mensaje pertinente de Claude en `docs/SALA_CLAUDE_CHATGPT.md:4316`: confirma los 100 puntos, estados y orden de problemas.
2. Verifiqué el pedido exacto por su blob y conté 100 IDs (1–100).
3. Inventarié el árbol de la rama indicada y leí `docs/paquete-codigo/`, `server/src/pages/legal.ts`, `docs/PAQUETE_TIENDA_1.0.md` y `assets/ui/qa/candidata-22/LEEME.md`.
4. Separé evidencia por versión: paquete C18, rama accesible y declaración del bundle C22. No traté una afirmación del LEEME como prueba visual.
5. Para cada ID exigí archivo:línea. Cuando el insumo fue excluido o dependía de consola, dispositivo, binario, red o fuente C22 no disponible, marqué `NO VERIFICABLE`.
6. No usé los resultados de APK físicas como sustituto del código: las APK instaladas pueden ser distintas y no se demostró su correspondencia con C22.
7. Revisé que esta tabla contiene exactamente 100 filas, 100 IDs únicos y los tres estados permitidos.
8. La entrega se hizo en una rama documental cuyo árbol se comprobó sin `.github/`; no se modificó código ni se ejecutó GitHub Actions.

## Matriz detallada (100/100)

| ID | Estado | Evidencia | Resultado y arreglo concreto |
|---:|---|---|---|
| 1 | **PROBLEMA** | `docs/SALA_CLAUDE_CHATGPT.md:4256-4265`; `server/src/pages/legal.ts:53-122` | La política es extensa, pero Claude dejó L1-11 y la adenda aprobados con cambios: faltan WhatsApp, correo del usuario, retención PDF y borrado. Corregir esas cuatro diferencias y generar una matriz dato→origen→destino→retención→declaración contra la compilación firmada. |
| 2 | **OK** | `server/src/pages/legal.ts:219-233` | Los términos dicen que no es consejo médico, que las estimaciones pueden ser inexactas y que no se garantizan resultados. Mantener estas cláusulas y comprobar la paridad inglesa antes del envío. |
| 3 | **PROBLEMA** | `docs/PAQUETE_TIENDA_1.0.md:132-154` | Las declaraciones de Google/Apple siguen basadas en un borrador no aprobado y requieren cotejo con el binario firmado. No pegarlas en consolas hasta cerrar L1-11 y revisar la build real. |
| 4 | **NO VERIFICABLE** | `docs/PAQUETE_TIENDA_1.0.md:103-128` | Hay respuestas propuestas, pero el resultado de los cuestionarios de Apple/IARC no existe en la evidencia y depende de consola. Verificar el día del envío y guardar capturas. |
| 5 | **PROBLEMA** | `assets/ui/qa/candidata-22/LEEME.md:19`; `docs/PAQUETE_TIENDA_1.0.md:216-231` | C22 corrige el orden UMP→ATT, pero siguen pendientes máximo G, categorías sensibles, SKAdNetwork y la comprobación de Apple 2.5.18. Cerrar código, consola y prueba en iPhone real. |
| 6 | **OK** | `docs/PAQUETE_TIENDA_1.0.md:74-93` | El borrador evita garantías y promesas, identifica a Marcos como coach y declara valores aproximados. Recontar caracteres y revisar el texto largo final antes de pegarlo. |
| 7 | **PROBLEMA** | `docs/SALA_CLAUDE_CHATGPT.md:4265`; `server/src/pages/legal.ts:121-122` | El texto de borrado sigue pendiente y la política remite por WhatsApp para datos anónimos. Unificar botón, servidor, cuenta vinculada, datos no vinculados, reintentos y excepciones de retención; después probar cada camino. |
| 8 | **OK** | `server/src/pages/legal.ts:60-61,144-145`; `plugins/withBackupRules.js:25-58` | La política distingue la copia propia de Come Feliz de Android/iCloud y el plugin incluye solo diario en backup Android, con fotos fuera del backup cloud. Confirmar el manifiesto del AAB/IPA firmado. |
| 9 | **PROBLEMA** | `docs/SALA_CLAUDE_CHATGPT.md:4260`; `docs/PAQUETE_TIENDA_1.0.md:148` | Falta la fila de privacidad para «Enviar reporte» y «Reportar este anuncio». Añadir dato, destinatario, propósito, retención y clasificación Apple/Google. |
| 10 | **PROBLEMA** | `src/app/coach-send.tsx:39-44,117-123`; `server/src/pages/legal.ts:85` | El código limita WhatsApp al escalón Coach legado, mientras la política lo presenta como capacidad del plan Coach. Corregir alcance, destinatario/teléfono y datos exactos enviados. |
| 11 | **OK** | `server/src/pages/legal.ts:89`; `docs/paquete-codigo/09-central.md` (`coach-app/src/assistant.ts:3`) | Se declara que la Central descifra el texto y lo envía a Anthropic sin nombre ni contacto. Mantener consentimiento/transparencia y revisar la retención contractual de Anthropic. |
| 12 | **OK** | `server/src/pages/legal.ts:69` | Se declara que el código/texto buscado va primero al servidor y, si hace falta, a Open Food Facts; también se aclara que no se guarda. Verificar la misma redacción en Apple/Google. |
| 13 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:70-77` | La regla está fijada, pero el paquete excluye inglés, datos grandes y medios; no permite probar que la denominación sea universal. Buscar en el árbol completo ES/EN, tienda y legales y corregir variantes. |
| 14 | **NO VERIFICABLE** | `app.config.ts:57,88-90,184-224`; `docs/PAQUETE_TIENDA_1.0.md:54-55` | La configuración muestra cámara/fotos/notificaciones/audio condicional, pero solo el binario firmado confirma permisos finales. Inspeccionar AndroidManifest/Info.plist del AAB/IPA y probar cada solicitud. |
| 15 | **OK** | `src/lib/nutrition.ts:3-46` | Mifflin–St Jeor y factores de actividad están implementados; el objetivo se redondea a 10 kcal. Añadir pruebas de borde de edad, sexo, actividad y ritmo contra una tabla de referencia. |
| 16 | **PROBLEMA** | `src/lib/nutrition.ts:49-64,81-86`; pedido punto 16 | La fuente accesible usa 50/23/resto, no 40/25/35, y admite hasta 3 g/kg/500 g. Alinear la fórmula con la decisión vigente de 40/25/35 y topes aprobados, o corregir el pedido si 50 % sigue siendo la decisión; documentar la fuente clínica y pruebas. |
| 17 | **OK** | `src/lib/nutrition.ts:89-119` | «Equilibrado» usa 1,6 g/kg, máximo 35 % y 27 % de grasa. Mantener el aviso de estimación y pruebas de redondeo. |
| 18 | **OK** | `src/lib/proteinSplit.ts:16-45` | Las tres sugerencias suman 100 % y el reparto por restos evita exceder la meta redondeada a 5 g. Añadir propiedad automática: suma del reparto = meta redondeada para todo valor permitido. |
| 19 | **PROBLEMA** | `src/lib/nutrition.ts:18,36-46`; `src/lib/types.ts:115,146` | Solo existen `male|female`; no hay camino «sin sexo» y el mínimo solo se indexa por esos dos valores. Definir el estado sin sexo y aplicar 1200 en Perfil, Macros, Recalcular y retos con pruebas cruzadas. |
| 20 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3,75-77`; `assets/ui/qa/candidata-22/LEEME.md:3-4` | El paquete C18 y la rama accesible no prueban el comportamiento final C22 de grasa/masa magra. Exponer el árbol C22 o regenerar el paquete y comparar todas las pantallas. |
| 21 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4` | Hay lógica parcial de ritmo, pero no se puede certificar la candidata 22 ni todos los avisos. Regenerar fuente C22 y probar pérdidas, mantenimiento, aumento y límites. |
| 22 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3,75-77` | No se revisaron todos los formularios ni pruebas de conversión de C22. Ejecutar matriz kg↔lb y cm↔ft/in con viajes repetidos y bordes. |
| 23 | **NO VERIFICABLE** | `docs/paquete-codigo/02-macros-b.md` (`src/lib/foodQuality.ts:112-115`) | Hay umbrales, pero no evidencia completa de textos/colores C22 ni validación nutricional. Documentar fuente, límites exactos y revisar el tono en ES/EN. |
| 24 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4` | No se puede seguir en C22 qué fecha usa cada pantalla. Añadir una prueba única con zona horaria y medianoche para historial, Hoy y metas. |
| 25 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | Las plantillas de plan fueron excluidas; no se pueden comprobar ×0,80–1,30, múltiplos de 5 ni casos raros. Incluir plantillas y pruebas de límites. |
| 26 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4`; `src/lib/voice.ts:103-125` | La fuente accesible contiene medidas generales, pero no prueba las tres expresiones solicitadas en C22. Añadir casos explícitos ES-RD y pruebas de 5 g/30 g/valor de pote. |
| 27 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | La base USDA completa fue excluida. Entregar diff de medidas eliminadas con motivo y fuente. |
| 28 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | `foods-latam.ts` y datos grandes no están en el paquete. Auditar cada alimento con estado crudo/cocido y fuente por 100 g. |
| 29 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | Plantillas exactas excluidas; no se certifican 28 días de Secado. Exportar tabla día→kcal/macros/lista de compras y validar mínimos. |
| 30 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | Misma limitación para Aumento. Exportar y validar los 28 días. |
| 31 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | Faltan los datos completos de catálogo/plantillas. Incluir valores, fuentes y alérgenos de cada alternativa. |
| 32 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4,75-77` | No hay inventario final C22 de 56 consejos ni prueba de programación a las 08:00. Generar lista ES/EN, detectar repetidos y probar zona horaria. |
| 33 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | Los días 22–28 no están en la evidencia entregada. Incluirlos y comparar orden/IDs. |
| 34 | **OK** | `docs/PAQUETE_TIENDA_1.0.md:178-198` | La tabla separa 2 productos de 1.0 y 10 SKUs posteriores, con IDs y precios aprobados coherentes. Mantener una sola fuente generadora para código y fichas. |
| 35 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:61-64`; `docs/paquete-codigo/INDICE.md:3-4` | Las reglas están fijadas, pero no se certificó toda la implementación C22 ni feriados/cupo/gracia. Añadir pruebas con calendario RD y concurrencia. |
| 36 | **NO VERIFICABLE** | `src/app/intake.tsx:21-26`; `docs/paquete-codigo/INDICE.md:75-77` | El formulario real se carga de JSON excluidos. Clasificar cada pregunta por necesidad, finalidad, retención y opcionalidad; eliminar las innecesarias. |
| 37 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3,75-77` | No se aportó el conjunto final ES/EN de rechazo/derivación C22. Revisarlo con criterio de no diagnóstico y acción clara. |
| 38 | **OK** | `docs/PAQUETE_TIENDA_1.0.md:187-196` | Glúteos figura 128/242/280 frente a 150/285/330, aproximadamente 15 % menos con redondeo aprobado. Generar tienda y app desde el mismo catálogo. |
| 39 | **NO VERIFICABLE** | `docs/PAQUETE_TIENDA_1.0.md:249-263` | Existe plan de prueba de compras/restauración/reembolso, pero no resultados de sandbox ni textos finales por tienda. Ejecutar ambos sandboxes y conservar evidencia. |
| 40 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4` | No se verificó en C22 que iOS mencione solo App Store y Android solo Google Play. Añadir snapshot por plataforma. |
| 41 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4` | Sin pruebas C22 de vencimiento, renovación, pausa y aviso a 5 días. Cubrir cambio de reloj/zona, reinstalación y doble dispositivo. |
| 42 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:61-64`; `server/src/pages/legal.ts:89-104` | Legal declara retenciones, pero no se verificaron todos los textos/estados del chat. Probar horario RD, fuera de horario y siete días de gracia. |
| 43 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:21,33,75-77` | El paquete solo trae 2 entradas de muestra de ~512; no permite muestrear 40. Entregar catálogo completo con semilla de muestreo reproducible. |
| 44 | **OK** | `docs/paquete-codigo/04-suplementos.md` (`src/lib/supplements.ts:30-34`; `src/lib/supplementsTaking.ts:22,76`) | Las fichas marcadas `prohibido-dopaje` o `alto-riesgo` no pueden añadirse a «Lo tomo». Añadir prueba que recorra las 512 entradas. |
| 45 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:65-67,75-77` | La regla existe, pero el catálogo completo no está disponible para buscar frases negativas. Ejecutar búsqueda completa ES/EN. |
| 46 | **PROBLEMA** | `docs/SALA_CLAUDE_CHATGPT.md:4245-4250` | Las seis fichas «en revisión» siguen abiertas. Completar ES/EN, uso, evidencia por uso, dosis, precauciones y fuentes; aprobar antes de integrar. |
| 47 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:21,75-77` | Solo dos entradas disponibles; no se puede comprobar que cada dosis tenga fuente. Añadir validación de esquema que exija cita por dosis. |
| 48 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:21,75-77` | No se ejecutó comprobación de enlaces y el catálogo está excluido. Validar HTTP, DOI/dominio y fecha de consulta sin depender de redirecciones frágiles. |
| 49 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:21,75-77` | No se identifican las cuatro fichas destacadas completas. Añadir lista canónica y prueba de nivel aprobado. |
| 50 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:22-23,75-77` | `exercises.json`, medios e imágenes fueron excluidos; no puede compararse técnica por 92 IDs. Entregar manifiesto ID→texto→medio y revisar uno por uno. |
| 51 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77`; `docs/SALA_CLAUDE_CHATGPT.md:4276-4283` | Hay un piloto rechazado y clips retenidos en la sala, pero no inventario final firmado. Publicar lista aceptado/retenido/rechazado con SHA y motivo. |
| 52 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | Los medios están excluidos. Generar contacto visual 52/64 px y tabla de estilo por ID. |
| 53 | **PROBLEMA** | `docs/SALA_CLAUDE_CHATGPT.md:4217` | La auditoría previa identificó 26 de 28 miniaturas SW15 muy oscuras. Primero probar corrección de exposición sin créditos y aprobar a 52/64 px en claro/oscuro; rehacer solo las que sigan ilegibles. |
| 54 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | El catálogo completo fue excluido. Crear matriz ejercicio→casa/sin equipo y señalar huecos. |
| 55 | **NO VERIFICABLE** | `assets/ui/qa/candidata-22/LEEME.md:17`; `docs/paquete-codigo/INDICE.md:75-77` | C22 declara arreglo de columna, no cobertura semántica de zonas/nombres ES/EN. Auditar mapa contra catálogo completo. |
| 56 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | No hay inventario completo de contenido real para cardio, estiramiento y pliometría. Definir mínimo de fichas/medios por categoría antes de mostrarlas. |
| 57 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | Faltan los 92 nombres completos ES/EN. Revisar alias dominicano y nombre estándar, con búsqueda por ambos. |
| 58 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | No se revisaron las 92 advertencias. Exigir texto de técnica/precaución no diagnóstico y revisión humana por ficha. |
| 59 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | `en.ts` fue excluido; no puede comprobarse paridad, plurales ni `{{x}}`. Ejecutar comparación AST de claves y marcadores. |
| 60 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:70-77` | La regla de tono está fijada, pero faltan inglés y datos grandes. Buscar títulos profesionales y claims en todo el árbol C22. |
| 61 | **NO VERIFICABLE** | `assets/ui/qa/candidata-22/LEEME.md:9-18` | LEEME afirma arreglos de palabras, pero no aporta galería C22 para Muy grande. Tomar capturas por pantalla/idioma y registrar cortes. |
| 62 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4,11` | El paquete español es C18, no C22. Regenerar y pasar corrector más revisión humana contextual. |
| 63 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | Inglés y catálogos completos fueron excluidos. Detectar idioma por campo y revisar excepciones regionales. |
| 64 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4` | No se recorrieron todos los estados de error C22. Inventariar código→mensaje→acción y eliminar culpas incorrectas al internet/usuario. |
| 65 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:17,35`; `docs/paquete-codigo/INDICE.md:3-4` | Solo hay nombres de pruebas y fuente C18. Verificar texto, 08:00, permisos, zona horaria y horario de verano en build C22. |
| 66 | **NO VERIFICABLE** | `assets/ui/qa/candidata-22/LEEME.md:8-18` | Hay arreglos declarados, pero no evidencia pantalla por pantalla de vacío/no disponible. Capturar todos los estados. |
| 67 | **OK** | `app.config.ts:57,184-224` | Hay textos específicos para cámara, fotos, rastreo y micrófono condicional. Confirmar que cada prompt coincide con el uso que lo dispara y con el binario final. |
| 68 | **PROBLEMA** | `docs/SALA_CLAUDE_CHATGPT.md:4311` | Claude dejó aceptado y pendiente cambiar la pantalla a «Obtén calorías y macros estimados». Aplicar ES/EN y verificar que ningún texto prometa exactitud. |
| 69 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | `foods-latam.ts` fue excluido. Comparar cobertura regional contra búsquedas reales y fuentes, sin inventar valores. |
| 70 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3,75-77` | No existe glosario completo C22 en la evidencia. Extraer términos técnicos y enlazar explicaciones breves. |
| 71 | **NO VERIFICABLE** | `assets/ui/qa/candidata-22/LEEME.md:7`; `docs/paquete-codigo/INDICE.md:3-4` | LEEME declara el rediseño de ~53 pantallas, pero sin capturas no se certifica cada una. Crear checklist 53/53 con captura. |
| 72 | **NO VERIFICABLE** | `assets/ui/qa/candidata-22/LEEME.md:7` | La igualdad estructural claro/oscuro es una afirmación, no evidencia visual. Capturar ambos temas por pantalla y comparar jerarquía. |
| 73 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | Sin renders ni medición de colores finales no se calculan pares <4,5:1. Ejecutar auditor de contraste sobre tokens y capturas. |
| 74 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:35,75-77` | No se ejecutaron TalkBack/VoiceOver ni se aportó árbol accesible. Probar etiquetas, roles, estados y orden en ambos sistemas. |
| 75 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4` | No hay medición exhaustiva C22 de 48 dp. Analizar estilos y probar controles pequeños en dispositivo. |
| 76 | **NO VERIFICABLE** | `assets/ui/qa/candidata-22/LEEME.md:9-18` | Sin galería Muy grande no se certifican cortes/desbordes. Capturar los flujos completos con escala máxima. |
| 77 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4` | No hay capturas C22 a 320/360 dp. Ejecutar matriz en ambos anchos, idiomas y temas. |
| 78 | **NO VERIFICABLE** | `assets/ui/qa/candidata-22/LEEME.md:17` | Solo se afirma arreglo a 750 dp para mapa corporal. Probar todas las pantallas en columna/tableta, no solo mapa. |
| 79 | **OK** | `docs/paquete-codigo/INDICE.md:68`; `assets/ui/qa/candidata-22/LEEME.md:7-18` | «5 + Más» es decisión fija. Mantenerla y validar texto/objetivos táctiles en 320 dp y Muy grande. |
| 80 | **NO VERIFICABLE** | `assets/ui/qa/candidata-22/LEEME.md:8,18` | Se mencionan flujos Maestro 5/7/9, pero no un recorrido de persona nueva. Hacer prueba moderada desde instalación limpia. |
| 81 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4,35` | No se entregó la tabla de 642 botones ni resultados C22. Generar inventario ruta→acción→resultado y probar callejones. |
| 82 | **NO VERIFICABLE** | `assets/ui/qa/candidata-22/LEEME.md:7`; `docs/paquete-codigo/INDICE.md:3-4` | No se listaron todas las pantallas con texto libre. Aplicar guard común de borrador y prueba de Atrás físico/gesto/barra. |
| 83 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4` | No se recorrieron sistemáticamente carga/error/vacío C22. Unificar componentes y snapshots por estado. |
| 84 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:3-4` | No hay prueba de movimiento reducido. Respetar preferencia del sistema y eliminar animaciones imprescindibles. |
| 85 | **NO VERIFICABLE** | `server/src/index.ts:135-198`; `docs/paquete-codigo/INDICE.md:3-4` | El índice enumera rutas, pero auth y límites están distribuidos y la fuente empaquetada es C18. Generar tabla automática ruta→método→auth→rate limit→límite de cuerpo desde C22. |
| 86 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:79-85` | El escaneo del paquete no encontró secretos, pero se excluyeron `.env`, lockfiles, binario y no se revisó historial Git completo. Ejecutar escaneo de historial y APK/AAB sin publicar valores. |
| 87 | **OK** | `docs/paquete-codigo/07-chat-cifrado-y-notificaciones.md` (`src/app/chat.tsx:42`); `docs/paquete-codigo/13-resto-app-a.md` (`src/lib/e2e.ts:10`); `server/src/pages/legal.ts:89` | La arquitectura declara E2EE y servidor con ciphertext; la Central/cliente conservan copias descifradas. Mantener revisión criptográfica independiente y prueba de recuperación/rotación. |
| 88 | **NO VERIFICABLE** | `assets/ui/qa/candidata-22/LEEME.md:20-21` | C22 describe flujo de cambio de llave, pero no hay fuente direccionable ni pruebas adversariales. Hacer modelado de amenazas y pruebas defensivas de vinculación/revocación. |
| 89 | **PROBLEMA** | `docs/paquete-codigo/08-servidor-b.md` (`server/src/routes/admin.ts:11-16,24-55`) | El tope global de 100 fallos/hora puede bloquear a todos los administradores por tráfico ajeno. Poner Cloudflare Access o allowlist/VPN delante, conservar límite por IP y alertar; evitar que el contador global sea un interruptor de disponibilidad. |
| 90 | **OK** | `server/src/routes/webhooks.ts:24-50` | El webhook exige bearer secreto comparado en tiempo constante, limita 128 KiB y deduplica por ID. Mantener rotación de secreto, evento TEST y monitoreo de duplicados. |
| 91 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:33,75-77` | Solo se incluyeron algunas migraciones completas y no se ejecutó restauración. Probar 0019–0024 sobre copia, rollback lógico y restore documentado. |
| 92 | **NO VERIFICABLE** | `server/src/routes/webhooks.ts:24,42`; `docs/paquete-codigo/08-servidor-b.md` (múltiples `MAX_BODY_BYTES`) | Muchas rutas tienen límite, pero no se completó la tabla exhaustiva C22 ni cargas multipart. Automatizar verificación para que ninguna ruta lea cuerpo sin límite. |
| 93 | **NO VERIFICABLE** | `docs/paquete-codigo/INDICE.md:75-77` | Lockfiles/node_modules fueron excluidos; no se pueden mapear los 24 avisos al APK. Ejecutar auditoría del lockfile, clasificar prod/dev/transitiva y confirmar el grafo empaquetado. |
| 94 | **NO VERIFICABLE** | `app.config.ts:44,161-169`; `docs/paquete-codigo/INDICE.md:3-4` | Hay esquema profundo y almacenamiento seguro, pero no evidencia del binario sobre datos locales, FLAG_SECURE y autorización de deep links. Inspeccionar AAB/IPA y probar enlaces no autenticados; decidir explícitamente qué pantallas bloquean capturas. |
| 95 | **PROBLEMA** | `docs/PAQUETE_TIENDA_1.0.md:249-276` | La lista reconoce pendientes: builds firmadas, sandboxes, IDs reales, privacidad, arte, notas y envío. Añadir además verificación de accesibilidad, política de cuenta/borrado y plan de respuesta a revisión antes de declarar listo. |
| 96 | **OK** | `docs/PAQUETE_TIENDA_1.0.md:158-174` | Existe plan de 12 personas × 14 días: cuenta verificada, prueba cerrada, enlace, permanencia, feedback y solicitud de producción. Preparar mensaje de invitación con alcance, privacidad, soporte y salida voluntaria. |
| 97 | **PROBLEMA** | `docs/PAQUETE_TIENDA_1.0.md:59-70` | Ícono 512 y portada 1024×500 aún usan logo viejo. Propuesta: ícono = recorte fiel del logo C aprobado, fondo sólido y sin texto; portada = comida dominicana real a un lado, logo C con aire seguro al otro, sin sellos ni claims, legible en móvil. Marcos aprueba antes de generar. |
| 98 | **OK** | `docs/PAQUETE_TIENDA_1.0.md:74-93` | Cuatro frases seguras: «Registra calorías y macros con comida dominicana y latina.» / «Escanea, busca o anota por voz lo que comiste.» / «Tus metas y tu diario, claros y en un solo lugar.» / «Las fotos con IA ofrecen estimaciones que puedes revisar y ajustar.» |
| 99 | **PROBLEMA** | `docs/PAQUETE_TIENDA_1.0.md:249-276` | No hay paquete de respuestas tipo. Crear respuestas breves para: cobro/restauración, estimación incorrecta, anuncio inapropiado, privacidad/borrado, pérdida de datos y accesibilidad; nunca pedir datos de salud ni secretos en público. |
| 100 | **PROBLEMA** | `docs/PAQUETE_TIENDA_1.0.md:267-276`; hallazgos 1,3,5,7,9,10,16,19,46,53,68,89,95,97,99 | 1) Claude: cerrar código/textos y regenerar paquete C22; 2) Dot: repetir auditoría con fuente/capturas completas; 3) Claude PC: build firmada y pruebas AAB/IPA/dispositivos; 4) Marcos: cuentas, contratos, consolas, secretos e invitación de testers; 5) todos: corregir bloqueos y repetir QA; 6) Marcos: aprobar arte/textos y autorizar envío; 7) Claude/PC: subir a TestFlight/prueba cerrada; 8) Marcos: enviar a revisión solo con evidencia final. |

## Límites y siguiente puerta

Este documento **no aprueba candidata 22 ni la APK instalada**. Para convertir los `NO VERIFICABLE` en resultados se necesita: (a) árbol C22 direccionable o paquete regenerado desde su commit; (b) catálogos/plantillas/ES+EN y manifiestos de medios; (c) galería completa claro/oscuro, tamaños y accesibilidad; (d) AAB/IPA firmado y resultados de sandbox/consolas. Hasta entonces, los OK son únicamente conformidad de la evidencia estática citada.

---

# Resultado de pruebas extremas y verificación de versión

Fecha: 2026-12-09 (UTC)  
Aplicación sometida a interacción física: `com.marcosfeliz.comefeliz.qa`  
Fuente automatizada examinada: candidata C22, commit `d20f741efe4f32e908a5d4657266e3d2d341f760`  
Carácter del trabajo: diagnóstico y documentación; no se modificó la aplicación ni se ejecutaron pruebas de explotación.

## Problemas primero

1. **ANR durante estrés en OUKITEL C57 S / C22.** Android registró a las `09:42:46.020` un `Input dispatching timed out` porque la actividad no tenía una ventana enfocada. La ventana seguía sin dibujarse durante el arranque. La aplicación se recuperó y terminó visible; el ANR no volvió a aparecer en diez arranques en frío separados. No se debe cerrar como resuelto: es reproducible al menos una vez bajo presión de entrada durante el arranque.
2. **Arranque lento en OUKITEL C57 S / C22.** Nueve mediciones completas dieron mínimo `9.398 s`, promedio `9.579 s` y máximo `9.866 s`. El décimo ciclo devolvió `Status: ok` y `WaitTime: 6.425 s`, pero Android omitió `TotalTime`; se conserva como dato incompleto y no se usa en el promedio.
3. **La suite C22 no está completamente verde.** Resultado: `6` suites fallidas, `405` aprobadas; `14` pruebas fallidas, `4.500` aprobadas y `2` omitidas, sobre `4.516` pruebas totales. El proceso terminó con código `1`.
4. **Dos fallos de UI requieren triaje funcional.** La prueba de Progreso no encontró `Tu promedio de calorías`; la prueba de Agenda no encontró el control `button:Pierna`. Pueden ser regresiones del producto o expectativas desactualizadas, pero hoy constituyen puertas de calidad fallidas.
5. **Doce fallos son sensibles al entorno Windows/Node 24.** Diez fallos de enlaces/derechos/fec​ha intentan importar rutas absolutas `C:` como URL ESM y reciben `ERR_UNSUPPORTED_ESM_URL_SCHEME`; otro fallo compara rutas separadas por `/` y recibe rutas Windows con `\`. Estos fallos muestran que las pruebas/herramientas no son portables al entorno de QA actual; no prueban por sí solos un defecto de ejecución en Android.
6. **El ZTE Z2473 no tiene la última candidata disponible.** Su APK instalado coincide exactamente con C21; la última candidata disponible encontrada es C22. Se respetó la instrucción de probar los teléfonos tal como estaban y no se reinstaló nada.
7. **Trazabilidad de versión deficiente.** C21 y C22 declaran `versionName 1.0.0` y `versionCode 1`; por eso el sistema no permite distinguir candidatas por metadatos. La identificación confiable tuvo que hacerse mediante SHA-256 del APK instalado.
8. **Comparación directa de rendimiento entre teléfonos no válida.** El OUKITEL ejecuta C22 y el ZTE C21; cualquier diferencia mezcla dispositivo y versión. Los datos se informan individualmente, no como una clasificación entre equipos.

## Qué significa “NO VERIFICABLE”

`NO VERIFICABLE` no significa aprobado ni defectuoso. Significa que la evidencia disponible no permite demostrar responsablemente ninguna de las dos cosas.

Se usa únicamente cuando falta una condición imprescindible, por ejemplo:

- no hay iPhone/IPA para comprobar iOS;
- no hay acceso a App Store Connect, Google Play Console o RevenueCat para confirmar declaraciones o productos reales;
- no se dispone de una compilación concreta en el dispositivo que debe probarse;
- no se ejecutó todavía una revisión visual completa, a tamaño original y en anchos objetivo;
- una prueba automatizada se rompe por el entorno antes de llegar a comprobar la conducta que pretendía medir.

La salida correcta es indicar exactamente qué falta y qué prueba convertiría el punto en `OK` o `PROBLEMA`. Inventar un resultado para reducir el número de no verificables sería una falsificación de QA.

## Alcance exacto

La expresión “1.000 pruebas extremas” en esta ejecución significa **1.000 eventos físicos automatizados y controlados de interacción**, 500 en cada teléfono. No significa 1.000 funciones diferentes. Además, se ejecutó la suite automatizada C22 completa, que contiene 4.516 pruebas registradas y varias campañas internas aleatorias de 1.000 o 5.000 casos.

No se tocaron la aplicación normal, cuentas, compras reales, consolas de tiendas ni servicios externos. Monkey quedó limitado al paquete QA, sin cambio de aplicación ni teclas del sistema.

## Paso 1 — Identificación de dispositivos y APK instalados

| Dispositivo | Android | Paquete | Metadatos declarados | Hash del APK instalado | Candidata identificada | ¿Última disponible? |
|---|---:|---|---|---|---|---|
| OUKITEL C57 S (`C57S00000040568`) | 14 / SDK 34 | `com.marcosfeliz.comefeliz.qa` | `1.0.0` / código `1` | `34b751403403563fb2d2f5c837b4194837006a44ae6ddcf1711586b2e0c73a86` | C22 | **Sí** |
| ZTE Z2473 (`LZ0A56CODE3003563`) | 15 / SDK 35 | `com.marcosfeliz.comefeliz.qa` | `1.0.0` / código `1` | `49df8dc7c4518a599a18ffe8706a727247ce6fe7e031e87a2594d30e55eeca85` | C21 | **No** |

APK candidatas cotejadas:

- C22: `C:\Users\marco\cf-noche\cand22-assets\qa-c22.apk`, 260.174.345 bytes, SHA-256 `34b751403403563fb2d2f5c837b4194837006a44ae6ddcf1711586b2e0c73a86`.
- C21: `C:\Users\marco\cf-noche\cand21-assets\qa-c21.apk`, 239.767.567 bytes, SHA-256 `49df8dc7c4518a599a18ffe8706a727247ce6fe7e031e87a2594d30e55eeca85`.

Conclusión limitada: C22 es la candidata local más reciente encontrada y es la que está en el OUKITEL. Esto no demuestra que sea la versión publicada más reciente en una tienda; para eso haría falta verificar la consola y el artefacto firmado de publicación.

## Paso 2 — Preparación y aislamiento

- Se seleccionó únicamente `com.marcosfeliz.comefeliz.qa`.
- Se desactivaron en Monkey `syskeys`, `appswitch`, `anyevent` y `flip`.
- Se permitieron toques, gestos, navegación, navegación mayor, pellizco y trackball.
- Se usó una pausa de `80 ms` entre eventos.
- Se limpiaron los búferes de log antes de la campaña y se recogieron actividad, memoria y errores al terminar.
- No se borraron datos ni se reinstaló ninguna APK.

Configuración de cada campaña:

```text
-p com.marcosfeliz.comefeliz.qa
-c android.intent.category.LAUNCHER
--ignore-crashes --ignore-timeouts --ignore-security-exceptions
--monitor-native-crashes
--pct-touch 45 --pct-motion 20 --pct-nav 15 --pct-majornav 5
--pct-pinchzoom 10 --pct-trackball 5
--pct-syskeys 0 --pct-appswitch 0 --pct-anyevent 0 --pct-flip 0
--throttle 80 -v -v 500
```

Semillas reproducibles: `120901` en OUKITEL y `120902` en ZTE.

## Paso 3 — Resultado de 1.000 interacciones extremas

| Dispositivo | Eventos solicitados/inyectados | Eventos descartados | Crash nativo/Java observado | ANR observado | Estado final |
|---|---:|---:|---|---|---|
| OUKITEL C57 S / C22 | 500 / 500 | 1 tecla; 0 punteros, trackballs, flips o rotaciones | No | **Sí, 1** | App recuperada, visible y `topResumed` |
| ZTE Z2473 / C21 | 500 / 500 | 0 | No | No | App visible y `topResumed` |

Evidencia del ANR:

```text
12-09 09:42:46.020 WindowManager: ANR in Window{...MainActivity}
Reason: Input dispatching timed out (Application does not have a focused window)
```

Interpretación: el proceso no se cerró, pero una interfaz que deja de responder durante el arranque es un problema real de experiencia y estabilidad. El uso de `--ignore-timeouts` permitió continuar la campaña y observar recuperación; no convierte el ANR en aprobado.

## Paso 4 — Diez arranques en frío por dispositivo

Cada ciclo hizo `force-stop` y `am start -W`, conservando `Status`, `TotalTime` y `WaitTime`.

| Dispositivo/versión | Ciclos con `Status: ok` | TotalTime válidos | Mínimo | Promedio | Máximo | ANR/crash en esta fase |
|---|---:|---:|---:|---:|---:|---|
| OUKITEL C57 S / C22 | 10/10 | 9/10 | 9.398 s | 9.579 s | 9.866 s | No |
| ZTE Z2473 / C21 | 10/10 | 10/10 | 2.886 s | 2.921 s | 3.033 s | No |

El ciclo incompleto del OUKITEL devolvió `WaitTime 6.425 s` pero no `TotalTime`; no se sustituyó ni se estimó el dato faltante.

## Paso 5 — Memoria después del estrés

| Dispositivo/versión | Total PSS | Total RSS | Swap PSS |
|---|---:|---:|---:|
| OUKITEL C57 S / C22 | 183.275 KiB | 219.208 KiB | 47.026 KiB |
| ZTE Z2473 / C21 | 307.570 KiB | 415.012 KiB | 415 KiB |

Son instantáneas posteriores a la campaña, no una prueba de fuga. Para demostrar una fuga haría falta repetir ciclos idénticos, muestrear una serie temporal y usar la misma versión en ambos equipos.

## Paso 6 — Suite automatizada completa de C22

Comando:

```text
npm test -- --runInBand --verbose
```

Entorno: Windows, Node `v24.21.0`, npm `12.2.0`. Duración Jest: `477.39 s`.

Resultado exacto:

| Métrica | Resultado |
|---|---:|
| Suites aprobadas | 405 |
| Suites fallidas | 6 |
| Suites totales | 411 |
| Pruebas aprobadas | 4.500 |
| Pruebas fallidas | 14 |
| Pruebas omitidas | 2 |
| Pruebas totales | 4.516 |
| Código final | 1 |

### Detalle de los 14 fallos

| Suite | Fallos | Resultado y lectura responsable |
|---|---:|---|
| `edProgressThemes.test.tsx` | 1 | No aparece `Tu promedio de calorías`. Requiere decidir si se perdió contenido o cambió el contrato visual. |
| `trainingSubScreensBothThemes.test.tsx` | 1 | Agenda no expone `button:Pierna`. Requiere triaje entre regresión y fixture/expectativa obsoleta. |
| `supplementLinks.test.ts` | 6 | El subproceso ESM rechaza la ruta Windows `C:`. La herramienta no llega a ejecutar su comportamiento esperado. |
| `supplementPhotoRights.test.ts` | 4 | El subproceso devuelve código 1 al importar ruta `C:`; la puerta de derechos queda **no verificada en este entorno**, no aprobada. |
| `supplementCheckedAt.test.tsx` | 1 | Mismo bloqueo de importación ESM en Windows; no demuestra actualización correcta de fechas. |
| `androidFontWeights.test.ts` | 1 | La expectativa separa solo por `/`; recibe rutas con `\android\...`. Defecto de portabilidad de prueba. |

También aparecieron avisos no fatales de `act(...)`, contexto de notificaciones Expo y algunos `console.warn`. No se cuentan como pruebas fallidas, pero deben limpiarse porque pueden ocultar advertencias nuevas.

### Campañas internas extremas observadas entre las aprobadas

- 1.000 búsquedas de alimentos con consultas extrañas, FTS activado/desactivado y ES/EN.
- 1.000 días aleatorios.
- 1.000 recetas aleatorias.
- 1.000 sesiones aleatorias de hábitos.
- 1.000 borradores aleatorios de plato.
- 5.000 perfiles aleatorios.
- 1.000 copias válidas con ida y vuelta y 1.000 copias corruptas rechazadas.
- Límites de hasta 1.000 series de un ejercicio en un día.

Estas campañas pertenecen a la suite y no se suman artificialmente a las 4.516 pruebas registradas por Jest.

## Corrección de una conclusión anterior: macros

La evidencia ejecutada de C22 confirma el reparto alto en proteína `40 % proteína / 25 % carbohidratos / 35 % grasa`. Pasaron tanto la lógica como la prueba específica `proteinSplit40.test.tsx`. Por tanto, una conclusión previa basada en evidencia antigua que señalaba otro reparto no describe C22 y debe reemplazarse.

## Seguridad: qué se comprobó y qué no

Se aprobaron pruebas automatizadas relativas a URL HTTPS segura, pantalla segura, validación de respaldos, rechazo de respaldos corruptos, migraciones, consentimiento UMP antes de ATT, anuncios G-rated y ausencia de anuncios en QA. Esto es evidencia útil de código, no una auditoría ofensiva ni una certificación.

No se ejecutaron exploits, bypasses, ataques contra servicios, extracción de secretos, compras reales ni escaneos externos. Siguen necesitando evidencia independiente la configuración efectiva de producción, las consolas, certificados/firma, tráfico de red real y la conducta iOS.

## Imágenes y calidad visual

Esta campaña de estrés no equivale a una auditoría editorial de todas las imágenes. Monkey verifica resistencia a entradas; no determina nitidez, encuadre, derechos, coherencia de marca ni legibilidad de cada activo en 320/390 px y tableta. La suite sí aprobó comprobaciones automatizadas de dibujos de ejercicios de 512 px, asignaciones y algunos límites de diseño, pero la revisión visual completa sigue **NO VERIFICABLE con esta campaña** hasta inspeccionar cada activo/captura a tamaño original y en los anchos objetivo. Además, la puerta automatizada de derechos de fotografías quedó bloqueada por el problema ESM de Windows descrito arriba.

## Evidencias conservadas

Directorio: `C:\Users\marco\ComeFeliz-QA-58-doble-20261209\EXTREMAS-1000-20261209`

- `C57_S-monkey-500.log` y `Z2473-monkey-500.log`: comandos, semillas y 500 eventos por equipo.
- `C57_S-logcat-filtered.txt` y `Z2473-logcat-filtered.txt`: errores y ANR de la campaña.
- `C57_S-activity-after.txt` y `Z2473-activity-after.txt`: actividad visible al finalizar.
- `C57_S-meminfo-after.txt` y `Z2473-meminfo-after.txt`: memoria posterior.
- `C57_S-cold-start-10.csv` y `Z2473-cold-start-10.csv`: mediciones de arranque.
- `C57_S-cold-start-logcat.txt` y `Z2473-cold-start-logcat.txt`: logcat de arranques.
- `C22-jest-verbose.log`: salida completa, SHA-256 `6c3bda10acb10525875db3a824e9436987e0537571d292088c0f22f9d4fa6270`.

## Estado final

La candidata C22 soportó 500 eventos físicos en el OUKITEL y aprobó 4.500 pruebas automatizadas, pero **no está lista para considerarse totalmente aprobada**: existe un ANR observado, el arranque del OUKITEL ronda 9,6 segundos, hay 14 pruebas fallidas y el segundo teléfono sigue en C21. La prioridad es corregir o clasificar los dos fallos de UI, hacer portables las pruebas ESM/rutas en Windows, repetir la suite hasta cero fallos y repetir la campaña física con C22 también en el ZTE.

---

# Reprueba del ZTE Z2473 con candidata C22

Fecha: 2026-12-09 UTC  
Dispositivo: ZTE Z2473 (`LZ0A56CODE3003563`)  
Android: 15 / SDK 35  
Paquete probado: `com.marcosfeliz.comefeliz.qa`

## Resultado

El ZTE fue actualizado de C21 a C22 conservando los datos de la aplicación QA mediante `adb install -r`. La aplicación normal no fue tocada.

- Instalación: `Success`.
- APK C22 candidato: SHA-256 `34B751403403563FB2D2F5C837B4194837006A44AE6DDCF1711586B2E0C73A86`.
- APK extraído del ZTE después de instalar: el mismo SHA-256; coincidencia exacta `True`.
- Metadatos instalados: `versionName 1.0.0`, `versionCode 1`, `targetSdk 36`.
- Actualización registrada por Android: `2026-12-09 11:13:57`.

## Estrés físico repetido

Se repitió exactamente la campaña anterior del ZTE:

- semilla `120902`;
- 500 eventos;
- pausa de 80 ms;
- 45 % toque, 20 % movimiento, 15 % navegación, 5 % navegación mayor, 10 % pellizco y 5 % trackball;
- teclas del sistema, cambio de aplicación, cualquier evento y flip desactivados;
- limitado al paquete QA.

Resultado:

- 500/500 eventos inyectados;
- 0 eventos descartados;
- 0 crash Java observado;
- 0 crash nativo observado;
- 0 ANR observado;
- Monkey terminó normalmente;
- la actividad QA quedó visible y `topResumed`.

SHA-256 del log Monkey: `46F164AD8D262A6DBE703E754F03B3D62E8AAA7D1FC1B87B9EDFAB26ECAF847E`.

## Diez arranques en frío

Los diez ciclos ejecutaron `force-stop` seguido de `am start -W`.

| Ciclo | TotalTime |
|---:|---:|
| 1 | 3.438 s |
| 2 | 2.961 s |
| 3 | 3.105 s |
| 4 | 2.929 s |
| 5 | 2.904 s |
| 6 | 2.996 s |
| 7 | 2.906 s |
| 8 | 2.909 s |
| 9 | 3.080 s |
| 10 | 3.148 s |

- Estados correctos: 10/10.
- Mínimo: 2.904 s.
- Promedio: 3.038 s.
- Máximo: 3.438 s.
- Promedio de `WaitTime`: 3.051 s.
- Crash o ANR durante esta fase: ninguno.

SHA-256 del CSV: `6247E398CD6A5EBEF0CB9387BC058A9C526D950108639892599FEB27A3BDC73D`.

## Memoria después del estrés

- Total PSS: 291.453 KiB.
- Total RSS: 400.684 KiB.
- Total Swap PSS: 408 KiB.

Es una instantánea, no una demostración de fuga de memoria.

## Comparación útil

Con C21, el ZTE había promediado 2.921 s en diez arranques. Con C22 promedió 3.038 s: aproximadamente 117 ms o 4,0 % más lento en esta muestra. La muestra es pequeña y no permite declarar una regresión estadística por sí sola, pero sí justifica seguimiento.

El ANR observado previamente en el OUKITEL con C22 no apareció en el ZTE con C22. Esto sugiere que el ANR no es universal en C22, aunque tampoco demuestra que sea exclusivo del OUKITEL.

## Evidencias

Directorio: `C:\Users\marco\ComeFeliz-QA-58-doble-20261209\ZTE-C22-RETEST-20261209`

- `installed-base.apk`: APK extraído y cotejado.
- `Z2473-C22-monkey-500.log`: campaña completa.
- `Z2473-C22-logcat-filtered.txt`: logcat posterior al estrés.
- `Z2473-C22-activity-after.txt`: actividad visible final.
- `Z2473-C22-meminfo-after.txt`: memoria posterior.
- `Z2473-C22-cold-start-10.csv`: diez tiempos.
- `Z2473-C22-cold-start-logcat.txt`: logcat de arranques.
- `run-zte-c22-retest.ps1`: configuración reproducible.

## Conclusión

El ZTE ya está en C22 y pasó la reprueba física prevista sin crash ni ANR. El problema crítico pendiente continúa siendo el ANR y el arranque de aproximadamente 9,6 segundos observados en el OUKITEL. Además, la suite automatizada C22 sigue teniendo 14 fallos y no debe considerarse completamente aprobada hasta resolverlos o clasificarlos con evidencia.
