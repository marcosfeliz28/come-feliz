# Implementación de módulo Coach/servicios · Sesión 2 v2

Archivo único escrito: `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/modules/coach-services.js`.

Leídos skill nuevo, prompt por pieza, contrato, recuento, AGENTS de assets, prompt maestro y autoevaluación. Cotejé `plans.tsx`, `plan-product.tsx`, estados PersonalPlan de Coach, `config.ts` y strings `planStatus/plans.product` ES/EN del snapshot de Claude b30103f.

Páginas: Coach, Servicios, Reto, Plan y Seguimiento. Las cinco tienen estados vacío/carga/error; son estados de diseño para contingencia, no nuevas peticiones artificiales en los catálogos locales. Coach reutiliza original 24 sin pie superpuesto y avatar MF, sin retrato ni texto de producción «foto pendiente». Retos y Mensajes conservan Pronto; Planes queda como referencia estática sin flecha; Ver servicios navega al hub local de propuesta. **Diferencia de navegación declarada:** el código actual abre /workout o /premium desde Planes y /plans solo con preview; este visor es una propuesta coherente del recorrido de servicios y no cambia ninguna ruta de producción.

Servicios mantiene badge compacto Vista previa + compra no disponible; glúteos No disponible, sin enlace. Plan ya no duplica la fotografía de Coach: inicia con duración/definición útil del servicio y deja la foto fuerte en la página de relación con el coach. Reto evita repetir cifra ornamental 21; el título y los ítems exactos de catálogo bastan. Fuente y familia tipográfica quedan al CSS raíz.

Plan conserva las siete inclusiones exactas ES/EN, límites visibles antes de precio/CTA, requisitos y devolución completa de los textos del código, no un resumen legal que omite condiciones. Correo de devoluciones tomado de BRAND.contactEmail (marcos.feliz@gmail.com). No hay envío. Los precios son previstos: 30 USD del reto y 150/285/330/420 para 4/8/12/16 semanas. Los selectores actualizan CF.memory, anuncian el cambio y pasan kind/product/weeks/goal al requisito; CF.refresh debe preservar scroll como informó root.

Seguimiento contempla form_pending/in_review/delivered/not_viable/refunded; active/paused presentan delivered, según la app. Timeline compacto con SVG check real; no literal V. No ofrece CTA de compra/reenvío en no viable o reembolsado. Con chat desactivado no ofrece acceso operativo a Mi plan; si el visor pasa chat=on, botón de demostración devuelve aviso explícito de que no cargó datos ni consultó cuenta. No se ha simulado una confirmación de servidor.

`node --check` pasa. No generé/exporté imágenes, no ejecuté snapshot móvil, no toqué src ni otros archivos de diseño. Root conserva control de CSS y exportación secuencial/triple chequeo. Los refinamientos ópticos definitivos dependen del render y de la revisión independiente de cada exportación; no declaro aprobación editorial o de Marcos desde esta implementación.

## Corrección de auditoría final

La fila Planes de Coach queda como referencia no interactiva «Entrenamiento según tu acceso / Training based on your access», sin enlace ni flecha. Solo el CTA «Ver servicios / Explore services» abre el hub local. No se simula Workout ni el paywall del otro ámbito: la ruta real de app sigue siendo `/workout` o `/premium` y esta maqueta no implementa esas pantallas.

Seguimiento añade una sola insignia compacta «Ejemplo de seguimiento / Example plan progress» a todas las variantes, incluidas ready, vacío, carga, error, no viable y reembolsado. Así una captura aislada conserva contexto de ejemplo y no implica envío real de formulario. No se alteró CSS/core ni contenido de otros módulos.

## Brecha de paridad cerrada antes de exportar

Cotejé de nuevo Coach, plans y flags contra la rama remota actual de Claude `191584d23a8a4dacf452bc7c91c1018ea431641b` (fetch de solo referencia, sin checkout ni cambios de app). Esos archivos no tienen cambios funcionales relevantes desde b301. `codeRedemption` está **true** en la app actual; `plansStore` y `chat` están **false**. La vista previa depende de DEV/env.

Añadí debajo del contenido nominal de Coach:

- `Tus planes personalizados`: bloque explícitamente **Ejemplo**, sin plan/cuenta real, con enlace secundario a Seguimiento. `personalPlan` permite seleccionar el estado de ejemplo (`in_review` por defecto; `active/paused` conservan presentación delivered).
- Referencias estáticas sin flechas, enlaces ni handlers para `/coach-send` `kind=week` («Resumen antes de enviar») y `kind=today` («Tú eliges qué compartir»).
- Rama de acceso: por defecto referencia `/premium` («Ver planes»); `access=coach` muestra referencia WhatsApp vía `/coach-send kind=hello` («Escribir a Marcos por WhatsApp»). No se abre WhatsApp.
- Referencia `/redeem` conservada según el flag true: «Tengo un código» sin acceso; «Canjear el código de otro mes» con acceso. `codeRedemption=off` solo oculta esa referencia en un escenario de revisión; no activa códigos propios ni hace canje.
- Las referencias de chat/check-in/Mi plan se muestran solo en el escenario `chat=on`; por defecto se respeta chat=false. No consultan cuentas ni envían.
- Disclosure «Conoce cómo funciona» con los cuatro pasos reales ES/EN, incluidos revisión exacta del mensaje, peso apagado por defecto, envío decidido por la persona y conversación externa a Come Feliz.

Servicios conserva ahora la Biblioteca de ejercicios como referencia estática `/exercises`, fuera de las once vistas de este encargo, sin inventar un conteo. `exampleGuide=on` muestra la referencia `/guide` «Tu reto de ejemplo / Elige tu día 1», correspondiente al servicio de ejemplo presente; sin el fixture se oculta, como en la app cuando `getExampleService()` no devuelve nada. No se simulan fechas, progreso ni una guía real.

La sección PersonalPlans real muestra una tarjeta por servicio de una cuenta vinculada cuando hay planes; la maqueta no inventa esa cuenta o colección. En su lugar ofrece el ejemplo claramente rotulado y preserva el recorrido visual de estados. Las referencias externas están identificadas en DOM por `data-app-route`, `data-kind`, `data-feature` y `data-requires`, sin apariencia de enlace activo. La única CTA primaria en el dock de Coach sigue siendo «Ver servicios».

Comprobación DOM sin capturas: `/workspace/paridad-coach-services-v2.json`, **28 casos PASS**, ES/EN ×320/390, acceso Coach/no acceso, canje off/on, chat off/on, estado personal refunded y guía de ejemplo ausente/presente. Se comprobó una sola CTA en dock, destinos/estados del ejemplo, ninguna acción en referencias, cuatro pasos desplegables, gate de flags, ausencia de overflow horizontal y controles ≥48×48. No exporté PNG ni cambié CSS/core. El cambio de fuente invalida las trazabilidades anteriores hasta la comparación de SHA del archivo que root programó; si cambian píxeles se requiere nueva auditoría por pieza.
