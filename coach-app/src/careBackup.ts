/*
 * L3-29 (decision of 8 Dec 2026): an encrypted copy of what only this PC has of the coaches' work: names, private notes,
 * tags, saved replies, check-in reviews and the plan drafts. It is NOT the key backup (setup:backup) and never carries a
 * key: without the key copy, the clients' messages stay unreadable, with or without this file.
 *
 * Sealed with a phrase (scrypt + XChaCha20-Poly1305, the same backupSecret as the key copy, src/lib/e2e.ts). DM-01: today
 * both coaches share one key and both see every client, so the copy holds every client; if Marcos decides one key per
 * coach, this is reviewed. Restoring: docs/CENTRAL-COPIA-NOTAS.md. Pure: the dialogs and the files are main.ts's.
 */
import { backupSecret, restoreSecret, type KeyBackup } from '../../src/lib/e2e';
import { cleanByClient, cleanCheckin, cleanNote, cleanReplies, cleanTags, type CheckinState } from './clientCare';
import { cleanDrafts, type PlanDraft } from './todoPlans';

export const CARE_BACKUP_KIND = 'central-come-feliz/notas-y-borradores';
/** The largest copy file read back (a full Central is far smaller: 200 drafts of plain text). */
export const CARE_BACKUP_MAX_BYTES = 40 * 1024 * 1024;

export type CareData = {
  names: Record<string, string>;
  notes: Record<string, string>;
  tags: Record<string, string[]>;
  replies: string[];
  checkins: Record<string, CheckinState>;
  drafts: Record<string, PlanDraft>;
};

export type CareCounts = { names: number; notes: number; tags: number; replies: number; drafts: number };

/** The file: what it is and how much it holds in clear (no names, no text), and the sealed content. */
export type CareBackupFile = { kind: typeof CARE_BACKUP_KIND; v: 1; createdAt: number; counts: CareCounts; box: KeyBackup };

export const careCounts = (d: CareData): CareCounts => ({
  names: Object.keys(d.names).length,
  notes: Object.keys(d.notes).length,
  tags: Object.keys(d.tags).length,
  replies: d.replies.length,
  drafts: Object.keys(d.drafts).length,
});

/** Everything in the copy, cleaned as settings.bin and drafts.bin are cleaned when read (the file may be old or edited). */
export function cleanCare(raw: unknown): CareData {
  const r = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  return {
    names: cleanByClient(r.names, (v) => (typeof v === 'string' && v.trim() && v.length <= 80 ? v.trim() : null)),
    notes: cleanByClient(r.notes, (v) => cleanNote(v) || null),
    tags: cleanByClient(r.tags, (v) => {
      const t = cleanTags(v);
      return t.length ? t : null;
    }),
    replies: cleanReplies(r.replies),
    checkins: cleanByClient(r.checkins, cleanCheckin),
    drafts: cleanDrafts(r.drafts),
  };
}

/** The copy of `data`, sealed with `passphrase` (at least 12 characters, as the key copy). Throws 'weak_passphrase'. */
export function sealCare(data: CareData, passphrase: string, random: (n: number) => Uint8Array, now: number, N?: number): CareBackupFile {
  const clean = cleanCare(data);
  const box = backupSecret(JSON.stringify({ v: 1, ...clean }), passphrase, random, N);
  return { kind: CARE_BACKUP_KIND, v: 1, createdAt: now, counts: careCounts(clean), box };
}

/**
 * Opens a copy file (its text as read from disk). Throws 'not_care_backup' for any other file (a key copy included) and
 * 'bad_passphrase' when the phrase does not open it or the content was changed.
 */
export function openCare(text: string, passphrase: string): CareData {
  let file: Partial<CareBackupFile>;
  try {
    file = JSON.parse(text) as Partial<CareBackupFile>;
  } catch {
    throw new Error('not_care_backup');
  }
  if (!file || file.kind !== CARE_BACKUP_KIND || file.v !== 1 || !file.box) throw new Error('not_care_backup');
  let plain: string;
  try {
    plain = restoreSecret(file.box, passphrase);
  } catch {
    throw new Error('bad_passphrase');
  }
  return cleanCare(JSON.parse(plain));
}
