import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkPhoto, loadDataset, MAX_BYTES, parseLabels, TARGET_BYTES } from "../../bench/dataset";
import { isJpeg, PLACEHOLDER_JPEG_BASE64, readJpegInfo, stripJpegMetadata } from "../../bench/jpeg";
import { BenchError } from "../../bench/util";
import { makeJpeg } from "./helpers";

const has = (haystack: Uint8Array, text: string) => Buffer.from(haystack).includes(Buffer.from(text, "latin1"));

describe("JPEG inspection", () => {
  it("reads the pixel size", () => {
    expect(readJpegInfo(makeJpeg({ width: 1024, height: 768 }))).toMatchObject({ width: 1024, height: 768, orientation: null, hasExif: false });
    expect(readJpegInfo(Buffer.from(PLACEHOLDER_JPEG_BASE64, "base64"))).toMatchObject({ width: 32, height: 24 });
  });

  it("reads EXIF orientation and GPS in both byte orders", () => {
    expect(readJpegInfo(makeJpeg({ width: 10, height: 10, orientation: 6, gps: true }))).toMatchObject({ orientation: 6, hasExif: true, hasGps: true });
    expect(readJpegInfo(makeJpeg({ width: 10, height: 10, orientation: 3, bigEndian: true }))).toMatchObject({ orientation: 3, hasGps: false });
  });

  it("rejects what is not a JPEG", () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
    expect(isJpeg(png)).toBe(false);
    expect(readJpegInfo(png)).toBeNull();
    expect(readJpegInfo(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00]))).toBeNull();
  });

  it("removes EXIF, comments and trailing images, and keeps what the picture needs", () => {
    const original = makeJpeg({ width: 800, height: 600, orientation: 1, gps: true, comment: "iPhone de Marcos", icc: true, trailing: [0xff, 0xd8, 1, 2, 3] });
    const clean = stripJpegMetadata(original);
    expect(clean.length).toBeLessThan(original.length);
    expect(has(clean, "Exif")).toBe(false);
    expect(has(clean, "iPhone de Marcos")).toBe(false);
    expect(has(clean, "JFIF")).toBe(true);
    expect(has(clean, "ICC_PROFILE")).toBe(true);
    expect(readJpegInfo(clean)).toMatchObject({ width: 800, height: 600, hasExif: false, hasGps: false });
    expect([...clean.slice(-2)]).toEqual([0xff, 0xd9]);
    // Nothing to strip: unchanged bytes.
    const plain = makeJpeg({ width: 10, height: 10 });
    expect([...stripJpegMetadata(plain)]).toEqual([...plain]);
  });
});

describe("checkPhoto (what the app sends: JPEG, ≤ 1024 px per side)", () => {
  it("accepts an app-sized photo and returns it without metadata", () => {
    const c = checkPhoto(makeJpeg({ width: 1024, height: 768, gps: true }));
    expect(c.ok).toBe(true);
    expect(c.warnings.join()).toContain("GPS");
    expect(c.cleaned && has(c.cleaned, "Exif")).toBe(false);
  });

  it("skips photos larger than 1024 px and explains how to resize", () => {
    const c = checkPhoto(makeJpeg({ width: 4032, height: 3024 }));
    expect(c.ok).toBe(false);
    expect(c.reason).toContain("4032×3024");
    expect(c.reason).toContain("1024 px");
  });

  it("skips non-JPEG files and files over the server limit", () => {
    expect(checkPhoto(new Uint8Array([0x89, 0x50, 0x4e, 0x47])).reason).toContain("no es JPEG");
    expect(checkPhoto(makeJpeg({ width: 1000, height: 1000, scanBytes: MAX_BYTES })).ok).toBe(false);
  });

  it("warns (but keeps) heavy photos and rotated photos", () => {
    const heavy = checkPhoto(makeJpeg({ width: 1000, height: 750, scanBytes: TARGET_BYTES + 10 }));
    expect(heavy.ok).toBe(true);
    expect(heavy.warnings.join()).toContain("300 KB");
    const rotated = checkPhoto(makeJpeg({ width: 768, height: 1024, orientation: 6 }));
    expect(rotated.ok).toBe(true);
    expect(rotated.warnings.join()).toContain("orientación EXIF 6");
  });
});

