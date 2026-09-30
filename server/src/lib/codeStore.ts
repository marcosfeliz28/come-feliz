/** D1 access for coach codes and their bound devices. */
import { formatDateDR } from "./dates";

export interface CodeRow {
  id: string;
  code: string;
  display_code: string;
  client_name: string;
  note: string | null;
  created_at: number;
  expires_at: number;
  revoked: number;
  max_devices: number;
}

export type CodeStatus = "active" | "expired" | "revoked";

export function codeStatus(row: Pick<CodeRow, "revoked" | "expires_at">, now: number = Date.now()): CodeStatus {
  if (row.revoked) return "revoked";
  if (row.expires_at <= now) return "expired";
  return "active";
}

/** Shape returned by the admin API. */
export function toAdminCode(row: CodeRow & { devices?: number }, now: number = Date.now()) {
  return {
    id: row.id,
    code: row.display_code,
    clientName: row.client_name,
    note: row.note ?? "",
    createdAt: new Date(row.created_at).toISOString(),
    expiresAt: new Date(row.expires_at).toISOString(),
    expiresOn: formatDateDR(row.expires_at),
    status: codeStatus(row, now),
    devices: row.devices ?? 0,
    maxDevices: row.max_devices,
  };
}

export async function getCodeById(db: D1Database, id: string): Promise<CodeRow | null> {
  return db.prepare("SELECT * FROM codes WHERE id = ?").bind(id).first<CodeRow>();
}

export async function getCodeByNormalized(db: D1Database, code: string): Promise<CodeRow | null> {
  return db.prepare("SELECT * FROM codes WHERE code = ?").bind(code).first<CodeRow>();
}

export async function getCodeWithDevices(
  db: D1Database,
  id: string,
): Promise<(CodeRow & { devices: number }) | null> {
  return db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM code_devices d WHERE d.code_id = c.id) AS devices
       FROM codes c WHERE c.id = ?`,
    )
    .bind(id)
    .first<CodeRow & { devices: number }>();
}

export async function listCodesWithDevices(db: D1Database): Promise<(CodeRow & { devices: number })[]> {
  const res = await db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM code_devices d WHERE d.code_id = c.id) AS devices
       FROM codes c ORDER BY c.created_at DESC LIMIT 2000`,
    )
    .all<CodeRow & { devices: number }>();
  return res.results;
}

export async function isDeviceBound(db: D1Database, codeId: string, deviceId: string): Promise<boolean> {
  const row = await db
    .prepare("SELECT 1 AS ok FROM code_devices WHERE code_id = ? AND device_id = ?")
    .bind(codeId, deviceId)
    .first<{ ok: number }>();
  return row !== null;
}

/**
 * Binds a device to a code if it is already bound or there is a free slot.
 * Returns false when the device limit has been reached.
 */
export async function bindDevice(
  db: D1Database,
  codeId: string,
  deviceId: string,
  maxDevices: number,
  now: number = Date.now(),
): Promise<boolean> {
  if (await isDeviceBound(db, codeId, deviceId)) return true;
  // Single statement so two devices redeeming at the same time cannot exceed the limit.
  const res = await db
    .prepare(
      `INSERT INTO code_devices (code_id, device_id, first_seen)
       SELECT ?1, ?2, ?3
       WHERE (SELECT COUNT(*) FROM code_devices WHERE code_id = ?1) < ?4
       ON CONFLICT(code_id, device_id) DO NOTHING`,
    )
    .bind(codeId, deviceId, now, maxDevices)
    .run();
  if ((res.meta.changes ?? 0) > 0) return true;
  return isDeviceBound(db, codeId, deviceId);
}
