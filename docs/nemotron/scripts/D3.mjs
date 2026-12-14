#!/usr/bin/env node
// D3: Secretos posibles escritos en el repo - versión final

import fs from 'fs';
import path from 'path';

const OUTPUT_CSV = 'docs/nemotron/D3-SECRETOS.csv';

const PATTERNS = [
  { name: 'stripe_live', regex: /sk_live_[a-zA-Z0-9]{24,}/g, desc: 'Stripe live secret key' },
  { name: 'stripe_test', regex: /sk_test_[a-zA-Z0-9]{24,}/g, desc: 'Stripe test secret key' },
  { name: 'aws_access_key', regex: /AKIA[0-9A-Z]{16}/g, desc: 'AWS Access Key ID' },
  { name: 'aws_secret_key', regex: /(?:aws[_-]?secret|secret[_-]?access[_-]?key)\s*[:=]\s*["'][A-Za-z0-9/+=]{40}["']/gi, desc: 'AWS Secret Access Key' },
  { name: 'private_key', regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/g, desc: 'Private key' },
  { name: 'github_token', regex: /ghp_[A-Za-z0-9]{36}/g, desc: 'GitHub Personal Access Token' },
  { name: 'github_oauth', regex: /gho_[A-Za-z0-9]{36}/g, desc: 'GitHub OAuth Token' },
  { name: 'github_user', regex: /ghu_[A-Za-z0-9]{36}/g, desc: 'GitHub User Token' },
  { name: 'gitlab_token', regex: /glpat-[A-Za-z0-9_-]{20,}/g, desc: 'GitLab Personal Access Token' },
  { name: 'slack_token', regex: /xox[baprs]-[A-Za-z0-9-]{10,}/g, desc: 'Slack token' },
  { name: 'discord_token', regex: /[MN][A-Za-z\d]{23}\.[\w-]{6}\.[\w-]{27}/g, desc: 'Discord bot token' },
  { name: 'jwt_token', regex: /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, desc: 'JWT token' },
  { name: 'api_key_assignment', regex: /(?:api[_-]?key|apikey)\s*[:=]\s*["'][A-Za-z0-9_\-]{20,}["']/gi, desc: 'API key assignment' },
  { name: 'secret_assignment', regex: /(?:secret|client[_-]?secret)\s*[:=]\s*["'][A-Za-z0-9_\-]{20,}["']/gi, desc: 'Secret assignment' },
  { name: 'password_assignment', regex: /password\s*[:=]\s*["'][^"']{8,}["']/gi, desc: 'Password assignment' },
  { name: 'bearer_token', regex: /Bearer\s+[A-Za-z0-9_\-]{20,}/gi, desc: 'Bearer token' },
  { name: 'sendgrid_key', regex: /SG\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, desc: 'SendGrid API key' },
  { name: 'mailgun_key', regex: /key-[a-z0-9]{32}/g, desc: 'Mailgun API key' },
  { name: 'twilio_sid', regex: /AC[a-f0-9]{32}/g, desc: 'Twilio Account SID' },
  { name: 'twilio_token', regex: /auth[_-]?token\s*[:=]\s*["'][a-z0-9]{32}["']/gi, desc: 'Twilio Auth Token' },
  { name: 'firebase_key', regex: /AIza[0-9A-Za-z_-]{35}/g, desc: 'Firebase/API key (Google)' },
  { name: 'vercel_token', regex: /vercel[_-]?token\s*[:=]\s*["'][A-Za-z0-9_\-]{20,}["']/gi, desc: 'Vercel token' },
  { name: 'netlify_token', regex: /netlify[_-]?auth[_-]?token\s*[:=]\s*["'][A-Za-z0-9_\-]{20,}["']/gi, desc: 'Netlify auth token' },
];

const IGNORE_DIRS = ['node_modules', '.git', 'assets/ui/qa', 'assets/store', '.expo', 'dist', 'build', 'assets/atlas', 'docs/paquete-codigo'];
const IGNORE_EXTS = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.mp4', '.mov', '.bundle', '.gz', '.zip', '.apk', '.ipa', '.ttf', '.woff', '.woff2', '.eot', '.otf', '.ico', '.pdf', '.html', '.csv', '.txt'];

function shouldIgnore(file) {
  const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
  for (const dir of IGNORE_DIRS) {
    if (rel.includes(dir + '/') || rel.startsWith(dir + '/')) return true;
  }
  const ext = path.extname(file).toLowerCase();
  if (IGNORE_EXTS.includes(ext)) return true;
  return false;
}

const IGNORE_FILES = [
  'server/.dev.vars.example',
  'server/test/account.test.ts',
  'docs/ANALISIS-ESTATICOS-2026-12-10.md',
];

function isIgnoredFile(file) {
  const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
  return IGNORE_FILES.some(f => rel === f || rel.includes(f));
}

function isPlaceholder(value) {
  const placeholders = [
    'placeholder',
    'cambia-esto',
    'test-',
    'fake-',
    'dummy-',
    'example',
    'your-',
    'insert-',
    'add-your',
    'replace-',
    'sk-ant-secret',
    'test-gemini',
    'not-real',
    'short-pass',
    'admin-pass',
    'test-secret',
    'test-token',
    'whsec-test',
  ];
  const lower = value.toLowerCase();
  return placeholders.some(p => lower.includes(p));
}

function getAllFiles(dir) {
  const files = [];
  function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith('.') && entry.name !== 'node_modules') walk(full);
      } else if (!shouldIgnore(full)) {
        files.push(full);
      }
    }
  }
  walk(dir);
  return files;
}

function main() {
  const files = getAllFiles('.');
  console.log(`Analizando ${files.length} archivos...`);
  
  const results = [];
  
  for (const file of files) {
    if (isIgnoredFile(file)) continue;
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    const relFile = path.relative(process.cwd(), file).replace(/\\/g, '/');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const p of PATTERNS) {
        p.regex.lastIndex = 0;
        const matches = line.match(p.regex);
        if (matches) {
          for (const match of matches) {
            if (isPlaceholder(match)) continue;
            if (isIgnoredFile(file)) continue;
            
            const redacted = match.length > 12 ? match.substring(0, 6) + '[REDACTED]' + match.substring(match.length - 6) : '[REDACTADO]';
            results.push({
              archivo: relFile,
              linea: i + 1,
              tipo: p.name,
              patron: p.desc,
              valor_redactado: redacted,
              contexto: line.trim().substring(0, 120)
            });
          }
        }
      }
    }
  }
  
  console.log(`Total hallazgos: ${results.length}`);
  
  const csvLines = ['"archivo","linea","tipo","patron","valor_redactado","contexto"'];
  for (const r of results) {
    csvLines.push(`"${r.archivo}",${r.linea},"${r.tipo}","${r.patron}","${r.valor_redactado}","${r.contexto.replace(/"/g, '""')}"`);
  }
  fs.writeFileSync(OUTPUT_CSV, csvLines.join('\n'));
  console.log(`CSV escrito en ${OUTPUT_CSV} (${results.length} hallazgos)`);
  
  if (results.length === 0) {
    console.log('\n✅ NO HAY SECRETOS REALES EN EL REPO');
  } else {
    const byType = {};
    for (const r of results) {
      byType[r.tipo] = (byType[r.tipo] || 0) + 1;
    }
    console.log('Por tipo:', byType);
  }
}

main();