# Análisis estáticos de Come Feliz que Dot dejó como «NO VERIFICABLE»

**Fecha:** 2026-12-10. **Código analizado:** candidata 22, commit `d20f741e` (rama `wt/x3`, solo lectura; no se modificó ningún archivo de la app).
**Contexto:** `docs/AUDITORIA-DE-LA-AUDITORIA-DOT-2026-12-10.md` y `ANALISIS-100-TIPOS.md` de Dot (rama `chatgpt/entrega-total`). Dot marcó como NO VERIFICABLE los tipos 3 (grafo de importaciones), 30 (coste de dependencias), 31 (secretos), 40 (vulnerabilidades), 42 (IDOR) y 50 (cron). Aquí se ejecutan los que se pueden hacer desde el árbol de código, y además la búsqueda de código muerto.
**Entorno:** Node 22.23.5. Instalación real con `npm ci --ignore-scripts` en la raíz (1111 paquetes), `server/` (86) y `coach-app/` (60). Herramientas (madge 8.0.0, knip, gitleaks 8.21.2) instaladas fuera del repositorio, en un directorio temporal. Al final se borraron los tres `node_modules` y `.expo/`.

## 0. Resumen

| # | Análisis | Resultado | Problemas |
|---|---|---|---|
| 1 | Grafo de importaciones y ciclos | 458 módulos, 2338 aristas, profundidad máxima 15. **1 ciclo real** (`db/repo.ts` ↔ `lib/accountState.ts`, inocuo al cargar) y 4 ciclos solo de tipos | 1 Baja |
| 2 | Secretos (árbol y todo el historial) | **0 secretos reales.** gitleaks: 23 hallazgos en el árbol y 152 en el historial, todos falsos positivos (datos de prueba, marcador de ejemplo, identificadores, hashes). Ningún `.env`, `.p8`, `.pem`, `.jks`, `google-services` en ninguna rama | 0 reales; 2 notas |
| 3 | `npm audit` | Raíz 47 (1 crítica, 8 altas, 38 moderadas), `server/` 9, `coach-app/` 0. **Solo 3 paquetes con aviso viajan en el APK** (zod, query-string, decode-uri-component) y ninguno es explotable en el uso actual de forma grave | 1 Media-baja, 1 Baja |
| 4 | IDOR (73 rutas) | **Ninguna ruta confía en un id de usuario enviado por el cliente.** Toda consulta con id del cuerpo lleva además el `app_user_id` de la sesión. Las 24 rutas `/v1/coach-app/*` toman `client` del cuerpo por diseño (una sola llave firmada del coach) | 1 Media (aceptada), 4 Baja/Info |
| 5 | Cron | 2 disparadores, 1 manejador. La reconciliación es idempotente (CAS por fila). **La limpieza diaria no aísla fallos**: un lote que falla omite los siguientes | 1 Media, 3 Baja |
| 6 | Código muerto | 0 archivos huérfanos reales en el teléfono; 10 sin importadores desde `src/app` (4 solo los usan pruebas, 4 el servidor o la Central, 2 son stand-ins de Metro). Exportaciones: 577 sin uso en el código de la app, **16 sin ninguna referencia en ningún sitio** | 3 Baja |
| 7 | Peso | Build tipo tienda: **142,5 MB de activos** (1423 archivos) + 11,4 MB de bytecode Hermes. 1,0 GB de `assets/ui` no va al APK pero sí al repositorio y a la subida de EAS | 1 Media, 3 Baja |

Esfuerzo: **S** menos de 1 hora, **M** unas horas, **L** más de un día.

---

## 1. Grafo de importaciones y dependencias circulares de `src/`

**Qué se corrió.** madge 8.0.0 por API (no por línea de comandos, para activar `skipTypeImports`), sobre `src/` con `tsconfig.json`, extensiones `ts,tsx`, excluyendo `__tests__` y `*.test.*`:

```
node m.cjs   # madge("src", {fileExtensions:["ts","tsx"], tsConfig:"tsconfig.json",
             #   excludeRegExp:[/__tests__/,/\.test\./],
             #   detectiveOptions:{ts:{skipTypeImports:true},tsx:{skipTypeImports:true}}})
circular (type imports skipped): [["db/repo.ts","lib/accountState.ts"]]
orphans total 98 non-app 23
max depth 15
```

Sin `skipTypeImports` (línea de comandos) madge informa 5 ciclos:

```
1) lib/types.ts > lib/foodQuality.ts
2) db/repo.ts > lib/accountState.ts
3) store/app.ts > db/repo.ts > lib/validate.ts
4) lib/guideExample.ts > lib/guideTemplate.ts
5) lib/api.ts > lib/aiReport.ts
```

**Resultado.**
- 458 módulos, 2338 aristas. No hay alias `@/` en el código (todo es relativo), así que madge resuelve todo.
- De los 5 ciclos, **4 son solo de tipos** (`import type`, se borran al compilar): types↔foodQuality, guideExample↔guideTemplate, api↔aiReport y validate→store/app (con él, el ciclo 3 desaparece).
- **El único ciclo real** es `db/repo.ts` ↔ `lib/accountState.ts` (valores en ambos sentidos). Se comprobó que los dos lados usan lo importado solo dentro de funciones (`repo.ts:1073-1077` usa `isAccountTransitioning`, `APP_USER_ID_RE`; `accountState.ts:89,105,116` usa `kvGet/kvSet/kvDelete`), nunca al cargar el módulo, así que no hay orden de carga frágil hoy.
- Concentradores (entradas): `theme/index.ts` 144, `components/typography.tsx` 120, `components/ui.tsx` 109, `i18n/index.ts` 88, `db/repo.ts` 74, `store/app.ts` 68. Mayor salida: `app/(tabs)/today.tsx` 46, `settings.tsx` 36, `add.tsx` 34.
- Acoplamiento entre paquetes: `server/src` importa 9 veces de `src/lib` (planPolicy, serviceCatalog, planAdjustments) y `coach-app/src` 44 veces (planPdf, planTemplates, planContent, ownExercises, exerciseVideoIndex…). Funciona, pero un cambio en esos archivos de la app rompe el servidor y la Central sin que `tsc` de la raíz lo vea (la raíz excluye `server/` y `coach-app/`).
- «Huérfanos» (98): 75 son rutas de `src/app` (expo-router las carga por convención, no son huérfanos). Los 23 restantes se clasifican en el análisis 6.

**Problemas.**

