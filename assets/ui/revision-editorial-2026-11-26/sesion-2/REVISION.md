# Sesión 2 · Coach, servicios y suplementos

27 de noviembre de 2026 · **ChatGPT · Sesión 2**. Candidatas para revisión de Marcos; no integrar ni publicar por esta entrega.

[Visor editable](revision.html) · [Pantalla directa](index.html) · [Mediciones web](verificacion-web.json) · [Hashes](SHA256SUMS) · [Auditoría independiente](AUDITORIA.md).

## Alcance y cotejo

Encargo leído en `claude/expo-calorie-counter-app-8ltevm`, `docs/ENCARGO_CHATGPT_SESION_PARALELA.md`. Código cotejado en el commit `b30103f7e32cdd9995348ca47d776b4d8347ca53`; diseño previo en `chatgpt/visual`, `d0142b4271a6cadd9727bc4322b7a6a3e4a58c62`. Se leyeron ambas salas, el estándar visual de Claude (no existía en la rama visual), el prompt maestro, `assets/AGENTS.md`, la ficha de auditoría, el programa de 100 y la aprobación V2. Ejercicio y Comida quedan a cargo de las otras sesiones.

| Filas | Página del visor | Código cotejado | Restricción y diferencia de propuesta |
|---|---|---|---|
| 088–089 | `coach` | `(tabs)/coach.tsx`, `components/coachEditorial.tsx` | Reutiliza foto 24 y sistema 27/28 aprobados; nuevo control 320 y scroll. Planes abre `/workout` o `/premium` en la app: aquí es referencia visual sin enlace falso. Retos y Mensajes conservan Pronto. Ver servicios en la app abre `/plans` solo en vista previa; de otro modo `/premium`. El visor siempre permite explorar diseños, no modifica flags. |
| 090 | `chat&state=empty` | `chat.tsx` | Chat real existe pero `FEATURES.chat=false`. Vista candidata de futuro estado ready sin mensajes; no habilita ni envía. |
| 091 | `chat`, `chat&state=send_error`, `chat&state=error` | `chat.tsx`, `config.ts`, `i18n/es.ts` | Diferencia error al enviar (conserva borrador) de error al cargar. Mensaje y fecha son ejemplos, sin nombres de clientes. No se inventa respuesta de Marcos. Audio/push son muestras; no solicitan permisos ni graban. |
| 098 | `servicios` | `plans.tsx` | La ruta real es `/plans`, no existe `services*`. Reemplazo visual propuesto de Galaxy por el sistema editorial V2. Compras desactivadas; glúteos Pronto; duración 4/8/12/16 y precios de referencia cotejados. |
| 099 | `reto`, `plan`, `elegibilidad`, `formulario` | `plan-product.tsx`, `plan-eligibility.tsx`, `intake.tsx`, `lib/plans.ts`, `lib/intakeForm.ts` | Plan y reto son productos diferentes; requisitos antes de compra. La muestra de requisitos asume perfil sin sexo especificado y muestra las cinco preguntas (la app omite embarazo para perfil masculino). No compra, no diagnostica y no abre un atajo al formulario. Formulario: primera de ocho preguntas **provisionales** exactas de `PROVISIONAL_QUESTIONS`; después de elegir se declara el límite de la muestra, no simula envío ni las siete preguntas restantes. La app exige servicio válido, cuenta y chat. |
| 100 | `seguimiento` | `PersonalPlanCard` en Coach, `my-plan.tsx`, `intake.tsx` | Estado principal `in_review`, rotulado ejemplo; `form_pending`, `delivered`, `not_viable`, `refunded`, vacío/carga/error por selector. `active/paused` usan presentación delivered en app. Seguimiento reúne estados hoy visibles en Coach; no es una nueva ruta implementada. No muestra un plan entregado ni prescribe comidas/rutinas. |
| 081 | `categorias` | `supplements.tsx`, `supplementImages.ts`, 13 lotes JSON | Nueve conteos cotejados: 24/47/38/54/22/30/191/7/99, total 512. El visor solo filtra dos fichas y lo indica; la app conserva catálogo virtualizado completo. Usa SVG **de respaldo**, no da por aprobadas las nueve fotos anteriores rechazadas. Muestra fotográfica nueva de Proteínas por separado, pendiente de Marcos antes de producir la familia. |
| 082 | `spirulina` | `supplement.tsx?id=spirulina`, `batch-01.json` | Ruta real singular `/supplement?id=…`, no directorio `supplement/*`. Evidencia limitada, fotografía existente, precauciones y MedlinePlus. Resumen editorial propuesto; fuente oficial enlazada. |
| 083 | `valeriana` | `supplement.tsx?id=valerian`, `batch-01.json` | Sin foto individual aceptada: icono Plantas existente y texto explícito, evidencia insuficiente y NCCIH. No reutiliza la foto botánica rechazada. |

