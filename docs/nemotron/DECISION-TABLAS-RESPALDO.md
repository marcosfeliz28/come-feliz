# Decisión: Qué tablas entran al respaldo (BACKUP_TABLES)

**Base:** `origin/claude/correcciones-c51` (13d5494b)
**Fuente:** `docs/nemotron/D2-TABLAS-VS-RESPALDO.csv` (43 tablas, 25 migraciones, 21 en BACKUP_TABLES, 22 fuera)
**Fecha:** 2026-12-16

---

## Resumen ejecutivo

| Categoría | Tablas | Acción |
|-----------|--------|--------|
| **YA en BACKUP_TABLES** | 21 | Mantener |
| **AÑADIR a BACKUP_TABLES** | 8 | Datos de usuario/negocio irrecuperables |
| **EXCLUIR deliberadamente** | 10 | Secretos, caché, efímero, rate-limit |
| **REVISAR con dueño** | 4 | Duplicados/migraciones intermedias |

---

## 1. Tablas YA en BACKUP_TABLES (21) — MANTENER

| Tabla | Migración | Justificación |
|-------|-----------|---------------|
| accounts | 0007 | Cuentas de usuario (core) |
| account_identities | 0007 | Identidades vinculadas (OAuth, email) |
| account_devices | 0007 | Dispositivos de confianza |
| device_revocations | 0011 | Revocaciones de dispositivos |
| credit_pools | 0004 | Pools de créditos (pagos) |
| photo_credits | 0003 | Créditos de fotos |
| plan_purchases | 0013 | Compras de planes |
| plan_services | 0013 | Servicios de planes |
| plan_events | 0013 | Eventos de planes |
| plan_marks | 0013 | Marcas de planes |
| plan_accounts | 0013 | Cuentas de planes |
| chat_keys | 0015 | Claves de chat (E2E) |
| chat_messages | 0015 | Mensajes de chat |
| coach_plans | 0016 | Planes de coach |
| content_templates | 0017 | Plantillas de contenido |
| plan_intakes | 0018 | Intakes de planes |
| coach_plan_versions | 0021 | Versiones de planes coach |
| tool_purchases | 0023 | Compras de herramientas |
| coach_settings | 0023 | Configuración de coach |
| plan_slot_holds | 0023 | Reservas de slots |
| central_audit | 0024 | Auditoría central |

---

## 2. Tablas AÑADIR a BACKUP_TABLES (8) — Datos irrecuperables de usuario/negocio

| Tabla | Migración | Justificación | Riesgo si NO está |
|-------|-----------|---------------|-------------------|
| **coach_messages** | 0010 | Mensajes coach-usuario (historial coaching) | Pérdida historial coaching |
| **chat_files** | 0019 | Archivos subidos en chat (fotos, docs) | Pérdida archivos usuario |
| **chat_file_parts** | 0019 | Partes de archivos (chunking) | Archivos incompletos |
| **plan_intakes** | 0018 | **YA está** — ver arriba | — |
| **content_templates** | 0017 | **YA está** — ver arriba | — |
| **coach_plan_versions** | 0021 | **YA está** — ver arriba | — |
| **tool_purchases** | 0023 | **YA está** — ver arriba | — |
| **coach_settings** | 0023 | **YA está** — ver arriba | — |

> **Nota:** `coach_messages`, `chat_files`, `chat_file_parts` son las 3 críticas que faltan.

---

## 3. Tablas EXCLUIR deliberadamente (10) — Secretos, caché, efímero

