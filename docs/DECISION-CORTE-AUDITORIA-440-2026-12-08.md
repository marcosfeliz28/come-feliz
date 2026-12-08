# Decisión del corte parcial de la auditoría 440 · 8-dic-2026

**Qué es:** el contraste de lo que dijeron Gemini y DeepSeek contra el **código actual**, no contra los paquetes que ellos vieron. Cada punto queda en una sola clase.

**Código comprobado:** candidata-20, rama `wt/cand11`, cabeza `fac223a5`. Solo se leyó; no se cambió nada. La candidata-18 auditada (`65185ba7`) es antecesora directa, con 64 commits en medio. Por eso las líneas citadas por los modelos ya no coinciden: aquí se citan las de `fac223a5`.

**Fuentes:**
- [Revisión DeepSeek de 138 respuestas](https://github.com/marcosfeliz28/come-feliz/blob/0afdc57f9d49215ea552a6aec435ac6997e69dee/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-REVISION-138.md) (commit `0afdc57f`).
- [Segunda revisión de Gemini, 220 filas](https://github.com/marcosfeliz28/come-feliz/blob/fbf7fbb957461503590f8d3128da257dea0d14db/docs/entregas-dot/AUDITORIA-440-2026-12-08/GEMINI-SEGUNDA-REVISION.md) (`fbf7fbb9`), con los 21 bloques originales B01–B21 (`7b6ea2b8`).
- [Cotejo por ID](https://github.com/marcosfeliz28/come-feliz/blob/0f2fbf489684ca077b6d726107e580a0618380f3/docs/entregas-dot/AUDITORIA-440-2026-12-08/COTEJO-PARCIAL-GEMINI-DEEPSEEK.md) (`0f2fbf48`).
- `docs/paquete-codigo/AUDITORIA-440-CONTEXTO.md`.
- QA49 de la PC (candidata-17, `9dc2190d:docs/QA_ENCARGO_49.md`).

**Este corte no espera a DeepSeek.** Faltan **82 respuestas de DeepSeek** (D4 a medias, D5–D7, CF-06–08). Cuando lleguen, se contrastan con el mismo método y solo se anota lo que cambie.

## Resumen

| Clase | Puntos |
|---|---:|
| **CONFIRMADO** (defecto real hoy) | **0** |
| YA ARREGLADO | 0 |
| FALSO (el código contradice la afirmación) | 24 |
| CONTROL PENDIENTE (dispositivo, tienda o servidor real) | 40 |
| NO VERIFICABLE desde el código | 8 |
| **Total** | **72** |

**De dónde salen los 72 puntos:**
- **Los 61 P0/P1 de Gemini** (2 P0 y 59 P1).
- **Los 34 P1 de DeepSeek.** Se solapan con los de Gemini en todo salvo 5 IDs: 133, 146, CF-01, CF-02 y CF-04. Juntos dan 66 IDs únicos.
- **6 filas P2/P3** donde un modelo afirma un fallo concreto en el código: 007, 009, 012, 040, 069 y 119.

Sale con un script sobre las filas originales y ningún ID se repite.

**Regla para las P2/P3:** se incluye una fila solo si afirma un fallo o un hueco concreto en código que existe. Quedan fuera las opiniones de mantenimiento: 003, 008, 014 y 016 (pantallas largas, constantes dentro de los componentes). También quedan fuera las de «no se ve en el fragmento».

Se revisaron también las P2/P3 de DeepSeek. Dos afirmaciones concretas caen dentro de IDs que ya están en la lista y no suman puntos:
- **DeepSeek 025:** «`allowBackup` desactivado solo en la QA». En producción, la copia de Android tiene reglas explícitas: solo el diario, cifrado de extremo a extremo, y fotos solo de teléfono a teléfono (`plugins/withBackupRules.js:1-60`). Falso.
- **DeepSeek 009:** «server y coach-app fuera del lint y del typecheck». Cada uno tiene su propio `typecheck` (`server/package.json:9`, `coach-app/package.json:11`) y la CI está en `.github/workflows/pruebas.yml`. Falso.

**Conclusión:** ninguna afirmación de los modelos es un defecto del código actual que se pueda reproducir.
- Casi todas las filas altas dicen «no figura en el fragmento». En la candidata, el módulo existe y hace lo que se echaba en falta.
- Las demás son puertas de salida que el código no puede cerrar: compras en sandbox, binario firmado, Time Travel de D1, alertas y pruebas en el teléfono.
- Ambos modelos ya declaraban **0 errores confirmados**. Este contraste lo sostiene.

**Ejecutado en `fac223a5` para esta decisión** (con `CI=true`, sin escribir en el árbol; `git status` sigue limpio):
- **App:** jest, **370/370 suites y 4243 pruebas pasan** (2 omitidas).
- **Servidor:** vitest, **68/68 archivos y 1064 pruebas pasan**.
  - En una primera pasada, `central-smoke.test.ts` se quedó sin tiempo en su `beforeAll` (10 s). Coincidió con otra ejecución que se estaba parando.
  - Solo pasa. En la segunda pasada completa también pasa.
  - No se trata como defecto.
- **Tipos y lint:** `tsc --noEmit` sin errores. `expo lint`: 0 errores y 1 aviso `import/first` en `src/components/__tests__/macrosLockNoStore.test.ts`.
- **Comprobaciones de tienda:** `node scripts/check-qa-config.cjs` termina bien. `node scripts/verify-store-bundle.mjs` también: exporta el bundle Android de tienda y no encuentra marcas de RepDB, textos de vista previa ni fotos sin derechos (1424 archivos). El propio script avisa de que no sustituye revisar a mano el AAB firmado.
- **Dependencias** (`npm audit --omit=dev`): servidor 0 avisos, Central 0, app 24. Se tratan en «Observaciones laterales».
- **YA ARREGLADO = 0:** se comparó cada archivo citado entre `65185ba7` y `fac223a5`. Los cambios en `progress.tsx`, `ProfileForm.tsx`, `supplement.tsx`, `validate.ts`, `purchases.ts`, `notifications.ts` y `startup.ts` son de L3 (metas por día, subtítulos, aviso de fin de plan, retirar el canje). Los controles que contradicen a los modelos ya estaban en la candidata-18.

## CONFIRMADO

**Ninguno.** No hay tabla de arreglos que abrir por esta auditoría.

Las «Observaciones laterales» del final recogen lo único con posible acción. Ninguna es un fallo demostrado.

## CONTROL PENDIENTE (40)

Cada control lleva qué prueba es, quién la hace y qué cuenta como éxito. Los lotes L1-xx son los de `docs/DECISION-FINAL-PROPUESTAS-2026-12-08.md`: la prueba se suma al lote y no se abre un ticket nuevo.

### A. La PC en el ZTE (12)

Base: la QA49 pasó con la candidata-17. Los encargos 50–54 de `docs/ENCARGO_PC.md` ya piden la mayor parte con la candidata-18, 19 o 20, pero aún no hay informe `QA_ENCARGO_50` o posterior en el remoto. **No se abre un encargo nuevo:** estos controles se cumplen con esos encargos, y lo que falta se añade al 54 (candidata-20).

| IDs | Prueba exacta | Éxito |
|---|---|---|
| 055, 059, 064 | Ya pedido en los encargos 51 y 54.5. Repetir los pasos de teclado del encargo 48/49 (`kb.sh`) en la candidata-20: anotar serie, peso y comida, con letra Normal y Muy grande, en español e inglés. Base de código: `src/components/ui.tsx` (`Screen` con `keyboardReveal`). | El campo enfocado y su botón quedan por encima del teclado en todos los casos. |
| 082, 083, 089 (L1-03) | Ya pedido en los encargos 50.10 y 51 (memoria cada 15 min durante 5 h). Hay que hacerlo en la candidata-20, sin reiniciar y con Chrome, YouTube y Maps abiertos. Mitigación en el código: `plugins/withLowMemoryRelief.js:35-46` (`onTrimMemory`/`onLowMemory`) y `src/components/ScreenImage.tsx:11-12`. | Ningún `am_kill` y PSS estable. Referencia de la C17: 294–353 MB. |
| 081 | **Nuevo; se añade al 54.** Arranque en frío medido: `am start -W` 5 veces tras `force-stop`. | Anotar la mediana. Hoy no hay ningún número de la candidata-20. |
| 113 | El encargo 53.3 cubre la entrega. **Se añade al 54** el cambio de zona horaria. Notificaciones reales: recordatorio a 2 min, permiso denegado y luego concedido, y cambio de zona horaria del teléfono con un recordatorio pendiente. Se planifican con disparadores de fecha (`src/lib/notifications.ts:306`) y se replanifican al volver al frente (`src/lib/startup.ts:106-118`). | Llega a la hora local correcta después del cambio de zona. |
| 173 | Ya pedido en los encargos 50.1 y 52 (B, C y D). Ejecutar los 9 flujos de `.maestro/` (`1-inicio-hoy.yaml` … `9-lo-comi.yaml`) en la candidata-20 y adjuntar el resultado por flujo. | Cada flujo dice PASA o FALLA, no «hay flujos». |
| 188 (L1-11) | `npm run verify:store` ya pasa en `fac223a5` sobre el bundle exportado (ver arriba). Falta lo que el script no hace: compilar el AAB `production` firmado y revisarlo a mano según `docs/PAQUETE_TIENDA.md`, con RepDB fuera (`metro.store-stubs.js`). | El AAB firmado coincide con lo que el script comprobó en el bundle. |
| 088, 164 | **Después del despliegue del servidor.** Con un APK `preview`, que sí tiene URL de servidor (la QA no la tiene, `eas.json` → `qa`), probar «Borrar todos mis datos» sin internet y luego con red. El borrado queda en cola fuera de la base y se reintenta al volver al frente, con pausa creciente y como mucho 30 días (`src/lib/pendingServerDelete.ts:93-136`, `src/lib/deleteAllData.ts:60-67`). | El primer intento falla sin bloquear el borrado local. El reintento devuelve `deleted` y la bandera desaparece. |

### B. Marcos (25)

Necesitan sus cuentas, un iPhone o una persona con el teléfono.

| IDs | Prueba exacta | Éxito |
|---|---|---|
| 067 (L1-02) | TalkBack con gestos reales en el ZTE: barra «5 + Más», menú Más y anotar comida. La QA49 lo dejó PENDIENTE porque necesita a una persona. | Se llega y se activa cada destino solo con gestos. Las etiquetas se leen bien. |
| 038, 186 (L1-10) | Primero, `npx wrangler d1 time-travel info come-feliz` para confirmar que la base tiene Time Travel y su ventana: 7 días en el plan gratis y 30 en el de pago. La base se creó el 5-oct-2026, así que no es alfa (`server/wrangler.jsonc:17-27`). Después, ensayar Time Travel **en una base aparte**, nunca en producción:
1. `wrangler d1 create come-feliz-ensayo`.
2. Aplicar las migraciones 0001–0024 e insertar filas sintéticas.
3. Anotar el `bookmark` con `d1 time-travel info come-feliz-ensayo --json`.
4. Escribir más filas.
5. `d1 time-travel restore come-feliz-ensayo --bookmark=<bookmark>` y comprobar que solo quedan las filas del principio.

Para producción, el paso a paso ya está en `docs/DESPLIEGUE-SERVIDOR-2026-12-07.md` (B1 export, B2 marcador, sección Rollback). | Ventana anotada y restauración ensayada en la base de ensayo. La premisa «no hay respaldo» es falsa, porque Time Travel es administrado, pero nadie lo ha ensayado aún. |
| 098, 118, 185 (L2-20) | Activar en Cloudflare una notificación por errores del Worker y fallos de los cron, con destinatario y umbral. El código ya hace que la tarea programada falle de forma visible (`server/src/lib/maintenance.ts:14-30`, `server/src/index.ts:228-231`) y la observabilidad está encendida (`server/wrangler.jsonc:8`). Lo que falta es quién recibe el aviso, y eso no está en el código. | Un fallo forzado en un entorno de prueba hace llegar el aviso. |
| 024 | `npx wrangler secret list` (solo nombres) y la lista de variables EAS por entorno, redactadas. Confirmar que existen `TOKEN_SECRET`, `ANTHROPIC_API_KEY`, `REVENUECAT_SECRET_KEY` y `REVENUECAT_WEBHOOK_SECRET` (`server/wrangler.jsonc`, comentario de secretos). | Lista de nombres sin valores. |
| 181 | Decidir si se acepta que `development`, `preview` y `production` usen el mismo Worker y la misma D1 (`eas.json:12,22,55`; un solo `database_id` en `server/wrangler.jsonc:25`). Hoy no hay usuarios. Cuando los haya, los APK `preview` de prueba escribirán en la base real. Las compras sandbox ya se marcan aparte (`server/src/lib/planCapacity.ts:68`). | Decisión escrita antes de abrir ventas. No es un defecto hoy. |
| 128, 136, 149, 141, 142, 143, 144, 145, 146, CF-18 (L1-08) | Con las cuentas de tienda y `plansStore` encendido solo en un build interno (hoy `false`, `src/config.ts:181`), en sandbox de Apple y Google: compra, compra repetida, restauración en otro teléfono, reembolso y caducidad. El servidor no se fía del cuerpo del webhook: vuelve a leer RevenueCat, es idempotente por id de evento y reaplica si RevenueCat falla (`server/src/routes/webhooks.ts:14-21,55-85`). La reserva de cupo es atómica (`server/src/lib/planCapacity.ts:89-111`). El acceso se calcula con servicios firmados ed25519 (`src/lib/planSync.ts:115-128`). | Cada evento deja el acceso y el servicio esperados, sin doble alta. El reembolso quita el acceso. 136 y 149 son puertas comerciales: no se reabren precios. |
| 161, CF-20 | En un iPhone (TestFlight): abrir la pantalla de diagnóstico y comprobar que la exclusión de iCloud marcó la base y las carpetas `progreso`, `por-anotar` y `respaldos` (`src/lib/backupExclusionNative.ts:14-27`, `src/lib/backupExclusion.ts:10`). El texto legal existe (`server/src/pages/legal.ts`). Se comprobó una retención: los reportes de la foto con IA duran 180 días (`legal.ts:68,104` = `server/src/lib/usage.ts:104`). El resto del texto no se contrastó. | `marked` incluye todas las rutas y `failed` está vacío. |
| 162, 168, 169 (L1-11) | Comparar el binario firmado (manifiesto y `PrivacyInfo`) con las fichas de App Store y Google Play y con AdMob. ATT ya está decidido (DM-08 = A): no se reabre. | Las declaraciones coinciden con los SDK presentes en el binario. |
| 177 | Matriz de dispositivos: al menos un iPhone y un Android distinto del ZTE, en un tamaño pequeño y uno grande. | Una prueba de humo por dispositivo con su resultado. |
| 180 (P0) | Es la puerta de publicación, no una avería. Se cierra cuando estén cerrados los controles de A y B que tocan tiendas (L1-08, L1-11) y la candidata-20 en el ZTE. | Lista firmada por candidata y SHA. |

### C. Tras el despliegue del servidor (3)

Las ejecuta Marcos con `docs/DESPLIEGUE-SERVIDOR-2026-12-07.md` (en la candidata).

| IDs | Prueba exacta | Éxito |
|---|---|---|
| 036, 037, 183 (L1-09) | Antes de aplicar 0019–0024 en producción (hoy tiene 0001–0018, `server/wrangler.jsonc:20-22`), anotar el marcador de Time Travel (paso B2 del documento). Aplicar las migraciones, desplegar el Worker y leer `d1 migrations list`. La reversión es Time Travel al marcador, no migraciones «down»; está escrita en ese documento. La parte del teléfono de 036 es FALSA: todas las escrituras pasan por la cola única o por una transacción exclusiva (`src/db/repo.ts:18-20`, `src/db/index.ts:43-62`, `src/db/planRepo.ts`, `src/lib/backup.ts`). | Migraciones 0001–0024 aplicadas, marcador anotado y Worker respondiendo. |

## FALSO (24)

El código contradice la afirmación, o su premisa es una decisión fija del propietario.

| IDs | Por qué es falso (código actual) |
|---|---|
| 007, 009 | El peso y su gráfica son gratis en cualquier rango. Con las gráficas de comida bloqueadas, se leen solo los pesos y se dibuja su tarjeta (`src/app/(tabs)/progress.tsx:61-63,107-110,181-182,233-236`). La QA49 lo confirmó en el teléfono. 009 era una «deuda posible», no un fallo. |
| 012 | `expo lint` no da avisos de importaciones sin usar en `src/app`: solo hay un aviso de orden en un archivo de prueba. |
| 021, 026 | Las sesiones están firmadas, duran 1 h y admiten como mucho ±5 min de desfase. Hay límites por IP y por dispositivo. Un dispositivo quitado de la cuenta pierde el acceso en la siguiente petición (`server/src/lib/session.ts:20-33,111-134`). |
| 022, 025, 029 | Que las dos coaches compartan la llave es una decisión fija (DM-01). Las rutas del cliente filtran por el propietario de la sesión (`server/src/routes/plans.ts:132,227,244,257,287`, `getService(env.DB, caller.appUserId, id)`; `server/src/routes/intake.ts:82,87`). El chat del cliente usa el `appUserId` de la sesión y rechaza ids de otro (`server/src/routes/chat.ts:138-145,362-364,384-387,418-419`). Las rutas de la Central van firmadas con la llave de la Central (`server/src/routes/chat.ts:239`). |
| 023 | Consultas parametrizadas con `bind` en servidor y teléfono. Se revisó cada SQL armado con plantilla:
- `src/lib/deleteAllData.ts:114` usa nombres de la propia base, entrecomillados.
- `src/lib/backup.ts:315,323` usa la lista fija `TABLES` y columnas del esquema, nunca del archivo (comentario en `:320`).
- `backup.ts:244-247` usa columnas fijas.
- `server/src/routes/chat.ts:489,495`, `server/src/lib/idempotency.ts:300-350`, `server/src/lib/planStore.ts:358,419,431` y `server/src/lib/usage.ts:177-178` solo insertan constantes o marcadores `?`.

No hay entrada del usuario dentro del texto SQL. |
| 027 | Hay límites por cuenta y hora (`server/src/routes/plans.ts:70-78`), por IP (`server/src/routes/account.ts:75`), en el análisis de fotos, el chat (`server/src/routes/chat.ts:358,380,424`), la toma de datos y el acceso de administración. Las rutas de la Central exigen su firma y el webhook su secreto. Excepción menor: `POST /v1/code-status` (`server/src/routes/coach.ts`, legado de códigos) no tiene límite propio, pero solo verifica una firma HMAC y no revela datos. |
| 028 | Sí hay lockfiles (`package-lock.json`, `server/package-lock.json` y `coach-app/package-lock.json`). Los avisos de dependencias van en «Observaciones laterales». |
| 035 | Riesgo documentado y compensado, no un defecto. En nativo la cascada no se usa: el borrado es explícito, la copia se rechaza si hay huérfanos y el arranque limpia (`src/db/integrity.ts:4-26`, `src/db/index.ts:18-20`). |
| 042 | Los validadores que el modelo echaba en falta existen: `validateAnalyzeBody` (`server/src/lib/validation.ts:45`), cuerpo con tope y JSON estricto (`server/src/lib/http.ts:75-135`) y formato de `serviceId` (`server/src/routes/plans.ts:138-140`). Se revisaron las rutas citadas, no todas una por una. |
| 047 | La reserva de cupo y su inserción son una sola sentencia atómica (`server/src/lib/planCapacity.ts:89-111`). El flujo completo con tiendas queda en el control L1-08. |
| 069 | La barra «5 + Más» es una decisión fija: no se cambia. |
| 104, 107, CF-19 | `server/src/ai/sanitize.ts`, `server/src/ai/prompt.ts`, `server/src/lib/redLines.ts` y `server/src/lib/assistant.ts` existen (`redactPersonal` en `assistant.ts:107`, `redLine` en `redLines.ts:25`, `isInconsistent`/`cleanString` en `sanitize.ts:55,64`) y tienen pruebas de inyección y saneamiento que pasan (vitest de arriba). No es garantía clínica ni se presenta como tal. |
| 108 | La idempotencia y los créditos existen y están probados (`server/src/lib/idempotency.ts:52-169`, `server/src/lib/credits.ts`, reconciliación cada 10 min en `server/src/lib/maintenance.ts:12-21`). |
| 166 | La edad no depende solo del año de nacimiento. Los perfiles nuevos tienen además una casilla obligatoria «Tengo 18 años o más» (`src/components/ProfileForm.tsx:107-108,125,325-343`), aparte del año (`src/lib/validate.ts:42,51`). |
| 174 | Las pruebas de bordes negativos existen y pasan: jest 4243 y vitest 1064 en `fac223a5`. |
| 187 | Que el perfil `qa` deje vacías las URL y las claves es intencional: es la QA aislada, sin servidor ni compras, y la vigila `npm run verify:qa-config` (`eas.json:29-50`). |
| CF-08 | Hay pisos de calorías (`src/lib/nutrition.ts:19,81-88`), bloqueo del déficit con IMC < 18,5 (`:44,55`) y topes de proteína (`:123,125`). Es un control del producto, no un hueco. |
| CF-09 | «Lo tomo» está bloqueado para las sustancias de riesgo en la vista y en el mutador (`src/app/supplement.tsx:110-120,475,504`; `src/lib/supplementsTaking.ts:27-32,76-79`). |

## NO VERIFICABLE desde el código (8)

| IDs | Motivo |
|---|---|
| 030 | Una evaluación OWASP, MASVS o API Top 10 completa no sale de una lectura estática. Los controles concretos citados arriba sí existen. |
| 040 | El coste de guardar binarios en D1 depende del uso real. La retención existe (`server/src/lib/usage.ts:80-166`). |
| 106 | Hay consentimiento versionado y redacción de datos (`src/lib/aiConsent.ts:12-35`, `server/src/lib/assistant.ts:95-108`). Qué llega de verdad al proveedor y cuánto se retiene allí no se ve en el código. |
| 119 | `refreshAccessServices` (`src/lib/accessServices.ts:10-20`) se llama al volver al frente y al cambiar de cuenta sin número de orden. En teoría, una lectura vieja podría escribir después de una nueva. La lectura es local (milisegundos) y no hay escenario reproducible. Mientras `plansStore` sea `false` no hay servicios comprados. Opcional, S: un contador de generación. |
| 133 | Disposición a pagar: es investigación comercial, no técnica. No se reabren precios. |
| CF-01, CF-02, CF-04 | Que las calorías y macros del catálogo, y el paso de crudo a cocido, sean exactos depende de los datos, no del código. El escalado está en `src/app/food.tsx:155` (`nutrientsForGrams`). Si se quiere comprobar, Marcos o Dot cotejan una muestra de 20 alimentos con su fuente. |

## Observaciones laterales (no son defectos demostrados)

1. **Dependencias de la app** (`npm audit --omit=dev`, 24 avisos).
   - Casi todos son de herramientas de compilación que no van en el binario: `@expo/cli`, `cross-spawn` (solo en Windows), `node-forge`, `ws`, `source-map-js`, `zod`.
   - La única cadena que va en la app es `expo-router@57.0.24` → `query-string@7.1.3` → `decode-uri-component@0.2.2` (GHSA-vcc3-ghjq-m6fr y GHSA-qr28-fpjm-wq7f). Es una denegación de servicio con una URL mal codificada y no se ha demostrado explotación.
   - El arreglo es `expo-router` 58, o sea el SDK 58, un salto mayor. **Decisión:** no forzar un `override` ahora y revisarlo al subir de SDK. Servidor y Central: 0 avisos.
2. **Prueba con tiempo justo:** `server/test/central-smoke.test.ts` tiene un `beforeAll` de 10 s que se agotó una vez con la máquina cargada. Si se repite en CI, subir su `hookTimeout` (S).
3. **Aviso de lint** `import/first` en `src/components/__tests__/macrosLockNoStore.test.ts` (S, sin efecto en la app).

## Qué no cambia esta decisión

- No se reabren decisiones fijas: DM-01, DM-08, precios, «5 + Más», ni que el peso sea gratis.
- No activa cobros ni autoriza publicar.
- Las líneas citadas son las de `fac223a5`. Si se audita otra candidata, hay que releerlas.
