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
