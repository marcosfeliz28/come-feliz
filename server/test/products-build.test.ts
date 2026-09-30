/**
 * The products importer (products/rows.ts, products/build.ts) on small gzipped files shaped like the
 * owner's data package: CSV parsing, filters, duplicates, and SQL files that load into a fresh
 * database within D1's statement limit.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { gzipSync } from "node:zlib";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildDatabase, writeSql } from "../products/build";
import { columns, CsvReader, offProduct, sqlValue, usdaProduct } from "../products/rows";
import { PRODUCTS_MIGRATIONS_DIR } from "./helpers/d1";

const USDA_HEADER =
  "id,nombre,marca,fabricante,codigo_barras,categoria,pais,porcion_cantidad,porcion_unidad,porcion_casera,kcal,proteina_g,carbohidratos_g,grasa_g,fibra_g,azucares_g,grasa_saturada_g,sodio_mg,fecha_modificacion,fuente";
const OFF_HEADER =
  "id,nombre,marca,codigo_barras,paises,porcion,porcion_g,kcal,proteina_g,carbohidratos_g,grasa_g,fibra_g,azucares_g,grasa_saturada_g,sodio_mg,fuente";

const getter = (header: string, line: string) => {
  const [head, record] = new CsvReader().feed(`${header}\n${line}\n`);
  const column = columns(head!);
  return (name: string) => column(record!, name);
};

describe("CSV reader", () => {
  const text = 'a,b,c\n1,"dos, con coma","tres ""comillas"""\r\n4,"cinco\nen dos líneas",\n7,8,9';
  const expected = [
    ["a", "b", "c"],
    ["1", "dos, con coma", 'tres "comillas"'],
    ["4", "cinco\nen dos líneas", ""],
    ["7", "8", "9"],
  ];

  it("reads quotes, escaped quotes, commas and newlines inside fields", () => {
    const reader = new CsvReader();
    expect([...reader.feed(text), ...reader.end()]).toEqual(expected);
  });

  it("gives the same records however the text is cut into chunks", () => {
    for (const size of [1, 2, 3, 7]) {
      const reader = new CsvReader();
      const records: string[][] = [];
      for (let i = 0; i < text.length; i += size) records.push(...reader.feed(text.slice(i, i + size)));
      records.push(...reader.end());
      expect(records, `chunks of ${size}`).toEqual(expected);
    }
  });
});

describe("rows", () => {
  it("maps a USDA row: label serving in grams or ml, FDC id as reference", () => {
    const p = usdaProduct(
      getter(USDA_HEADER, "UB752686,Honeysuckle White 93% Ground Turkey,Cargill,Cargill,00642205501045,Meat,United States,112.0,g,4 oz.,143.0,19.64,0.0,7.14,0.0,,2.23,76.0,2016-06-06,USDA"),
    );
    expect(p).toEqual({
      gtin: "642205501045",
      name: "Honeysuckle White 93% Ground Turkey",
      brand: "Cargill",
      kcal: 143,
      protein: 19.64,
      carbs: 0,
      fat: 7.14,
      fiber: 0,
      sugar: null,
      sodium: 76,
      servingLabel: "4 oz.",
      servingGrams: 112,
      ref: "752686",
      updated: "2016-06-06",
    });
    const drink = usdaProduct(getter(USDA_HEADER, "UB1,Soda,B,B,049000028904,Drinks,US,355,ml,1 Can,39,0,10.6,0,,10.6,,13,2021-01-01,USDA"));
    expect(drink).toMatchObject({ servingLabel: "1 Can", servingGrams: 355 });
    const pieces = usdaProduct(getter(USDA_HEADER, "UB2,Bar,B,B,049000028904,Snacks,US,2,ONZ,,400,10,60,13,,,,,2021-01-01,USDA"));
    expect(pieces).toMatchObject({ servingLabel: null, servingGrams: null });
  });

  it("maps an Open Food Facts row: first brand, label serving", () => {
    const p = offProduct(
      getter(OFF_HEADER, 'OFF0049705105948,plain bagel,"Market basket, Other",0049705105948,united-states,1 bagel (104 g),104.0,263.0,9.47,52.63,1.05,2.11,3.16,,410.5,"Open Food Facts (colaborativo, ODbL)"'),
    );
    expect(p).toMatchObject({ gtin: "49705105948", brand: "Market basket", servingLabel: "1 bagel (104 g)", servingGrams: 104, ref: "0049705105948" });
  });

  it("says why a row is left out", () => {
    const off = (code: string, kcal: string, p = "5", c = "20", f = "1", name = "X") =>
      offProduct(getter(OFF_HEADER, `OFF1,${name},B,${code},fr,,,${kcal},${p},${c},${f},,,,,OFF`));
    expect(off("049000028905", "129")).toBe("barcode");
    expect(off("2001234567893", "129")).toBe("restricted");
    expect(off("049000028904", "129", "5", "20", "1", "")).toBe("name");
    expect(off("049000028904", "")).toBe("nutrition");
    expect(off("049000028904", "950", "0", "0", "100")).toBe("nutrition"); // over 902 kcal
    expect(off("049000028904", "129", "50", "50", "10")).toBe("nutrition"); // macros over 101 g
    expect(off("049000028904", "500")).toBe("nutrition"); // 4-4-9 gives 109 kcal
    expect(off("049000028904", "129")).toMatchObject({ kcal: 129 });
  });

  it("writes safe SQL literals", () => {
    expect(sqlValue("L'Oréal; DROP TABLE x --")).toBe("'L''Oréal; DROP TABLE x --'");
    expect(sqlValue(null)).toBe("NULL");
    expect(sqlValue(Number.NaN)).toBe("NULL");
    expect(sqlValue(10.25)).toBe("10.25");
  });
});

describe("build", () => {
  let dir = "";
  afterEach(() => {
    vi.restoreAllMocks();
    if (dir) rmSync(dir, { recursive: true, force: true });
  });

  it("keeps the newest USDA record, drops Open Food Facts duplicates and writes SQL that loads in D1-sized statements", async () => {
    dir = mkdtempSync(join(tmpdir(), "productos-"));
    const usda = [
      USDA_HEADER,
      "UB1,Old soda,B,B,049000028904,Drinks,US,355,ml,1 Can,40,0,10,0,,,,,2019-01-01,USDA",
      "UB2,New soda,B,B,0049000028904,Drinks,US,355,ml,1 Can,39,0,10.6,0,,,,,2021-10-28,USDA",
      "UB3,Older again,B,B,00049000028904,Drinks,US,355,ml,1 Can,41,0,10,0,,,,,2018-01-01,USDA",
      "UB4,Broken,B,B,049000028905,Drinks,US,355,ml,1 Can,39,0,10,0,,,,,2021-01-01,USDA",
    ].join("\n");
    // Also in the USDA: the USDA label is kept.
    const off = [OFF_HEADER, "OFF1,Coca-Cola lata,Coca-Cola,49000028904,us,,,42,0,10.6,0,,,,,OFF"];
    // Enough products for several statements: EAN-13 codes 3000000000xxx with their check digit.
    const codes: string[] = [];
    for (let i = 0; i < 1200; i++) {
      const body = `3${String(i).padStart(11, "0")}`;
      let sum = 0;
      for (let j = 0; j < body.length; j++) sum += Number(body[body.length - 1 - j]) * (j % 2 === 0 ? 3 : 1);
      codes.push(`${body}${(10 - (sum % 10)) % 10}`);
      off.push(`OFF${i},"Galleta ""María"" n.º ${i}, con un nombre largo para llenar el archivo",Marca,${codes[i]},es,1 paquete (30 g),30,450,6,70,16,,,,,OFF`);
    }
    // The same code written with a leading zero: a duplicate (the first one stays).
    off.push(`OFFdup,Duplicada,Marca,0${codes[1]},es,,,450,6,70,16,,,,,OFF`);
    writeFileSync(join(dir, "usda.csv.gz"), gzipSync(usda));
    writeFileSync(join(dir, "off.csv.gz"), gzipSync(off.join("\n")));

    const { db, usda: u, off: o } = await buildDatabase(join(dir, "usda.csv.gz"), [join(dir, "off.csv.gz")], join(dir, "productos.db"));
    expect(u).toMatchObject({ read: 4, kept: 1, barcode: 1, duplicates: 2 });
    expect(o).toMatchObject({ read: 1202, kept: 1200, duplicates: 2 });
    expect(db.prepare("SELECT name, ref FROM usda_products").all()).toEqual([{ name: "New soda", ref: "2" }]);

    const files = writeSql(db, join(dir, "sql"));
    db.close();
    const fresh = new DatabaseSync(":memory:");
    fresh.exec(readFileSync(join(PRODUCTS_MIGRATIONS_DIR, "0001_products.sql"), "utf8"));
    let statements = 0;
    for (const file of files) {
      const sql = readFileSync(file, "utf8");
      for (const statement of sql.split(/;\n/).filter((s) => s.trim())) {
        statements++;
        expect(Buffer.byteLength(`${statement};`)).toBeLessThanOrEqual(90_000);
      }
      fresh.exec(sql);
    }
    expect(statements).toBeGreaterThan(3);
    const count = (table: string) => (fresh.prepare(`SELECT count(*) AS n FROM ${table}`).get() as { n: number }).n;
    expect([count("usda_products"), count("off_products")]).toEqual([1, 1200]);
    // An interrupted upload is fixed by running the same file again.
    fresh.exec(readFileSync(files[0]!, "utf8"));
    expect([count("usda_products"), count("off_products")]).toEqual([1, 1200]);
    expect(fresh.prepare("SELECT name FROM off_products WHERE gtin = ?").get(codes[1]!)).toEqual({
      name: 'Galleta "María" n.º 1, con un nombre largo para llenar el archivo',
    });
    expect(fresh.prepare("SELECT value FROM products_meta WHERE key = 'off_products'").get()).toEqual({ value: "1200" });
  });
});
