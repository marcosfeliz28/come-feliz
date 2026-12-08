# Ensayo de las migraciones pendientes · 8 de diciembre de 2026

Punto L1-09 de la [decisión final](DECISION-FINAL-PROPUESTAS-2026-12-08.md). Ensayo hecho en una **D1 local** con
datos sintéticos. No se tocó Cloudflare: ni la base remota, ni el Worker, ni los secretos.

## 1. Qué tiene producción

- **Lectura de solo lectura del 7 de diciembre** (`d1_migrations` de la base `come-feliz`, ver
  [DESPLIEGUE-SERVIDOR-2026-12-07.md](DESPLIEGUE-SERVIDOR-2026-12-07.md) §2): **0001 a 0018 aplicadas**, la 0018 el
  24 de noviembre.
- **Pendientes: 0019 a 0024.**
  - 0019 PDF en el chat;
  - 0020 PDF del plan y dos coaches;
  - 0021 versiones del plan;
  - 0022 fotos de la revisión;
  - 0023 catálogo de diciembre, cupo semanal y reserva;
  - 0024 registro de la Central.
- **Discrepancia corregida:** el comentario de `server/wrangler.jsonc` decía que la base tenía «las migraciones 0001
  a 0013 aplicadas». Eso era al crearla el 5 de octubre. Ahora dice lo que mostró la lectura del 7 de diciembre.
- **Volver a comprobarlo el día del despliegue:** `npx wrangler d1 migrations list come-feliz --remote` debe
  listar exactamente 0019 a 0024.

## 2. Cómo se ensayó

Script: [`server/scripts/rehearse-migrations.mjs`](../server/scripts/rehearse-migrations.mjs). Se ejecuta con
`node server/scripts/rehearse-migrations.mjs`.

1. Crea una carpeta temporal con su propio `wrangler.jsonc` y una D1 local
   (`wrangler d1 migrations apply --local --persist-to <temporal>`). Nunca usa `--remote`.
2. Copia las migraciones **de una en una** a la carpeta de migraciones de esa configuración y aplica cada una por
   separado. Así se comprueba cada paso. `migrations apply` por sí solo aplica todas las pendientes de golpe.
3. Después de la 0018 (el estado de producción) inserta filas sintéticas en las tablas que tocan 0019 a 0024:
   - `accounts` 2;
   - `plan_purchases` 2: una de prueba (sandbox) y una reembolsada;
   - `plan_services` 2: un plan con `form_pending` y un reto activo con plantilla y fechas;
   - `plan_intakes` 1;
   - `coach_plans` 2: uno ligado a un servicio y uno viejo borrado, sin servicio;
   - `chat_messages` 3: texto y audio, leídos y sin leer.

   Incluye valores NULL donde las columnas los aceptan.
4. Tras cada migración desde la 0019:
   - cuenta las filas de esas tablas (no deben cambiar);
   - comprueba el esquema que promete la migración.
5. Al final comprueba tres cosas:
   - la 0019 reconstruye `chat_messages` sin perder ids, orden ni marcas de leído;
   - el formulario cifrado sigue igual;
   - `central_audit` rechaza un `UPDATE`.

## 3. Resultado

Ejecutado el 8 de diciembre de 2026 con wrangler 4.144.0. Duró unos 3 minutos. Salida tal cual:

