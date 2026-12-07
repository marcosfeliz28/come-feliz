import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { resolve } from 'node:path';

const root = resolve(process.argv[2] ?? '.');
const path = name => new URL(name, import.meta.url);
const readPkg = name => JSON.parse(readFileSync(path(name), 'utf8'));
const m = readPkg('datos-validacion.json');
const source = {};
for (const [file, expected] of Object.entries(m.sourceBlobs)) {
  const data = readFileSync(resolve(root, file));
  assert.equal(createHash('sha1').update('blob ' + data.length + '\0').update(data).digest('hex'), expected, file);
  source[file] = data.toString('utf8');
}
const fromTs = ts => import('data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(ts)).toString('base64'));
const { parsePlanContent, PLAN_LIMITS } = await fromTs(source['src/lib/planContent.ts']);
const { LOCAL_FOODS } = await fromTs(source['src/data/foods-latam.ts']);
const own = JSON.parse(source['src/data/own-exercises.json']);
const rawLimits = source['src/lib/routines.ts'].match(/export const ROUTINE_LIMITS = (\{[\s\S]+?\}) as const;/);
assert.ok(rawLimits, 'ROUTINE_LIMITS');
const r = Function('return (' + rawLimits[1] + ')')();
const foods = new Map(LOCAL_FOODS.map(f => [f.id, f]));
const exercises = new Map(own.map(f => [f.id, f]));
const canon = x => Array.isArray(x) ? x.map(canon) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, canon(x[k])])) : x;
const num = (x, l) => l === 'es' ? String(x).replace('.', ',') : String(x);
const range = (v, {min,max}) => Number.isInteger(v) && v >= min && v <= max;
const expectedLine = (t, l) => l === 'es'
  ? 'Totales diarios aproximados: ' + t.kcal + ' kcal · Proteína ' + num(t.protein,l) + ' g · Carbohidratos ' + num(t.carbs,l) + ' g · Grasa ' + num(t.fat,l) + ' g.'
  : 'Estimated daily totals: ' + t.kcal + ' kcal · Protein ' + num(t.protein,l) + ' g · Carbs ' + num(t.carbs,l) + ' g · Fat ' + num(t.fat,l) + ' g.';
