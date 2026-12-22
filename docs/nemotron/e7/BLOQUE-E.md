# Bloque E · Datos y respaldo · 10 tareas

Base `4b3d01bd`, rama `nemotron/trabajo-c51`, 21-dic-2026.
**Totales del bloque: HECHA 1 · PARCIAL 1 · NO VERIFICADO 8.**

### E01 · Migraciones frente a `BACKUP_TABLES` y `backup-tables.test.ts` — **HECHA**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | `cd server && npx vitest run test/backup-tables.test.ts` → `Tests 2 passed (2)` |
| V2 | PASA | Segunda corrida → `2 passed (2)` |
| V3 | PASA | Borrada la línea `"accounts",` de `server/src/lib/backup.ts:28` → `× todas las tablas de migraciones están en BACKUP_TABLES o en EXCLUIDAS`, `1 failed`. Revertido, `git diff` = 0 |
| V4 | PASA | `server/src/lib/backup.ts:27-50` (22 tablas), `server/test/backup-tables.test.ts:6-39` (`EXCLUIDAS`, 20 con motivo), `:77` y `:92` (las dos reglas) |
| V5 | PASA | Conteo independiente con node sobre `server/migrations/*.sql`: 43 `CREATE TABLE`; todas están en `BACKUP_TABLES` o en `EXCLUIDAS`. La única que el conteo no encontró, `ai_requests_v6`, se renombra a `ai_requests` en `0006_attempts.sql:53` y está excluida |

Resultado: al día.

### E02 · Restaurar un respaldo en una base vacía y comparar fila por fila — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### E03 · Migraciones SQLite locales de la v1 a la última — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### E04 · Datos huérfanos — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### E05 · `EXPLAIN QUERY PLAN` del diario — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### E06 · Retención con 2 años simulados — **NO VERIFICADO**
V1–V5: NO VERIFICADO. Relacionado: la prueba existente `server/test/chat.test.ts:198` comprueba textos guardados 1 año y audios 90 días.

### E07 · «Exportar mis datos»: todo lo de la persona y nada de otra — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### E08 · Pesos en kg y alturas en cm en la base — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### E09 · Registros cerca de medianoche en el día correcto — **NO VERIFICADO**
V1–V5: NO VERIFICADO.

### E10 · Qué tablas nuevas entran al respaldo y por qué — **PARCIAL (propuesta)**
| V | Resultado | Evidencia |
|---|---|---|
| V1 | PASA | Estado real: `coach_messages` **ya está** en `BACKUP_TABLES` (`server/src/lib/backup.ts`). `chat_files` y `chat_file_parts` están excluidas **a propósito** por volumen (`backup-tables.test.ts:34-38`, decisión del 20-dic: hasta ~50 MB por cliente; el PDF se regenera desde `coach_plan_versions`, que sí se respalda) |
| V2 | NO VERIFICADO | — |
| V3 | NO VERIFICADO | — |
| V4 | PASA | Pendientes marcadas «revisar» en la propia prueba: `codes` (`:30`) y `code_devices` (`:31`) |
| V5 | NO VERIFICADO | No se confirmó si `access.ts` necesita `codes` para el nivel antiguo |

Propuesta, para que decida Marcos: incluir `codes` y `code_devices`. Motivo: el canje se retiró el 8-dic, pero «los meses de coach ya canjeados siguen contando» (comentario en `src/config.ts`, junto a `FEATURES`). Si esa vigencia sale de `codes`, perder la tabla quitaría el acceso a quien ya canjeó. Esto **no está verificado** (V5).
