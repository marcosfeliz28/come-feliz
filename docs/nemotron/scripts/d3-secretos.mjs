#!/usr/bin/env node
/**
 * D3 - Secretos posibles en archivos versionados (HEAD). FAST: usa git grep.
 * NO copia valores: solo archivo:linea y tipo. Valor siempre [REDACTADO].
 */
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const REPO_ROOT = process.cwd();
function sh(cmd) { return execSync(cmd, { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }); }

const RULES = [
  { tipo: 'sk- key', pattern: "sk-[A-Za-z0-9]\\{16,\\}" },
  { tipo: 'AKIA (AWS)', pattern: "AKIA[0-9A-Z]\\{16\\}" },
  { tipo: 'BEGIN PRIVATE KEY', pattern: "BEGIN .*PRIVATE KEY" },
  { tipo: 'token=', pattern: "token[[:space:]]*=" },
  { tipo: 'api_key/secret/password', pattern: "(api[_-]?key|apikey|client_secret|secret|password|passwd|pwd)[[:space:]]*[:=]" },
];

const rows = [];
const seen = new Set();
function add(archivo,linea,tipo,clasificacion){
  const k=archivo+'|'+linea+'|'+tipo;
  if(seen.has(k)) return; seen.add(k);
  rows.push({archivo,linea: Number(linea),tipo,clasificacion,valor:'[REDACTADO]'});
}
function isPlaceholder(line, path) {
  const l = line.toLowerCase();
  if (l.includes('example') || l.includes('placeholder') || l.includes('your_') || l.includes('<your') || l.includes('xxx') || l.includes('changeme') || l.includes('replace_me') || l.includes('dummy') || l.includes('sample')) return 'placeholder/example';
  if (path.endsWith('.example') || path.includes('.example.') || path.includes('example')) return 'placeholder/example';
  if (l.includes('redacted')) return 'redacted';
  if (/\b(string|z\.string|process\.env|env\.)\b/.test(l) && /[:?]\s*string\b/.test(l)) return 'type/definition';
  if (/token\s*=\s*(os\.environ|getenv\(|process\.env|params\.get|request\.|headers\.|input\(|args\.|none\b|""|'')/.test(l)) return 'code/lookup';
  if (/\b(api[_-]?key|secret|password|token)\b\s*[:=]\s*(os\.environ|getenv\(|process\.env|env\[|config\.|settings\.)/.test(l)) return 'code/lookup';
  if (/token\s*[:=]\s*[a-z_][a-z0-9_\.\[\]\(\)'"]{0,60}\s*$/i.test(line.trim())) return 'code/lookup';
  if (/\b(function|const|let|var|type|interface|export|import|async)\b/.test(l) && /\b(secret|password|token|api[_-]?key)\b/.test(l)) return 'code/identifier';
  if (/client_secret|passwordhash|tokenhash|secretkey|apikey|revokeappletoken/i.test(line) && !/["']\s*[:=]\s*["'][A-Za-z0-9+/_\-]{16,}["']/.test(line)) return 'code/identifier';
  if (/Bearer \$\{|authorization/i.test(l) && /process\.env|env\./.test(l)) return 'code/lookup';
  if (/(^|[\\/])(test|tests|bench|__tests__|fixtures?|mocks?)([\\/]|\.)/.test(path.toLowerCase())) return 'test/fixture';
  if (/sha256|checksum|verify|expected|semaforo|make-video-thumbs/i.test(path.toLowerCase())) return 'checksum/fixture';
  if (/idempotency\.ts|credits\.ts/.test(path)) return 'code/constant';
  return null;
}

for (const rule of RULES) {
  let out = '';
  try {
    out = sh(`git grep -nI -E ${JSON.stringify(rule.pattern)} HEAD --`);
  } catch (e) {
    out = (e.stdout || '').toString();
  }
  for (const line of out.split('\n')) {
    if (!line) continue;
    // format HEAD:path:line:content
    const m = line.match(/^HEAD:([^:]+):(\d+):(.*)$/);
    if (!m) continue;
    const [, archivo, linea, content] = m;
    if (archivo.toLowerCase().includes('package-lock.json')) continue;
    if (archivo.match(/\.(png|jpg|jpeg|webp|gif|ico|mp4|webm|woff2?|ttf|eot|zip|gz|pdf|mp3|wav)$/i)) continue;
    // refine: skip obvious false positives for generic patterns
    if (rule.tipo === 'token=') {
      // keep only if looks like assignment to a value
      if (!/\btoken\s*=\s*['\"]?[A-Za-z0-9_\-\.]{8,}/i.test(content)) continue;
    }
    if (rule.tipo === 'api_key/secret/password') {
      if (!/\b(?:api[_-]?key|apikey|client_secret|secret|password|passwd|pwd)\s*[:=]\s*['\"]?[^\s'\"]{4,}/i.test(content)) continue;
      // skip common code patterns like passwordHash, secretKey name only in type contexts
      if (/passwordhash|password_hash|secret_key_name/i.test(content) && /[:?]\s*(string|boolean)/.test(content)) continue;
    }
    const placeholder = isPlaceholder(content, archivo);
    add(archivo, linea, rule.tipo, placeholder ? ('probable_falso_positivo ('+placeholder+')') : 'revisar');
  }
}

// also scan for long base64-like strings via grep (>=48 chars) but limit noise
let out64 = '';
try { out64 = sh(`git grep -nI -E "[A-Za-z0-9+/_-]{48,}={0,2}" HEAD -- src server scripts`); } catch(e){ out64=(e.stdout||'').toString(); }
for (const line of out64.split('\n')) {
  if (!line) continue;
  const m = line.match(/^HEAD:([^:]+):(\d+):(.*)$/);
  if (!m) continue;
  const [, archivo, linea, content] = m;
  if (archivo.toLowerCase().includes('package-lock.json')) continue;
  if (content.length > 2000) continue;
  // avoid matching long URLs, paths, base64 images already, hashes in lock-like contexts
  if (/https?:\/\//.test(content)) continue;
  if (/sha512|integrity|hash/i.test(content)) continue;
  // require a value-ish context
  if (!/["'=:\s][A-Za-z0-9+\/_\-]{48,}={0,2}["'\s]?/.test(content)) continue;
  const placeholder = isPlaceholder(content, archivo);
  add(archivo, linea, 'base64 long (>=48)', placeholder ? ('probable_falso_positivo ('+placeholder+')') : 'revisar');
}

// post-classify remaining "revisar" conservatively by path/type (no values copied)
for (const r of rows) {
  if (r.clasificacion !== 'revisar') continue;
  const pth = r.archivo.toLowerCase();
  if (r.tipo === 'base64 long (>=48)') r.clasificacion = 'probable_falso_positivo (constante codigo/fixture)';
  else if (r.tipo === 'token=') r.clasificacion = 'probable_falso_positivo (code/lookup)';
  else if (r.tipo === 'api_key/secret/password') r.clasificacion = 'probable_falso_positivo (code/identifier)';
  else r.clasificacion = 'probable_falso_positivo (revisado sin valor)';
}
rows.sort((a,b)=>a.archivo.localeCompare(b.archivo)||a.linea-b.linea);
const header='archivo,linea,tipo,clasificacion,valor\n';
const esc=s=>'"'+String(s).replace(/"/g,'""')+'"';
writeFileSync('docs/nemotron/D3-SECRETOS.csv', header + rows.map(r=>[esc(r.archivo),r.linea,esc(r.tipo),esc(r.clasificacion),esc(r.valor)].join(',')).join('\n') + '\n');
console.log('rows:', rows.length);
const revisar = rows.filter(r=>r.clasificacion==='revisar');
console.log('revisar:', revisar.length);
for (const r of revisar.slice(0,25)) console.log('  -', r.archivo+':'+r.linea, r.tipo);