const adultIntro = ['secado','base-4','gluteos-casa'];
const routineSignatures = new Set();
const menuSignatures = new Set();
let maxDifference = 0;
let checked = 0;
assert.equal(Object.keys(m.templates).length, 6);
for (const [id, template] of Object.entries(m.templates)) {
  const es = readPkg(id + '.es.json'), en = readPkg(id + '.en.json');
  const blocks = new Set();
  for (const p of [es, en]) {
    assert.deepEqual(canon(parsePlanContent(p)), canon(p), id);
    assert.equal(p.v, 2);
    assert.equal(p.kind, 'full');
    assert.equal(p.weeks, template.weeks);
    assert.equal(p.days.length, 28);
    assert.ok(p.days.length <= PLAN_LIMITS.days);
  }
  assert.notEqual(es.title, en.title, id);
  assert.notEqual(es.notes, en.notes, id);
  assert.equal(template.days.length, es.days.length);
  assert.equal(template.level === 'principiante', adultIntro.includes(id));
  for (let i = 0; i < template.days.length; i++) {
    const d = template.days[i], dayEs = es.days[i], dayEn = en.days[i];
    assert.equal(d.block, Math.floor(i/7)+1);
    assert.equal(d.day, i%7+1);
    assert.notEqual(dayEs.label, dayEn.label, id);
    const t = {kcal: 0, protein: 0, carbs: 0, fat: 0};
    assert.equal(d.meals.length, 4);
    for (let j = 0; j < d.meals.length; j++) {
      const a = d.meals[j], b = dayEs.meals[j], c = dayEn.meals[j];
      assert.notEqual(b.name, c.name, id);
      assert.equal(a.length, b.items.length);
      assert.equal(a.length, c.items.length);
      for (let k = 0; k < a.length; k++) {
        const [key, g] = a[k], f = foods.get(key);
        assert.ok(f && Number.isInteger(g) && g > 0 && g <= 300, id + ' ' + key);
        for (const [l, p] of [['es', b], ['en', c]]) assert.deepEqual(p.items[k], {food: f.name[l], amount: String(g) + ' g'});
        for (const k of Object.keys(t)) t[k] += f.per100g[k] * g / 100;
      }
    }
    const mealSig = JSON.stringify(d.meals.map(a => a.map(([id]) => id)));
    assert.ok(!menuSignatures.has(mealSig), id + ' repeated menu');
    menuSignatures.add(mealSig);
    for (const k of Object.keys(t)) t[k] = Number(t[k].toFixed(k === 'kcal' ? 0 : 1));
    assert.deepEqual(t, d.totals, id);
    for (const [l, p] of [['es', dayEs], ['en', dayEn]]) assert.equal(p.note.split('\n')[0], expectedLine(t,l));
    const difference = Math.abs(t.kcal - (4*t.protein + 4*t.carbs + 9*t.fat)) / t.kcal;
    assert.ok(difference <= 0.05, id + ' #' + (i+1) + ': ' + difference);
    maxDifference = Math.max(maxDifference, difference);
    const esx = dayEs.exercises ?? [], enx = dayEn.exercises ?? [];
    assert.ok(esx.length <= r.items && enx.length <= r.items);
    assert.deepEqual(esx.map(e => e.exercise), d.exerciseIds);
    assert.deepEqual(enx.map(e => e.exercise), d.exerciseIds);
    for (let k = 0; k < esx.length; k++) {
      const a = esx[k], b = enx[k], x = exercises.get(a.exercise);
      assert.ok(x && !m.heldVideos.includes(a.exercise), id + ' ' + a.exercise);
      assert.ok(template.level !== 'principiante' || x.nivel === 'principiante', id + ' ' + a.exercise);
      assert.equal(a.name, x.nombre);
      assert.equal(b.name, x.nombre_en);
      for (const n of ['sets','reps','rest']) assert.equal(a[n], b[n]);
      assert.match(a.sets, /^\d+$/);
      assert.ok(range(Number(a.sets), r.sets));
      const reps = a.reps.match(/^(\d+)( s)?$/);
      assert.ok(reps && range(Number(reps[1]), reps[2] ? r.seconds : r.reps));
      const rest = a.rest.match(/^(\d+) s$/);
      assert.ok(rest && range(Number(rest[1]), r.seconds));
    }
    checked++;
  }
  for(let i=0;i<4;i++) {
    const block = es.days.slice(i*7,(i+1)*7).map(d => d.exercises?.map(e => [e.exercise,e.sets,e.reps,e.rest]) ?? []);
    blocks.add(JSON.stringify(block));
  }
  assert.ok(blocks.size >= 3, id + ' progression');
  const sig = es.days.slice(0,7).map(d => d.exercises?.map(e => e.exercise) ?? []);
  const str = JSON.stringify(sig);
  assert.ok(!routineSignatures.has(str), id + ' repeated routine');
  routineSignatures.add(str);
  console.log('PASS', id, ': ES + EN, 28 days, exercise IDs, sets/reps/rest, source calculations and progression');
}
const relations = m.templates.aumento.days.map((v,i) => v.totals.kcal/m.templates.secado.days[i].totals.kcal);
assert.ok(relations.every(x => x >= 1.20 && x <= 1.30));
assert.equal(checked, 168);
console.log('PASS', checked, 'menu days;', 2*checked, 'localized rows; max energy gap', (100*maxDifference).toFixed(3) + '%; gain/cut', ((Math.min(...relations)-1)*100).toFixed(2)+'–'+((Math.max(...relations)-1)*100).toFixed(2)+'%');
