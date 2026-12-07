# 58 · Correo transaccional de Come Feliz

Propuesta para decisión de Marcos. Fuentes oficiales consultadas el 7 de diciembre de 2026.

## Elección de proveedor

| Opción | Salida a clientes | Encaje |
| --- | --- | --- |
| Resend | Free, USD 0, hasta 3.000 al mes y 100 al día. Pro, USD 20 al mes por 50.000 según tarifa consultada | Primera opción para un piloto de bajo volumen. API, eventos de entrega y deduplicación de peticiones durante 24 horas. El plan publica retención de 30 días. |
| Cloudflare Email Sending | Workers Free permite enviar únicamente a destinos verificados. Workers Paid incluye 3.000 al mes y cobra USD 0,35 por 1.000 adicionales, aparte del plan base aplicable | Opción si el equipo ya opera con Cloudflare y tiene Workers Paid aprobado. La tabla de precios no determina el estado de lanzamiento; la navegación oficial marca Send emails como Beta. Comprobar si la cuenta tiene acceso y qué soporte ofrece antes de decidir. El dominio se configura en Cloudflare y la API REST puede usarse desde el backend existente. |

Elegir Resend si el pico previsto cabe en la cuota diaria y el responsable valida el tratamiento y la retención de datos. Reevaluar Cloudflare si el dominio y la operación ya están allí. Antes de decidir, contrastar volumen máximo diario, retención real de contenido y eventos, contrato de tratamiento, subprocesadores y controles de acceso. [Resend, precios](https://resend.com/pricing) · [Resend, idempotencia](https://resend.com/changelog/idempotency-keys) · [Cloudflare, precios](https://developers.cloudflare.com/email-service/platform/pricing/) · [Cloudflare, API](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/).

## Guía tras la decisión de dominio

1. Marcos confirma dominio, acceso administrativo y buzón de respuesta. Usar un subdominio dedicado, por ejemplo `avisos.example.com`. Identificar MX, SPF y DMARC existentes antes de realizar cambios.
2. Dar de alta únicamente el subdominio de envío. Con Resend, copiar los registros SPF/MX de retorno y DKIM que muestre Domains. Con Cloudflare, revisar los registros que propone Onboard Domain antes de autorizar cambios. Mantener el correo entrante del dominio principal y evitar dos políticas SPF en el mismo nombre DNS. Coordinar DMARC del subdominio con el administrador y comprobar alineación con mensajes de prueba. [Cloudflare, dominios](https://developers.cloudflare.com/email-service/configuration/domains/) · [Cloudflare, autenticación](https://developers.cloudflare.com/email-service/concepts/email-authentication/) · [Resend, dominios](https://resend.com/docs/dashboard/domains/introduction).
3. Verificar el dominio en el proveedor. Guardar la clave de envío únicamente en el servidor con permiso mínimo y separar las credenciales de QA. Configurar remitente en un subdominio de marca y Reply-To hacia un buzón de soporte autorizado. El Gmail personal de Marcos queda excluido como remitente. Desactivar rastreo de aperturas y enlaces.
4. Enviar por evento de entrega confirmado, solo si se mantiene activa la preferencia de correo y la dirección está verificada. Usar una cola persistente y un identificador opaco y estable por aviso. Registrar identificador del proveedor y estado sin guardar el cuerpo. Ante un timeout con resultado incierto, conciliar antes de reenviar fuera de la ventana de idempotencia. Si se usan webhooks, verificar firma y deduplicar eventos. Suprimir rebotes definitivos y quejas.
5. El proveedor recibe la dirección y el texto genérico de la plantilla fija ES/EN. El esquema de envío permite solo destinatario, plantilla fija, idioma e identificador opaco. Excluir fotos, PDFs, datos de salud, respuestas, objetivo, nombre del plan, identificadores de negocio y enlaces personalizados. Mantener la entrega accesible desde la app con el correo apagado.

## Privacidad y plantillas

Antes de activar el correo, actualizar `server/src/pages/legal.ts` y `docs/PRIVACIDAD.md` §§2–3. Añadir al inventario la dirección guardada cuando el usuario se suscribe, el proveedor elegido, la plantilla fija y los metadatos de entrega. Fijar retención, baja y borrado. Para un binario que activa la función, Play declara Email address recopilado, opcional y para funcionalidad. Apple declara Contact Info → Email Address, vinculado, App Functionality, sin uso para rastreo en el diseño propuesto. Confirmar el alcance real antes de declarar.

Resend identifica a AWS en EE. UU. como proveedor de alojamiento y envío. Antes de activar con Resend, documentar la transferencia y subprocesamiento aplicables, formalizar el DPA y someter destino, base y salvaguardas a revisión bajo Ley dominicana 172-13. Con Cloudflare, validar equivalente, regiones y subprocesadores. [DPA de Resend](https://resend.com/legal/dpa) · [Subprocesadores de Resend](https://resend.com/legal/subprocessors) · [Ley 172-13](https://www.sb.gob.do/regulacion/leyes/ley-no-172-13-proteccion-de-los-datos/) · [Play, Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) · [Apple, App privacy details](https://developer.apple.com/app-store/app-privacy-details/).

| | ES | EN |
| --- | --- | --- |
| Asunto fijo | Novedad en Come Feliz | Come Feliz update |
| Cuerpo | Tienes una novedad en Come Feliz. Abre la app e inicia sesión para verla. | You have news in Come Feliz. Open the app and sign in to see it. |
| Pie fijo | Atendemos de lunes a viernes de 9:00 a 18:00 y sábados de 9:00 a 12:00, hora de República Dominicana. Domingo sin atención. | Support is available Monday through Friday from 9:00 a.m. to 6:00 p.m. and Saturday from 9:00 a.m. to noon, Dominican Republic time. No support on Sundays. |

## QA previsto

- Con buzones de prueba, verificar recepción, remitente, Reply-To y Authentication-Results con SPF, DKIM y alineación DMARC. Revisar al menos dos receptores distintos.
- Simular preferencia apagada, retiro entre encolado y despacho, dirección no verificada, evento duplicado, timeout, rebote definitivo y queja. Confirmar cero envíos cuando la preferencia no lo permite, un envío en el caso duplicado y supresión en el caso de rebote o queja.
- Inspeccionar el payload de QA y los registros con datos sintéticos. Confirmar que al abrir la app se exige autenticación y que el plan se puede consultar sin correo.

**Verificación del presente encargo.** Comparación documental de tarifas, elegibilidad y autenticación. La decisión de Marcos sobre dominio y proveedor abre la configuración y las pruebas reales.

**Línea para sala.** 58 · Comparativa Cloudflare/Resend y guía de DNS y QA entregadas. Resend para piloto de bajo volumen. Pendientes el dominio de marca, correo de soporte, revisión de transferencia y DPA, y cambios de privacidad y tienda antes de activar.

Origen: `docs/entregas-dot/2026-12-07/Come-Feliz-58-Correo-Transaccional.md`, blob `4ba15d12ac79deb7b5f0ce59f7ab84ea05a895f2`. Correcciones del 7 de diciembre de 2026.