La ficha actual de suplementos sí muestra cantidades de estudios, indicaciones de fabricante y enlaces cuando existen. Claude corrigió en la sala una frase de su encargo: **«sin dosis» no es una regla de Marcos**. Las cantidades respaldadas por fuente oficial o etiqueta del fabricante permanecen cuando correspondan; la presentación debe distinguir el tipo de fuente, conservar precauciones y «consulta con tu médico», y no hacer promesas. Estas candidatas resumidas no muestran todos los campos y requieren revisión editorial antes de implementar; no se alteró el catálogo ni se atribuyó validación clínica al contenido.

## Estados y comportamiento

Cada una de las once vistas admite `ready`, `empty`, `loading`, `error`, en ambos temas y anchos. Son un sistema visual de candidatos, no afirmación de que el código tenga una petición de red en todas esas rutas: servicios/productos/catálogo son locales y **no tienen un estado de carga/error remoto actual**. En estas pantallas, vacío/carga/error son propuestas de contingencia; no deben introducir espera artificial ni nuevas llamadas. Coach actualmente oculta planes personales tras un fallo; la candidata de error es una mejora propuesta, no paridad. Suplemento desconocido ya tiene fallback en la app.

Chat añade `off`, `no_account`, `send_error`. Seguimiento añade `form_pending`, `delivered`, `not_viable`, `refunded`. No viable y reembolsado no ofrecen compra/reenvío. La grabación real se detiene a 110 s y se envía; el prototipo no graba y no modela ese proceso. En web el audio/push de la app no están disponibles. Ajustes y las cuatro pestañas ajenas se muestran como referencias sin enlazarlas falsamente a Coach. Atrás conserva el contexto de catálogo o producto en las páginas implementadas por el visor. No hay conexión a servidor, WhatsApp, tienda o cuenta.

Las duraciones actualizan los precios previstos: 4 → 150, 8 → 285, 12 → 330 y 16 → 420 USD; el reto conserva 30 USD. Son referencias, no precios cobrados. Se conservan «Qué no incluye», requisitos y devoluciones en desplegables. La política se presenta como resumen de diseño; Claude debe usar los textos completos vigentes y correo de soporte desde su configuración, no copiar el resumen como texto legal final.

## Materiales y procedencia

- `../aprobados/24-coach-hero-consulta.png`: Imagen de ChatGPT previa, 1536 × 1024; SHA-256 `0d13f1c177fd241b7b96b15661e55a2013d1d077de85d1ee06b62dc7083e0586`. Personas ficticias, «Escena ilustrativa». Marcos aporta su retrato después. No regenerada ni modificada; el recorte se hace en CSS.
- `../../../supplements/webp/spirulina.webp`: fuente existente de 1024² cotejada con la entrega H7 y el registro; no se generó otra.
- Fuentes locales Source Serif 4 e IBM Plex Sans, con licencias OFL existentes; tamaños esenciales ≥16 px. Paleta V2 bosque/crema/terracota, radios 19 y botones ≥52 px; iconos de navegación V2 existentes como SVG editable, sin rasterizar.
- `candidatas/proteinas-original.png`: una generación nueva de Imagen de ChatGPT (27 nov), original 1254² intacto. `proteinas-1024.webp` y `proteinas-384.webp` son conversiones de tamaño, sin reconstrucción ni retoque de contenido. Fotografía representativa de polvo de proteína, **no identificación de ingrediente, dosis o porción recomendada**. Ningún empaque, marca, texto, promesa o persona. No sustituir las nueve categorías hasta aprobación específica.
- Prompt de Proteínas: bodegón editorial fotográfico cuadrado, tazón crema completo con polvo marfil y microtextura, pala de madera vacía sin medidas, piedra caliza, lino, pared bosque y arco terracota; luz superior izquierda, sombras de contacto naturales; sin textos, dosis, marcas, paquetes, personas, plástico ni HDR. Archivo original de herramienta: `/workspace/generated_images/exec-7a9ebc19-ed9d-45f8-9515-fb81590454ce.png`.

