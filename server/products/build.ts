/**
 * Builds the branded products database for the barcode lookup from the owner's data package:
 *   productos_marca_usda.csv.gz              USDA FoodData Central, Branded Foods (public domain)
 *   openfoodfacts_mundial_parte*.csv.gz      Open Food Facts, all countries (ODbL 1.0)
 *
 *   npm run products:build -- <folder of the package> [<output folder>]
 *
 * Output (default ./productos-d1, not committed):
 *   productos.db   the same tables in a local SQLite file, to inspect them
 *   sql/*.sql      INSERT statements for `wrangler d1 execute come-feliz-productos --remote --file=…`
 *                  (each statement under D1's 100 KB limit, each file under 50 MB; running a file twice
 *                  is harmless)
 * Nothing is uploaded or deployed here; server/README.md explains the upload.
 */
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { createGunzip } from "node:zlib";
import { columns, CsvReader, offProduct, type Product, type Rejection, sqlValue, usdaProduct } from "./rows";

const HERE = dirname(fileURLToPath(import.meta.url));
const SCHEMA = join(HERE, "..", "migrations-products", "0001_products.sql");
const MAX_STATEMENT_BYTES = 90_000;
const MAX_FILE_BYTES = 50 * 1024 * 1024;

const COLUMNS = ["gtin", "name", "brand", "kcal", "protein", "carbs", "fat", "fiber", "sugar", "sodium", "serving_label", "serving_grams", "ref"];

type Stats = { read: number; kept: number; duplicates: number } & Record<Rejection, number>;
const emptyStats = (): Stats => ({ read: 0, kept: 0, duplicates: 0, barcode: 0, restricted: 0, name: 0, nutrition: 0 });

/** Reads a (gzipped) CSV and calls `onRow` with a column getter for each record. */
export async function readCsv(file: string, onRow: (get: (name: string) => string) => void): Promise<void> {
  const reader = new CsvReader();
  let column: ((record: string[], name: string) => string) | null = null;
  const handle = (records: string[][]) => {
    for (const record of records) {
      if (!column) {
        column = columns(record);
        continue;
      }
      if (record.length === 1 && record[0] === "") continue;
      const get = column;
      onRow((name) => get(record, name));
    }
  };
  const input = createReadStream(file);
  const stream = file.endsWith(".gz") ? input.pipe(createGunzip()) : input;
  stream.setEncoding("utf8");
  for await (const chunk of stream) handle(reader.feed(chunk as string));
  handle(reader.end());
}

const values = (p: Product) => [
  p.gtin,
  p.name,
  p.brand,
  p.kcal,
  p.protein,
  p.carbs,
  p.fat,
  p.fiber,
  p.sugar,
  p.sodium,
  p.servingLabel,
  p.servingGrams,
  p.ref,
];

export async function buildDatabase(usdaFile: string | null, offFiles: string[], dbFile: string) {
  rmSync(dbFile, { force: true });
  const db = new DatabaseSync(dbFile);
  db.exec(readFileSync(SCHEMA, "utf8"));
  const placeholders = COLUMNS.map(() => "?").join(", ");
  // USDA: the most recently modified record of each barcode.
  const upsertUsda = db.prepare(
    `INSERT INTO usda_products (${COLUMNS.join(", ")}, updated) VALUES (${placeholders}, ?)
     ON CONFLICT(gtin) DO UPDATE SET ${[...COLUMNS.slice(1), "updated"].map((c) => `${c} = excluded.${c}`).join(", ")}
     WHERE coalesce(excluded.updated, '') > coalesce(usda_products.updated, '')`,
  );
  // Open Food Facts: the first record of each barcode (the package already dropped duplicates).
  const insertOff = db.prepare(`INSERT OR IGNORE INTO off_products (${COLUMNS.join(", ")}) VALUES (${placeholders})`);

  const usda = emptyStats();
  const off = emptyStats();
  db.exec("BEGIN");
  if (usdaFile) {
    await readCsv(usdaFile, (get) => {
      usda.read++;
      const p = usdaProduct(get);
      if (typeof p === "string") usda[p]++;
      else upsertUsda.run(...values(p), p.updated ?? null);
    });
  }
  for (const file of offFiles) {
    await readCsv(file, (get) => {
      off.read++;
      const p = offProduct(get);
      if (typeof p === "string") off[p]++;
      else insertOff.run(...values(p));
    });
  }
  // A barcode in both: the USDA one is served (the manufacturer's label), so the other isn't kept.
  db.prepare("DELETE FROM off_products WHERE gtin IN (SELECT gtin FROM usda_products)").run();
  for (const [stats, table] of [[usda, "usda_products"], [off, "off_products"]] as const) {
    stats.kept = Number((db.prepare(`SELECT count(*) AS n FROM ${table}`).get() as { n: number }).n);
    // The same barcode more than once (written in other ways too), or also in the USDA.
    stats.duplicates = stats.read - stats.kept - stats.barcode - stats.restricted - stats.name - stats.nutrition;
  }

  const meta: Record<string, string> = {
    built_at: new Date().toISOString(),
    usda_products: String(usda.kept),
    off_products: String(off.kept),
    usda_source: "USDA FoodData Central, Branded Foods (dominio público)",
    off_source: "Open Food Facts (ODbL 1.0), filtrado: ver /data",
  };
  const setMeta = db.prepare("INSERT OR REPLACE INTO products_meta (key, value) VALUES (?, ?)");
  for (const [k, v] of Object.entries(meta)) setMeta.run(k, v);
  db.exec("COMMIT");
  return { db, usda, off };
}

