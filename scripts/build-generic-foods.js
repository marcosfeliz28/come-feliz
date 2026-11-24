#!/usr/bin/env node
/*
 * Builds assets/data/generic-foods.db, the read-only list of generic foods bundled with the app,
 * from the owner's nutrition data package v2.1 (USDA FoodData Central: Foundation, SR Legacy, FNDDS,
 * with Spanish names, Dominican/Latin synonyms and household portions; the 649 popular foods carry
 * the value verified against UK CoFID, AU AFCD and BR TACO, view `alimentos_app`).
 *
 *   node scripts/build-generic-foods.js data/nutricion.sqlite
 *
 * Needs Node 22+ (node:sqlite). Bump GENERIC_DB_VERSION in src/lib/genericFoods.ts whenever the
 * file changes, so installed apps copy the new one.
 */
const fs = require('node:fs');
const path = require('node:path');

const { groupOf } = require('./food-groups');

/** Same as normalizeText in src/lib/search.ts (tested against it). */
function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** RFC 4180 CSV (quoted fields, doubled quotes, newlines inside quotes) → array of objects. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += ch;
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...data] = rows.filter((r) => r.length > 1 || r[0] !== '');
  return data.map((r) => Object.fromEntries(header.map((h, i) => [h.replace(/^﻿/, ''), r[i] ?? ''])));
}

const num = (v) => {
  const n = Number(v);
  // null comes from SQLite: missing, never zero (Number(null) would be 0).
  return v === '' || v === undefined || v === null || !Number.isFinite(n) ? null : n;
};
const round = (v, digits = 2) => (v === null ? null : Math.round(v * 10 ** digits) / 10 ** digits);