```
Local D1 rehearsal in /tmp/cf-d1-rehearsal-Bcliq3 (wrangler --local, persist-to a temp dir; the remote database is never touched)
applied 0001..0018 (18 files): what production has
seeded synthetic rows: {"accounts":2,"plan_purchases":2,"plan_services":2,"plan_intakes":1,"coach_plans":2,"chat_messages":3}
OK   0019_chat_pdf.sql: rows {"accounts":2,"plan_purchases":2,"plan_services":2,"plan_intakes":1,"coach_plans":2,"chat_messages":3}; schema checks 3/3
OK   0020_plan_pdf_two_coaches.sql: rows {"accounts":2,"plan_purchases":2,"plan_services":2,"plan_intakes":1,"coach_plans":2,"chat_messages":3}; schema checks 2/2
OK   0021_plan_versions.sql: rows {"accounts":2,"plan_purchases":2,"plan_services":2,"plan_intakes":1,"coach_plans":2,"chat_messages":3}; schema checks 3/3
OK   0022_checkin_photos.sql: rows {"accounts":2,"plan_purchases":2,"plan_services":2,"plan_intakes":1,"coach_plans":2,"chat_messages":3}; schema checks 1/1
OK   0023_services_catalog.sql: rows {"accounts":2,"plan_purchases":2,"plan_services":2,"plan_intakes":1,"coach_plans":2,"chat_messages":3}; schema checks 4/4
OK   0024_central_audit.sql: rows {"accounts":2,"plan_purchases":2,"plan_services":2,"plan_intakes":1,"coach_plans":2,"chat_messages":3}; schema checks 2/2
OK   chat_messages kept ids, order and read marks after the rebuild
OK   central_audit refuses UPDATE (trigger central_audit_insert_only)
d1_migrations: 24 rows, 0001_init.sql .. 0024_central_audit.sql
OK: 24 migrations applied in order on a local D1; seeded rows intact after every step from 0019_chat_pdf.sql on.
```

**Conclusión:**
- Las seis migraciones se aplican en orden sobre el esquema de producción.
- Los recuentos antes y después coinciden en cada paso.
- Cada una deja el esquema que promete.
- La única con `DROP TABLE` (0019, `chat_messages`) conserva todas las filas.

Límites del ensayo:
- Es una D1 local (workerd/SQLite), no la base remota.
- Los datos son sintéticos y pocos. Producción tenía 0 filas en esas tablas el 7 de diciembre.

## 4. Orden en producción

1. Respaldo: `npx wrangler d1 export come-feliz --remote --output <archivo>.sql`, y anotar el marcador de Time Travel:
   `npx wrangler d1 time-travel info come-feliz --json` (copiar `bookmark` y la hora UTC).
2. Migraciones: `npx wrangler d1 migrations apply come-feliz --remote`.
   - Aplica 0019 a 0024 en orden, cada una en su transacción.
   - Si una falla, se para ahí y deja aplicadas las anteriores.
3. Comprobación M2 del documento de despliegue (incluye 0023 y 0024).
4. **Solo después**, el Worker (`npx wrangler deploy`). **La 0024 tiene que estar aplicada antes que el Worker**: el
   código nuevo escribe en `central_audit` al cambiar el estado, el coach o la versión de un plan y el cupo semanal.

## 5. Vuelta atrás (escrita antes del despliegue)

Sintaxis comprobada con `wrangler --help` (4.144.0).

| Problema | Qué hacer |
|---|---|
| Falla una migración | **No desplegar el Worker.** Lo aplicado antes sigue siendo compatible con el Worker viejo (solo añade columnas con `DEFAULT` o NULL y tablas nuevas). Si hay que volver al estado previo: Time Travel al marcador del paso 1. |
| Falla el Worker nuevo | Volver al código anterior: `npx wrangler rollback <version-id-anterior> --message "rollback"`. Luego comprobar con `npx wrangler deployments list`. **No toca la base.** El Worker viejo funciona sobre el esquema nuevo. |
| Datos dañados después | Time Travel, sabiendo que rebobina **toda** la base, también lo escrito después del marcador. |

Restaurar con Time Travel:

```bash
npx wrangler d1 time-travel restore come-feliz --bookmark=<BOOKMARK_DEL_PASO_1>
#   o por hora: --timestamp=<RFC3339 o segundos Unix>   (como máximo 30 días atrás)
#   La salida trae un bookmark nuevo para deshacer la restauración: anotarlo.
```

Si se restaura la base a antes de la 0019, el Worker **tiene** que ser el viejo, porque el nuevo no funciona sin
0019 a 0024. Orden: primero `wrangler rollback`, luego `d1 time-travel restore`. El archivo del `d1 export` es el
último recurso: restaurarlo exige vaciar la base.
