/** Loads labels.json and the photos, and checks each photo matches what the app sends. */
import { readFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { MAX_IMAGE_CHARS } from "../src/lib/validation";
import type { BenchPhoto, LabelEntry, TruthItem } from "./config";
import { isJpeg, PLACEHOLDER_JPEG_BASE64, readJpegInfo, stripJpegMetadata } from "./jpeg";
import { BenchError } from "./util";

export { BenchError };

/** The app limits both sides to 1024 px (docs: "Compresión de imágenes"). */
export const MAX_SIDE_PX = 1024;
/** Size the app aims for; larger photos are used, with a warning. */
export const TARGET_BYTES = 300 * 1024;
/** The server rejects bodies whose base64 image exceeds MAX_IMAGE_CHARS (~1.5 MB of JPEG). */
export const MAX_BYTES = Math.floor((MAX_IMAGE_CHARS * 3) / 4);

export const RESIZE_HELP =
  "Redúcela a 1024 px como máximo por lado, en JPEG calidad 80 (ver docs/BENCHMARK_IA.md, «Preparar las fotos»).";

export interface PhotoCheck {
  ok: boolean;
  /** Why it is skipped (when ok is false). */
  reason?: string;
  warnings: string[];
  width?: number;
  height?: number;
  /** JPEG without metadata, ready to send (when ok). */
  cleaned?: Uint8Array;
}

const kb = (n: number) => `${Math.round(n / 1024)} KB`;

/** Checks one photo: JPEG, ≤ 1024 px per side, within the server's byte limit. */
export function checkPhoto(bytes: Uint8Array): PhotoCheck {
  if (!isJpeg(bytes)) {
    return { ok: false, reason: `no es JPEG (la app envía JPEG). ${RESIZE_HELP}`, warnings: [] };
  }
  const info = readJpegInfo(bytes);
  if (!info) return { ok: false, reason: "JPEG dañado: no se pudo leer su tamaño.", warnings: [] };
  const { width, height } = info;
  if (Math.max(width, height) > MAX_SIDE_PX) {
    return { ok: false, reason: `mide ${width}×${height} px (máximo ${MAX_SIDE_PX} px por lado). ${RESIZE_HELP}`, warnings: [], width, height };
  }
  const cleaned = stripJpegMetadata(bytes);
  if (cleaned.length > MAX_BYTES) {
    return { ok: false, reason: `pesa ${kb(cleaned.length)}; el servidor acepta hasta ${kb(MAX_BYTES)}. ${RESIZE_HELP}`, warnings: [], width, height };
  }
  const warnings: string[] = [];
  if (cleaned.length > TARGET_BYTES) warnings.push(`pesa ${kb(cleaned.length)} (la app apunta a menos de ${kb(TARGET_BYTES)}); se usa igual.`);
  if (info.orientation !== null && info.orientation !== 1) {
    warnings.push(
      `tiene orientación EXIF ${info.orientation}: al quitar los metadatos la IA la verá girada. Gírala de verdad (ImageMagick: -auto-orient).`,
    );
  }
  if (info.hasGps) warnings.push("tenía ubicación GPS en sus metadatos: se quita antes de enviarla.");
  return { ok: true, warnings, width, height, cleaned };
}

function num(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null;
}

function safeRelativeFile(file: string): boolean {
  if (file.trim() === "" || isAbsolute(file) || /^[a-zA-Z]:/.test(file) || file.includes("\\")) return false;
  return !file.split("/").includes("..");
}

/** Validates the labels file. Returns the entries and a list of readable errors (Spanish). */
export function parseLabels(raw: unknown): { entries: LabelEntry[]; errors: string[] } {
  const errors: string[] = [];
  if (!Array.isArray(raw)) return { entries: [], errors: ["labels.json debe ser una lista [ ... ] de fotos."] };
  const entries: LabelEntry[] = [];
  const files = new Set<string>();
  raw.forEach((value, i) => {
    const where = `Entrada ${i + 1}`;
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      errors.push(`${where}: debe ser un objeto { file, dish, items }.`);
      return;
    }
    const v = value as Record<string, unknown>;
    const file = typeof v.file === "string" ? v.file.trim() : "";
    if (!safeRelativeFile(file)) {
      errors.push(`${where}: "file" debe ser el nombre de la foto dentro de la carpeta dataset (sin rutas como ../).`);
      return;
    }
    if (files.has(file)) errors.push(`${where}: la foto "${file}" aparece dos veces.`);
    files.add(file);
    const dish = typeof v.dish === "string" ? v.dish.trim() : "";
    if (!dish) errors.push(`${where} (${file}): falta "dish" (nombre del plato).`);
    if (!Array.isArray(v.items) || v.items.length === 0) {
      errors.push(`${where} (${file}): "items" debe tener al menos un alimento.`);
      return;
    }
    const items: TruthItem[] = [];
    v.items.forEach((it: unknown, k: number) => {
      const w = `${where} (${file}), alimento ${k + 1}`;
      const o = (typeof it === "object" && it !== null ? it : {}) as Record<string, unknown>;
      const name = typeof o.name === "string" ? o.name.trim() : "";
      const fields = { grams: num(o.grams), kcal: num(o.kcal), protein: num(o.protein), carbs: num(o.carbs), fat: num(o.fat) };
      const bad = Object.entries(fields)
        .filter(([, n]) => n === null)
        .map(([k2]) => k2);
      if (!name) errors.push(`${w}: falta "name".`);
      if (bad.length) errors.push(`${w}: ${bad.join(", ")} deben ser números ≥ 0.`);
      else if (name) items.push({ name, grams: fields.grams!, kcal: fields.kcal!, protein: fields.protein!, carbs: fields.carbs!, fat: fields.fat! });
    });
    if (items.length === v.items.length && items.reduce((s, x) => s + x.kcal, 0) <= 0) {
      errors.push(`${where} (${file}): el total de kcal debe ser mayor que 0.`);
    }
    entries.push({
      file,
      dish,
      items,
      ...(typeof v.notes === "string" && v.notes.trim() ? { notes: v.notes.trim() } : {}),
      ...(v.example === true ? { example: true } : {}),
    });
  });
  return { entries, errors };
}

