/** Test fixtures for the benchmark: synthetic JPEG bytes, photos and results. */
import type { BenchPhoto, CallResult, LabelEntry, RunConfig, TruthItem } from "../../bench/config";

const bytes = (...xs: number[]) => xs;
const u16 = (n: number) => [(n >> 8) & 0xff, n & 0xff];
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));

function segment(marker: number, payload: number[]): number[] {
  return [0xff, marker, ...u16(payload.length + 2), ...payload];
}

function exifPayload(orientation: number | undefined, gps: boolean, little: boolean): number[] {
  const w16 = (n: number) => (little ? [n & 0xff, (n >> 8) & 0xff] : u16(n));
  const w32 = (n: number) => (little ? [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, (n >>> 24) & 0xff] : [...u16(n >>> 16), ...u16(n & 0xffff)]);
  const entries: number[][] = [];
  if (orientation !== undefined) entries.push([...w16(0x0112), ...w16(3), ...w32(1), ...w16(orientation), 0, 0]);
  if (gps) entries.push([...w16(0x8825), ...w16(4), ...w32(1), ...w32(0)]);
  return [...ascii("Exif\0\0"), ...ascii(little ? "II" : "MM"), ...w16(42), ...w32(8), ...w16(entries.length), ...entries.flat(), ...w32(0)];
}

export interface JpegSpec {
  width: number;
  height: number;
  orientation?: number;
  gps?: boolean;
  bigEndian?: boolean;
  comment?: string;
  icc?: boolean;
  /** Extra scan bytes, to make a large file. */
  scanBytes?: number;
  /** Bytes after the end of the main image (e.g. an embedded gain map). */
  trailing?: number[];
}

/** A structurally valid baseline JPEG (not decodable as a picture, which the checks never need). */
export function makeJpeg(spec: JpegSpec): Uint8Array {
  const out: number[] = [0xff, 0xd8];
  out.push(...segment(0xe0, [...ascii("JFIF\0"), 1, 1, 0, 0, 1, 0, 1, 0, 0]));
  if (spec.orientation !== undefined || spec.gps) out.push(...segment(0xe1, exifPayload(spec.orientation, spec.gps ?? false, !spec.bigEndian)));
  if (spec.icc) out.push(...segment(0xe2, [...ascii("ICC_PROFILE\0"), 1, 1, 0, 0]));
  if (spec.comment) out.push(...segment(0xfe, ascii(spec.comment)));
  out.push(...segment(0xdb, [0, ...new Array<number>(64).fill(1)]));
  out.push(...segment(0xc0, [8, ...u16(spec.height), ...u16(spec.width), 3, 1, 0x11, 0, 2, 0x11, 0, 3, 0x11, 0]));
  out.push(...segment(0xda, [3, 1, 0, 2, 0, 3, 0, 0, 63, 0]));
  out.push(...bytes(0x12, 0xff, 0x00, 0x34)); // scan data with an escaped FF
  const tail = [0xff, 0xd9, ...(spec.trailing ?? [])];
  const filler = spec.scanBytes ?? 0;
  const jpeg = new Uint8Array(out.length + filler + tail.length);
  jpeg.set(out, 0);
  jpeg.fill(0x55, out.length, out.length + filler);
  jpeg.set(tail, out.length + filler);
  return jpeg;
}

export const TRUTH: TruthItem[] = [
  { name: "Arroz blanco", grams: 200, kcal: 280, protein: 5, carbs: 56, fat: 3 },
  { name: "Habichuelas guisadas", grams: 180, kcal: 190, protein: 10, carbs: 30, fat: 3.5 },
  { name: "Pollo guisado", grams: 150, kcal: 300, protein: 30, carbs: 4, fat: 18 },
];

export function makePhoto(file = "plato.jpg", items: TruthItem[] = TRUTH): BenchPhoto {
  const entry: LabelEntry = { file, dish: "Bandera", items };
  return { entry, base64: "/9j/AAAA", width: 1024, height: 768, bytes: 1000, placeholder: false };
}

export function makeConfig(overrides: Partial<RunConfig> = {}): RunConfig {
  return {
    id: overrides.id ?? `${overrides.model ?? "claude-haiku-4-5"}|${overrides.maxTokens ?? 1000}|${overrides.timeoutMs ?? 15000}`,
    provider: "anthropic",
    model: "claude-haiku-4-5",
    effort: null,
    maxTokens: 1000,
    timeoutMs: 15_000,
    ...overrides,
  };
}

export function okResult(overrides: Partial<CallResult> = {}): CallResult {
  return {
    outcome: "ok",
    detail: "ok",
    items: [],
    latencyMs: 1000,
    servedModel: null,
    usage: [{ model: "claude-haiku-4-5", inputTokens: 1000, outputTokens: 500, cacheWriteTokens: 0, cacheReadTokens: 0 }],
    fallback: false,
    retryAfterMs: null,
    ...overrides,
  };
}