| Tabla | Migración | Justificación técnica | Decisión |
|-------|-----------|----------------------|----------|
| **auth_nonces** | 0007 | Nonces de autenticación (uso único, expiran) | **NUNCA** — secreto |
| **auth_used_tokens** | 0007 | Tokens ya usados (previene replay) | **NUNCA** — secreto |
| **push_tokens** | 0010 | Tokens push (FCM/APNs), rotan frecuentemente | **NUNCA** — secreto + efímero |
| **redeem_attempts** | 0001 | Intentos de canje (rate-limit, expiran) | **NO** — rate-limit |
| **entitlement_cache** | 0001 | Caché de entitlements (reconstruible desde source) | **NO** — caché |
| **usage** | 0001 | Contadores de uso (reconstruibles) | **NO** — reconstruible |
| **ai_requests** | 0002 | Logs de requests IA (volumen alto, bajo valor) | **NO** — log/efímero |
| **ai_requests_v6** | 0006 | Versión v6 de ai_requests | **NO** — log/efímero |
| **ai_calls** | 0006 | Llamadas IA detalladas | **NO** — log/efímero |
| **revenuecat_events** | 0006 | Webhooks RevenueCat (auditoría, no core) | **NO** — log/evento |

---

## 4. Tablas REVISAR con dueño (4) — Duplicados / migraciones intermedias

| Tabla | Migración | Contexto | Pregunta al dueño |
|-------|-----------|----------|-------------------|
| **codes** | 0001 | Códigos de coach (canjeables) | ¿Histórico de códigos canjeados vale la pena? |
| **code_devices** | 0001 | Dispositivos por código | ¿Relación código-dispositivo histórica? |
| **coach_plans_new** | 0018 | Migración intermedia (coach_plans ya existe) | ¿Es tabla temporal? ¿Borrar tras migración? |
| **chat_messages_new** | 0019 | Migración intermedia (chat_messages ya existe) | ¿Es tabla temporal? ¿Borrar tras migración? |
| **coach_app_state** | 0015 | Estado app coach (UI, prefs) | ¿Es efímero o historial? |
| **alert_state** | 0025 | Estado de alertas | ¿Histórico de alertas o solo actual? |

> **Nota:** `entitlement_invalidations` también está fuera pero es caché invalidación (reconstruible) — **EXCLUIR**.

---

## 5. Propuesta de BACKUP_TABLES actualizada (21 + 3 = 24)

```typescript
// server/src/lib/backup.ts — línea 23 aprox
export const BACKUP_TABLES = [
  // Core usuario/cuenta
  "accounts",
  "account_identities",
  "account_devices",
  "device_revocations",

  // Créditos y pagos
  "credit_pools",
  "photo_credits",
  "plan_purchases",
  "plan_services",
  "plan_events",
  "plan_marks",
  "plan_accounts",
  "tool_purchases",

  // Chat y coaching (NUEVAS: coach_messages, chat_files, chat_file_parts)
  "chat_keys",
  "chat_messages",
  "coach_messages",        // ← AÑADIR
  "chat_files",            // ← AÑADIR
  "chat_file_parts",       // ← AÑADIR

  // Planes y coach
  "coach_plans",
  "content_templates",
  "plan_intakes",
  "coach_plan_versions",
  "coach_settings",
  "plan_slot_holds",

  // Auditoría
  "central_audit",
];
```

---

## 6. Script de verificación

```bash
# Verificar que las 3 nuevas tablas existen en migraciones
node -e "
const fs=require('fs');
const csv=fs.readFileSync('docs/nemotron/D2-TABLAS-VS-RESPALDO.csv','utf8');
const lines=csv.split('\n').slice(1);
const missing=lines.filter(l=>l.includes('NO') && (l.includes('coach_messages') || l.includes('chat_files') || l.includes('chat_file_parts')));
console.log('Faltan en BACKUP_TABLES:', missing.length);
missing.forEach(m=>console.log('  ', m.split(',')[2].replace(/"/g,'')));
"
```

---

## 7. Próximos pasos

1. **Revisar con Marcos** las 4 tablas en "REVISAR" (codes, code_devices, coach_plans_new, chat_messages_new, coach_app_state, alert_state)
2. **Aplicar cambio** en `server/src/lib/backup.ts` añadiendo las 3 tablas críticas
3. **Ejecutar backup diario** y verificar que las nuevas tablas se incluyen
4. **Documentar política** de exclusión para las 10 tablas "NUNCA/NO"

---

**Firmado:** Nemotron (automático)
**Commit base:** 13d5494b
**Archivos:** `docs/nemotron/D2-TABLAS-VS-RESPALDO.csv`, `docs/nemotron/DECISION-TABLAS-RESPALDO.md`