# Revisión de seguridad, 29 de noviembre de 2026

Alcance: app Expo (`src/`) y servidor Cloudflare Worker (`server/`), rama `origin/claude/expo-calorie-counter-app-8ltevm`.
Método: lectura de código, búsqueda en todo el historial de git, `npm audit --omit=dev`. No se desplegó nada ni se llamó a servicios de producción.
Comprobaciones al final: `tsc`, `eslint --max-warnings=0` y `jest` (1442 pruebas) pasan; `vitest` del servidor pasa (766 pruebas).

## Resumen

No se encontró ningún secreto en el historial ni ninguna vulnerabilidad alta explotable en el código propio. El servidor ya tiene defensas sólidas (comparación en tiempo constante, límites por IP/IPv6, cuerpos acotados, logs sin datos personales). No se aplicó ningún cambio de código: nada de lo encontrado era una corrección pequeña y claramente segura.

## Hallazgos

### Alta
Ninguno.

### Media
1. **Dependencias de producción con avisos "high" (solo raíz).** `npm audit --omit=dev` da 16 avisos (7 high, 9 moderate): `decode-uri-component`, `node-forge`, `source-map-js`, `zod <4.6.6`, y `uuid` vía `xcode` (moderate). Todos llegan como dependencias transitivas de Expo / herramientas de compilación; no se ejecutan en el teléfono ni procesan entrada de usuarios de la app. La corrección de `zod` exige subir de versión mayor (`npm audit fix --force`), así que no se tocó. Propuesta: revisar con la próxima actualización del SDK de Expo. `server/`: 0 vulnerabilidades.
2. **Webhook de RevenueCat sin límite de intentos fallidos ni longitud mínima del secreto.** `REVENUECAT_WEBHOOK_SECRET` se compara en tiempo constante (bien), pero a diferencia de `TOKEN_SECRET` (mín. 32) y `ADMIN_PASSWORD` (mín. 16) no se exige una longitud mínima, y los 401 no cuentan intentos. Con un secreto aleatorio largo el riesgo es bajo. No se corrigió porque exigir longitud puede dejar el webhook en 503 si el secreto real de producción es corto. Propuesta: exigir 32 caracteres con aviso previo en el log, y/o regla de limitación de Cloudflare sobre esa ruta.

### Baja
1. **Android `allowBackup="true"`.** Está acotado: solo el diario `comefeliz.db`, y solo si el teléfono cifra de extremo a extremo (`plugins/withBackupRules.js`); no incluye la semilla de identidad (SecureStore) ni las fotos en la nube. Aceptable; la copia de diario sí contiene datos de salud, conviene que la política de privacidad lo mencione (ya hay texto sobre copia de seguridad en la app, verificar redacción).
2. **`console.warn` de la app** (p. ej. `SetLog.tsx`, `plate.tsx`) registran el objeto de error. No incluyen datos de salud explícitos, pero en builds de producción conviene silenciarlos. Sin cambio (están en `src/app/**`, fuera de alcance).
3. **`console.error("Unexpected error calling Claude", err.message)`** (`server/src/ai/analyze.ts:249`) registra el mensaje de un error inesperado del SDK. No contiene la imagen ni claves por el diseño del SDK, pero un mensaje de error de terceros no está acotado. Propuesta: registrar solo `err.name`.
4. **CORS:** el servidor no envía cabeceras CORS. Es lo correcto para una app nativa; las páginas `/admin` y `/panel` se sirven desde el mismo origen con CSP con nonce. Sin cambio.
5. **Ruta pública `GET /v1/products/:code`** valida `^\d{8,14}$` y usa parámetros enlazados. Sin hallazgos.
6. **Cobertura de pruebas de logs**: ya existen pruebas que comprueban que no se loguean claves (`quota.test.ts`, `attempts.test.ts`).

## Revisado y correcto