| ID | Gravedad | Hallazgo | Arreglo | Esf. |
|---|---|---|---|---|
| G1 | Baja | Ciclo real `db/repo.ts` ↔ `lib/accountState.ts`. Inocuo hoy, pero `repo.ts` es el segundo módulo más importado (74) y cualquier uso de nivel superior lo rompería. | Sacar `kvGet/kvSet/kvDelete` a `db/kv.ts` y que ambos lo importen; o mover `APP_USER_ID_RE` y la transición de cuenta a un módulo sin dependencias de la base. | S |
| G2 | Info | `tsc` de la raíz no cubre `server/` ni `coach-app/`, que importan archivos de `src/lib`. | Un paso de CI que corra `tsc` en los tres paquetes. | S |

**Limitaciones.** madge sigue solo importaciones TS/TSX estáticas; los `require()` de JSON y de activos no cuentan (por eso `data/*.json` aparece como «huérfano»).

---

## 2. Secretos: árbol de trabajo e historial completo

**Qué se corrió.**
1. gitleaks 8.21.2 (binario oficial, descargado a un directorio temporal) sobre el árbol rastreado (`git archive HEAD`, sin `node_modules`): `gitleaks detect --source tree --no-git --redact`.
2. gitleaks sobre el historial: `gitleaks detect --source . --redact` desde `/home/user/wt/x3`. Con sus opciones por defecto recorre todas las referencias (`--all`): **905 commits escaneados** (`scan completed in 13m35s`). La cifra es menor que los 1003 de `git rev-list --all` en el momento de cierre por dos motivos: gitleaks no analiza los 50 commits de fusión (953 sin fusiones) y otros agentes siguieron confirmando mientras corría (la copia compartida pasó de 966 a 1003). Se lanzó una segunda pasada con `--log-opts=--all` y se detuvo porque duplicaba la primera.
3. Búsqueda por regex de formatos de claves, en el árbol (`rg`) y en todo el historial (`git log --all -G`, excluyendo `assets`, `docs`, `base-nutricional` y los `package-lock.json`): `sk-ant-`, `sk-`, `AKIA`, `AIza`, `xox[baprs]-`, bloques `BEGIN … PRIVATE KEY`, `Bearer` largo, claves RevenueCat/Amazon/Stripe (`appl_`, `goog_`, `amzn_`, `sk_`), `ghp_/github_pat_`, `"private_key":` de cuenta de servicio, `CLOUDFLARE_*/CF_*_TOKEN`, `EXPO_TOKEN`.
4. Archivos de credenciales alguna vez confirmados: `git log --all --name-only` filtrado por `.env`, `.p8`, `.pem`, `.key`, `.jks`, `.keystore`, `.p12`, `.mobileprovision`, `google-services.json`, `GoogleService-Info.plist`, `.dev.vars`, `service-account`, `credentials.json`.

**Resultado.** Solo se informan archivo y regla; ningún valor.

| Archivo | Regla | Veces (historial) | Clasificación |
|---|---|---:|---|
| `server/test/{ai-report,attempts,idempotency,quota,token,webhook}.test.ts`, `plans.test.ts`, `src/lib/__tests__/aiReport.test.ts` | generic-api-key | 7 por archivo | Dato de prueba (constantes `KEY`/`SECRET` de los tests, o la cabecera `Idempotency-Key` de ejemplo) |
| `server/test/stress-server.test.ts` | jwt / bearer | 7 | Cabecera falsa de la prueba de estrés (JWT con `alg:none` sin firma, y contraseñas de prueba) |
| `server/test/account.test.ts:813` | private-key | 7 | La clave se **genera en la prueba** (`crypto.subtle.generateKey`) y se exporta a PEM; no hay clave literal |
| `server/.dev.vars.example:36` | private-key | 7 | Comentario de ejemplo: `APPLE_SIGNIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END …"` |
| `.env.example:12-13` | regla `appl_`/`goog_` | 4 commits | Marcador `appl_xxxxxxxxxxxxxxxxxxxxxxxx` (24 `x`) |
| `assets/come-feliz/exercises/catalog.ts`, `docs/fotos-comida/tanda-05-parcial-manifest.json`, `docs/videos-ejercicios/catalogo-40-nuevos.json` | generic-api-key | 7 por archivo | Campo `"key"` con un identificador de ejercicio o alimento (p. ej. `estiramiento-cadera-90-banco`) |
| `assets/ui/qa/…/resultados.json`, `…/preparacion-y-conservacion-qa512.json`, `docs/entregas-dot/AUDITORIA-AREAS-ANTERIOR/LEEME.md` | generic-api-key | 10, 49 y 1 | Hashes SHA-256 de archivos en informes de QA («`archivo.ts`: <sha>») |

Totales: árbol **23** hallazgos (16 pares archivo+regla), historial **152** (17 pares); **reales: 0**.

Regex: **0** coincidencias de `sk-ant-`, `sk-`, `AKIA`, `AIza`, `xox`, `ghp_`, `private_key` JSON, Cloudflare y Expo, ni en el árbol ni en el historial. Las únicas coincidencias del historial (`pem_private` ×8 commits, `bearer_long` ×4, `appl_/goog_` ×4) son los mismos archivos de la tabla. Historial de nombres de archivo: **solo `.env.example`** (ningún `.env`, `.p8`, `.pem`, `.jks`, `google-services` ni `.dev.vars` se confirmó jamás).

Observaciones sobre secretos conocidos:
- `app.config.ts:16-17` usa como valor por defecto los IDs de prueba **públicos** de AdMob de Google (`ca-app-pub-3940256099942544~…`) y exige los reales en producción (línea 19).
- `eas.json` solo contiene variables `EXPO_PUBLIC_*` (URL del servidor, interruptores, claves públicas de RevenueCat/AdMob vacías). Son públicas por diseño (van dentro del paquete).
- `server/wrangler.jsonc` contiene valores no secretos pero personales: `CONTACT_EMAIL` (correo de Marcos) y `WHATSAPP_NUMBER`. Ya se publican en los textos legales; se anotan solo por si se quisiera moverlos a variables del panel.
- Los secretos reales (`ANTHROPIC_API_KEY`, `REVENUECAT_SECRET_KEY`, `TOKEN_SECRET`, `ADMIN_PASSWORD`, `PLANS_SIGNING_KEY`…) se leen de `env` y la documentación manda guardarlos con `wrangler secret put`. En `server/src/env.ts:311` hay una constante `PLACEHOLDER_TOKEN_SECRET` (un valor de relleno que el servidor rechaza, por `usableTokenSecret`).

**Problemas.**