Coste: una generación propia de ChatGPT; cero llamadas a Higgsfield/OpenArt/Runway y cero créditos externos gastados. La herramienta no informó coste monetario. No se generaron videos ni se duplicaron fotografías aprobadas.

## Verificación y límites

Chromium headless local, render @2, 390 × 844 y 320 × 700, movimiento reducido. `verificacion-web.json` conserva 188 combinaciones con fuentes cargadas, imágenes decodificadas, sin errores JS, sin desborde horizontal ni texto inferior a 16 px ni controles de altura inferior a 48 px. Se comprobó además precio al seleccionar 16 semanas, exclusión de requisitos, borrador tras fallo, simulación de envío sin red y búsqueda. Es verificación del **HTML**, no de React Native. En las páginas largas el contenido continúa con scroll; el visor no aplasta toda la ficha dentro de un PNG.

43 PNG de revisión: once páginas en ambos temas a 390, once controles oscuros a 320, seis estados de chat (vacío/carga/error de envío) y cuatro detalles desplazados de plan/espirulina. Los dos temas a 320 se verificaron en web aunque se archiva solo el control oscuro por página. Cuatro pasadas visuales y auditoría independiente por archivo; resultados exactos en `AUDITORIA.md`. Los placeholders se corrigieron a la tinta secundaria; las duraciones se distribuyeron 2×2; se ajustó el recorte para conservar el cabello de la escena Coach. No se extrapola el PASS de la versión anterior.

MedlinePlus y NCCIH respondieron HTTP 200 el 27 nov; enlaces idénticos al catálogo. Esto comprueba acceso, no revisión médica. Contraste calculado por pares de tokens en `contraste.json`.

`npm run lint` y `npm run typecheck` se intentaron como exige AGENTS raíz: bloqueados porque no hay dependencias instaladas (`expo: not found`, `tsc: not found`). `node --check pantallas.js` pasa. No se cambió código TS/Expo ni se instalaron dependencias nuevas. Faltan app, iOS/Android, ES/EN, lector de pantalla, texto ampliado, teclado, Atrás nativo y teléfono físico; Claude los prueba solo después de aprobación visual.

Para reproducir: servir la raíz del repositorio con `python -m http.server 8765`, abrir `revision.html` y ejecutar `node verificar.cjs` con Playwright y Chromium disponibles. Variables opcionales: `REVIEW_BASE` y `CHROMIUM_PATH`. No requiere modificar dependencias de la app.

## Estado de entrega

| Piezas | Diseñado | Aprobado por Marcos | Disponible para revisar | Integrado | Teléfono |
|---|---|---|---|---|---|
| 43 composiciones nuevas de pantalla | Sí | Pendiente | Sí | No | No |
| Proteínas: original y 2 derivados | Sí | Pendiente | Sí | No | No |
| Foto Coach 24 / pantallas 27–28 originales | Preexistente | Sí, aprobación V2 registrada | Conservadas | Reportado previamente por Claude | No verificado aquí |

Ningún candidato se copió a `aprobados/`. El encargo exige «Solo lo aprobado va a aprobados/ con SHA-256»; `docs/ESTANDAR_CALIDAD_VISUAL.md` §3.6 exige primero una muestra por familia. Marcos revisa los PNG en grupos de 5–10 y decide por archivo; solo después se archivan sus aprobaciones y se entrega la implementación a Claude. Esta sesión escribe únicamente bajo `assets/` y añade una nota firmada a la sala.
