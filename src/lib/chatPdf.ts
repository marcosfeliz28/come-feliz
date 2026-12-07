import { sha256 } from '@noble/hashes/sha256';

import { toBase64Url } from './base64';

/*
 * PDF files in the chat with the coach (docs/CHAT_PLANES_PDF.md). Pure and shared by the app and Marcos's desktop
 * program. The server only sees ciphertext, so the checks that need the content (it is a PDF, it is the size and the
 * hash it says) live here: Marcos's program runs them before sealing and the phone runs them after opening.
 *
 * A message of kind «pdf» carries a small header (name, size, number of parts, SHA-256 of the whole file). The file is
 * cut into parts of PDF_PART_BYTES; each part is its own cf-box-v1 (a D1 row holds at most 2 MB) fetched one by one.
 */

export const PDF_MAX_BYTES = 10 * 1024 * 1024;
export const PDF_PART_BYTES = 384 * 1024;
export const PDF_MAX_PARTS = 28;
export const PDF_NAME_MAX = 80;

export type PdfHeader = { name: string; size: number; parts: number; sha256: string };

const MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-

/** Whether the bytes start like a PDF. */
export function isPdf(bytes: Uint8Array): boolean {
  return bytes.length >= MAGIC.length + 1 && MAGIC.every((b, i) => bytes[i] === b);
}

/** A safe file name: no folders or control characters, at most 80 characters, always ending in «.pdf». */
export function cleanPdfName(raw: string): string {
  const base = (raw.split(/[\\/]/).pop() ?? '').replace(/[\u0000-\u001f\u007f<>:"|?*]/g, ' ').replace(/\s+/g, ' ').trim();
  const stem = base.replace(/\.pdf$/i, '').trim().slice(0, PDF_NAME_MAX - 4).trim() || 'Dieta';
  return `${stem}.pdf`;
}

const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

/** The header for a file; throws 'not_pdf', 'empty' or 'too_big' with a reason the screen can explain. */
export function pdfHeaderFor(name: string, bytes: Uint8Array): PdfHeader {
  if (bytes.length === 0) throw new Error('empty');
  if (bytes.length > PDF_MAX_BYTES) throw new Error('too_big');
  if (!isPdf(bytes)) throw new Error('not_pdf');
  return { name: cleanPdfName(name), size: bytes.length, parts: Math.ceil(bytes.length / PDF_PART_BYTES), sha256: hex(sha256(bytes)) };
}

export function splitPdf(bytes: Uint8Array): Uint8Array[] {
  const out: Uint8Array[] = [];
  for (let at = 0; at < bytes.length; at += PDF_PART_BYTES) out.push(bytes.subarray(at, at + PDF_PART_BYTES));
  return out;
}

export function encodePdfHeader(h: PdfHeader): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(h));
}

export function decodePdfHeader(data: Uint8Array): PdfHeader {
  return parsePdfHeader(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(data)));
}

/** A header already parsed from JSON (also the PDF a plan carries, src/lib/planContent.ts); throws 'bad_pdf'. */
export function parsePdfHeader(value: unknown): PdfHeader {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('bad_pdf');
  const { name, size, parts, sha256: hash } = value as Record<string, unknown>;
  if (typeof name !== 'string' || name !== cleanPdfName(name)) throw new Error('bad_pdf');
  if (typeof size !== 'number' || !Number.isInteger(size) || size < 1 || size > PDF_MAX_BYTES) throw new Error('bad_pdf');
  if (typeof parts !== 'number' || parts !== Math.ceil(size / PDF_PART_BYTES) || parts > PDF_MAX_PARTS) throw new Error('bad_pdf');
  if (typeof hash !== 'string' || !/^[0-9a-f]{64}$/.test(hash)) throw new Error('bad_pdf');
  return { name, size, parts, sha256: hash };
}

/** Puts the opened parts together and checks size, hash and that it is a PDF. Throws 'bad_pdf' on any difference. */
export function joinPdf(parts: readonly Uint8Array[], h: PdfHeader): Uint8Array {
  if (parts.length !== h.parts) throw new Error('bad_pdf');
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  if (out.length !== h.size) throw new Error('bad_pdf');
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  if (hex(sha256(out)) !== h.sha256 || !isPdf(out)) throw new Error('bad_pdf');
  return out;
}

/** «1,2 MB» / «340 KB» (the decimal comma of Spanish; a point in English). */
export function formatSize(bytes: number, locale: string): string {
  const mark = (n: string) => (locale === 'en' ? n : n.replace('.', ','));
  if (bytes >= 1024 * 1024) return `${mark((bytes / (1024 * 1024)).toFixed(1))} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const newPdfId = (random: (n: number) => Uint8Array) => toBase64Url(random(18));