/** Writes INSERT statements for D1: statements under 90 KB, files under 50 MB. Returns the files. */
export function writeSql(db: DatabaseSync, outDir: string): string[] {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const files: string[] = [];
  let parts: string[] = [];
  let size = 0;
  const flushFile = () => {
    if (parts.length === 0) return;
    const file = join(outDir, `${String(files.length + 1).padStart(3, "0")}.sql`);
    writeFileSync(file, parts.join(""));
    files.push(file);
    parts = [];
    size = 0;
  };
  const addStatement = (sql: string) => {
    const bytes = Buffer.byteLength(sql);
    if (size + bytes > MAX_FILE_BYTES) flushFile();
    parts.push(sql);
    size += bytes;
  };

  for (const table of ["usda_products", "off_products"]) {
    const cols = table === "usda_products" ? [...COLUMNS, "updated"] : COLUMNS;
    // OR REPLACE: a file can be run again after an interrupted upload.
    const head = `INSERT OR REPLACE INTO ${table} (${cols.join(", ")}) VALUES\n`;
    let rows: string[] = [];
    let bytes = Buffer.byteLength(head);
    const flushStatement = () => {
      if (rows.length > 0) addStatement(`${head}${rows.join(",\n")};\n`);
      rows = [];
      bytes = Buffer.byteLength(head);
    };
    for (const row of db.prepare(`SELECT ${cols.join(", ")} FROM ${table} ORDER BY gtin`).iterate()) {
      const r = row as Record<string, string | number | null>;
      const tuple = `(${cols.map((c) => sqlValue(r[c])).join(", ")})`;
      const tupleBytes = Buffer.byteLength(tuple) + 2;
      if (bytes + tupleBytes > MAX_STATEMENT_BYTES) flushStatement();
      rows.push(tuple);
      bytes += tupleBytes;
    }
    flushStatement();
  }
  const meta = db.prepare("SELECT key, value FROM products_meta ORDER BY key").all() as { key: string; value: string }[];
  addStatement(
    `INSERT OR REPLACE INTO products_meta (key, value) VALUES\n${meta.map((m) => `(${sqlValue(m.key)}, ${sqlValue(m.value)})`).join(",\n")};\n`,
  );
  flushFile();
  return files;
}

function report(name: string, s: Stats) {
  console.log(
    `${name}: ${s.read.toLocaleString("es")} leídos → ${s.kept.toLocaleString("es")} guardados ` +
      `(descartados: código inválido ${s.barcode}, código de tienda/cupón ${s.restricted}, sin nombre ${s.name}, ` +
      `nutrición incompleta o incoherente ${s.nutrition}, repetidos o ya en el USDA ${s.duplicates})`,
  );
}

async function main() {
  const folder = process.argv[2];
  if (!folder || !existsSync(folder)) {
    console.error("Uso: npm run products:build -- <carpeta del paquete de datos> [<carpeta de salida>]");
    process.exit(1);
  }
  const out = resolve(process.argv[3] ?? "productos-d1");
  const names = readdirSync(folder);
  const usda = names.find((n) => /^productos_marca_usda\.csv(\.gz)?$/.test(n));
  const off = names.filter((n) => /^openfoodfacts_mundial.*\.csv(\.gz)?$/.test(n)).sort();
  if (!usda && off.length === 0) {
    console.error("No encontré productos_marca_usda.csv.gz ni openfoodfacts_mundial_parte*.csv.gz en esa carpeta.");
    process.exit(1);
  }
  mkdirSync(out, { recursive: true });
  const started = Date.now();
  const { db, usda: u, off: o } = await buildDatabase(usda ? join(folder, usda) : null, off.map((n) => join(folder, n)), join(out, "productos.db"));
  report("USDA Branded", u);
  report("Open Food Facts", o);
  const files = writeSql(db, join(out, "sql"));
  db.close();
  console.log(`${files.length} archivos SQL en ${join(out, "sql")} (${((Date.now() - started) / 1000).toFixed(0)} s)`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
