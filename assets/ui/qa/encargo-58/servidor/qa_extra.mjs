// Extra checks (localhost only): IP limiter vs. client-sent CF-Connecting-IP, retry of the ECONNRESET case.
const PORT = process.argv[2] ?? "8858";
const BASE = `http://127.0.0.1:${PORT}`;
const b64u = (b) => Buffer.from(b).toString("base64url");
const rnd = (n) => b64u(crypto.getRandomValues(new Uint8Array(n)));
async function post(path, body, headers = {}) {
  const url = new URL(path, BASE);
  if (url.hostname !== "127.0.0.1") throw new Error("non-local");
  const r = await fetch(url, { method: "POST", body, headers: { "Content-Type": "application/json", ...headers } });
  return { status: r.status, text: (await r.text()).slice(0, 160) };
}
async function badSession(ip) {
  const pair = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const id = "cf_" + b64u(new Uint8Array(await crypto.subtle.digest("SHA-256", pub)));
  const body = JSON.stringify({ appUserId: id, publicKey: b64u(pub), timestamp: Date.now(), signature: rnd(64) });
  return post("/v1/session", body, ip ? { "CF-Connecting-IP": ip } : {});
}
const tally = async (n, fn) => { const c = {}; let first = null; for (let i = 0; i < n; i++) { const r = await fn(i); c[r.status] = (c[r.status] ?? 0) + 1; if (r.status === 429 && first === null) first = i + 1; } return { c, first }; };

console.log("A) 150 firmas inválidas más, misma IP (ya iban 200):", JSON.stringify(await tally(150, () => badSession())));
console.log("B) 150 firmas inválidas con CF-Connecting-IP rotando:", JSON.stringify(await tally(150, (i) => badSession(`10.77.${i >> 8}.${i & 255}`))));
console.log("C) /v1/coach-app/threads sin firma (reintento):", JSON.stringify(await post("/v1/coach-app/threads", "{}")));
