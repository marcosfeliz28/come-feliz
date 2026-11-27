---
name: come-feliz-editorial
description: Diseño, imágenes, controles y revisión editorial de Come Feliz. Aplicar antes de cada pieza y en cada corrección; exige triple chequeo y compara con el encargo y las decisiones de Marcos.
---

# Come Feliz · recordatorio de producción editorial

Este skill se guarda en el repositorio. Su presencia no acredita instalación como skill de cuenta ni revisión médica. `assets/AGENTS.md` lo enlaza para que los agentes del proyecto lo lean. Las instrucciones actuales de Marcos prevalecen.

## Leer al empezar

1. `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md`, `assets/AGENTS.md`, `assets/ui/PROMPT_EDITORIAL_MAESTRO.md` y `assets/ui/COME-FELIZ-IMAGE-AUDIT.md`.
2. `docs/ENCARGO_CHATGPT_SESION_PARALELA.md` en la rama de Claude y las dos versiones de `docs/SALA_CLAUDE_CHATGPT.md`.
3. `docs/ESTANDAR_CALIDAD_VISUAL.md` y `docs/CONTROL_CALIDAD_3D_VIDEO.md` de Claude.
4. `assets/ui/revision-editorial-2026-11-26/PROGRAMA-100-DISENOS.md`, manifiestos de `aprobados/` y los originales exactos.
5. `assets/ui/revision-editorial-2026-11-26/sesion-2/AUTOEVALUACION-EDITORIAL.md` y sus dos anexos. Mantener las lecciones; un PASS técnico anterior no es cierre editorial.
6. El recuento `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/RECUENTO-Y-ENCARGO.md` y el prompt `PROMPT-POR-PIEZA.md` del mismo directorio.

## Encargo y límites

- Sesión 2: Coach/chat (088–091), servicios/retos/plan y seguimiento (098–100), después categorías/fichas/sin foto de suplementos (081–083). No duplicar Ejercicio ni Comida de las otras sesiones.
- Diseñar y cotejar con rutas reales en `claude/expo-calorie-counter-app-8ltevm`; entregar candidatos en `chatgpt/visual`. Firma de sala: `ChatGPT · Sesión 2`.
- Marcos pidió avanzar ahora de manera continua y revisar él después: no detenerse entre candidatos para solicitar aprobación. Sigue siendo suya la aprobación final y no se presume por el avance autónomo. No integrar en producción, publicar la app ni cambiar `src` desde diseño.
- Mantener versiones y originales; nada de regenerar en silencio una pieza aprobada o extraer una foto de una maqueta. SHA-256, dimensiones, origen y aprobación por archivo.
- Usar Imagen de ChatGPT. No consumir créditos externos sin coste y autorización específicos. Los revisores tienen permiso explícito de Marcos para trabajar en paralelo.

## Exigencia visual

Presentación adulta, sobria y minuciosa, comparable con la responsabilidad de una publicación médica/científica profesional. Precisión, coherencia, lectura y trazabilidad; ni un acabado improvisado ni estética infantil. La calidad se aplica a todas las personas, independientemente de ingresos o credenciales. No crear títulos o avales médicos para aparentar rigor.

- Fotografías de estudio realistas: piedra o madera, pared bosque, crema, lino, luz lateral superior izquierda, sombras cortas de contacto. Objetos completos con aire, microtextura y escala creíbles; sin plástico, HDR, halos, marcas, paquetes o texto incrustado.
- Reutilizar lo válido. El vaso final y las fotos de comida aceptadas son referencias de detalle; no reutilizar rechazos. No generar videos ni duplicar los 122 MP4 ni el atlas.
- Source Serif 4 en titulares; IBM Plex Sans en datos/controles. Texto esencial ≥16 px; controles ≥48×48 y principales ≥52 px. Corregir cada salto de línea, eje, alineación, cifra y separación. No reducir letra para hacer caber un mal diseño.
- Bosque/crema/terracota y paletas aprobadas, con contraste de texto ≥4.5:1 y fronteras necesarias de controles ≥3:1. No convertir tarjetas decorativas en requisitos de contraste funcional.
- Botones con profundidad física sobria: cara mate, bisel fino, sombra corta, desplazamiento de ~2 px al pulsar y reducción de sombra. Texto e iconos vectoriales. Reposo, pulsado, foco, carga, error, deshabilitado; sin rebote ornamental y con reducción de movimiento.
- Código/HTML/CSS/SVG editables. El raster muestra la revisión; no reemplaza la interfaz. Los iconos de utilidad pueden ser simples. Las fotos de categorías deben ser coherentes y no fingir identificación química/botánica por una foto genérica.
- Evitar: excesos de tarjetas, avisos repetidos, metadatos que compiten con contenido, título redundante, viudas/huérfanas evitables, controles nativos de escritorio en una maqueta móvil y pies sobre rostros/manos/motivos esenciales.

