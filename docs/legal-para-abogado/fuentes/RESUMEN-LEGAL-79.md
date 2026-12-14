BORRADOR, PENDIENTE DE ABOGADO. No publicar sin revisión legal.

# Resumen del paquete legal (e79)

**Código usado como verdad: `cand39` (`ea184d28`, 13 dic 2026), no `cand79`.** `cand79` (b9b6dcf4) tiene la documentación al día pero su `src/` y `server/` son viejos (su `legal.ts` no trae Génesis ni los cambios DM; chat de 30 días; migraciones hasta 0019). `package.json` es idéntico. Solo se leyó; no se tocó nada, sin git.

## 1. Archivos
- `docs/legal/POLITICA-DE-PRIVACIDAD.md`
- `docs/legal/TERMINOS-DE-USO.md`
- `docs/legal/AVISO-DE-SALUD-Y-DESCARGO.md`
- `docs/legal/PRIVACIDAD-DEL-PLAN-p064.md` (tabla de 24 filas + texto corregido)
- `docs/tiendas/GOOGLE-PLAY-SEGURIDAD-DE-LOS-DATOS.md`
- `docs/tiendas/APPLE-PRIVACIDAD-DE-LA-APP.md`
- `docs/tiendas/ANUNCIOS-ADMOB-Y-PERMISOS.md`
- `resumen.md`, `SHA256SUMS.txt`

La versión EN no se redactó: debe espejar el ES una vez revisado por el abogado.

## 2. Discrepancias texto contra código (de más a menos grave)
1. **Copias diarias a R2 no mencionadas.** `server/src/lib/backup.ts:18-45` guarda 14 copias con cuentas, formularios, planes, versiones y mensajes cifrados. Ni la política ni `/delete-account` («se borra al momento») lo dicen. Los plazos de borrado y retención no valen para esas copias.
2. **Transferencia internacional no dicha.** D1 en Norteamérica (`wrangler.jsonc:21`), más Anthropic, RevenueCat, Google, Expo, Cloudflare.
3. **«Borrar todos mis datos» promete de más.** `src/i18n/es.ts:1602` dice que borra los contadores; el código (`accounts.ts:347-357`) no borra los contadores diarios de fotos (45 días). Tampoco borra la clave del dispositivo (`deleteAllData.ts:32`).
4. **Devoluciones.** Los términos dicen «decide la tienda, sin devolución automática»; `src/lib/refunds.ts` y `planService.ts:36-40` aún codifican una devolución completa en 14 días. No se muestra al usuario, pero contradice.
5. **Omisiones en la política:** borradores del formulario y de la revisión en el almacenamiento seguro; copias de fotos y PDF descifrados en la caché; HTML temporal y PDF en el disco de la Central (`coach-app/src/main.ts:288-293`); fotos de producto cargadas directo de Open Food Facts (`openfoodfacts.ts:21,112`); registros de Cloudflare activados (`wrangler.jsonc:8`).
6. **«Sin ubicación» en las fotos** depende de volver a codificar la imagen; no probado en un teléfono.
7. **Token de Google** puede traer correo y nombre; llega al servidor y no se guarda. La política decía solo «no pedimos».
8. **«Todas las conexiones cifradas»:** no demostrable para el tráfico de los SDK de terceros; se quitó.
9. **Tarifas viejas en `legal.ts`:** `c.packPhotos` usa 100 (`wrangler.jsonc:77-80`) y el paquete real es 30 (`serviceCatalog.ts:73`). Rutina Avanzada y Versión completa se citan como compras, pero no están publicadas.
10. **`docs/PRIVACIDAD.md` y `docs/TIENDAS.md`** (3 oct) están obsoletos: no incluyen fotos de revisión, versiones, registro del coach, DM-02/03 ni las dos coaches.
11. **Manifiesto de Apple** (`app.config.ts:114-129`): solo APIs y `NSPrivacyTracking: true`; sin tipos de datos ni dominios de rastreo.
12. **Correo de contacto:** en el código actual (`src/config.ts:26` y `server/wrangler.jsonc:91`) todavía figura un correo personal de Gmail y una URL pública `workers.dev`. En estos borradores ya se colocaron los correos corporativos (`soporte@comefeliz.app` y `privacidad@comefeliz.app`), que deberán activarse en el código y en las tiendas antes de publicar.

## 3. NO VERIFICADO (no se inventó)
- Retención real de Anthropic (por eso las fotos no se marcan «efímeras»).
- Variables de EAS reales (RevenueCat, AdMob, Google Sign-In).
- Manifiesto Android compilado, informe de privacidad de Xcode, `BILLING` y `AD_ID`.
- Quitado de EXIF en teléfono real; exclusión de iCloud en iPhone.
- Si el formulario UMP aparece en República Dominicana.
- Clasificación G en la consola de AdMob.
- Cifrado propio del depósito R2; retención de los registros de Cloudflare.
- Si Play y Apple aceptan «cifrado E2E» o «efímero» para el token de Google.
- Permisos de los módulos propios (`external-viewer`, `secure-screen`, `backup-exclusion`).
- El archivo consolidado de Dot (`P20-P64-LEGAL-CONSOLIDADO`) solo está en la rama remota `chatgpt/entrega-total`; no estaba en los árboles locales.

## 4. Preguntas para el abogado
1. Copias R2 de 14 días frente a las promesas de borrado y de plazos de retención.
2. Transferencia internacional (RD, EE. UU.): base legal, aviso y consentimiento.
3. Datos de salud (formulario, fotos del cuerpo, lesiones): ¿consentimiento expreso y por separado?
4. Formulario sin límite de tiempo; plazos de 12 meses (texto) y 90 días (voz, PDF, fotos).
5. Dos coaches leyendo a todos los clientes: aviso específico y confidencialidad.
6. Asistente con IA que manda el texto del chat a Anthropic con limpieza «de mejor esfuerzo».
7. Menores: política 18+ sin verificación de edad.
8. Redacción de devoluciones frente a la ley de consumidor (RD y otros países); retirar la lógica vieja de `refunds.ts`.
9. «No vendemos datos» frente a anuncios y rastreo (ATT, ID de publicidad).
10. Cláusula de ley y tribunales; límite de responsabilidad válido con consumidores.
11. Migración del correo personal actual en el código a `soporte@comefeliz.app` y `privacidad@comefeliz.app` antes del lanzamiento; procedimiento válido para atender solicitudes de borrado de cuenta por correo o WhatsApp sin acceso a la app.
12. ¿El grupo de WhatsApp del reto necesita consentimiento propio?
13. Aviso de salud: suplementos sin aprobación profesional, proteína alta, ayuno.
