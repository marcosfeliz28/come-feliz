/**
 * Branded products by barcode: barcode keys (GS1 check digit, UPC-E, store and coupon codes),
 * GET /v1/products/:code on real SQL (separate PRODUCTS database), and the /data page that the
 * Open Food Facts licence asks for.
 */
import { describe, expect, it } from "vitest";
import worker from "../src/index";
import { barcodeKeys, expandUpcE, validBarcodeKeys } from "../src/lib/barcode";
import { renderLegalPage } from "../src/pages/legal";
import { FakeD1, PRODUCTS_MIGRATIONS_DIR } from "./helpers/d1";
import { makeEnv } from "./helpers/setup";

const ctx = { waitUntil: () => undefined, passThroughOnException: () => undefined } as unknown as ExecutionContext;

describe("barcode keys", () => {
  it("gives one key to every way of writing the same code", () => {
    for (const code of ["049000028904", "0049000028904", "00049000028904", " 0 49000 02890 4 "]) {
      expect(barcodeKeys(code)).toEqual(["49000028904"]);
    }
  });

  it("rejects a wrong check digit and impossible lengths", () => {
    expect(barcodeKeys("049000028905")).toEqual([]);
    expect(barcodeKeys("1234567")).toEqual([]);
    expect(barcodeKeys("123456789012345")).toEqual([]);
  });

  it("reads a UPC-E as its UPC-A", () => {
    expect(expandUpcE("04252614")).toBe("042100005264");
    expect(barcodeKeys("04252614")).toEqual(["42100005264"]);
    // 8 digits valid both ways: the EAN-8 first, then the UPC-E reading.
    expect(barcodeKeys("12345670")).toEqual(["12345670", "123456000070"]);
    // An EAN-8 starting with 0 is a store code; the UPC-E reading remains.
    expect(barcodeKeys("01234565")).toEqual(["12345000065"]);
  });

  it("leaves out store, variable-weight, coupon and case codes", () => {
    for (const code of ["2001234567893", "0212345678909", "412345678903", "512345678900", "9812345678902", "20123451", "10049000028901"]) {
      expect(validBarcodeKeys(code).length, code).toBeGreaterThan(0);
      expect(barcodeKeys(code), code).toEqual([]);
    }
    for (const code of ["7460123456789", "3012345678902", "50123452"]) expect(barcodeKeys(code), code).toHaveLength(1);
  });
});

function productsDb() {
  const products = new FakeD1({ migrationsDir: PRODUCTS_MIGRATIONS_DIR });
  products.execSql(
    `INSERT INTO usda_products VALUES ('49000028904', 'Coca-Cola Fridge Pack Cans, 12 fl oz, 12 Pack', 'Coca-Cola',
       39, 0, 10.6, 0, NULL, 10.6, 13, '1 Can', 355, '2182832', '2021-10-28')`,
  );
  products.execSql(
    `INSERT INTO off_products VALUES ('7460123456789', 'Agua de coco', 'Rica', 20.8, 0.2, 4.6, 0.1, 0.4, 4.2, 100, NULL, NULL, '7460123456789')`,
  );
  // An 8-digit code that is both an EAN-8 (in Open Food Facts) and a UPC-E (in the USDA).
  products.execSql(`INSERT INTO off_products VALUES ('12345670', 'Galletas', NULL, 480, 6, 70, 20, NULL, NULL, NULL, NULL, NULL, '12345670')`);
  products.execSql(
    `INSERT INTO usda_products VALUES ('123456000070', 'Cookies', 'Brand', 480, 6, 70, 20, NULL, NULL, NULL, NULL, NULL, '999', NULL)`,
  );
  return products;
}

async function get(path: string, withProducts = true, method = "GET") {
  const products = productsDb();
  const { env } = makeEnv(withProducts ? { PRODUCTS: products.asD1() } : {});
  const res = await worker.fetch(new Request(`https://api.example${path}`, { method }) as never, env, ctx);
  return { res, products };
}

describe("GET /v1/products/:code", () => {
  it("finds a USDA product however the code is written, with a day of cache", async () => {
    for (const code of ["049000028904", "0049000028904", "00049000028904"]) {
      const { res } = await get(`/v1/products/${code}`);
      expect(res.status).toBe(200);
      expect(res.headers.get("Cache-Control")).toBe("public, max-age=86400");
      const body = (await res.json()) as { product: Record<string, unknown> };
      expect(body.product).toEqual({
        code,
        name: "Coca-Cola Fridge Pack Cans, 12 fl oz, 12 Pack",
        brand: "Coca-Cola",
        per100g: { kcal: 39, protein: 0, carbs: 10.6, fat: 0, sugar: 10.6, sodium: 13 },
        serving: { label: "1 Can", grams: 355 },
        source: "usda",
        ref: "2182832",
      });
    }
  });

  it("finds an Open Food Facts product, without the fields it lacks", async () => {
    const { res } = await get("/v1/products/7460123456789");
    const body = (await res.json()) as { product: Record<string, unknown> };
    expect(body.product).toMatchObject({ name: "Agua de coco", brand: "Rica", source: "off", serving: null, ref: "7460123456789" });
    expect(body.product.per100g).toEqual({ kcal: 20.8, protein: 0.2, carbs: 4.6, fat: 0.1, fiber: 0.4, sugar: 4.2, sodium: 100 });
  });

  it("prefers the code as scanned over its UPC-E reading", async () => {
    const { res } = await get("/v1/products/12345670");
    expect(((await res.json()) as { product: { name: string } }).product.name).toBe("Galletas");
  });

  it("answers 404 (cached for an hour) for an unknown code", async () => {
    const { res } = await get("/v1/products/3012345678902");
    expect(res.status).toBe(404);
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=3600");
    expect(await res.json()).toMatchObject({ error: "product_not_found" });
  });

  it("doesn't even look up store codes or wrong check digits", async () => {
    for (const code of ["2001234567893", "049000028905"]) {
      const { res, products } = await get(`/v1/products/${code}`);
      expect(res.status).toBe(404);
      expect(products.statements).toBe(0);
    }
  });

  it("rejects what can't be a barcode", async () => {
    for (const code of ["abc", "1234567", "123456789012345", "12345678%2F9"]) {
      const { res } = await get(`/v1/products/${code}`);
      expect(res.status, code).toBe(400);
      expect(await res.json()).toMatchObject({ error: "invalid_barcode" });
    }
  });

  it("answers 503 while the products database isn't set up (the app then asks Open Food Facts)", async () => {
    const { res } = await get("/v1/products/049000028904", false);
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ error: "products_unavailable" });
  });

  it("supports HEAD and refuses other methods", async () => {
    expect((await get("/v1/products/049000028904", true, "HEAD")).res.status).toBe(200);
    expect((await get("/v1/products/049000028904", true, "POST")).res.status).toBe(405);
  });
});

