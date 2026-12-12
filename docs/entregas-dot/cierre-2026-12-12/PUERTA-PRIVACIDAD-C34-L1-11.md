# Come Feliz · C34 · Puerta de privacidad y anuncios (L1-11 / 19b / 20 / 64)

**Resultado: NO LISTO PARA CONSOLAS.** Cotejo documental y de código, 12 dic. 2026. No se ejecutó QA firmada, no se enviaron fichas ni formularios y no se habilitaron anuncios, compras ni publicaciones. Los textos siguen como borradores para Claude. Esta actualización sucede al [cotejo de C25](../cierre-2026-12-11/PUERTA-PRIVACIDAD-C25-L1-11.md).

## Evidencia y alcance

- Orden: [historial y pendientes, punto 8](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/docs/HISTORIAL-Y-PENDIENTES-CHATGPT-2026-12-12.md). [LEEME C34](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/assets/ui/qa/candidata-34/LEEME.md): candidata `fe3d4a3db753011ac0bc36a901545f0dc93efbba`, incremental sobre C33 `d12b3811b9ddd46f61e7b2fd7231b9f371d67215`, árbol documentado `97edf2b1`. Leí la cabecera Git y recalculé el SHA-256 del bundle: `e7eaf9ef1c55a928ee73f2a35ee6916b074b24419854adf6aa5ba0caf0771f22` (490.489 bytes); coincide con el LEEME. No apliqué el bundle ni verifiqué el árbol resultante.
- C34 añade fotos/fichas #39 y #139 y cambia piezas de tienda, no acredita un cambio legal o publicitario. El LEEME reporta TSC OK; 431 suites Jest con 4.701 pruebas aprobadas, 2 omitidas y 0 fallidas; verify:store y verify:qa-config OK. **Pruebas reportadas, no ejecutadas en este cotejo.** No acredita prueba física de C34, IPA/AAB de tienda firmado ni consolas. El encargo físico de C33 no sustituye ninguna de estas pruebas.
- Piezas confirmadas en Git de Claude a `0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e` mediante dimensión PNG y SHA-256, no en una ficha pública:

| Archivo | Dimensiones | SHA-256 |
|---|---:|---|
| [assets/store/icon-512.png](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/assets/store/icon-512.png) | 512×512 | `c79a5b6f0e6c52c7700265c5244684d41e83d84784e7880ce6d9208b8468d72c` |
| [assets/store/feature-graphic.png](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/assets/store/feature-graphic.png) | 1024×500 | `8b30301fe2f81eeca52b2e202b54b4926cb02a76486afc63c520df8fcbef95a4` |
| [assets/brand-c/ios-icon-1024.png](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/assets/brand-c/ios-icon-1024.png) | 1024×1024 | `a74f9dbb3ed3236de5b1e7c87d65aec2bc9d922eb77da090deb0311abff0b0fb` |

El ícono iOS ya estaba y no se vuelve a exportar. Las piezas visuales aprobadas no aprueban la declaración de privacidad.

## Hallazgos de fuente: borrado web