| ID | Gravedad | Hallazgo | Arreglo | Esf. |
|---|---|---|---|---|
| S1 | Info | Los falsos positivos volverán a saltar en cada análisis con gitleaks. | Añadir `.gitleaks.toml` con `allowlist` para `server/test/**`, `assets/ui/qa/**`, `docs/**/*.json` y los dos marcadores de ejemplo; y un paso de CI con gitleaks sobre cada PR. | S |
| S2 | Info | Dot pedía además revisar «el artefacto firmado» (APK/AAB). No es posible desde el árbol. | Ejecutar gitleaks/`strings` sobre el AAB de tienda con las variables de EAS. | S (PC) |

**Limitaciones.** gitleaks no mira binarios; los activos (webp, mp4, db) no se inspeccionaron. Los secretos de EAS, Cloudflare y las consolas no son verificables desde el repositorio.

---

## 3. `npm audit` y qué viaja en el APK

**Qué se corrió.** `npm audit --json` en la raíz, `server/` y `coach-app/`, más `--omit=dev` en la raíz y `server/`. Para decidir qué llega al APK no basta `--omit=dev`: la raíz declara como «producción» herramientas de compilación (`expo` arrastra `@expo/cli`, metro, terser…). Se hizo una exportación real de Metro de la build tipo tienda (`expo export --platform android --dump-assetmap`, `NODE_ENV=production`, sin `EXPO_PUBLIC_INCLUDE_REPDB`), que produce un bytecode Hermes de 11 408 836 bytes, y se buscaron en sus cadenas literales distintivas de cada paquete, con controles positivos (`ZodError`, `RNSVG`, `getStateFromPath` aparecen; así un 0 significa algo).

**Resultado de `npm audit`.**

| Paquete | Crítica | Alta | Moderada | Total | Con `--omit=dev` |
|---|---:|---:|---:|---:|---|
| Raíz (app) | 1 | 8 | 38 | 47 | 27 (1 / 8 / 18) |
| `server/` (Worker) | 0 | 7 | 2 | 9 | **0** |
| `coach-app/` (Central, Electron) | 0 | 0 | 0 | 0 | 0 |

**Raíz: qué llega al teléfono.**

| Paquete (aviso) | Sev. | ¿Viaja en el APK? | Evidencia | Por qué importa o no |
|---|---|---|---|---|
| `zod` 3.25.76 (GHSA-mrhx-c7xc-m3w5, memoria al validar colecciones grandes con restricciones) | Alta | **Sí** | `ZodError` y `invalid_type` en el bytecode; dependencia directa usada en `src/lib/validate.ts` (esquemas de la restauración de copias de seguridad) | La construcción vulnerable (`z.array/record/set/map/tuple` con límites) **no se usa** (`grep` en `validate.ts` y todo `src/`: 0). Solo `z.object/string/number`. Presente, no alcanzable |
| `query-string` 7.1.3 y `decode-uri-component` 0.2.2 (DoS cuadrático por secuencias `%xx`) | Alta ×2 | **Sí** (vía `expo-router`) | `skipEmptyString`, `parseFragmentIdentifier`, `arrayFormatSeparator` y el patrón `%[a-f0-9]{2}` en el bytecode | Alcanzable con un enlace profundo hecho a propósito (`comefeliz://…?x=%%%…`): cuelga el hilo JS de la app unos segundos. Sin robo de datos; el atacante necesita que el usuario abra el enlace |
| `expo-router` (aviso heredado de los dos anteriores) | Alta | Sí (portador) | — | Se arregla al actualizar a la versión que traiga un `query-string` corregido |
| `react-native-svg` ← `css-select` ← `css-what` (CSS/selectores) | Moderada | **No** | `css-select` solo lo carga `react-native-svg/css` (`css/css.js`); la app importa solo `react-native-svg` (el `SvgCss` del índice lanza error «moved to a sub-package»). 4 cadenas de error de css-select/css-what: 0 en el bytecode | Solo herramienta/inactivo. `FoodArt.tsx` usa `SvgXml` con XML propio, sin entrada externa |
| `ws` 7.5.13 / 8.22.0 (DoS por «pong») | Alta | **No** | 3 cadenas de `ws` ausentes; `react-native` lo declara pero `Libraries/` no hace `require('ws')`; lo usan metro, `@expo/cli`, devtools y jsdom (pruebas) | Solo desarrollo |
| `node-forge` ≤ 1.4.3 | Alta | **No** | solo `@expo/cli` / `@expo/code-signing-certificates`; sin cadenas en el bytecode | Solo compilación |
| `source-map-js` (DoS) | Alta | **No** | solo `postcss` de `@expo/metro-config` | Solo compilación |
| `cross-spawn` 7.0.6 (rango 7.0.0-7.1.0) | **Crítica** | **No** | rutas: `eslint`, `@expo/spawn-async`, `@react-native/debugger-shell`, `execa` de jest. Inyección de comandos **solo en Windows** al lanzar `.bat` | Solo desarrollo y solo si alguien ejecuta esas herramientas con entrada hostil en Windows |
| `terser`, `uuid` (vía `xcode`), `glob`, `minimatch`, `@typescript-eslint/*`, `@expo/cli`, `@expo/config-plugins`, `@expo/fingerprint`, y la familia de jest (20 nombres: `jest`, `@jest/*`, `jest-*`, `babel-jest`, `babel-plugin-istanbul`, `test-exclude`, `create-jest`, `@react-native/jest-preset`) | Moderada/Alta | **No** | compilación, prueba o lint | — |
| `expo`, `react-native`, `@react-native/virtualized-lists` (avisos de cadena) | Moderada | Sí como paquete, **sin aviso propio** | El aviso viene de `@react-native/jest-preset` → `babel-jest` y de `@expo/fingerprint` | No hay código vulnerable en el paquete que va al teléfono |

Conteo: de los 47 avisos, **4 nombres viajan en el APK** (zod, query-string, decode-uri-component y `expo-router` como portador); **43 son de desarrollo o compilación**. Varias `fixAvailable` que `npm audit` ofrece («jest 19.0.2», «jest-expo 37», «expo 52», «react-native-svg 10») son **degradaciones absurdas** del algoritmo de npm (versiones mayores muy anteriores a las instaladas): no ejecutar `npm audit fix --force`.

