# Bloque A · Ataque y seguridad (solo local) · 15 tareas

Base: `claude/correcciones-c51` @ `4b3d01bd` (contiene `db86414c`). Rama: `nemotron/trabajo-c51`. Fecha: 21-dic-2026.
Línea base y su diagnóstico: ver `INDICE.md` § Línea base. Evidencia en bruto: `evidencia/`.
Reparto: Nemotron hizo el primer filtro de D01 y C09 y el borrador del glosario J04. Claude comprobó cada hallazgo en el código.
**Totales del bloque: HECHA 2 · PARCIAL 6 · NO VERIFICADO 7.**

Formato: V1 Ejecutar · V2 Repetir limpio · V3 Contraprueba · V4 Leer el código · V5 Revisión cruzada.

---

### A01 · Repetición (replay) de una petición firmada de la Central — **PARCIAL**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `npx vitest run test/e7-firmas-coach.test.ts test/chat.test.ts` → `Tests 14 passed (14)` |
| V2 | PASA | Segunda corrida desde cero → `Tests 6 passed (6)` (archivo nuevo) |
| V3 | PASA | Se rompió la hora en `server/src/lib/chat.ts:120` (quitando `Math.abs`) → `× hora 10 minutos en el futuro`, `1 failed | 5 passed`. Revertido: `git diff` = 0 líneas |
| V4 | PASA | `server/src/routes/chat.ts:251` rechaza con `coach_replay` una marca ya usada (`acceptCoachTimestamp`); `server/src/lib/chat.ts:120` rechaza la hora desviada en los dos sentidos |
| V5 | PASA | La prueba existente `server/test/chat.test.ts:186-196` ya cubre la repetición (línea 194: segunda petición con el mismo `ts` → `coach_replay`) |

Motivo del PARCIAL: el encargo pide probarlo **contra `wrangler dev` local**. Se probó llamando al manejador dentro de vitest (misma lógica, sin el servidor local). Falta esa corrida.

### A02 · Firmas alteradas (1 byte, cuerpo cambiado, hora vieja y futura) — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | Prueba nueva `server/test/e7-firmas-coach.test.ts`: hora futura (+10 min) → `coach_clock`; un bit de la firma cambiado, firma de otra ruta y marca cambiada tras firmar → 401; sin cabeceras → 401. `6 passed` |
| V2 | PASA | Repetida: `6 passed (6)` |
| V3 | PASA | La misma contraprueba de A01: con la hora rota falla exactamente el caso futuro. Revertido, `git diff` = 0 |
| V4 | PASA | `server/src/lib/chat.ts:118` y `:123` (`coach_unauthorized`), `:120` (`coach_clock`, `Math.abs`) |
| V5 | PASA | `server/test/chat.test.ts:189-191` ya cubre la llave equivocada, el cuerpo cambiado (`tamper`) y la hora vieja; la prueba nueva añade lo que faltaba sin repetirlo |

### A03 · Inyección SQL: todas las consultas D1 con parámetros — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `node docs/nemotron/scripts/e7-evidencia.mjs a03` → `prepare() totales: 262`, `a revisar: 43` (texto armado o variable) |
| V2 | PASA | Segunda corrida: mismo resultado (sha256 `6f1d8e491eca`, `evidencia/verificar.txt`) |
| V3 | PASA | Copia temporal con `db.prepare(\`… WHERE id = ${id}\`)` → el script la marca `INTERPOLA server/src/x.ts:1` |
| V4 | PASA | Se revisaron a mano las 43. Ninguna mete datos del usuario en el SQL: `server/src/lib/backup.ts:69` interpola `table`, que sale de la constante `BACKUP_TABLES` (`:84`); `coachMessages.ts:58` `COLUMNS`, `idempotency.ts:100` `OWNER`, `:56` `GLOBAL_KEY_SQL`, `:282` `failuresSql` son constantes; `planStore.ts:209/358/419/431` solo interpolan listas de `?`; `chat.ts:500` `HIDDEN_STATES`, `:504` `hidden`, `products.ts:32` `FIELDS`, `push.ts:154` `TARGETS_SQL`, `usage.ts:172` `planFileGone` y `planStore.ts:519` `planFiles` son texto fijo; `usage.ts:37/60` `RESERVE_*_SQL` constantes; `chat.ts:533` `copy` constante. Los valores van siempre por `.bind(...)` |
| V5 | PASA | `git grep -o -F '.prepare(' -- server/src | wc -l` = **262**, igual que el script. Ya existe `server/test/injection.test.ts` (pasa en la línea base) |

Resultado: no hay inyección SQL. Las 43 interpolaciones son de constantes del propio código.

### A04 · Validación de entrada en cada ruta (vacío, tipos, 1 MB, JSON roto) — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se escribió el barrido ruta por ruta (hay 17 archivos en `server/src/routes/`). Existe `server/test/validation.test.ts` (pasa en la línea base), pero no se comprobó que cubra cada ruta con los 4 casos.