describe("parseLabels", () => {
  const item = { name: "Mangú", grams: 250, kcal: 380, protein: 3.5, carbs: 78, fat: 7.5 };

  it("accepts the documented format", () => {
    const { entries, errors } = parseLabels([{ file: "a.jpg", dish: "Mangú", items: [item], notes: "pesado en casa" }]);
    expect(errors).toEqual([]);
    expect(entries[0]).toEqual({ file: "a.jpg", dish: "Mangú", items: [item], notes: "pesado en casa" });
  });

  it("explains every problem in Spanish", () => {
    const { errors } = parseLabels([
      { file: "../secreto.jpg", dish: "x", items: [item] },
      { file: "b.jpg", dish: "", items: [] },
      { file: "c.jpg", dish: "c", items: [{ name: "Arroz", grams: -1, kcal: "200" }] },
      { file: "c.jpg", dish: "c", items: [{ ...item, kcal: 0 }] },
    ]);
    expect(errors.join("\n")).toMatch(/sin rutas/);
    expect(errors.join("\n")).toMatch(/falta "dish"/);
    expect(errors.join("\n")).toMatch(/al menos un alimento/);
    expect(errors.join("\n")).toMatch(/grams, kcal, protein, carbs, fat deben ser números/);
    expect(errors.join("\n")).toMatch(/aparece dos veces/);
    expect(errors.join("\n")).toMatch(/total de kcal/);
    expect(parseLabels({}).errors).toHaveLength(1);
  });
});

describe("loadDataset", () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "bench-ds-"));
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });
  const item = { name: "Arroz", grams: 200, kcal: 280, protein: 5, carbs: 56, fat: 3 };

  it("loads good photos, skips bad ones, and never keeps metadata", async () => {
    await writeFile(join(dir, "ok.jpg"), makeJpeg({ width: 1024, height: 768, gps: true }));
    await writeFile(join(dir, "grande.jpg"), makeJpeg({ width: 3000, height: 2000 }));
    await writeFile(
      join(dir, "labels.json"),
      JSON.stringify([
        { file: "ok.jpg", dish: "a", items: [item] },
        { file: "grande.jpg", dish: "b", items: [item] },
        { file: "falta.jpg", dish: "c", items: [item] },
      ]),
    );
    const ds = await loadDataset({ dir, dryRun: false });
    expect(ds.photos.map((p) => p.entry.file)).toEqual(["ok.jpg"]);
    expect(ds.photos[0]).toMatchObject({ width: 1024, height: 768, placeholder: false });
    expect(has(Buffer.from(ds.photos[0]!.base64, "base64"), "Exif")).toBe(false);
    expect(ds.skipped.map((s) => s.file)).toEqual(["grande.jpg", "falta.jpg"]);
  });

  it("the simulation uses the example labels and stand-in images", async () => {
    await writeFile(join(dir, "labels.example.json"), JSON.stringify([{ example: true, file: "x.jpg", dish: "EXAMPLE", items: [item] }]));
    const ds = await loadDataset({ dir, dryRun: true });
    expect(ds.usedExample).toBe(true);
    expect(ds.photos[0]).toMatchObject({ placeholder: true, base64: PLACEHOLDER_JPEG_BASE64 });
  });

  it("real runs need labels.json and refuse EXAMPLE entries", async () => {
    await writeFile(join(dir, "labels.example.json"), JSON.stringify([{ example: true, file: "x.jpg", dish: "EXAMPLE", items: [item] }]));
    await expect(loadDataset({ dir, dryRun: false })).rejects.toThrow(/No encuentro/);
    await writeFile(join(dir, "labels.json"), JSON.stringify([{ example: true, file: "x.jpg", dish: "EXAMPLE", items: [item] }]));
    await expect(loadDataset({ dir, dryRun: false })).rejects.toThrow(/EJEMPLO/);
    await writeFile(join(dir, "labels.json"), "[{");
    await expect(loadDataset({ dir, dryRun: false })).rejects.toBeInstanceOf(BenchError);
  });

  it("--limit keeps only the first photos", async () => {
    const labels = ["a.jpg", "b.jpg", "c.jpg"].map((file) => ({ file, dish: file, items: [item] }));
    await writeFile(join(dir, "labels.json"), JSON.stringify(labels));
    const ds = await loadDataset({ dir, dryRun: true, limit: 2 });
    expect(ds.photos.map((p) => p.entry.file)).toEqual(["a.jpg", "b.jpg"]);
  });
});

describe("shipped files", () => {
  const benchDir = fileURLToPath(new URL("../../bench/", import.meta.url));

  it("the example labels are valid and every entry is marked EXAMPLE", async () => {
    const { entries, errors } = parseLabels(JSON.parse(await readFile(join(benchDir, "dataset/labels.example.json"), "utf8")));
    expect(errors).toEqual([]);
    expect(entries.length).toBeGreaterThanOrEqual(2);
    expect(entries.every((e) => e.example === true && e.dish.startsWith("EXAMPLE"))).toBe(true);
  });

  it("git ignores the owner's photos, labels, results and keys", async () => {
    const rules = (await readFile(join(benchDir, ".gitignore"), "utf8")).split("\n").map((l) => l.trim());
    expect(rules).toEqual(expect.arrayContaining(["results/", "dataset/*", "!dataset/labels.example.json", ".env"]));
  });
});
