#!/usr/bin/env node
/*
 * Makes the Ed25519 key pair that signs each service's validity in «Retos y planes» (docs/FASE_B.md).
 *
 *   node scripts/plans-signing-key.mjs --private-out <ruta-segura>
 *
 * The private key is created in a new file with mode 0600 and is never printed. Feed that file to
 * `wrangler secret put PLANS_SIGNING_KEY`, then delete it securely. The public key is printed and
 * goes in the app as PLANS_PUBLIC_KEY in src/config.ts.
 * Run it once; a new pair invalidates what the phones have until they sync again.
 */
import { open } from "node:fs/promises";

const toB64Url = (bytes) => Buffer.from(bytes).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const args = process.argv.slice(2);
if (args.length !== 2 || args[0] !== "--private-out" || !args[1]) {
  console.error("Uso: node scripts/plans-signing-key.mjs --private-out <ruta-segura>");
  process.exit(2);
}

const pair = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
const privateKey = toB64Url(new Uint8Array(await crypto.subtle.exportKey("pkcs8", pair.privateKey)));
const publicKey = toB64Url(new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey)));
const privateFile = await open(args[1], "wx", 0o600);
try {
  await privateFile.writeFile(`${privateKey}\n`, { encoding: "utf8" });
} finally {
  await privateFile.close();
}
console.error(`Clave privada guardada sin mostrarla: ${args[1]}`);
console.log(`PLANS_PUBLIC_KEY (src/config.ts):         ${publicKey}`);
