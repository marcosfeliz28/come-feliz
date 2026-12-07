import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { stripTypeScriptTypes } from 'node:module';

const anchors = [
  [
    "export type Supplement = {",
    "export type SupplementEvidenceByUse = {\n  use: { es: string; en: string };\n  level: SupplementEvidence;\n  note: { es: string; en: string };\n  source: string;\n};\n\nexport type Supplement = {"
  ],
  [
    "  evidence: SupplementEvidence;",
    "  evidence: SupplementEvidence;\n  evidenceByUse?: SupplementEvidenceByUse[];"
  ],
  [
    "  'evidence',",
    "  'evidence',\n  'evidenceByUse',"
  ],
  [
    "  const onlyManufacturer =",
    "  let evidenceByUse: SupplementEvidenceByUse[] | undefined;\n  if (raw.evidenceByUse !== undefined) {\n    const entries = raw.evidenceByUse;\n    const ep = at + '.evidenceByUse';\n    if (!Array.isArray(entries) || entries.length < 1 || entries.length > 4) return fail(ep, 'must have 1–4 items');\n    const used = { es: new Set<string>(), en: new Set<string>() };\n    evidenceByUse = entries.map((item, i): SupplementEvidenceByUse => {\n      const ip = ep + '[' + i + ']';\n      if (!isRecord(item) || Object.keys(item).sort().join(',') !== 'level,note,source,use') return fail(ip, 'expected {use, level, note, source}');\n      const use = pair(item.use, ip + '.use', 5, 120);\n      const note = pair(item.note, ip + '.note', 20, 220);\n      for (const lang of ['es', 'en'] as const) {\n        for (const f of USE_FORBIDDEN) if (f.re.test(use[lang])) fail(ip + '.use.' + lang, 'forbidden text (' + f.label + ')');\n        const key = use[lang].normalize('NFC').replace(/\\s+/g, ' ').toLowerCase();\n        if (used[lang].has(key)) fail(ip + '.use.' + lang, 'duplicate use');\n        used[lang].add(key);\n      }\n      const level = item.level as SupplementEvidence;\n      if (!SUPPLEMENT_EVIDENCE.includes(level)) fail(ip + '.level', 'unknown evidence level');\n      const source = item.source;\n      if (typeof source !== 'string' || !sources.some((s) => s.url === source && s.kind !== 'fabricante')) return fail(ip + '.source', 'must reference a non-manufacturer URL from sources');\n      return {use, level, note, source};\n    });\n  }\n  const onlyManufacturer ="
  ],
  [
    "  if (aka) out.aka = aka;",
    "  if (evidenceByUse) out.evidenceByUse = evidenceByUse;\n  if (aka) out.aka = aka;"
  ]
];

export function proposeParser(source) {
  for (const [anchor,replacement] of anchors) {
    assert.equal(source.split(anchor).length,2,'Anchor changed; stop and inspect: '+anchor);
    source=source.replace(anchor,replacement);
  }
  return source;
}

export async function runChecks(source,base,draft) {
  const from=ts=>import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(ts,{mode:'strip'})).toString('base64'));
  const before=await from(source), after=await from(proposeParser(source));
  assert.equal(base.length,512);
  const canonical=(p,card)=>{try{return p.parseSupplements([card]);}catch(e){return e.message;}};
  let skips=0;
  for(const card of base){const b=canonical(before,card),a=canonical(after,card);assert.deepEqual(a,b,'Baseline drift '+card.id);if(typeof b==='string')skips++;}
  const entries=draft.entries;
  assert.equal(entries.length,30);
  assert.equal(new Set(entries.map(x=>x.id)).size,30);
  assert.equal(entries.flatMap(x=>x.evidenceByUse).length,47);
  const byId=new Map(entries.map(x=>[x.id,x]));
  const patched=base.map(card=>{
    const p=byId.get(card.id);
    if(!p)return card;
    assert.equal(card.evidence,p.baseEvidence);
    assert.ok(p.sources.length<=3);
    assert.ok(!card.dose||p.sources.some(x=>x.url===card.dose.source));
    return {...card,sources:p.sources,evidenceByUse:p.evidenceByUse.map(({ref,...x})=>{
      const r=draft.references[ref];assert.equal(r.url,x.source);assert.ok(r.section&&r.quote&&r.name);return x;
    })};
  });
  assert.equal(after.parseSupplements(patched.filter(x=>byId.has(x.id))).filter(x=>x.evidenceByUse).length,30);
  const caffeine=patched.find(x=>x.id==='caffeine');
  const bad=(uses,re,card=caffeine)=>assert.throws(()=>after.parseSupplements([{...card,evidenceByUse:uses}]),re);
  const u=caffeine.evidenceByUse[0];
  bad([],/1–4/);
  bad(Array(5).fill(u),/1–4/);
  bad([{...u,use:{es:u.use.es}}],/exactly es and en/);
  bad([{...u,note:{...u.note,en:'x'.repeat(221)}}],/length/);
  bad([{...u,level:'unrecognized'}],/unknown evidence/);
  bad([{...u,source:'https://nih.gov/unused/'}],/reference/);
  bad([{...u,unexpected:true}],/expected/);
  bad([u,u],/duplicate use/);
  const label=base.flatMap(x=>x.sources).find(s=>s.kind==='fabricante' && /ods\.od\.nih\.gov/.test(s.url)); assert.ok(label);
  bad([{...u,source:label.url}],/non-manufacturer/,{...caffeine,sources:[caffeine.sources.find(x=>x.url===u.source),label]});
  assert.equal(caffeine.evidenceByUse[0].level,'fuerte');
  assert.equal(caffeine.evidenceByUse[1].level,'moderada');
  assert.equal(patched.find(x=>x.id==='creatine').evidence,'moderada');
  return {base:512,entries:30,uses:47,negativeCases:9,unmodifiedCatalogParity:true,baselineRejected:skips};
}

if (process.argv[1] && process.argv[1].endsWith('verificar-29.mjs')) {
  const [root,json=new URL('./evidence-by-use.json',import.meta.url)]=process.argv.slice(2);
  assert.ok(root,'node verificar-29.mjs /ruta/al/worktree');
  const content=readFileSync(json,'utf8'), data=JSON.parse(content);
  const source=readFileSync(root+'/src/lib/supplements.ts','utf8');
  const base=Object.keys(data.catalogSnapshot.blobs).flatMap(p=>JSON.parse(readFileSync(root+'/'+p,'utf8')));
  console.log(JSON.stringify(await runChecks(source,base,data),null,2));
  console.log('SHA-256 evidence-by-use.json:',createHash('sha256').update(content).digest('hex'));
}