export interface DatasetOptions {
  dir: string;
  /** Labels file; default <dir>/labels.json (simulation falls back to labels.example.json). */
  labelsPath?: string;
  dryRun: boolean;
  limit?: number;
}

export interface Dataset {
  photos: BenchPhoto[];
  skipped: { file: string; reason: string }[];
  warnings: string[];
  labelsPath: string;
  usedExample: boolean;
}

async function readIfExists(path: string): Promise<Uint8Array | null> {
  try {
    return new Uint8Array(await readFile(path));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

export async function loadDataset(options: DatasetOptions): Promise<Dataset> {
  const warnings: string[] = [];
  let labelsPath = options.labelsPath ?? join(options.dir, "labels.json");
  let text = await readIfExists(labelsPath);
  let usedExample = false;
  if (!text && !options.labelsPath && options.dryRun) {
    labelsPath = join(options.dir, "labels.example.json");
    text = await readIfExists(labelsPath);
    usedExample = true;
    warnings.push("No hay dataset/labels.json: la simulación usa labels.example.json (datos inventados).");
  }
  if (!text) throw new BenchError(`No encuentro ${labelsPath}. Crea labels.json con tus fotos (ver docs/BENCHMARK_IA.md).`);

  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(text));
  } catch {
    throw new BenchError(`${labelsPath} no es JSON válido. Revisa comas y comillas.`);
  }
  const { entries, errors } = parseLabels(raw);
  if (errors.length) throw new BenchError(`Hay errores en ${labelsPath}:\n- ${errors.join("\n- ")}`);
  if (!options.dryRun && entries.some((e) => e.example)) {
    throw new BenchError(
      `${labelsPath} tiene entradas de EJEMPLO ("example": true). Para llamadas reales usa solo tus fotos y tus pesos reales.`,
    );
  }

  const selected = options.limit && options.limit > 0 ? entries.slice(0, options.limit) : entries;
  const photos: BenchPhoto[] = [];
  const skipped: { file: string; reason: string }[] = [];
  for (const entry of selected) {
    const bytes = await readIfExists(join(options.dir, entry.file));
    if (!bytes) {
      if (options.dryRun) {
        // Nominal size of an app photo, so the simulated token and cost estimates look realistic.
        photos.push({ entry, base64: PLACEHOLDER_JPEG_BASE64, width: 1024, height: 768, bytes: 275, placeholder: true });
        warnings.push(`${entry.file}: no existe; la simulación usa una imagen de relleno.`);
      } else {
        skipped.push({ file: entry.file, reason: "no existe en la carpeta dataset." });
      }
      continue;
    }
    const check = checkPhoto(bytes);
    for (const w of check.warnings) warnings.push(`${entry.file}: ${w}`);
    if (!check.ok || !check.cleaned) {
      skipped.push({ file: entry.file, reason: check.reason ?? "no se pudo leer." });
      continue;
    }
    photos.push({
      entry,
      base64: Buffer.from(check.cleaned).toString("base64"),
      width: check.width ?? 0,
      height: check.height ?? 0,
      bytes: check.cleaned.length,
      placeholder: false,
    });
  }
  return { photos, skipped, warnings, labelsPath, usedExample };
}