/** "1.0 taza" → "1 taza"; "2.50 cda" → "2.5 cda". */
function portionLabel(label) {
  return String(label)
    .replace(/(\d+)\.0+\b/g, '$1')
    .replace(/(\d+\.\d*?)0+\b/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

const MAX_PORTIONS = 6;

/** Short name of the USDA data set (traceability: the id keeps USDA's own FDC id after «US»). */
const DATA_SETS = { USDA_SR_Legacy: 'SR Legacy', USDA_FNDDS: 'FNDDS', USDA_Foundation: 'Foundation' };

/**
 * Food group, preparation, added-sugar basis and flags (scripts/food-groups.js), and the nutrients
 * the traffic light needs, per 100 g as USDA gives them (also for drinks: 100 g, not 100 ml).
 * Units: sat fat g; vitamin A µg RAE; vitamin C, calcium, iron, magnesium, potassium mg.
 * A nutrient USDA does not report stays NULL: missing is not zero.
 */
function qualityColumns(f) {
  const g = groupOf({ category_es: f.categoria_es, name_es: f.nombre_es, name_en: f.nombre_en, alcohol_g: f.alcohol_g });
  return {
    grp: g.group,
    prep: g.preparation,
    added_sugar: g.addedSugar,
    flags: [g.liquid && 'liquid', g.solidFat && 'solidFat', g.sweetened && 'sweetened', g.alcohol && 'alcohol'].filter(Boolean).join(',') || null,
    data_set: DATA_SETS[f.fuente] ?? (f.fuente || null),
    sat_fat: round(num(f.grasa_saturada_g)),
    vit_a: round(num(f.vit_a_rae_ug), 1),
    vit_c: round(num(f.vit_c_mg), 1),
    calcium: round(num(f.calcio_mg), 1),
    iron: round(num(f.hierro_mg)),
    magnesium: round(num(f.magnesio_mg), 1),
    potassium: round(num(f.potasio_mg), 1),
  };
}

/**
 * Where a food's value comes from: the table the verified list took it from (its own record id),
 * else USDA. Read by src/lib/dataSources.ts (parseReference).
 */
function referenceOf(id, pop) {
  const origin = String(pop?.valor_recomendado_origen || '');
  if (origin.startsWith('UK_') && pop.uk_id) return `cofid:${pop.uk_id}`;
  if (origin.startsWith('AU_') && pop.au_id) return `afcd:${pop.au_id}`;
  if (origin.startsWith('BR_') && pop.br_id) return `taco:${pop.br_id}`;
  return /^US\d+$/.test(id) ? `usda:${id.slice(2)}` : null;
}

/** Rows ready to insert. `foods` carry the values of view alimentos_app. Exported for tests. */
function prepare(foods, portions, popular) {
  // The verified list of popular foods has short everyday names ("Habichuelas rojas, cocidas")
  // where USDA's are long literal translations; the long name is kept for searching. Its values
  // are the ones of that list (alimentos_app), so its name always describes them.
  const popularById = new Map(popular.map((p) => [p.alimento_id, p]));
  const outFoods = [];
  for (const f of foods) {
    const kcal = num(f.kcal);
    const protein = num(f.proteina_g);
    const carbs = num(f.carbohidratos_g);
    const fat = num(f.grasa_g);
    if (!f.id || !f.nombre_es || kcal === null || protein === null || carbs === null || fat === null) continue;
    const pop = popularById.get(f.id);
    const synonyms = `${f.sinonimos || ''} ${pop?.sinonimos || ''}`.replace(/\|/g, ' ');
    const ref = referenceOf(f.id, pop);
    outFoods.push({
      id: f.id,
      name_es: (pop?.nombre_es || f.nombre_es).trim(),
      name_en: (f.nombre_en || f.nombre_es).trim(),
      search: normalize(`${pop?.nombre_es || ''} ${f.nombre_es} ${synonyms} ${f.nombre_en}`),
      category_es: f.categoria_es || null,
      category_en: f.categoria_en || null,
      kcal: round(kcal, 1),
      protein: round(protein),
      carbs: round(Math.max(0, carbs)),
      fat: round(fat),
      fiber: round(num(f.fibra_g)),
      // Macros from UK/AU/BR with USDA's sugar can give more sugar than carbs (owner's call, 7 Nov 2026):
      // that sugar is hidden, so it shows as "not available".
      // And sugar above the carbs (+0.5 g of rounding) is impossible: also hidden (24 November 2026).
      sugar: ref?.startsWith('usda:') && !(num(f.azucares_g) > carbs + 0.5) ? round(num(f.azucares_g)) : null,
      sodium: round(num(f.sodio_mg), 0),
      popular: Number(f.es_popular) === 1 ? 1 : 0,
      // 0 = another record with the same name is preferred: kept for saved foods, left out of search.
      preferred: Number(f.es_preferido) === 1 ? 1 : 0,
      ref,
      // For the traffic light and the Plato Come Feliz (src/lib/foodQuality.ts).
      ...qualityColumns(f),
    });
  }
  const ids = new Set(outFoods.map((f) => f.id));
  const perFood = new Map();
  for (const p of portions) {
    const grams = round(num(p.gramos), 1);
    // A portion under 0.05 g (a 0.02 g sweetener tablet) would round to 0 g: left out.
    if (!ids.has(p.alimento_id) || grams === null || grams <= 0 || grams > 5000) continue;
    const list = perFood.get(p.alimento_id) ?? [];
    if (list.length >= MAX_PORTIONS) continue;
    list.push({ food_id: p.alimento_id, label_es: portionLabel(p.porcion_es), label_en: portionLabel(p.porcion_en || p.porcion_es), grams });
    perFood.set(p.alimento_id, list);
  }
  return { foods: outFoods, portions: [...perFood.values()].flat() };
}

/*
 * USDA's own name and category (the food group is worked out from them), the macros of view
 * alimentos_app (the verified value for popular foods) and the rest of USDA's nutrients.
 */
const SOURCE_FOODS = `
  SELECT a.id, a.nombre_es, a.nombre_en, a.sinonimos, a.categoria_es, a.categoria_en, a.fuente, a.alcohol_g,
         v.kcal, v.proteina_g, v.carbohidratos_g, v.grasa_g, v.fibra_g,
         a.azucares_g, a.sodio_mg, a.grasa_saturada_g, a.vit_a_rae_ug, a.vit_c_mg, a.calcio_mg, a.hierro_mg, a.magnesio_mg, a.potasio_mg,
         v.es_popular, v.es_preferido
  FROM alimentos a JOIN alimentos_app v ON v.id = a.id
  ORDER BY a.rowid`;

function build(sourceFile, outFile) {
  const { DatabaseSync } = require('node:sqlite');
  const source = new DatabaseSync(sourceFile, { readOnly: true });
  const { foods, portions } = prepare(
    source.prepare(SOURCE_FOODS).all(),
    source.prepare('SELECT * FROM porciones ORDER BY rowid').all(),
    source.prepare('SELECT * FROM populares_rd').all(),
  );
  const ids = new Set(foods.map((f) => f.id));
  const searchRows = source.prepare('SELECT id, nombre_es, sinonimos, nombre_en FROM buscar').all().filter((r) => ids.has(r.id));
  source.close();
  fs.rmSync(outFile, { force: true });
  const db = new DatabaseSync(outFile);
  db.exec(`
    PRAGMA page_size = 4096;
    CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE foods (
      id TEXT PRIMARY KEY, name_es TEXT NOT NULL, name_en TEXT NOT NULL, search TEXT NOT NULL,
      category_es TEXT, category_en TEXT,
      kcal REAL NOT NULL, protein REAL NOT NULL, carbs REAL NOT NULL, fat REAL NOT NULL,
      fiber REAL, sugar REAL, sodium REAL, popular INTEGER NOT NULL, preferred INTEGER NOT NULL, ref TEXT,
      grp TEXT, prep TEXT, added_sugar TEXT, flags TEXT, data_set TEXT, sat_fat REAL, vit_a REAL, vit_c REAL, calcium REAL, iron REAL, magnesium REAL, potassium REAL
    ) WITHOUT ROWID;
    CREATE TABLE portions (food_id TEXT NOT NULL, label_es TEXT NOT NULL, label_en TEXT NOT NULL, grams REAL NOT NULL);
    CREATE VIRTUAL TABLE buscar USING fts5(id UNINDEXED, nombre_es, sinonimos, nombre_en, tokenize='unicode61 remove_diacritics 2');
  `);
  db.exec('BEGIN');
  const insFood = db.prepare(
    `INSERT INTO foods VALUES (:id, :name_es, :name_en, :search, :category_es, :category_en, :kcal, :protein, :carbs, :fat, :fiber, :sugar, :sodium, :popular, :preferred, :ref,
       :grp, :prep, :added_sugar, :flags, :data_set, :sat_fat, :vit_a, :vit_c, :calcium, :iron, :magnesium, :potassium)`,
  );
  for (const f of foods) insFood.run(f);
  const insPortion = db.prepare('INSERT INTO portions VALUES (:food_id, :label_es, :label_en, :grams)');
  for (const p of portions) insPortion.run(p);
  // The data package's own search index, as it is (one row per food).
  const insSearch = db.prepare('INSERT INTO buscar VALUES (:id, :nombre_es, :sinonimos, :nombre_en)');
  for (const r of searchRows) insSearch.run(r);
  const insMeta = db.prepare('INSERT INTO meta VALUES (?, ?)');
  insMeta.run('source', 'USDA FoodData Central (Foundation 2026-04, SR Legacy 2018-04, FNDDS 2021-2023), public domain; popular foods verified against UK CoFID 2021, AU AFCD R3, BR TACO 4 (data package v2.1, 2026-11-06)');
  insMeta.run('foods', String(foods.length));
  insMeta.run('portions', String(portions.length));
  insMeta.run('quality', 'grp, prep, added_sugar, flags (scripts/food-groups.js, review of 2026-10-03) and per-100 g sat fat (g), vitamin A (µg RAE), vitamin C, calcium, iron, magnesium, potassium (mg); NULL = not reported');
  db.exec('COMMIT');
  db.exec("CREATE INDEX portions_food ON portions(food_id); INSERT INTO buscar(buscar) VALUES ('optimize'); VACUUM;");
  db.close();
  return { foods: foods.length, portions: portions.length, bytes: fs.statSync(outFile).size };
}

module.exports = { normalize, parseCsv, portionLabel, prepare, qualityColumns, referenceOf };

/* global __dirname */
if (require.main === module) {
  const sourceFile = process.argv[2];
  if (!sourceFile) {
    console.error('Usage: node scripts/build-generic-foods.js <path to nutricion.sqlite>');
    process.exit(1);
  }
  const out = path.join(__dirname, '..', 'assets', 'data', 'generic-foods.db');
  console.log(build(sourceFile, out), '→', out);
}
