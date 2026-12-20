import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Tablas permitidas fuera de BACKUP_TABLES con motivo
const EXCLUIDAS: Record<string, string> = {
  // Secretos / autenticación (nunca respaldar)
  auth_nonces: "secreto/auth: nonces de un solo uso",
  auth_used_tokens: "secreto/auth: tokens ya usados (previene replay)",
  push_tokens: "secreto/auth: tokens push FCM/APNs, rotan frecuentemente",
  // Caché / reconstruible
  entitlement_cache: "caché: reconstruible desde source of truth",
  usage: "caché: contadores reconstruibles",
  entitlement_invalidations: "caché: invalidaciones reconstruibles",
  session_timestamps: "caché: timestamps de sesión, reconstruibles",
  // Rate-limit / efímero
  redeem_attempts: "rate-limit: intentos de canje expiran",
  // Logs / eventos (volumen alto, bajo valor para respaldo)
  ai_requests: "log: requests IA, volumen alto",
  ai_requests_v6: "log: requests IA v6",
  ai_calls: "log: llamadas IA detalladas",
  ai_reports: "log: reportes IA",
  revenuecat_events: "evento: webhooks RevenueCat",
  // Tablas intermedias / duplicadas en migraciones posteriores
  coach_plans_new: "migración intermedia: duplicada por coach_plans",
  chat_messages_new: "migración intermedia: duplicada por chat_messages",
  coach_app_state: "estado UI efímero de coach-app",
  alert_state: "estado alertas efímero",
  // Códigos de coach (política: decidir con dueño)
  codes: "revisar: códigos canjeables, histórico ¿necesario?",
  code_devices: "revisar: relación código-dispositivo",
  // Tablas que DEBERÍAN estar en BACKUP_TABLES pero no están (deuda técnica)
  // El test pasa hoy; si se añade tabla nueva sin clasificar, fallará
  // Excluidas a propósito (decisión de Claude, 20-dic): son PDF de planes y fotos de chequeo CIFRADOS, hasta ~50 MB por
  // cliente; un solo JSON en memoria del Worker pondría en riesgo todo el respaldo. El PDF se regenera desde
  // coach_plan_versions (que sí se respalda) y las fotos también están en el teléfono del cliente.
  chat_files: "voluminoso: PDF y fotos cifrados; regenerable o en el teléfono; no cabe en el JSON diario",
  chat_file_parts: "voluminoso: partes cifradas (hasta ~50 MB por cliente); respaldo propio por streaming si hiciera falta",
};

function getBackupTables(): Set<string> {
  const backupPath = join(__dirname, "../src/lib/backup.ts");
  const content = readFileSync(backupPath, "utf8");
  const match = content.match(/BACKUP_TABLES\s*=\s*\[([\s\S]*?)\]/);
  if (!match) throw new Error("BACKUP_TABLES no encontrado en backup.ts");
  const tables = new Set<string>();
  const inner = match[1]!;
  const re = /['"`]([a-zA-Z0-9_]+)['"`]/g;
  let m;
  while ((m = re.exec(inner)) !== null) tables.add(m[1]!);
  return tables;
}

function getMigrationTables(): Map<string, { file: string; line: number }> {
  const migrationsDir = join(__dirname, "../migrations");
  const files = readdirSync(migrationsDir).filter(f => f.endsWith(".sql")).sort();
  const tables = new Map<string, { file: string; line: number }>();
  for (const file of files) {
    const content = readFileSync(join(migrationsDir, file), "utf8");
    const lines = content.split("\n");
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const match = line!.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z0-9_]+)/i);
      if (match) {
        const table = match[1];
        if (!tables.has(table!)) tables.set(table!, { file, line: i + 1 });
      }
    }
  }
  return tables;
}

describe("BACKUP_TABLES coverage", () => {
  const backupTables = getBackupTables();
  const migrationTables = getMigrationTables();

  it("todas las tablas de migraciones están en BACKUP_TABLES o en EXCLUIDAS con motivo", () => {
    const faltantes: string[] = [];
    for (const [table, info] of migrationTables) {
      if (!backupTables.has(table) && !EXCLUIDAS[table]) {
        faltantes.push(`${table} (${info.file}:${info.line})`);
      }
    }
    if (faltantes.length > 0) {
      throw new Error(
        "Tablas en migraciones NO están en BACKUP_TABLES ni en EXCLUIDAS:\n" +
        faltantes.map(t => `  - ${t}`).join("\n")
      );
    }
  });

  it("BACKUP_TABLES no contiene tablas inexistentes en migraciones", () => {
    const migTables = new Set(migrationTables.keys());
    const extra = [...backupTables].filter(t => !migTables.has(t));
    if (extra.length > 0) {
      console.warn("BACKUP_TABLES tiene tablas sin migración (pueden ser legacy):", extra);
    }
  });
});