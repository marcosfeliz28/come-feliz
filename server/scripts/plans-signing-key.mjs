#!/usr/bin/env node
/*
 * Makes the Ed25519 key pair that signs each service's validity in «Retos y planes» (docs/FASE_B.md).
 *
 *   node scripts/plans-signing-key.mjs
 *
 * Prints two lines. The PRIVATE one goes to the server as a secret, never in the repository:
 *   npx wrangler secret put PLANS_SIGNING_KEY   (paste it when asked)
 * The PUBLIC one goes in the app: PLANS_PUBLIC_KEY in src/config.ts.
 * Run it once; a new pair invalidates what the phones have until they sync again.
 */
const toB64Url = (bytes) => Buffer.from(bytes).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const pair = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
const privateKey = toB64Url(new Uint8Array(await crypto.subtle.exportKey("pkcs8", pair.privateKey)));
const publicKey = toB64Url(new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey)));
console.log(`PLANS_SIGNING_KEY (secreto del servidor): ${privateKey}`);
console.log(`PLANS_PUBLIC_KEY (src/config.ts):         ${publicKey}`);
