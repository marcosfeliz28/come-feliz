/**
 * D1 access for the legacy MF coach codes and their bound devices: only what checks a code already redeemed (identity.ts,
 * /v1/code-status). Redeeming and the code admin were retired (decision of 8 Dec 2026, L3-49); the rows stay as they are.
 */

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

export async function getCodeById(db: D1Database, id: string): Promise<CodeRow | null> {
  return db.prepare("SELECT * FROM codes WHERE id = ?").bind(id).first<CodeRow>();
}

export async function isDeviceBound(db: D1Database, codeId: string, deviceId: string): Promise<boolean> {
  const row = await db
    .prepare("SELECT 1 AS ok FROM code_devices WHERE code_id = ? AND device_id = ?")
    .bind(codeId, deviceId)
    .first<{ ok: number }>();
  return row !== null;
}