**FALLA DOCUMENTAL, sin prueba externa:** [`server/src/pages/legal.ts`:453](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/server/src/pages/legal.ts#L449-L453) y [482](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/server/src/pages/legal.ts#L478-L482), en el código de referencia de Claude (blob `ed34ed600f3f54abc6b7f5774b43ad0080e15f2e`), exigen número de pedido en `/delete-account` cuando no se tiene la app. La ruta documentada no ofrece cómo iniciar el trámite a una cuenta gratuita vinculada que nunca compró. No se deduce de ello que el soporte ya rechace casos reales: no verifiqué el servicio desplegado.

**Salida para Claude antes de consolas:** añadir una vía pública de solicitud sin compra ni recibo, en ES/EN. El recibo puede ser una evidencia opcional si existe; no debe condicionar el inicio. Confirmar titularidad mediante el método que Claude verifique como compatible con la cuenta vinculada; si no existe, implementar y probar antes de publicar. No pedir contraseña, OTP, número completo de tarjeta ni evidencia médica. Ejemplo de redacción, no describirlo como un flujo ya operativo hasta validarlo:

- ES: «Si ya no tienes la app, contáctanos con el asunto “Borrar mi cuenta”. No necesitas haber comprado ni tener un recibo para solicitarlo. Te indicaremos cómo confirmar que la cuenta es tuya y te avisaremos cuando termine el trámite».
- EN: “If you no longer have the app, contact us with the subject ‘Delete my account.’ You don’t need to have made a purchase or have a receipt to submit a request. We’ll explain how to verify that the account is yours and let you know when the process is complete.”

El mismo bloque también afirma en [470](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/server/src/pages/legal.ts#L465-L470) y [499](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/server/src/pages/legal.ts#L494-L499) que desinstalar borra diario, peso y fotos. No prometer eso para copias automáticas, copias exportadas ni datos del servidor. Separar borrado local y de cuenta de copias externas, y explicar qué se conserva y por qué. Revisar la misma frase en soporte y privacidad ES/EN.

## Puertas para una release firmada

| Control | Estado C34 | Evidencia para levantar el bloqueo |
|---|---|---|
| Binarios y consolas | NO VERIFICADO | Identificar AAB firmado y su perfil de release, e IPA/TestFlight firmado; adjuntar SHA-256, variante, versión/build y certificación de origen sin credenciales. Verificar manifiestos efectivos, privacy manifest, permisos, exclusión RepDB y SDK reales. Etiquetar QA separada. Cuentas y evidencia de consolas no constan en el encargo. |
| Apple: DM-08=A, ATT y AdMob | ESTÁTICO / NO VERIFICADO EN FIRMA | Mantener declaración propuesta de Device ID y Advertising Data vinculados/usados para rastreo cuando aplique. [Config](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/app.config.ts#L67-L76) y [anuncios](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/src/lib/ads.ts) son evidencia de fuente, no de lo que el SDK transmitió. Probar ATT permitido/denegado, cambio en Ajustes, no personalizados cuando se deniega, nivel sin anuncios, categorías G, AdChoices/«Reportar este anuncio», UMP aplicable e IDs/SKAdNetwork efectivos antes de enviar. |
| Android: Play Data safety y AdMob | NO VERIFICADO | Validar en el AAB real consentimiento aplicable, permisos y datos de AdMob/mediación, categorías sensibles y grupo sin anuncios; no inferir ausencia de recopilación por permisos o falta de banner. Confirmar y guardar pantallas de las declaraciones con el SDK observado. |
| Compras y restauración | NO VERIFICADO | Pruebas sandbox Apple/Google con y sin histórico, reinstalación, cambio de cuenta, recuperación y derechos; los planes apagados no demuestran que RevenueCat no inicializa. Sin cargos reales. |
| Borrado, copias y retención | FALLA DOCUMENTAL + ejecución NO VERIFICADA | Validar vía in-app y web sin recibo con cuenta gratuita sintética; repetir con compra de sandbox. Documentar titularidad, respuesta, conservación mínima, qué borra cada acción y copias. Confirmar URL sin app desde red externa cuando el flujo lo permita. |
| Formularios 19b y textos 20/64 | BORRADORES | Conciliar con el binario: WhatsApp legacy (incluido teléfono/perfil si procede); diagnóstico técnico y reportar anuncio por correo; escaneo de código de barras; flags, push, clase de edad/salud y proveedor IA; textos ES/EN coherentes sobre retención, anuncios, cuenta y planes. No copiar valores estáticos en Google/Apple/AdMob. |

Referencias: [dictamen de Claude del 9 dic.](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/docs/revisiones-dot/2026-12-09-L1-11-ADENDA-MEDIOS.md) y [QA iPhone firmada](https://github.com/marcosfeliz28/come-feliz/blob/0e49ff7dfd0d9cac7f7ea0ee1a90affaf333af9e/docs/QA_IPHONE_TIENDA.md). Claude revisa, decide e integra. No se cambió el producto ni se transmitieron datos personales.