describe("rate limit of the public lookup", () => {
  const ip = (n: string) => ({ "CF-Connecting-IP": n , "cf-ray": "test-ray"});
  const lookup = (env: ReturnType<typeof makeEnv>["env"], headers: Record<string, string>, code = "049000028904") =>
    worker.fetch(new Request(`https://api.example/v1/products/${code}`, { headers }) as never, env, ctx);

  it("answers 429 after PRODUCT_LOOKUPS_PER_IP_PER_HOUR lookups from one IP, and other IPs are not affected", async () => {
    const { env } = makeEnv({ PRODUCTS: productsDb().asD1(), PRODUCT_LOOKUPS_PER_IP_PER_HOUR: "3" });
    const statuses: number[] = [];
    for (let i = 0; i < 5; i++) statuses.push((await lookup(env, ip("198.51.100.9"))).status);
    expect(statuses).toEqual([200, 200, 200, 429, 429]);
    const limited = await lookup(env, ip("198.51.100.9"));
    expect(await limited.json()).toMatchObject({ error: "too_many_requests" });
    expect((await lookup(env, ip("198.51.100.10"))).status).toBe(200);
  });

  it("counts an IPv6 client by its /64, so rotating addresses inside it does not help", async () => {
    const { env } = makeEnv({ PRODUCTS: productsDb().asD1(), PRODUCT_LOOKUPS_PER_IP_PER_HOUR: "2" });
    const statuses: number[] = [];
    for (const last of ["1", "2", "3"]) statuses.push((await lookup(env, ip(`2001:db8:1:2::${last}`))).status);
    expect(statuses).toEqual([200, 200, 429]);
  });

  it("does not spend the limit on malformed codes or while the database is off", async () => {
    const { env } = makeEnv({ PRODUCTS: productsDb().asD1(), PRODUCT_LOOKUPS_PER_IP_PER_HOUR: "1" });
    for (let i = 0; i < 3; i++) expect((await lookup(env, ip("198.51.100.20"), "abc")).status).toBe(400);
    expect((await lookup(env, ip("198.51.100.20"))).status).toBe(200);
    const off = makeEnv({ PRODUCT_LOOKUPS_PER_IP_PER_HOUR: "1" });
    for (let i = 0; i < 3; i++) expect((await lookup(off.env, ip("198.51.100.20"))).status).toBe(503);
  });

  it("has a generous default (a carrier's shared IP and a shopping cart of scans)", async () => {
    const { PRODUCT_LOOKUPS_PER_IP_PER_HOUR } = await import("../src/routes/products");
    expect(PRODUCT_LOOKUPS_PER_IP_PER_HOUR).toBeGreaterThanOrEqual(300);
  });
});

describe("/data and the privacy policy", () => {
  it("credits every source and explains how the Open Food Facts copy was made", () => {
    const { env } = makeEnv();
    for (const lang of ["es", "en"] as const) {
      const page = renderLegalPage("data", lang, env);
      expect(page).toContain("https://opendatacommons.org/licenses/odbl/1-0/");
      expect(page).toContain("Open Government Licence v3.0");
      expect(page).toContain("USDA FoodData Central");
      expect(page).toMatch(/02, 04, 05, 2, 98/);
      expect(page).toContain("https://wa.me/18296101655");
    }
  });

  it("serves /data and links it from the privacy policy", async () => {
    const { env } = makeEnv();
    const res = await worker.fetch(new Request("https://api.example/data?lang=en") as never, env, ctx);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("How our copy of Open Food Facts was made");
    expect(renderLegalPage("privacy", "es", env)).toContain("se envía primero a nuestro servidor, que lo busca en su lista de productos y no lo guarda");
    expect(renderLegalPage("privacy", "en", env)).toContain('href="/data?lang=en"');
  });
});

describe("public pages escape configurable text (V08)", () => {
  it("an app or coach name with HTML is shown as text on every page", () => {
    const { env } = makeEnv({ APP_NAME: '<script>alert("x")</script>', COACH_NAME: '<img src=x onerror="alert(1)">' });
    for (const kind of ["privacy", "terms", "support", "data"] as const) {
      for (const lang of ["es", "en"] as const) {
        const page = renderLegalPage(kind, lang, env);
        expect(page, `${kind}/${lang}`).not.toContain("<script>alert");
        expect(page, `${kind}/${lang}`).not.toContain("<img src=x");
        expect(page).toContain("&lt;script&gt;");
      }
    }
  });
});