**`server/`.** Las 9 son de `wrangler` (miniflare, sharp, undici, ws, source-map-js) y `vitest` (vite, `@vitest/mocker`): herramientas locales de desarrollo y prueba. **El Worker de producción solo depende de `@anthropic-ai/sdk` y tiene 0 avisos** (`npm audit --omit=dev`). Ninguna de las 9 viaja en el Worker (lo empaqueta wrangler en el despliegue, no se carga en tiempo de ejecución).

**`coach-app/` (Central de Marcos).** 0 avisos con Electron 45.5, `@noble/*` y esbuild.

**Problemas.**

| ID | Gravedad | Hallazgo | Arreglo | Esf. |
|---|---|---|---|---|
| D1 | Media-baja | `decode-uri-component`/`query-string` en el bundle, alcanzable con enlaces profundos. | Actualizar `expo-router` a la versión que corrija la cadena (el aviso apunta a la 58.0.35, salto de SDK: no ahora) o forzar `overrides` de `query-string` (> 9.4.1) y `decode-uri-component` (> 0.5.0; el aviso cubre hasta 0.5.0) y probar la navegación y los enlaces (las versiones nuevas pueden ser solo ESM: comprobar que Metro las resuelve). Mitigación inmediata: `src/app/+native-intent.ts` (`redirectSystemPath`) es por donde entra todo enlace; añadir allí un tope de longitud y rechazar secuencias `%` repetidas antes de pasarlo al router (`startupLink.ts` solo retiene el enlace durante el arranque, no lo valida). | S (tope) / M (override) |
| D2 | Baja | `zod` 3.x con aviso alto en el bundle, construcción vulnerable sin uso. | Dejarlo (no alcanzable). Al subir a zod 4.6.7 hay que migrar los esquemas de `validate.ts` (cambia la API de errores): solo si se añade algún `z.array(...).max()`. | M |
| D3 | Info | 43 avisos de desarrollo (jest, eslint, `@expo/cli`…). | Dejar que los cierre la actualización de SDK de Expo; correr `npm audit --omit=dev` en CI y exigir 0 solo para `server/`. | S |

---

## 4. Revisión de IDOR en `server/src/routes/*.ts` e `index.ts`

**Qué se hizo.** Lectura de las 73 rutas registradas en `index.ts` (más `/` y las retiradas `/v1/redeem-code` y `/admin*`) y de los 17 archivos de `routes/`, con las funciones de identidad (`lib/identity.ts`, `lib/session.ts`, `lib/chat.ts verifyCoachRequest`). Modelo de autenticación:

- **Sesión**: `Authorization: Bearer <token>` (HMAC con `TOKEN_SECRET`, 1 hora). `requireSession` devuelve el `sub` firmado; si el token lleva `dev`, `deviceMayUse` lo comprueba en D1 **en cada petición** (desvincular o revocar surte efecto al instante). `X-App-User-Id` se ignora. `POST /v1/session` obtiene el token demostrando posesión de una llave Ed25519 (id = `cf_` + SHA-256 de la llave, o la cuenta a la que esa llave está registrada con un token de identidad verificado de Apple/Google), con ventana de ±5 min y marca de tiempo estrictamente creciente.
- **Firma del coach**: `X-Coach-Timestamp` + `X-Coach-Signature` (Ed25519 sobre ruta + marca + cuerpo), llave pública `COACH_APP_PUBLIC_KEY`, marca global estrictamente creciente (`coach_app_state`), tope global por hora (`coach-app`).
- **Admin**: `Authorization: Bearer <ADMIN_PASSWORD>` (comparación en tiempo constante, límite por IP y global), solo con `COACH_MESSAGES_ENABLED`.
- **Webhook**: `Bearer <REVENUECAT_WEBHOOK_SECRET>` en tiempo constante.

**Tabla.** «Sesión» = token de sesión. «Dueño» = cómo se ata el objeto al que llama.

