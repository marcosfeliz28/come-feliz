# Lo que falta (5 de octubre de 2026)

Inventario hecho con `docs/AUDITORIA.md` (las secciones nuevas mandan sobre las viejas), los demás
documentos y el código. Se va tachando a medida que se hace. El detalle de cada punto está en el
archivo y la línea que se citan.

**Dos lanzamientos distintos:**
1. **La app de calorías.** Es lo que se publica primero.
2. **La venta de retos y planes.** Hoy solo se ve en las versiones de prueba (`FEATURES.plansPreview`,
   `src/config.ts`): no frena el primer lanzamiento. Lo marcado «retos» solo frena la venta.

## 1. Lo que hace Claude en el código (sin publicar ni desplegar)

| # | Qué | Frena | Estado |
|---|---|---|---|
| C1 | ~~Dejar fuera de la versión de tienda los videos de ejercicios (con el personaje femenino) y los dibujos y datos de RepDB~~ | Publicar | **Hecho**: de 1.396 a 279 archivos (de 78 a 46 MB). Falta mirarlo en la compilación de EAS (T1) |
| C2 | ~~Restos de configuración: el texto de red local del cliente de desarrollo; `expo-build-properties` sin uso~~ | Publicar | **Hecho**: Expo SDK 57 ya quita ese texto en las compilaciones de tienda (falta verlo en el IPA, T1); paquete quitado |
| C3 | ~~Descripción de las tiendas: presumía de la copia de iCloud~~ | Publicar | **Hecho** en la descripción. La política, la app y las notas para Apple siguen contando lo que hace el teléfono: cambian solo con la decisión V11 |
| C4 | ~~`PUBLICAR.md`: productos de retos y planes~~ | Retos | **Hecho**: lista con precios y «todavía no» hasta la fase B |
| C5 | ~~Reto: cronómetro de descanso y resumen al terminar los 21 días~~ | Retos | **Hecho** (vista previa). Falta la vibración en un teléfono real (T2) |
| C6 | ~~A6: los favoritos de productos descargados o de IA se pierden al restaurar un respaldo~~ | No | **Hecho**: el respaldo lleva los datos de esos favoritos |
| C7 | Fase B (sin desplegar): compras de retos, servicios firmados, sincronización y borrado (`docs/FASE_B.md`) | Retos | **Hecha** en servidor y app, apagada. Falta probarla con el servidor en línea y compras de prueba (O2, O3, T3) |
| C8 | Los 12 motivos de rechazo de Apple (`TIENDAS.md`): dirección del servidor fija en `eas.json` y «Reportar un problema con este resultado» en la foto con IA | Publicar | **Hecho** en el código. Falta desplegar el servidor (migración 0014) antes de la versión de la app que lo trae, y verlo en un teléfono |

## 2. Lo que necesito que decidas

| # | Decisión | Frena | Recomendación |
|---|---|---|---|
| D11 | ~~Cuándo dice la app «¡Plato Come Feliz!»~~ | No para Apple | **Decidido** (dueño, 5 de octubre): con proteína, vegetales y una grasa, y sin que los víveres y granos pesen más. Sin grasa dice «Añade una grasa, como aguacate, aceite o maní». La tarjeta sigue diciendo «Guía propia de Come Feliz, no una recomendación oficial». La revisión del nutricionista (O5) sigue pendiente |
| V11 | ~~Diario y fotos en la copia de iCloud (regla 5.1.3 de Apple)~~ | Publicar (iPhone) | **Hecho** (dueño, 5 de octubre): fuera de la copia de iCloud; se pasan con el respaldo de Come Feliz. Falta probarlo en un iPhone (T2) |
| — | ~~Países donde se vende~~ | Retos | **Decidido** (dueño, 5 de octubre): la app no sale en Argentina. Quitarla en las dos tiendas (`PUBLICAR.md`, pasos 10 y 11) |
| — | ~~Pago directo cuando la tienda no devuelve~~ | Retos | **Decidido** (dueño, 5 de octubre): no hay pago directo; el dinero vuelve solo por las tiendas. Las devoluciones se piden por correo y Marcos decide fuera de la app |
| — | ~~La dirección de correo para las devoluciones~~ | Retos | **Decidido** (dueño, 5 de octubre): `marcos.feliz@gmail.com`, en la app, los términos y `/delete-account` |
| — | Precio final del paquete de fotos, después de medir el costo real de la IA (AUDITORIA.md:294) | No | — |
| — | Promedio de 7 días en la tendencia de peso (PES02, AUDITORIA.md:779) | No | — |
| — | Si compras el plan de pago de RepDB | No | — |

## 3. Lo que tienes que hacer tú

