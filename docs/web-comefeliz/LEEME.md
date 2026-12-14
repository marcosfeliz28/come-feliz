# `web/datos/planes.json` · cómo se enciende cada cosa

Es el único sitio donde viven precios, teléfonos, casos y tiendas. Este archivo vive en `docs/` para no publicarse junto a la web. La web lo lee al cargar; si falla o no hay JavaScript, se ve el estado de lanzamiento (sin precios, sin WhatsApp, sin tiendas, sin casos, sin retratos).

| Interruptor | Qué hace al ponerlo en `true` | Qué más hay que rellenar |
|---|---|---|
| `precio_confirmado` | Cambia «Consultar precio» por la cifra (solo en los tramos cuyo `precio` sea un número), el precio por semana y el pie «Precios en USD…» | `planes[].duraciones[].precio` con el precio **confirmado por Marcos** (hoy todos en `null`; los de referencia viven solo en el plano §7) |
| `whatsapp_coaching_confirmado` | Los botones de coaching pasan a «Pedir por WhatsApp» con plan y duración escritos; el formulario abre WhatsApp | `contacto.whatsapp_coaching` (solo dígitos con código de país) |
| `linea_retos_confirmada` | El Reto de 21 días usa su propio WhatsApp; nunca el de coaching | `contacto.whatsapp_retos` |
| `tienda_publicada.ios` / `.android` | Sustituye «Próximamente…» y «Avísame» por la insignia de esa tienda | `tiendas.ios.url` (https) y `tiendas.ios.insignia` (ruta a la insignia oficial) |
| `herramientas_activas.*` | Muestra la banda «Herramientas dentro de la app» con las activas | — |
| `metodo_confirmado` | Añade el dato real bajo Evaluación, Seguimiento y Ajuste | `metodo.evaluacion = {"es": "…"}`, igual `seguimiento` y `ajuste` |
| — (sin interruptor) | Rol de Génesis Vargas | `coaches[1].rol = {"es": "…", "en": "…"}` |
| `comparativa_confirmada`, `retratos_confirmados` | Reservados: la comparativa y los retratos aún no están maquetados | Qué incluye cada plan; fotos reales con cesión |

**Casos.** Cada caso de `casos[]` solo se pinta si trae `"consentimiento_escrito": true`, `cita` (≤ 25 palabras) y `retrato` (foto real con cesión). Formato:

```json
{ "id": "c1", "consentimiento_escrito": true, "fecha_consentimiento": "AAAA-MM-DD", "nombre": "…",
  "retrato": "img/casos/c1.avif", "metricas": [{ "etiqueta": "…", "valor": "…", "fecha": "AAAA-MM" }],
  "duracion": "12 semanas", "cita": "…", "plan": "Plan con coach" }
```

**Preguntas 1–3** (qué incluye, cómo se paga, si la app es gratis): `faq_pendientes.que_incluye = {"confirmada": true, "es": "…"}`. Sin `confirmada: true` no se publican.

Nada de esto se publica en comefeliz.app sin orden de Marcos.