| Ruta | Autenticación | Propiedad del objeto | Veredicto |
|---|---|---|---|
| `GET /health`, `GET /` (redirige a `/support`) | Ninguna | No hay datos | OK |
| `GET /privacy /terms /support /data /delete-account` | Ninguna (HTML estático, caché 1 h) | No hay datos | OK |
| `GET /v1/products/:code` | Ninguna | Dato público (código de barras, 8-14 dígitos validados); límite 600/h por IP | OK |
| `GET /v1/content/guide-template` | Ninguna | Contenido público firmado, igual para todos; 120/h por IP | OK |
| `POST /v1/session` | Firma Ed25519 de la llave del dispositivo | `appUserId` del cuerpo se acepta solo si es el id propio de la llave o la llave está registrada en esa cuenta (`deviceMayUse`) y la firma cubre el id | OK |
| `POST /v1/analyze-photo` | Sesión (o `X-Coach-Token` heredado solo con `COACH_CODES_ENABLED`, hoy apagado) | Identidad y saldo salen de la sesión y de RevenueCat; `Idempotency-Key` del cliente se ata a `usage_key` del usuario (`UNIQUE(usage_key, idem_key)`) | OK |
| `POST /v1/ai/report` | Sesión | Se inserta con el `app_user_id` de la sesión. `requestKey` del cuerpo se guarda **sin comprobar** que sea de quien reporta | OK / Info (I4) |
| `POST /v1/credits` | Sesión | `sub` de la sesión; `refresh` limitado por usuario | OK |
| `POST /v1/chat/info`, `key`, `send`, `list`, `read` | Sesión + cuenta vinculada (+ plan, salvo `info`) | Todas las consultas filtran `app_user_id = sesión`. `before/after/upTo` solo mueven el cursor dentro de la propia conversación | OK |
| `POST /v1/chat/send` | igual | `id` del mensaje lo elige el cliente y es clave global: si ya existe de otro usuario responde 409 `id_in_use` (nunca devuelve ni sobrescribe el ajeno) | OK / Info (I2) |
| `POST /v1/chat/file`, `plan-file` | igual | `chat_files.app_user_id = sesión` y, para `file`, también `chat_messages.app_user_id = sesión` y `sender='coach'`; `plan-file` además exige el plan del mismo dueño | OK |
| `POST /v1/chat/photo-part` | igual | Comprueba `prior.app_user_id = sesión`; la inserción de la parte no repite el dueño (carrera, ver I1) | OK con salvedad (I1) |
| `POST /v1/chat/plans`, `plan-versions`, `plan-version` | igual | `coach_plans … WHERE id=? AND app_user_id = sesión AND deleted_at IS NULL` (`readablePlan`) y filtro de estados ocultos | OK |
| `POST /v1/chat/plan-resend` | igual | Solo planes de la sesión; la llave `publicKey` que envía se registra como **su propia** llave (con límite 10/h) | OK |
| `POST /v1/coach-app/template-put` | Firma del coach | Contenido global del reto (no hay cliente) | OK (privilegio por diseño) |
| `POST /v1/coach-app/threads` | Firma del coach | Lista todos los hilos (hasta 1000), a propósito | OK (por diseño) |
| `POST /v1/coach-app/messages`, `send`, `read`, `file-part`, `photo-part`, `plan-put`, `plan-list`, `plan-delete`, `plan-version` | Firma del coach | `client` del cuerpo, pero primero `clientOf` exige que tenga llave de chat registrada. Dentro, cada consulta lleva `app_user_id = client`; `serviceId`/`planId` se verifican como de ese cliente; un id de plan o archivo ajeno responde 409 | OK (por diseño, I3) |
| `POST /v1/coach-app/plan-resend-list`, `services`, `intake`, `service-status`, `service-coach`, `service-history`, `plan-limit` | Firma del coach | `serviceId` del cuerpo (regex), sin atar a cliente: la Central actúa sobre cualquier servicio. `service-status` solo permite `in_review → delivered/not_viable` con CAS y auditoría | OK (por diseño, I3) |
| `POST /v1/coach-app/broadcast-list`, `broadcast-create`, `broadcast-delete` | Firma del coach (+ `COACH_MESSAGES_ENABLED`) | Mensajes globales, sin dueño | OK |
| `POST /v1/coach-app/assistant/draft`, `summary`, `classify` | Firma del coach (+ `ASSISTANT_ENABLED`) | No guarda nada; tope global de solicitudes/hora | OK |
| `POST /v1/webhooks/revenuecat` | Secreto compartido, tiempo constante | Los ids del evento solo **invalidan caché** y fuerzan relectura a RevenueCat; el cuerpo no concede nada. Idempotente por `event.id` | OK |
| `POST /v1/account/nonce`, `link`, `unlink`, `devices` | Sesión + límite por IP | El nonce se ata a la sesión (`consumeNonce(nonce, sesión)`), el token OIDC se verifica (firma, `aud`, `nonce`, un solo uso); `unlink`/`devices` usan la llave de la sesión | OK |
| `POST /v1/account/delete`, `revoke` | Sesión + identidad de Apple/Google reautenticada | La cuenta sale del token verificado y se exige `cuenta.app_user_id === sesión` (403 `account_mismatch`). `deviceId` del cuerpo solo se busca **dentro de esa cuenta** (`WHERE account_id = ? AND substr(key_hash,1,16) = ?`) | OK |
| `POST /v1/device/delete-data` | Sesión | Borra por `app_user_id` de la sesión; rechaza si hay cuenta vinculada | OK |
| `POST /v1/coach/messages` | Sesión (con la función apagada responde `enabled:false` sin leer nada) | Mensaje global; `refreshPushToken` por sesión | OK |
| `POST /v1/push/register`, `unregister` | Sesión | Token propio por `app_user_id`; 10 registros/h | OK |
| `POST /v1/plans/sync`, `capacity`, `capacity/release`, `activate`, `pause`, `resume`, `events`, `delete` | Sesión + cuenta vinculada + `PLANS_ENABLED` | `getService(db, sesión, serviceId)` = `WHERE id=? AND app_user_id=?` en todas; `events` filtra `plan_services WHERE app_user_id = sesión AND id IN (…)`; `release` ignora el cuerpo y libera solo la reserva de la sesión | OK |
| `POST /v1/plans/intake` | igual | `getService` + `saveIntake … WHERE id=? AND app_user_id=?`; la caja debe venir de la llave registrada de ese usuario y cifrada para el coach | OK |
| `POST /v1/code-status` | Token heredado firmado (HMAC) en el cuerpo; 503 con `COACH_CODES_ENABLED` apagado | El `cid`/`did` salen del token firmado, no del cliente | OK |
| `GET /panel` (HTML) | Ninguna (solo la cáscara; 404 con la función apagada) | Sin datos | OK |
| `GET/POST /panel/api/messages`, `POST …/:id/delete` | `Bearer ADMIN_PASSWORD` | Mensajes globales; `:id` solo cambia un mensaje de difusión | OK (con C3 ya conocido) |
| `/v1/redeem-code`, `/admin*` | Retiradas: 503 y 404 siempre | — | OK |

**Resultado.** Ninguna ruta de usuario usa un id del cliente como autoridad. Los ids que sí llegan en el cuerpo (`serviceId`, `id` de mensaje/plan/archivo, `deviceId`, `planId`) se aceptan siempre combinados con el `app_user_id` de la sesión en la propia consulta SQL (`AND app_user_id = ?`), o se limitan a la cuenta ya autenticada.

**Problemas.**

| ID | Gravedad | Hallazgo | Arreglo | Esf. |
|---|---|---|---|---|
| I1 | Baja | Carrera en `photo-part` y `file-part`: se comprueba `prior.app_user_id` y luego un lote hace `INSERT OR IGNORE INTO chat_files` + `INSERT OR REPLACE INTO chat_file_parts (file_id, idx, box)` sin atar la parte al dueño. Si otro usuario creara el mismo `id` entre la comprobación y el lote, su parte se escribiría en un archivo ajeno. Exige conocer un id aleatorio generado por la app (el de PDF son 18 bytes aleatorios, `newPdfId`); en la práctica no explotable. | Condicionar la inserción: `INSERT … SELECT … WHERE EXISTS (SELECT 1 FROM chat_files WHERE id = ? AND app_user_id = ? AND sender = ?)`. | S |
| I2 | Info | Oráculo de existencia: `id_in_use` (chat, planes) y `taken` en `applyEvents` (`plan_events WHERE app_user_id <> ?`) revelan que un id ya existe en otra cuenta. Con ids de 16-64 caracteres aleatorios no filtra nada útil. | Nada, o devolver siempre un error genérico. | S |
| I3 | Media (aceptada por el propietario, DM-01) | Una sola llave de firma y una sola llave de caja para la Central de Marcos y la de Génesis: quien tenga la llave actúa sobre **todos** los clientes, y el servidor no sabe quién hizo qué. El contenido sigue cifrado de extremo a extremo (hace falta además la llave de caja privada), pero se podría enviar avisos push, cambiar estados y borrar planes. Además la marca de tiempo es **global y estrictamente creciente**: si dos Centrales operan a la vez, una puede recibir 401 `coach_replay` de forma intermitente. | Llave por coach y cabecera `X-Coach-Id` (ya diseñado en `docs/DISENO-DOS-COACHES.md` §3). Mientras tanto, marca de tiempo por llave. | M |
| I4 | Info | `/v1/ai/report` guarda `requestKey` sin comprobar que la foto reportada es de quien reporta (solo se guarda texto; no se lee). | Validar contra `ai_requests WHERE usage_key = ?` o descartar la clave si no coincide. | S |
| I5 | Info | `POST /v1/coach-app/services` (lectura) llama a `reaskMissingRenewalForms`, que muta estados. | Moverlo a la tarea programada o documentarlo. | S |

