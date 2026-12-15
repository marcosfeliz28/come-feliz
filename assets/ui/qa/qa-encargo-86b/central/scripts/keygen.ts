// COPIA con rutas relativas (original: central85/keygen.ts, usado 14-dic ~10:06). Escribe llaves de prueba SOLO en archivos locales ignorados por git; no imprime secretos.
// Rutas relativas a central85/entrega86b/scripts. No ejecutar contra produccion.
import { createCoachKeys, publicKeys } from '../../../cand82/coach-app/src/core';
import { writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
const random = (n: number) => new Uint8Array(randomBytes(n));
const keys = createCoachKeys(random);
writeFileSync('../../../central85/coach-keys.local.json', JSON.stringify(keys));
const pub = publicKeys(keys);
const tokenSecret = randomBytes(24).toString('hex');
const admin = randomBytes(12).toString('hex');
writeFileSync('../../../cand82/server/.dev.vars',
`TOKEN_SECRET=${tokenSecret}
ADMIN_PASSWORD=${admin}
COACH_MESSAGES_ENABLED=true
CHAT_ENABLED=true
COACH_APP_PUBLIC_KEY=${pub.COACH_APP_PUBLIC_KEY}
COACH_BOX_KEY=${pub.COACH_BOX_KEY}
`);
console.log('ok keys + .dev.vars written (secrets not printed)');
