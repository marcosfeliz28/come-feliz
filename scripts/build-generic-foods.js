#!/usr/bin/env node
/*
 * Builds assets/data/generic-foods.db, the read-only list of generic foods bundled with the app,
 * from the owner's nutrition data package (USDA FoodData Central: Foundation, SR Legacy, FNDDS,
 * with Spanish names, Dominican/Latin synonyms and household portions).
 *
 *   node scripts/build-generic-foods.js <folder with alimentos.csv, porciones.csv, populares_rd_latam_verificados.csv>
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
  return v === '' || v === undefined || !Number.isFinite(n) ? null : n;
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

/** Rows ready to insert, from the CSV objects. Exported for tests. */
function prepare(foods, portions, popular) {
  // The verified list of popular foods has short everyday names ("Habichuelas rojas, cocidas")
  // where USDA's are long literal translations; the long name is kept for searching. The short name
  // is only used when that list recommends USDA's own value: otherwise it may describe another
  // preparation (its "Yuca hervida" is USDA's cassava cooked with fat, 191 kcal).
  const popularById = new Map(popular.map((p) => [p.alimento_id, p]));
  const outFoods = [];
  for (const f of foods) {
    const kcal = num(f.kcal);
    const protein = num(f.proteina_g);
    const carbs = num(f.carbohidratos_g);
    const fat = num(f.grasa_g);
    if (!f.id || !f.nombre_es || kcal === null || protein === null || carbs === null || fat === null) continue;
    const pop = popularById.get(f.id);
    const shortName = pop && String(pop.valor_recomendado_origen || '').startsWith('USDA') ? pop.nombre_es : null;
    const synonyms = `${f.sinonimos || ''} ${pop?.sinonimos || ''}`.replace(/\|/g, ' ');
    outFoods.push({
      id: f.id,
      name_es: (shortName || f.nombre_es).trim(),
      name_en: (f.nombre_en || f.nombre_es).trim(),
      search: normalize(`${pop?.nombre_es || ''} ${f.nombre_es} ${synonyms} ${f.nombre_en}`),
      category_es: f.categoria_es || null,
      category_en: f.categoria_en || null,
      kcal: round(kcal, 1),
      protein: round(protein),
      carbs: round(Math.max(0, carbs)),
      fat: round(fat),
      fiber: round(num(f.fibra_g)),
      sugar: round(num(f.azucares_g)),
      sodium: round(num(f.sodio_mg), 0),
      popular: pop || f.popular_rd === 'True' ? 1 : 0,
      // For the traffic light and the Plato Come Feliz (src/lib/foodQuality.ts).
      ...qualityColumns(f),
    });
  }
  const ids = new Set(outFoods.map((f) => f.id));
  const perFood = new Map();
  for (const p of portions) {
    const grams = num(p.gramos);
    if (!ids.has(p.alimento_id) || grams === null || grams <= 0 || grams > 5000) continue;
    const list = perFood.get(p.alimento_id) ?? [];
    if (list.length >= MAX_PORTIONS) continue;
    list.push({ food_id: p.alimento_id, label_es: portionLabel(p.porcion_es), label_en: portionLabel(p.porcion_en || p.porcion_es), grams: round(grams, 1) });
    perFood.set(p.alimento_id, list);
  }
  return { foods: outFoods, portions: [...perFood.values()].flat() };
}

function build(folder, outFile) {
  const { DatabaseSync } = require('node:sqlite');
  const read = (name) => parseCsv(fs.readFileSync(path.join(folder, name), 'utf8'));
  const { foods, portions } = prepare(read('alimentos.csv'), read('porciones.csv'), read('populares_rd_latam_verificados.csv'));
  fs.rmSync(outFile, { force: true });
  const db = new DatabaseSync(outFile);
  db.exec(`
    PRAGMA page_size = 4096;
    CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE foods (
      id TEXT PRIMARY KEY, name_es TEXT NOT NULL, name_en TEXT NOT NULL, search TEXT NOT NULL,
      category_es TEXT, category_en TEXT,
      kcal REAL NOT NULL, protein REAL NOT NULL, carbs REAL NOT NULL, fat REAL NOT NULL,
      fiber REAL, sugar REAL, sodium REAL, popular INTEGER NOT NULL,
      grp TEXT, prep TEXT, added_sugar TEXT, flags TEXT, data_set TEXT, sat_fat REAL, vit_a REAL, vit_c REAL, calcium REAL, iron REAL, magnesium REAL, potassium REAL
    ) WITHOUT ROWID;
    CREATE TABLE portions (food_id TEXT NOT NULL, label_es TEXT NOT NULL, label_en TEXT NOT NULL, grams REAL NOT NULL);
  `);
  db.exec('BEGIN');
  const insFood = db.prepare(
    `INSERT INTO foods VALUES (:id, :name_es, :name_en, :search, :category_es, :category_en, :kcal, :protein, :carbs, :fat, :fiber, :sugar, :sodium, :popular,
       :grp, :prep, :added_sugar, :flags, :data_set, :sat_fat, :vit_a, :vit_c, :calcium, :iron, :magnesium, :potassium)`,
  );
  for (const f of foods) insFood.run(f);
  const insPortion = db.prepare('INSERT INTO portions VALUES (:food_id, :label_es, :label_en, :grams)');
  for (const p of portions) insPortion.run(p);
  const insMeta = db.prepare('INSERT INTO meta VALUES (?, ?)');
  insMeta.run('source', 'USDA FoodData Central (Foundation 2026-04, SR Legacy 2018-04, FNDDS 2021-2023), public domain');
  insMeta.run('foods', String(foods.length));
  insMeta.run('portions', String(portions.length));
  insMeta.run('quality', 'grp, prep, added_sugar, flags (scripts/food-groups.js, review of 2026-10-03) and per-100 g sat fat (g), vitamin A (µg RAE), vitamin C, calcium, iron, magnesium, potassium (mg); NULL = not reported');
  db.exec('COMMIT');
  db.exec('CREATE INDEX portions_food ON portions(food_id); VACUUM;');
  db.close();
  return { foods: foods.length, portions: portions.length, bytes: fs.statSync(outFile).size };
}

module.exports = { normalize, parseCsv, portionLabel, prepare, qualityColumns };

/* global __dirname */
if (require.main === module) {
  const folder = process.argv[2];
  if (!folder) {
    console.error('Usage: node scripts/build-generic-foods.js <folder with the CSV files>');
    process.exit(1);
  }
  const out = path.join(__dirname, '..', 'assets', 'data', 'generic-foods.db');
  console.log(build(folder, out), '→', out);
}