**Limitaciones.** Lectura estática; no se ejecutó ninguna petición. Dot proponía pruebas negativas con dos identidades sintéticas: `server/test/` ya incluye `identity.test.ts`, `chat.test.ts`, `account.test.ts`, `plans.test.ts` y `legacy.test.ts`; no se ejecutaron (el entorno de vitest usa workerd y consume mucha memoria).

---

## 5. Tareas programadas (cron) del servidor

**Qué se leyó.** `server/wrangler.jsonc` (disparadores), `server/src/index.ts:232` (`scheduled`), `lib/maintenance.ts` (`runScheduled`), `lib/idempotency.ts` (`reconcileAttempts`, `abandonAttempt`, `settleAttempt`), `lib/usage.ts` (`cleanup`, `RETENTION`), `lib/accounts.ts` (`cleanupAccounts`).

**Disparadores** (`wrangler.jsonc:15`): `"17 8 * * *"` (diario, UTC) y `"*/10 * * * *"` (cada 10 minutos). Hay **un solo manejador** `scheduled`: `ctx.waitUntil(Promise.all([runScheduled(env, controller.cron), cleanupAccounts(env.DB)]))`.

| Tarea | Cuándo | Qué muta o borra | Idempotencia | Si falla |
|---|---|---|---|---|
| `reconcileAttempts` | Cada disparo (cada 10 min y el diario) | Cierra intentos de análisis de foto atascados: `pending/reserved → failed("interrupted")`, `calling → ambiguous`, y devuelve exactamente una vez la unidad diaria, la global y el crédito de foto a su `pool_key` (`settleAttempt`, un lote «todo o nada») | **Sí**: cada paso es un CAS (`WHERE status = ? AND updated_at = ?`; `release_pending = 1 AND unit = 2`), así que dos ejecuciones o una concurrente con una petición nunca liberan dos veces. Un disparo que se solape con el siguiente es seguro | Errores por fila se cuentan (`errors`) y se reintentan en la siguiente ejecución. Solo si falla la consulta inicial se lanza la excepción, **después** de intentar la limpieza |
| `cleanup` | Solo el diario (cualquier cron distinto de `*/10 * * * *`) | Borra por antigüedad: `usage` 45 d, contadores horarios 48 h, `entitlement_cache` vencida, `ai_requests` cerradas y sin deuda 2 d, `ai_calls` 90 d, `revenuecat_events` 30 d, `session_timestamps` 1 d, `push_tokens` 60 d, `coach_messages` 30 d, `ai_reports` 180 d, chat de texto 365 d, audio y PDF 90 d, partes de archivos huérfanas 1 d, PDF de planes (según estado del servicio y 90 d), **fotos de check-in 90 d** | Sí (borrados por condición de fecha) | **No aísla fallos** (ver K1) |
| `cleanupAccounts` | **Cada disparo** (no solo el diario, aunque el comentario dice «daily cron») | `auth_nonces` y `auth_used_tokens` vencidos | Sí | Una excepción falla solo esa promesa; las otras siguen |

**Problemas.**

| ID | Gravedad | Hallazgo | Arreglo | Esf. |
|---|---|---|---|---|
| K1 | Media | `cleanup()` espera sus 8 lotes `db.batch` en secuencia **sin try/catch por lote**. El comentario de `usage.ts:146` dice «si falta la migración 0010, solo falla este lote», pero la excepción sale de la función y **los lotes siguientes no se ejecutan**. `wrangler.jsonc` anota que, a 7-dic, producción tenía aplicadas 0001-0018 y faltaban 0019-0024: los lotes de PDF (0019), PDF de planes (0020) y **fotos de check-in (0022, dato de salud, retención 90 días)** fallarían cada noche y no borrarían nada hasta migrar (no se verificó contra D1; solo la nota del archivo). Cualquier fallo de un lote temprano deja sin retención a todos los posteriores. | Envolver cada lote en `try/catch`, acumular el primer error y lanzarlo al final (como ya hace `runScheduled`); orden de lotes de más a menos sensible. Comprobar en D1 que 0019-0024 están aplicadas antes de publicar. | S |
| K2 | Baja | `errors > 0` en `reconcileAttempts` solo se escribe con `console.log`; el cron termina «bien», sin alerta. Filas que fallan siempre (`ORDER BY updated_at LIMIT 200`) permanecen al frente de la cola y podrían retrasar las nuevas si superan 200 (poco probable: un CAS que no cambia nada sale de la cola). | Lanzar si `errors > 0` o enviar la cifra a una alerta; paginar hasta vaciar. | S |
| K3 | Baja | Tablas sin retención programada: `content_templates` (una fila de hasta 300 kB por cada reto publicado, nunca se borra), `device_revocations`, filas de `coach_plans` retiradas (vaciadas pero no eliminadas), `chat_keys` de cuentas inactivas. `central_audit` es de solo inserción a propósito. | Política de retención para `content_templates` (dejar las últimas N) y revisar el resto con el abogado (los textos legales dicen cuánto se guarda). | S |
| K4 | Info | `cleanupAccounts` corre cada 10 min aunque el comentario dice «diario». Son dos `DELETE` por fecha; inocuo. | Corregir el comentario o llamarlo solo en el disparo diario. | S |
| K5 | Info | `ai_requests` se purgan a los 2 días: una `Idempotency-Key` reutilizada después de ese plazo se trata como petición nueva (cobra otra vez). Es la ventana prevista del diseño; conviene que la app nunca reutilice claves. | — | — |

**Limitaciones.** No se ejecutó el cron ni `server/test/maintenance.test.ts`; la hora real y el estado de despliegue (disparadores efectivos, migraciones aplicadas) no son verificables desde el árbol.

---

## 6. Código muerto