## Ética y exactitud

- Marcos es coach; nunca médico ni nutricionista. Su retrato real lo aporta él. No suplantarlo con una persona generada. Personas ficticias rotuladas como escena ilustrativa.
- Sin nombres de clientes, testimonios inventados, «garantizado», promesas de resultados, fertilidad o posparto. No usar marcas comerciales ni rostros reales sin permiso.
- El encargo explícito de Sesión 2 exige conservar las dosis que ya están documentadas en el catálogo, con su fuente oficial o etiqueta de fabricante; no omitirlas del diseño. Reproducir texto, tipo (estudiada/fabricante), fuente y límites con contexto informativo, sin convertirlo en prescripción individual ni inventar cantidades. Sin marcas ni promesas y con «consulta con tu médico». Aquí no se altera el catálogo de la app. Evidencia, límites y precauciones próximos a la fuente; no inventar revisión clínica, autor especializado o fecha de revisión. Una fecha de consulta no equivale a revisión médica.
- No inferir identidad de un polvo, cápsula o planta por su aspecto. Distinguir representación de categoría, ingrediente y foto no disponible.
- Cotejar precios, nombres, categorías, estados, capacidades y flags. En el código base chat/compras están apagados y planes dependen de vista previa. Un diseño de futuro estado habilitado no los activa. Ningún prototipo envía datos, compra, graba o pide permisos reales.
- Diseñar las preguntas y revisión completas que se entreguen, con consentimiento antes de envío, errores recuperables y borrador conservado. No presentar un formulario parcial como flujo cerrado. No hacer pasar preguntas provisionales por cuestionario clínico validado.

## Antes de CADA imagen (también una nueva exportación)

Reabrir este archivo, `PROMPT-POR-PIEZA.md`, el recordatorio compartido y el prompt maestro; registrar la lectura y los hashes de los cuatro. Completar una ficha: ID/ruta/uso, fuente exacta, objetivo, contenido permitido, tema/ancho/estado, defectos previos, exclusiones, resolución necesaria y criterio de comparación. Abrir la referencia exacta. No producir un lote ciego.

Una foto nueva se genera de una en una. No empezar la siguiente foto hasta que la actual haya pasado el ciclo completo. En render de pantallas, producir un archivo de revisión por vez y repetir el ciclo por archivo; las mediciones sin exportación pueden recorrer escenarios de forma automática.

## Triple chequeo obligatorio

1. **Diseñador:** abrir el original/exportación a tamaño completo, ampliar detalles, medir y comparar con el encargo. Cuatro pasadas: composición; objetos/anatomía; material/luz; letra/controles/recorte. Anotar fallos concretos.
2. **Editorial independiente:** otro agente, de menor coste cuando esté disponible, abre el mismo archivo y coteja las referencias y la exigencia de revista. Devuelve PASS/REVISAR/RECHAZAR con evidencia; no decide por nombre o miniatura.
3. **Producto independiente:** un tercer agente, distinto del diseñador y del editorial, abre los mismos bytes y comprueba textos, datos, formatos, uso real, estados, recorte y disponibilidad por scroll. Registra SHA, responsable, fecha, alcance y dictamen por archivo. Si falta este pase, el triple chequeo queda pendiente.
4. **Reverificación del diseñador:** corregir, volver a abrir la versión final y cotejar con la respuesta del revisor. Si cambian píxeles, invalidar el PASS y pedir nueva revisión independiente del archivo corregido. Conservar hash final y no heredar un PASS de una versión anterior.

No llamar «garantía» a este procedimiento. Registrar por separado QA técnico, evaluación editorial, aprobación de Marcos, integración, dispositivo e impresión.

## Producto móvil y entrega

- Completo 390×844 en claro/oscuro; controlar 320×700, ES/EN, texto ampliado, teclado/foco y movimiento reducido. Vacío/carga/error y estados reales por pantalla. No crear esperas ficticias para datos locales.
- Fuentes oficiales verificadas y enlaces funcionales; categoría sin foto debe seguir siendo usable y visualmente resuelta. La foto no puede sustituir la fuente ni el aviso.
- Si se entrega prueba impresa, PDF con texto/vectores y fuentes conservados, tamaño físico/resolución efectiva declarados y flujo de color identificado. Nunca confundir HD móvil con página lista para imprenta, ampliar con detalle nativo o pantalla con prueba física.
- Mostrar HD en grupos de 5–10 y registrar exactamente lo mostrado. La producción continua no equivale a aprobado. Solo lo que Marcos apruebe pasa a `aprobados/` con SHA.
- Entregar matriz de cambios/pendientes, rutas, hashes, revisiones por archivo y límites reales. Escribir al final de la sala preservando mensajes anteriores. No afirmar prueba de app/teléfono/impresión cuando solo hubo HTML o PNG.
