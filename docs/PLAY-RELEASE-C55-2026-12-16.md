# Preparación de Google Play sobre la candidata 55 · 16-dic-2026

Rama aislada de release: `claude/release-c55`, SHA fijo `c59b17eb` (la candidata 55 que Dot probó en ZTE y OUKITEL). Sin claves, sin cobros, sin subir a Play, sin publicar, sin compilar AAB. Hecho por Claude leyendo y ejecutando comprobaciones locales.

## Resultado por comprobación
| Comprobación | Resultado | Evidencia |
|---|---|---|
| Typecheck de la app (`npx tsc --noEmit`) | PASA | exit 0 |
| Pruebas de la app (`CI=true npx jest`) | PASA | 443 suites, 4808 OK, 7 omitidas (5 son de navegación real y corren solo con una librería de pruebas instalada aparte) |
| Servidor (`vitest run`) y Central (`tsc`) | PASA | 75 archivos, 1160 OK; el servidor desplegado es el de c51 |
| `npm run verify:store` en `c59b17eb` | PASA | «OK: no RepDB marker, no preview-only text, no uncovered brand package photo and no excluded video in 1725 files (71 markers, 11 preview-only, 9 excluded photo hashes, 87 excluded video hashes)» |
| `npm run verify:qa-config` | PASA | exit 0 |
| Derechos de las nueve categorías de suplementos | PASA con reserva | Ver abajo: `reuse_rights_clearance.status = "cleared"` en `assets/supplements/category/sources.json` en este SHA. NO es «pending». |
| Perfil `production` fija apagados preview de planes, chat, compras y RepDB | PASA por lectura de código | `eas.json` production solo define `EXPO_PUBLIC_API_URL`; con eso `src/config.ts` deja `PREVIEW_BUILD` falso, `chat` apagado (solo se enciende con `EXPO_PUBLIC_CHAT_ENABLED=1`), `plansStore` apagado y RepDB fuera (`EXPO_PUBLIC_INCLUDE_REPDB` ausente); `verify:store` lo confirma exportando el bundle de tienda |
| Compras (RevenueCat) | APAGADAS por ausencia de claves | `eas.json` production no trae `EXPO_PUBLIC_REVENUECAT_*`; sin clave las compras no están disponibles. NO PROBADO con la clave real |
| Anuncios | ATENCIÓN | Sin `EXPO_PUBLIC_ADMOB_BANNER_ANDROID` no sale banner; pero `app.config.ts` usa los IDs de ejemplo de Google si faltan `ADMOB_ANDROID_APP_ID`/`ADMOB_IOS_APP_ID` (advierte en consola). Para producción hacen falta los IDs reales de AdMob o decidir 1.0 sin anuncios |
| AAB firmado | NO PROBADO / BLOQUEADO | Ver lista abajo |

## Derechos de las nueve categorías (sobre el aviso de Dot)
Dot reportó que `verify:store` se bloquea con `reuse_rights_clearance=pending`. En `c59b17eb` no es así: `sources.json` declara `reuse_rights_clearance.status = "cleared"`, `reviewed_by` Marcos Feliz (titular), `reviewed_at` 2026-12-07, base: declaración del titular de que **dispone de los permisos escritos de las marcas y que custodia las copias** (frase literal en el archivo). `verify:store` pasa. Seguramente Dot leyó una base anterior (c07, rama de documentos) sin ese estado.
Lo que NO hay en el repositorio: los permisos escritos de las marcas. Existe solo la declaración del titular. No se puentea nada ni se marca nada nuevo. Si Marcos no tuviera esos permisos, el plan alternativo es sustituir las nueve imágenes por activos propios aprobados (ilustraciones de objetos sin marca, como el bote sin marca ya usado en la web); costaría créditos de generación (después del 18-dic) y hay que regenerar `sources.json`/manifiesto y revisar `verify:store`. Decisión de Marcos: confirmar que tiene los permisos escritos de las nueve marcas.

## Qué impide el AAB firmado hoy (en este orden)
1. **Cuenta de Google Play de Marcos sin aprobar** (ticket 1-8695000041845 abierto desde el 14-dic, sin respuesta). Sin cuenta no hay consola, ni app, ni prueba cerrada.
2. **Credenciales de firma/subida**: EAS administra la clave de subida con la sesión del Expo de Marcos; sin su sesión no se genera un AAB firmado desde aquí, y no se piden ni se usan claves.
3. **IDs reales de AdMob** si la 1.0 lleva anuncios (si no, quitar anuncios del alcance).
4. **RevenueCat y productos de Google Play** si la 1.0 vende Macros Avanzada o el paquete de 30 fotos (requiere cuenta aprobada y productos creados); si no, saldrán como «No disponible».
5. **Prueba cerrada de Google Play**: si la cuenta es personal y posterior al 13-nov-2023, 12 testers durante 14 días antes de pedir producción (fecha más temprana de lanzamiento depende de esto).
6. **Ficha y respuestas de tienda**: textos, capturas finales, clasificación, privacidad y declaración de seguridad (ya preparados en `docs/PAQUETE_TIENDA_1.0.md`, `docs/FICHA_TIENDA_BORRADOR.md`, `docs/tiendas`; falta pegarlos en la consola cuando exista).
7. **Pruebas pendientes sobre la C55**: visor con TalkBack hablado (NO PROBADO), galería parcial, TalkBack con gestos. No bloquean el AAB pero conviene cerrarlas antes de producción.

## Qué se puede hacer ya
- Dot: probar la C55 en un solo teléfono por cada prueba (no repetir en los dos); TalkBack hablado.
- Marcos: confirmar los permisos de marcas; decidir anuncios y compras en la 1.0; pagar/aprobar Apple y esperar a Google.
- Claude: regenerar el AAB sin firmar no es posible sin credenciales; cuando haya cuenta, `eas build -p android --profile production` con la sesión de Marcos.