**Qué se corrió.** knip sobre `src/**/*.{ts,tsx}` con dos configuraciones: (A) rutas de `src/app`, `app.config.ts`, `metro*.js`, `plugins/`, `scripts/` **y las pruebas** como puntos de entrada; (B) lo mismo **sin pruebas** (lo que usa el teléfono). Después se cruzó cada nombre con `server/src`, `coach-app/src`, `scripts/` y `plugins/` (que comparten código de `src/lib`), y se contó cuántas veces aparece en su propio archivo (si aparece más de una vez, el `export` es innecesario pero el código no es muerto).

**Resultado.**
- (A) con pruebas: 0 archivos sin usar, 0 dependencias sin usar, 189 exportaciones y 41 tipos sin referencias.
- (B) sin pruebas: **10 archivos** sin importadores y 577 exportaciones.
- Clasificación de los 10 archivos de (B):
  - **Stand-ins de Metro, no son muertos** (`metro.store-stubs.js` los intercambia en la build de tienda): `data/store-stubs/exerciseImages.ts`, `data/store-stubs/libraryPosters.ts`.
  - **Los usa la Central o el servidor, no la app**: `lib/planPdf.ts`, `lib/planTemplates.ts` (coach-app), `lib/exerciseVideoIndex.ts` (coach-app), `lib/planPolicy.ts` (servidor y legal). `lib/plansPreviewContent.ts` lo lee `scripts/verify-store-bundle.mjs`.
  - **Solo los usan pruebas (muertos en producción)**: `components/PlansBanner.tsx` (64 líneas), `components/PlansWelcome.tsx` (138), `lib/tabLayout.ts` (67), `lib/supplementWording.ts` (124).
- Exportaciones, de las 178 de (A) que no usa nadie más (ni servidor ni Central ni scripts): **162** se usan dentro de su propio archivo (solo sobra la palabra `export`) y **16 no tienen ninguna referencia**.
- Dependencias no listadas que knip detecta: `react-test-renderer` (importado en ~30 pruebas y no declarado: llega por hoisting de `jest-expo`), `expo-updates` (referenciado por `app.config.ts` sin declararse), `playwright` (script `scripts/migrate-higgsfield-selection.js`).

**Top 30.**

*Archivos (4 muertos en producción):* 1 `components/PlansBanner.tsx`, 2 `components/PlansWelcome.tsx`, 3 `lib/tabLayout.ts`, 4 `lib/supplementWording.ts`.

*Exportaciones sin ninguna referencia (16):* 5 `lib/chatPdf.ts newPdfId`, 6 `lib/serviceCatalog.ts TOOL_ENTRIES`, 7 `lib/registrarIcons.ts REGISTRAR_TILE_ART`, 8 `components/chatUnavailable.tsx ChatEmblem`, 9-10 `lib/routineStore.ts readRoutines`, `writeRoutines`, 11 `components/supplementImages.ts SUPPLEMENT_CATEGORY_ICONS`, 12 `components/editorial.tsx SceneChip`, 13 `components/Galaxy.tsx FloatingArt`, 14 `lib/foodQuality.ts LIGHTS`, 15 `lib/backupExclusionNative.ts lastExclusion`, 16 `lib/trainingZones.ts ZONE_PHOTO_SOURCE`, 17 `lib/photoCompress.ts PHOTO_MAX_SIDE`, 18 `lib/planPdf.ts PLAN_PDF_PAPERS`, 19 `lib/refunds.ts GUIDE_RESTARTS`, 20 `lib/tabLayout.ts TAB_BAR_EDGE`.

*Funciones exportadas solo por si acaso (usadas dentro de su archivo), las 10 con más exportaciones sobrantes:* 21 `lib/supplements.ts` (10), 22 `lib/weeklyReview.ts` (8), 23 `lib/nutrition.ts` (7: `tdee`, `ageFromBirthYear`, `bodyFatPctForProtein`…), 24 `components/ProfileForm.tsx` (6, incluida `profileFirstError`), 25 `lib/validate.ts` (4), 26 `lib/trend.ts` (4), 27 `lib/supplementDisplay.ts` (4), 28 `lib/restTimer.ts` (4, incluida `sanitizeRoutineRun`), 29 `lib/foodQuality.ts` (4), 30 `lib/units.ts` (3: `lbToKg`, `round1`).

**Problemas.**

| ID | Gravedad | Hallazgo | Arreglo | Esf. |
|---|---|---|---|---|
| M1 | Baja | 4 archivos (≈400 líneas) y 16 exportaciones sin uso. `PlansBanner`/`PlansWelcome` parecen restos de la vista previa de planes apagada. | Borrar los 4 archivos y sus pruebas si el producto no los va a usar; quitar las 16 exportaciones. | S |
| M2 | Baja | ~400 exportaciones solo las usan pruebas y 162 sobran como `export`. | Quitar el `export` de lo interno; con knip en CI (`--production`) para que no vuelva a crecer. | M |
| M3 | Baja | Dependencias fantasma: `react-test-renderer` y `expo-updates` sin declarar. Una instalación sin hoisting rompería ~30 pruebas. | Declararlas en `devDependencies`/`dependencies`. | S |

**Limitaciones.** knip no ve los `require` dinámicos de activos ni la lógica de `metro.store-stubs.js`; por eso los stand-ins aparecen como huérfanos. No se tocó el código.

---

## 7. Peso del paquete y de las dependencias

**Qué se midió (y qué no).**
- **Activos:** exportación real de Metro (`npx expo export --platform android --dump-assetmap`, `NODE_ENV=production`, sin `EXPO_PUBLIC_INCLUDE_REPDB`: es decir, **build tipo tienda**, con los stand-ins de RepDB activos; no es el perfil `preview` ni `qa` de `eas.json`). El `assetmap.json` lista 1423 archivos fuente; el directorio de salida tiene 1421 archivos (146 MB) y el bytecode Hermes `entry-….hbc` pesa **11 408 836 bytes**. Las tallas son **de archivo sin comprimir**, no del tamaño de descarga. (La exportación terminó mientras la repetía; el proceso de la repetición lo mató el sistema por memoria, y el directorio resultante es el de la primera: coincide con el mapa de activos, 1421 frente a 1423.)
- **Dependencias:** `du -sk node_modules/<paquete>` es el peso **del código fuente instalado**, no lo que entra al APK (p. ej. `expo-sqlite` pesa 75 MB instalado por sus fuentes y binarios de todas las plataformas). Sirve para ordenar sospechosos, no para medir. El peso de bibliotecas nativas (`.so`) y del Hermes del motor **no es verificable desde el árbol**; requiere el AAB.

**Activos que van en la build (142,5 MB crudos).**