### A05 · Límites de frecuencia (sin saltarlos con mayúsculas, espacios o cabeceras) — **PARCIAL**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `server/test/limiter.test.ts` pasa en la línea base (`npx vitest run`) |
| V2 | NO VERIFICADO | No se repitió aparte |
| V3 | NO VERIFICADO | Sin contraprueba |
| V4 | PASA | Casos que ya existen: `limiter.test.ts:29` (25 contraseñas → 20×401 y 5×429), `:76` (muchas direcciones), `:100` (IPv6 por /64) |
| V5 | NO VERIFICADO | No hay pruebas de mayúsculas o espacios en la clave del límite |

### A06 · Autorización entre dos cuentas — **PARCIAL**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | En la línea base pasan los 7 archivos que prueban «otra cuenta»: account, budgets, coach-messages, plan-intake, plan-resend, plans y uno más (`grep -l -i "other account\|another user" server/test/*.ts`) |
| V2–V3 | NO VERIFICADO | No se escribieron pruebas nuevas con dos cuentas |
| V4 | PASA | `server/src/lib/planStore.ts:419` filtra por `app_user_id = ?` y `:431` comprueba `app_user_id <> ?` antes de aceptar eventos |
| V5 | NO VERIFICADO | — |

### A07 · Enlaces profundos malformados — **NO VERIFICADO**
V1–V5: NO VERIFICADO (no se escribieron pruebas Jest).
Pista para quien la haga, comprobada con `npm ls`: `expo-router@57.0.24 → query-string@7.1.3 → decode-uri-component@0.2.2`, con un aviso alto de `npm audit` por **denegación de servicio con `%` mal codificado** (ver A11). Merece una prueba con enlaces que traigan `%` roto.

### A08 · Restaurar un respaldo manipulado — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se armó el respaldo manipulado ni la base local de prueba.

### A09 · Pantallas con protección de capturas — **PARCIAL**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `e7-evidencia.mjs a09` → 6 archivos: `src/app/checkin.tsx`, `src/app/export-data.tsx`, `src/app/progress-photos.tsx`, `src/components/ProgressPhotoViewer.tsx`, `src/lib/keyboardFocus.ts`, `src/lib/secureScreen.ts` |
| V2 | PASA | Mismo sha256 `239e48f44d53` |
| V3 | PASA | Una copia con `usePreventScreenCapture()` se detecta |
| V4 | PARCIAL | Se confirmaron los nombres; no se leyó cada pantalla línea por línea |
| V5 | PASA | `git grep -l -i -E 'PreventScreenCapture|FLAG_SECURE|secureScreen'` = 6 |

Falta la segunda mitad: **qué pantallas deberían tenerla**. Candidatas sin revisar: `src/app/chat.tsx`, `src/app/photo.tsx`, `src/app/measurements.tsx` y `src/app/weight.tsx`. Decide Marcos.

### A10 · Secretos en el historial y en todas las ramas — **PARCIAL**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `git grep` con 11 patrones (llaves privadas, `sk_live_`, `AKIA`, `AIza`, `ghp_`, `xox*-`, `re_`, `appl_`, `goog_`, `nvapi-`) en las **108 ramas remotas** → **0 resultados** (`evidencia/a10-secretos.txt`) |
| V2 | NO VERIFICADO | No se repitió |
| V3 | NO VERIFICADO | No se sembró un secreto falso para comprobar el patrón |
| V4 | — | Sin resultados que leer |
| V5 | NO VERIFICADO | — |

Límite: solo se miró la **última versión de cada rama**, no cada commit del historial.

### A11 · Dependencias (`npm audit --omit=dev`) — **PARCIAL**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | App: **23** (11 moderadas, 11 altas, 1 crítica). Servidor: **0**. Central: **0** (`evidencia/a11-audit.txt`) |
| V2 | PASA | Repetido con `--json`: mismos números |
| V3 | NO VERIFICADO | — |
| V4 | PASA | `npm ls`: `zod` (directa) y `expo-router → query-string → decode-uri-component` **llegan al paquete publicado**. `cross-spawn` (crítica), `plist`, `simple-plist`, `xcode`, `node-forge`, `ws` y `source-map-js` vienen de herramientas de compilación (`@expo/cli`) y no van en el paquete JS |
| V5 | PASA | El `npm ci` completo, que incluye las de desarrollo, avisó de 33; la cifra de 23 sin desarrollo es coherente |

No se cambió `package.json` (prohibido por la regla 3).

### A12 · Cabeceras HTTP de privacy, terms y delete-account — **NO VERIFICADO**
V1–V5: NO VERIFICADO. No se levantó `wrangler dev`.

### A13 · El borrado de cuenta borra en todas las tablas — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Existen `server/test/account-delete-atomic.test.ts:27` («deletes the account and all its data together») y `chat.test.ts:198-211`, que pasan en la línea base, pero no se cruzó la lista de tablas que nombran al usuario con lo que borra `deleteAccount`.

### A14 · Tokens y sesiones (caducidad, revocación, reutilización) — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Hay 11 archivos de prueba con «revok/expired» (`session`, `token`, `identity`, `oidc` y otros) que pasan en la línea base; no se revisaron uno por uno.

### A15 · Archivos del chat (`cf-box`) con otra llave, reordenados o truncados — **NO VERIFICADO**
V1–V5: NO VERIFICADO. El servidor no descifra (`server/test/chat.test.ts:31`: «the server never decrypts»); el descifrado vive en la app y no se probó.
