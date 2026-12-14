BORRADOR, PENDIENTE DE ABOGADO. No publicar sin revisión legal.

# Términos de uso de Come Feliz (borrador final, versión ES)

Base: `termsEs` de `server/src/pages/legal.ts` (candidata 39, `ea184d28`). **[CAMBIO]** = nuevo; **[ABOGADO]** = duda legal; **[CONFIRMAR]** = dato que decide Marcos. La versión EN debe espejarlo.

Al usar **Come Feliz** aceptas estos términos. Si no estás de acuerdo, no uses la app. Es para personas de 18 años o más.

## 1. No es un servicio médico
Come Feliz es una herramienta para llevar el registro de lo que comes y entrenas. **No es un servicio médico, de nutrición clínica ni de tratamiento**, y no sustituye a un médico, nutricionista u otro profesional de la salud. Los coaches de Come Feliz, **Marcos Feliz y Génesis Vargas, son coaches de fitness y de transformación; no son médicos ni nutricionistas.** Consulta a un profesional antes de cambios importantes en tu alimentación o ejercicio, sobre todo con una condición de salud, embarazo, lactancia, medicación o antecedentes de trastornos de la conducta alimentaria. Ver el Aviso de salud.

## 2. Las cifras son estimaciones
Las calorías y nutrientes (incluida la foto con IA y los datos de Open Food Facts) son aproximados y pueden ser inexactos. Revísalos.

## 3. Compras
Las compras las procesan Apple o Google. **[CAMBIO]** Se sustituye «los planes de pago único» (lenguaje de los escalones Básico/Plus/Coach, retirados) por: *Macros Avanzada, Rutina Avanzada y la Versión completa son compras únicas que puedes restaurar con la misma cuenta de la tienda.* Los paquetes de fotos con IA son consumibles. Rutina Avanzada y la Versión completa no están publicadas todavía (`src/lib/serviceCatalog.ts:96-97`): decir «cuando estén disponibles».

Retos y planes con los coaches, cuando estén disponibles:
- Las devoluciones se piden a Apple o Google; ellos deciden. No hay devoluciones automáticas ni trámite dentro de la app.
- Puedes escribirnos (`soporte@comefeliz.app` o WhatsApp `[INSERTAR WHATSAPP DEL NEGOCIO]`, sin datos de salud) para que el coach revise tu caso; puede ayudarte a su criterio y escribir no garantiza devolución.
- Puedes pausar un plan una vez, hasta 14 días, por enfermedad, viaje o lesión (`server/src/lib/plans.ts:42`).
- Los resultados dependen de muchos factores y son individuales: no los prometemos ni garantizamos.
- Nada de esto limita los derechos que te da la ley de protección al consumidor de tu país. **[ABOGADO]** ¿Cuáles aplican a compradores en RD y fuera? (Ver `docs/DEVOLUCIONES.md`.)

**[CAMBIO / aviso interno]** `src/lib/refunds.ts` y `src/lib/planService.ts:36-40` aún describen en comentarios y reglas una política de devolución completa en 14 días y proporcional (del 5 oct). Contradice este texto. No se muestra al usuario (la ficha usa `plans.product.*Refunds`, `es.ts:3315-3321`), pero hay que alinearlo o retirarlo.

## 4. Foto con IA
Cada foto analizada gasta un crédito solo cuando recibes el resultado (también si la IA no encuentra comida). Si el análisis falla, el crédito se devuelve y no cuenta para el límite diario. Macros Avanzada y la Versión completa incluyen 10 fotos, una vez por cuenta; cada paquete suma 30; los planes con coach no incluyen fotos (`serviceCatalog.ts:71,73`). Los créditos comprados no vencen; los de compras anteriores se conservan. Hay límites diarios por persona (`wrangler.jsonc:62`: 30 al día). La función puede cambiar o no estar disponible.

## 5. Herramientas, retos y planes
Macros Avanzada, Rutina Avanzada y Versión completa son compras únicas que quitan los anuncios. Un plan con coach da la Versión completa y quita anuncios mientras dura; un reto, mientras dura. No se puede tener dos planes con coach a la vez; hay un máximo de planes nuevos por semana. Los antiguos escalones Básico, Plus y Coach ya no se venden.

Los retos y planes los preparan Marcos Feliz y Génesis Vargas, coaches de fitness y de transformación, no médicos ni nutricionistas; no son tratamiento ni consejo médico.
- **[CONFIRMAR]** Entrega: 2 días laborables desde el formulario (viernes desde las 18:00 o fin de semana: el lunes cuenta como día 1; DM-06). Atención de lunes a viernes 9:00 a 18:00 y sábado 9:00 a 12:00, hora de República Dominicana; domingo sin atención (Sala, línea 3719). El texto de `legal.ts` no lo dice; conviene añadirlo.
- El acompañamiento del reto de 28 días es en grupo por WhatsApp; cada edición tiene su grupo. No compartas ahí datos de salud ni fotos. No es un canal de cobro: se compra solo en la app.
- El chat de un plan sigue abierto 7 días después del último día (`src/lib/planPolicy.ts:11`).
- **[CAMBIO]** Formulario de salud: lo lees tú y los dos coaches; si tiene más de 6 meses cuando renuevas, se pide otro.

## 6. Uso aceptable
No uses la app para fines ilegales ni intentes dañar, saturar o abusar del servicio (por ejemplo, con solicitudes automatizadas).

## 7. [NUEVO] Contenido que envías
Eres responsable de la información que envías a los coaches (formulario, mensajes, fotos). **[ABOGADO]** Licencia mínima para usarla y prestar el servicio; consentimiento específico para datos de salud (la política de privacidad dice cómo se tratan).

## 8. [NUEVO] Propiedad intelectual
Los planes, textos y materiales de Marcos Feliz y Génesis Vargas son para tu uso personal y no se revenden. **[ABOGADO]** Redacción y alcance; también atribuciones de terceros (USDA, UK CoFID, Open Food Facts, `/data`; fuentes de suplementos).

## 9. Responsabilidad
La app se ofrece «tal cual». En la medida que lo permita la ley, no somos responsables de daños por el uso de la app o de sus estimaciones. **[ABOGADO]** Límites válidos frente a consumidores; no limitar lo que la ley no permita limitar.

## 10. [NUEVO] Ley aplicable y disputas
**[ABOGADO]** Ley y tribunales (¿República Dominicana?), y qué hacer con compradores de otros países. No se escribe una cláusula sin revisión.

## 11. Cambios
Podemos actualizar estos términos y publicaremos la versión nueva con su fecha.

## 12. Contacto
Marcos Feliz · WhatsApp: `[INSERTAR WHATSAPP DEL NEGOCIO]` · Correo de soporte y devoluciones: `soporte@comefeliz.app` · Correo de privacidad: `privacidad@comefeliz.app`.

`[NOTA INTERNA / ABOGADO]` Antes de publicar, sustituir el Gmail personal configurado actualmente en `src/config.ts:26` y `wrangler.jsonc:91` por estas direcciones corporativas.