- **Historial de git:** búsqueda de `sk_live`, `sk_test`, `sk-ant`, `AIza`, `-----BEGIN`, `rc_`, `appl_`, `goog_`, `ghp_`, `AKIA` y de archivos `.env`, `.pem`, `.p8`, `.jks`, `.keystore`, `google-services`, `.dev.vars` en todas las ramas. Solo aparecen marcadores de posición en `.env.example` (`appl_xxx`, `goog_xxx`), en `server/.dev.vars.example`, en documentación y en pruebas (`sk-ant-test`, `sk_test`). No hay secretos reales. No hace falta rotar nada por este motivo.
- **Servidor, validación:** todas las rutas leen el cuerpo con `readJsonBody`/`readBodyLimited` (tope en bytes, UTF-8 estricto), validan forma y longitud (sesión, reporte de IA, plantilla, códigos, administración).
- **Autenticación:** webhook con `Bearer` en tiempo constante (hash previo, sin filtrar longitud) y 503 si falta el secreto; administración con contraseña mínima de 16, límite por IP y global, y devolución del intento al acertar; sesiones con firma Ed25519, ventana de ±5 min y anti-repetición; secretos débiles tratados como no configurados.
- **Compras:** el servidor consulta RevenueCat con su clave secreta; el webhook solo invalida cachés y es idempotente por id de evento; no concede créditos por sí mismo.
- **Errores y logs:** los errores devuelven código y mensaje genérico; el 500 es genérico y la traza queda solo en el log. Los logs son estructurados, sin ids, imágenes ni datos de salud (el reporte de IA registra solo el motivo).
- **App, consentimiento:** las fotos con IA piden `aiConsent` versionado y atado al proveedor (`src/lib/aiConsent.ts`, `photo.tsx`); `aiConsent` está en `DEVICE_ONLY_KV` y no viaja en copias. La entrada por voz se interpreta en el teléfono con el micrófono del teclado, sin IA ni servidor. Las copias de seguridad excluyen claves de dispositivo, intake de salud en curso y borradores.
- **Almacenamiento seguro:** la semilla de identidad está en `expo-secure-store` con `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`.
- **`src/config.ts`:** solo valores públicos (claves públicas de RevenueCat y AdMob, URL, clave pública Ed25519 `PLANS_PUBLIC_KEY`). Ningún secreto.
- **Enlaces profundos:** esquema `comefeliz`; la app no registra manejadores propios de URL más allá de expo-router. El canje de códigos usa las hojas oficiales de Apple y Google (`presentCodeRedemptionSheet`, `play.google.com/redeem`), por lo que la entrada la valida la tienda; los códigos propios MF-XXXX están apagados en el servidor.

## Corregido

Nada. Ningún cambio de código ni de pruebas.

## Propuestas

1. Longitud mínima (32) para `REVENUECAT_WEBHOOK_SECRET`, con la misma lógica de `usableTokenSecret`, tras confirmar la longitud del secreto actual.
2. Limitar intentos fallidos del webhook (tabla `usage`, como el panel) o regla de Cloudflare.
3. Registrar solo `err.name` en `analyze.ts:249`.
4. Actualizar dependencias transitivas de Expo al subir de SDK (`zod`, `node-forge`, `decode-uri-component`, `source-map-js`, `uuid`).
5. Quitar o proteger con `__DEV__` los `console.warn` de la app.

## Qué necesita Marcos

- Nada urgente; no hay claves que rotar.
- En Cloudflare: confirmar que `REVENUECAT_WEBHOOK_SECRET` es largo y aleatorio (32 caracteres o más), p. ej. `openssl rand -hex 32`, y que es el mismo valor puesto en RevenueCat (Authorization header). Opcional: regla de limitación de peticiones sobre `/v1/webhooks/revenuecat`.
- Confirmar que `ADMIN_PASSWORD` (solo si se activan códigos o mensajes) tiene 16 caracteres o más.
- Revisar que la política de privacidad mencione la copia de seguridad de Android (diario cifrado de extremo a extremo).