| # | Qué | Frena |
|---|---|---|
| O1 | Cuentas. **Cloudflare: hecha.** **Google Play: creada** el 5 de octubre como cuenta personal (marcos antonio feliz felix); faltan las tres verificaciones de Google: identidad (documento oficial), un teléfono Android real con la app Play Console y el número de teléfono. Después, la prueba cerrada de 12 personas y 14 días. Faltan Apple Developer, Anthropic, RevenueCat y AdMob | Publicar |
| O2 | ~~Servidor en internet~~ **Hecho** (5 de octubre): `https://come-feliz-server.marcosfeliz.workers.dev`, con base, tablas y secretos propios. Las páginas abren (comprobado por ti). Falta poner `ANTHROPIC_API_KEY` en el panel de Cloudflare cuando se pruebe la foto con IA (`docs/SERVIDOR_PASO_A_PASO.md`, «Estado») | Publicar |
| O3 | Productos en las tiendas: los 5 actuales y el precio de `comefeliz_coach_1m`; más adelante, los de retos y planes (30, 150 a 420 y 95 a 255 USD) | Publicar |
| O4 | **Higgsfield, uso comercial:** las 93 fotos de comida de la app y 3 de las 21 se hicieron con Higgsfield (GPT Image 2.5), igual que el arte y los videos de los retos. Su centro de ayuda dice que no restringe el uso comercial; guías de terceros dicen que el plan gratis lo excluye y pone marca de agua. Confirmar con qué plan se hicieron (de pago y sin marca de agua) y guardar una captura del plan con la fecha. Si no se puede, la app usa los dibujos que ya salen para las 60 fotos que faltan | Publicar |
| O5 | Revisión profesional (nutricionista): la fórmula de proteína al 50 %, los 87 platos caseros, el semáforo, el plato y la revisión semanal, y los menús de los retos (AUDITORIA.md:2117; `docs/revision-nutricional`) | Publicar |
| O6 | Revocación del token de Apple al borrar la cuenta: crear las claves (D9, `PUBLICAR.md`) | Publicar |
| O7 | Permiso por escrito de la mujer en la que se basa el personaje femenino de los videos (AUDITORIA.md:2736) | Retos |
| O8 | Marcos: revisar los 24 videos de glúteos y los 80 nuevos (todos sin aprobar); escribir la rutina del plan de glúteos; revisar la técnica y los textos en español de RepDB; las preguntas de salud definitivas | Retos |
| O9 | Abogado de Open Food Facts (licencia ODbL) antes de encender la base de productos de marca. Es aparte del abogado de las devoluciones | Solo esa base |
| O10 | Guardar en el proyecto el informe del abogado de las devoluciones (o su fecha y nombre) | No |
| O11 | Las 60 fotos de comida que faltan (tanda 5 y tandas 6 a 8): mientras tanto salen dibujos | No |
| O12 | El informe de la segunda auditoría (N5 a N7) nunca llegó | No |

## 4. Lo que necesita teléfonos, tiendas o servicios reales

| # | Qué | Frena |
|---|---|---|
| T1 | Nueva versión de prueba de Android con EAS: `expo-video` es nativo y entró después de la del 3 de octubre. La de iPhone necesita la cuenta de Apple | Publicar |
| T2 | Pruebas en teléfonos con el protocolo de `RESOLUCION_AUDITORIA.md` y `PUBLICAR.md`. Incluyen: la app en un iPad (modo iPhone); el botón de reportar de la foto con IA; TalkBack y VoiceOver; respaldos y restaurar desde iCloud, Google y cable; cuenta vinculada en dos teléfonos; recordatorios; «Guardar imagen» en iPhone; videos | Publicar |
| T3 | Sandbox de compras: comprar, devolver, restaurar, códigos de oferta, webhook | Publicar |
| T4 | Captura de red de los anuncios (consentimiento y ATT) comparada con la política de privacidad | Publicar |
| T5 | La IA con el modelo real: medir unas 50 fotos para el costo, las 7 fotos trampa y la comparación de modelos | Publicar |
| T6 | Declaraciones de las tiendas marcadas A VERIFICAR: ubicación de AdMob, seguimiento, manifiesto de privacidad, clasificación 18+, enlace de borrado en Play, permisos finales de Android y capturas desde un teléfono real (`TIENDAS.md`, `PRIVACIDAD.md`) | Publicar |
| T7 | Con D1 real: que `batch` sea atómico y que funcione el cron; después del lanzamiento, mirar los `rate_limited` de la primera semana | No |
| T8 | Firebase y la clave APNs, solo si se encienden los mensajes del coach | No |

## Hecho (para que lo confirmes)

- Precios de 16 semanas: 420 USD (plan) y 255 USD (glúteos).
- Devoluciones: revisadas por el abogado (según tú), sin botón, se piden por correo y decides tú fuera de la app.
- «¡Plato Come Feliz!» pide proteína, vegetales y una grasa (D11).
- Los 200 consejos del coach, revisados por Marcos (D10).
- `npm run deploy` aplica las migraciones 0011 y 0012 por sí solo.
- Los 18 videos originales, revisados por Marcos.
- Fuera de la app: plan de fertilidad, Post Parto y suplementos.