| # | Grupo / archivo | Tamaño | Nota |
|---:|---|---:|---|
| 1 | `assets/food-photos/webp` (1146 webp en total en la build: 76,8 MB) | 38,1 MB | Fotos de alimentos |
| 2 | `assets/come-feliz/exercises` (videos mp4) | 28,5 MB | |
| 3 | `assets/exercises/higgsfield-selection` | 19,7 MB | Videos propios (no son RepDB) |
| 4 | `assets/data/generic-foods.db` | 10,5 MB | Un solo archivo SQLite |
| 5 | `assets/exercises/sw15-approved` | 9,1 MB | |
| 6 | `assets/own-exercises/videos` | 6,7 MB | |
| 7 | `assets/atlas/atlas.html` | 5,6 MB | Atlas 3D para el WebView |
| 8 | `assets/food-photos/thumbs` | 5,3 MB | |
| 9 | `@expo/vector-icons` (19 fuentes `.ttf`) | 3,9 MB | Ver B1 |
| 10 | `assets/brand-c/motion` (png 1024) | 3,4 MB | |
| 11 | `assets/ui/fotos` | 2,6 MB | |
| 12 | `assets/own-exercises/posters` | 1,4 MB | |
| 13 | `@expo-google-fonts/material-symbols` | 0,9 MB | Lo trae `expo-router`, no está en `package.json` |
| 14 | `assets/own-exercises/sw15-atlas` | 0,9 MB | |
| 15 | Hermes `entry-….hbc` (código JS compilado de toda la app y sus dependencias) | 11,4 MB | |

Por tipo: webp 76,8 MB (1146), mp4 37,6 MB (93), db 10,5 MB, html 5,6 MB, ttf 4,8 MB, png 4,2 MB, jpg 2,9 MB. Los webp y mp4 ya están comprimidos; el AAB no los reduce más.

**Dependencias de producción más pesadas (instalado en `node_modules`, orientativo):** `expo-sqlite` 75,3 MB, `react-native` 35,4, `expo-camera` 32,1, `expo-image-manipulator` 31,9, `expo-router` 23,4, `expo` 15,6, `react-native-reanimated` 11,4, `expo-video` 11,3, `react-native-screens` 9,5, `expo-file-system` 8,2, `react-native-svg` 8,0, `react-native-google-mobile-ads` 7,4, `react-native-gesture-handler` 7,2, `react-dom` 7,1 (solo web), `react-native-web` 6,7 (solo web). Total directas: 337 MB de 763 MB.

**Lo que no va al APK pero pesa.** `assets/ui` ocupa **1,1 GB** (6066 archivos) y **~1,0 GB no se empaqueta**: `revision-editorial-2026-11-26` 478 MB, `qa` 293 MB, `h5` 89 MB, `h2-h3` 43 MB, `approved-handoff-20261129` 30 MB, `h2` 27 MB, etc. (referencias solo en comentarios). `.easignore` excluye `base-nutricional/` pero **no** `assets/ui`, así que la subida a EAS lleva ese gigabyte (el repositorio rastreado pesa 1,4 GB y `.git` 3,7 GB).

**Importaciones sin uso directo en `src/` (candidatas):** `expo-dev-client`, `expo-linking`, `react-dom`, `react-native-web`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-screens`, `react-native-worklets`. Casi todas son requisitos (peer) de `expo-router`/React Navigation o de la versión web; no se pueden quitar sin comprobar.

**Problemas y qué se puede quitar.**

| ID | Gravedad | Hallazgo | Arreglo | Esf. |
|---|---|---|---|---|
| B1 | Baja | La app usa solo `Ionicons` (65 usos) y `MaterialCommunityIcons` (2 usos, solo `chevron-left` en `edSubScreen.tsx` y `coachServicesEditorial.tsx`), pero `import … from '@expo/vector-icons'` empaqueta las **19 familias** (3,9 MB). | Importar de `@expo/vector-icons/Ionicons` y cambiar `chevron-left` por `chevron-back`: se quitan ≈3,5 MB (incluye los 1,25 MB de MaterialCommunityIcons). Verificar con una nueva exportación. | S |
| B2 | Media | `.easignore` no excluye ~1,0 GB de `assets/ui` que ninguna build usa. Riesgo de acercarse al límite de archivo de EAS y subida lenta. | Excluir con `.easignore` las carpetas no referenciadas (`assets/ui/qa/`, `revision-editorial-2026-11-26/`, `h5/`, `h2-h3/`, `approved-handoff-20261129/`, `h2/`…), **sin** excluir las 10 carpetas que sí se empaquetan (`fotos`, `higgsfield-*`, `paquete-unico-2026-11-30`, `fase2-calidad-global`, `coach-retrato`, `foto-marcos-bienvenida`, `hoy-g1`). Comprobarlo con otra exportación y `diff` del mapa de activos. A medio plazo, sacar las evidencias de QA a un almacén aparte o a Git LFS. | S (excluir) / M (LFS) |
| B3 | Baja | El total de activos (142 MB crudos, 76,8 MB de webp) supone un AAB grande. No hay datos para decir que sobre algo: cada activo está referenciado. | Decisión de producto: entregar fotos de alimentos y videos por «Play Asset Delivery»/descarga bajo demanda; o usar menos resolución en las miniaturas. | L |
| B4 | Baja | `zod` (5,1 MB instalado) solo valida la restauración de copias. No es mucho en el APK, pero es una dependencia directa con aviso alto (análisis 3). | Mantener; o sustituir por validadores manuales si se quiere eliminar el aviso. | M |
| B5 | Info | `expo-dev-client` no tiene importaciones y solo hace falta en el perfil `development` de `eas.json`. | Probar a pasarla a `devDependencies` (EAS instala las dev para sus builds) y comparar el tamaño de un APK de tienda. | S |

---

## Apéndice: cómo reproducir

- Grafo: `madge("src", {…skipTypeImports…})` como en la sección 1.
- Secretos: `gitleaks detect --source <árbol> --no-git --redact` y `gitleaks detect --source . --redact` (historial); regex con `rg` y `git log --all -G`.
- Auditoría: `npm ci --ignore-scripts && npm audit --json` en la raíz, `server/` y `coach-app/`.
- Bytecode: `CI=1 npx expo export --platform android --dump-assetmap --output-dir <dir>`, luego `strings entry-*.hbc | grep -F <literal>`.
- Código muerto: `knip --config <config> --reporter json` con las dos configuraciones de la sección 6.
- Al terminar se borraron `node_modules` de los tres paquetes y `.expo/`; el árbol `wt/x3` quedó sin cambios.
