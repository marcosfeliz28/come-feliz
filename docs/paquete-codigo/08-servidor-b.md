# Come Feliz — paquete 08-servidor-b: Servidor (Cloudflare Worker)

Candidato: `wt/cand15` (fe10a6bb). Parte 2 de 2 de esta área.
Formato: cada archivo va tras `### FILE: <ruta> (commit <sha del último cambio>)` y lleva numeración `  N| código`. Cita siempre `archivo:línea`. Si algo no está aquí, di «no está en el paquete».

Archivos de este paquete:
- server/src/pages/admin.ts
- server/src/pages/layout.ts
- server/src/pages/legal.ts
- server/src/pages/panel.ts
- server/src/router.ts
- server/src/routes/account.ts
- server/src/routes/admin.ts
- server/src/routes/aiReport.ts
- server/src/routes/analyze.ts
- server/src/routes/assistant.ts
- server/src/routes/chat.ts
- server/src/routes/coach.ts
- server/src/routes/coachMessages.ts
- server/src/routes/content.ts
- server/src/routes/credits.ts
- server/src/routes/intake.ts
- server/src/routes/panel.ts
- server/src/routes/plans.ts
- server/src/routes/products.ts
- server/src/routes/session.ts
- server/src/routes/webhooks.ts
- server/tsconfig.json
- server/vitest.config.ts
- server/wrangler.jsonc

---

### FILE: server/src/pages/admin.ts (commit 9770723f)
```ts
  1| /**
  2|  * GET /admin — self-contained admin panel (Spanish, mobile first). All user data is rendered with
  3|  * textContent; the page never builds HTML from data.
  4|  */
  5| import type { Env } from "../env";
  6| import { appName } from "../env";
  7| import { escapeHtml } from "../lib/http";
  8| import { BASE_CSS } from "./layout";
  9| 
 10| const ADMIN_CSS = `
 11| .wrap { max-width: 640px; }
 12| label { display: block; font-weight: 600; font-size: 14px; margin: 14px 0 6px; }
 13| input, select {
 14|   width: 100%; font: inherit; padding: 12px 14px; border-radius: 12px;
 15|   border: 1px solid var(--border); background: var(--bg); color: var(--text);
 16| }
 17| input:focus, select:focus, button:focus-visible, a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
 18| .row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
 19| .button.full { width: 100%; margin-top: 18px; }
 20| .button:disabled { opacity: .6; cursor: default; }
 21| .button.whatsapp { background: #1FA855; }
 22| .button.whatsapp:hover { background: #178F47; }
 23| h1 { font-size: 24px; }
 24| h2 { margin: 0 0 4px; }
 25| .result { margin-top: 16px; text-align: center; border: 2px solid var(--accent); }
 26| .big-code {
 27|   font: 700 30px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
 28|   letter-spacing: 2px; margin: 10px 0; color: var(--accent); overflow-wrap: anywhere;
 29| }
 30| .actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 12px; }
 31| .list-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 32px; }
 32| .list-header h2 { margin: 0; }
 33| #search { margin: 10px 0 12px; }
 34| .item { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 14px 16px; margin-bottom: 10px; }
 35| .item-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
 36| .name { font-size: 17px; overflow-wrap: anywhere; }
 37| .code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 15px; margin-top: 2px; }
 38| .meta { font-size: 14px; color: var(--muted); }
 39| .note { font-size: 14px; color: var(--muted); font-style: italic; margin-top: 4px; overflow-wrap: anywhere; }
 40| .badge { font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px; white-space: nowrap; }
 41| .badge.ok { background: var(--ok-soft); color: var(--ok); }
 42| .badge.warn { background: var(--warn-soft); color: var(--warn); }
 43| .badge.bad { background: var(--bad-soft); color: var(--bad); }
 44| .item-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
 45| .chip {
 46|   font: inherit; font-size: 14px; font-weight: 600; padding: 8px 12px; border-radius: 10px;
 47|   border: 1px solid var(--border); background: var(--bg); color: var(--text); cursor: pointer; text-decoration: none;
 48| }
 49| .chip:hover { border-color: var(--accent); }
 50| .chip.danger { color: var(--bad); }
 51| .chip:disabled { opacity: .5; cursor: default; }
 52| .error { color: var(--bad); font-size: 14px; margin: 10px 0 0; }
 53| .link-btn { background: none; border: 0; color: var(--accent); font: inherit; font-weight: 600; cursor: pointer; padding: 6px 0; }
 54| #toast {
 55|   position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%);
 56|   background: var(--text); color: var(--bg); padding: 12px 18px; border-radius: 12px;
 57|   font-size: 15px; box-shadow: 0 6px 24px rgba(0,0,0,.25); max-width: calc(100% - 32px); z-index: 10;
 58| }
 59| .offscreen { position: fixed; left: -9999px; top: 0; }
 60| [hidden] { display: none !important; }
 61| `;
 62| 
 63| const ADMIN_JS = `
 64| (function () {
 65|   "use strict";
 66|   var $ = function (id) { return document.getElementById(id); };
 67|   var config = {};
 68|   try { config = JSON.parse($("config").textContent || "{}"); } catch (e) {}
 69|   var APP = config.appName || "Come Feliz";
 70|   var KEY = "cf_admin_password";
 71|   var memoryPassword = "";
 72|   var codes = [];
 73|   var toastTimer = null;
 74| 
 75|   function getPassword() {
 76|     try { return sessionStorage.getItem(KEY) || memoryPassword; } catch (e) { return memoryPassword; }
 77|   }
 78|   function setPassword(value) {
 79|     memoryPassword = value || "";
 80|     try {
 81|       if (value) sessionStorage.setItem(KEY, value); else sessionStorage.removeItem(KEY);
 82|     } catch (e) {}
 83|   }
 84| 
 85|   function el(tag, className, text) {
 86|     var node = document.createElement(tag);
 87|     if (className) node.className = className;
 88|     if (text !== undefined && text !== null) node.textContent = String(text);
 89|     return node;
 90|   }
 91| 
 92|   function toast(message) {
 93|     var t = $("toast");
 94|     t.textContent = message;
 95|     t.hidden = false;
 96|     clearTimeout(toastTimer);
 97|     toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
 98|   }
 99| 
100|   function AuthError() {}
101| 
102|   async function api(path, options) {
103|     options = options || {};
104|     var headers = { "Authorization": "Bearer " + getPassword() };
105|     var init = { method: options.method || "GET", headers: headers, cache: "no-store" };
106|     if (options.body !== undefined) {
107|       headers["Content-Type"] = "application/json";
108|       init.body = JSON.stringify(options.body);
109|     }
110|     var res;
111|     try {
112|       res = await fetch("/admin/api" + path, init);
113|     } catch (e) {
114|       throw new Error("Sin conexión. Revisa tu internet e inténtalo de nuevo.");
115|     }
116|     var data = null;
117|     try { data = await res.json(); } catch (e) {}
118|     if (res.status === 401) {
119|       logout();
120|       showLoginError((data && data.message) || "Contraseña incorrecta.");
121|       throw new AuthError();
122|     }
123|     if (!res.ok) throw new Error((data && data.message) || ("Error del servidor (" + res.status + ")."));
124|     return data;
125|   }
126| 
127|   function handleError(e) {
128|     if (e instanceof AuthError) return;
129|     toast(e && e.message ? e.message : "Algo salió mal.");
130|   }
131| 
132|   function showLoginError(message) {
133|     var p = $("login-error");
134|     p.textContent = message;
135|     p.hidden = false;
136|   }
137| 
138|   function showLogin() {
139|     $("login-view").hidden = false;
140|     $("main-view").hidden = true;
141|     $("logout").hidden = true;
142|     $("password").focus();
143|   }
144| 
145|   function showMain() {
146|     $("login-view").hidden = true;
147|     $("main-view").hidden = false;
148|     $("logout").hidden = false;
149|   }
150| 
151|   function logout() {
152|     setPassword("");
153|     codes = [];
154|     renderList();
155|     $("result").hidden = true;
156|     showLogin();
157|   }
158| 
159|   function whatsappLink(c) {
160|     var message = "¡Hola " + c.clientName + "! 🎉 Tu código de " + APP + " es " + c.code +
161|       ". Es válido hasta el " + c.expiresOn + ". Abre la app → pestaña Coach → «Tengo un código» y escríbelo.";
162|     return "https://wa.me/?text=" + encodeURIComponent(message);
163|   }
164| 
165|   async function copyText(text) {
166|     try {
167|       await navigator.clipboard.writeText(text);
168|       return true;
169|     } catch (e) {
170|       var area = document.createElement("textarea");
171|       area.value = text;
172|       area.setAttribute("readonly", "");
173|       area.className = "offscreen";
174|       document.body.appendChild(area);
175|       area.select();
176|       var ok = false;
177|       try { ok = document.execCommand("copy"); } catch (e2) {}
178|       document.body.removeChild(area);
179|       return ok;
180|     }
181|   }
182| 
183|   var lastCreated = null;
184| 
185|   function showResult(c) {
186|     lastCreated = c;
187|     $("result-name").textContent = c.clientName;
188|     $("result-code").textContent = c.code;
189|     $("result-date").textContent = c.expiresOn;
190|     $("wa-btn").href = whatsappLink(c);
191|     $("result").hidden = false;
192|     $("result").scrollIntoView({ behavior: "smooth", block: "center" });
193|   }
194| 
195|   function normalize(value) {
196|     return String(value || "").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/[\\s-]+/g, "");
197|   }
198| 
199|   var STATUS = {
200|     active: { label: "Activo", cls: "ok" },
201|     expired: { label: "Vencido", cls: "warn" },
202|     revoked: { label: "Revocado", cls: "bad" }
203|   };
204| 
205|   function renderItem(c) {
206|     var item = el("article", "item");
207|     var top = el("div", "item-top");
208|     top.appendChild(el("strong", "name", c.clientName));
209|     var status = STATUS[c.status] || STATUS.expired;
210|     top.appendChild(el("span", "badge " + status.cls, status.label));
211|     item.appendChild(top);
212|     item.appendChild(el("div", "code", c.code));
213|     item.appendChild(el("div", "meta", "Vence: " + c.expiresOn + " · Dispositivos: " + c.devices + "/" + c.maxDevices));
214|     if (c.note) item.appendChild(el("div", "note", c.note));
215| 
216|     var actions = el("div", "item-actions");
217|     function addButton(label, className, handler, disabled) {
218|       var b = el("button", "chip" + (className ? " " + className : ""), label);
219|       b.type = "button";
220|       b.disabled = !!disabled;
221|       b.addEventListener("click", function () { handler(b); });
222|       actions.appendChild(b);
223|       return b;
224|     }
225|     if (c.status !== "revoked") {
226|       addButton("+1 mes", "", function (b) { runAction(c, "extend", b); });
227|       addButton("Revocar", "danger", function (b) { runAction(c, "revoke", b); });
228|     }
229|     addButton("Liberar dispositivos", "", function (b) { runAction(c, "reset", b); }, c.devices === 0);
230|     if (c.status !== "active") {
231|       addButton("Eliminar", "danger", function (b) { deleteCode(c, b); });
232|     }
233|     if (c.status === "active") {
234|       var share = el("a", "chip", "WhatsApp");
235|       share.href = whatsappLink(c);
236|       share.target = "_blank";
237|       share.rel = "noopener noreferrer";
238|       actions.appendChild(share);
239|       addButton("Copiar", "", async function () {
240|         toast((await copyText(c.code)) ? "Código copiado" : "No se pudo copiar");
241|       });
242|     }
243|     item.appendChild(actions);
244|     return item;
245|   }
246| 
247|   function renderList() {
248|     var query = normalize($("search").value);
249|     var list = $("list");
250|     list.replaceChildren();
251|     var shown = codes.filter(function (c) {
252|       return !query || normalize(c.clientName).indexOf(query) !== -1 || normalize(c.code).indexOf(query) !== -1;
253|     });
254|     shown.forEach(function (c) { list.appendChild(renderItem(c)); });
255|     $("empty").hidden = codes.length !== 0;
256|     $("no-results").hidden = !(codes.length && !shown.length);
257|     $("count").textContent = !codes.length ? "" :
258|       (shown.length === codes.length ? codes.length + " en total" : shown.length + " de " + codes.length);
259|   }
260| 
261|   async function loadCodes() {
262|     var data = await api("/codes");
263|     codes = (data && data.codes) || [];
264|     renderList();
265|   }
266| 
267|   function replaceCode(updated) {
268|     codes = codes.map(function (c) { return c.id === updated.id ? updated : c; });
269|     if (lastCreated && lastCreated.id === updated.id && updated.status === "active") showResult(updated);
270|     renderList();
271|   }
272| 
273|   async function runAction(c, action, button) {
274|     if (action === "revoke" &&
275|         !confirm("¿Revocar el código de " + c.clientName + "? Dejará de funcionar de inmediato.")) return;
276|     if (action === "reset" &&
277|         !confirm("¿Liberar los dispositivos de " + c.clientName + "? Tendrá que volver a escribir el código en su teléfono.")) return;
278|     button.disabled = true;
279|     var path = "/codes/" + encodeURIComponent(c.id) + "/" +
280|       (action === "extend" ? "extend" : action === "revoke" ? "revoke" : "reset-devices");
281|     try {
282|       var data = await api(path, { method: "POST", body: action === "extend" ? { months: 1 } : {} });
283|       replaceCode(data.code);
284|       toast(action === "extend" ? "Extendido hasta el " + data.code.expiresOn :
285|         action === "revoke" ? "Código revocado" : "Dispositivos liberados");
286|     } catch (e) {
287|       handleError(e);
288|       button.disabled = false;
289|     }
290|   }
291| 
292|   async function deleteCode(c, button) {
293|     if (!confirm("¿Eliminar definitivamente el código de " + c.clientName +
294|         "? Se borrarán su nombre, su nota y sus dispositivos. No se puede deshacer.")) return;
295|     button.disabled = true;
296|     try {
297|       await api("/codes/" + encodeURIComponent(c.id) + "/delete", { method: "POST", body: {} });
298|       codes = codes.filter(function (x) { return x.id !== c.id; });
299|       if (lastCreated && lastCreated.id === c.id) { lastCreated = null; $("result").hidden = true; }
300|       renderList();
301|       toast("Código eliminado");
302|     } catch (e) {
303|       handleError(e);
304|       button.disabled = false;
305|     }
306|   }
307| 
308|   function fillSelect(select, from, to, selected, label) {
309|     for (var i = from; i <= to; i++) {
310|       var option = el("option", "", label(i));
311|       option.value = String(i);
312|       if (i === selected) option.selected = true;
313|       select.appendChild(option);
314|     }
315|   }
316| 
317|   // --- wiring ---
318|   $("app-name").textContent = APP;
319|   document.title = "Panel · " + APP;
320|   fillSelect($("months"), 1, 12, 1, function (n) { return n === 1 ? "1 mes" : n + " meses"; });
321|   fillSelect($("max-devices"), 1, 5, 2, function (n) { return n === 1 ? "1 dispositivo" : n + " dispositivos"; });
322| 
323|   $("login-form").addEventListener("submit", async function (ev) {
324|     ev.preventDefault();
325|     var password = $("password").value;
326|     if (!password) return;
327|     $("login-error").hidden = true;
328|     setPassword(password);
329|     var button = $("login-btn");
330|     button.disabled = true;
331|     try {
332|       await loadCodes();
333|       $("password").value = "";
334|       showMain();
335|     } catch (e) {
336|       if (!(e instanceof AuthError)) showLoginError(e.message);
337|     } finally {
338|       button.disabled = false;
339|     }
340|   });
341| 
342|   $("logout").addEventListener("click", logout);
343| 
344|   $("create-form").addEventListener("submit", async function (ev) {
345|     ev.preventDefault();
346|     var name = $("client-name").value.trim();
347|     if (!name) { toast("Escribe el nombre del cliente."); $("client-name").focus(); return; }
348|     var button = $("create-btn");
349|     button.disabled = true;
350|     try {
351|       var data = await api("/codes", {
352|         method: "POST",
353|         body: {
354|           clientName: name,
355|           months: Number($("months").value),
356|           maxDevices: Number($("max-devices").value),
357|           note: $("note").value.trim()
358|         }
359|       });
360|       codes.unshift(data.code);
361|       renderList();
362|       showResult(data.code);
363|       $("client-name").value = "";
364|       $("note").value = "";
365|       $("months").value = "1";
366|       $("max-devices").value = "2";
367|     } catch (e) {
368|       handleError(e);
369|     } finally {
370|       button.disabled = false;
371|     }
372|   });
373| 
374|   $("copy-btn").addEventListener("click", async function () {
375|     if (!lastCreated) return;
376|     toast((await copyText(lastCreated.code)) ? "Código copiado" : "No se pudo copiar");
377|   });
378| 
379|   $("search").addEventListener("input", renderList);
380| 
381|   $("refresh").addEventListener("click", async function () {
382|     try { await loadCodes(); toast("Lista actualizada"); } catch (e) { handleError(e); }
383|   });
384| 
385|   if (getPassword()) {
386|     loadCodes().then(showMain, function (e) { if (!(e instanceof AuthError)) { showMain(); handleError(e); } });
387|   } else {
388|     showLogin();
389|   }
390| })();
391| `;
392| 
393| export function renderAdminPage(env: Env, nonce: string): string {
394|   // JSON inside <script type="application/json">: escape "<" so the data can never close the tag.
395|   const config = JSON.stringify({ appName: appName(env) }).replace(/</g, "\\u003c");
396|   return `<!doctype html>
397| <html lang="es">
398| <head>
399| <meta charset="utf-8">
400| <meta name="viewport" content="width=device-width, initial-scale=1">
401| <meta name="robots" content="noindex, nofollow">
402| <title>Panel · ${escapeHtml(appName(env))}</title>
403| <link rel="icon" href="data:,">
404| <style nonce="${nonce}">${BASE_CSS}${ADMIN_CSS}</style>
405| </head>
406| <body>
407| <div class="wrap">
408|   <header class="top">
409|     <span class="brand"><span class="brand-dot" aria-hidden="true"></span><span><span id="app-name"></span> · Panel</span></span>
410|     <button id="logout" class="link-btn" type="button" hidden>Salir</button>
411|   </header>
412| 
413|   <section id="login-view" hidden>
414|     <div class="card">
415|       <h1>Panel del coach</h1>
416|       <p class="muted">Escribe tu contraseña de administrador para gestionar los códigos.</p>
417|       <form id="login-form" autocomplete="on">
418|         <label for="password">Contraseña</label>
419|         <input id="password" type="password" autocomplete="current-password" required>
420|         <p id="login-error" class="error" role="alert" hidden></p>
421|         <button id="login-btn" class="button full" type="submit">Entrar</button>
422|       </form>
423|     </div>
424|   </section>
425| 
426|   <section id="main-view" hidden>
427|     <div class="card">
428|       <h2>Nuevo código</h2>
429|       <p class="muted">Crea un código para que tu cliente active el nivel Coach en la app.</p>
430|       <form id="create-form" autocomplete="off">
431|         <label for="client-name">Nombre del cliente</label>
432|         <input id="client-name" maxlength="80" required placeholder="Ej.: Ana Pérez">
433|         <div class="row">
434|           <div>
435|             <label for="months">Duración</label>
436|             <select id="months"></select>
437|           </div>
438|           <div>
439|             <label for="max-devices">Máx. dispositivos</label>
440|             <select id="max-devices"></select>
441|           </div>
442|         </div>
443|         <label for="note">Nota (opcional)</label>
444|         <input id="note" maxlength="300" placeholder="Ej.: plan de 3 meses, pagó en efectivo">
445|         <button id="create-btn" class="button full" type="submit">Crear código</button>
446|       </form>
447|     </div>
448| 
449|     <div id="result" class="card result" hidden>
450|       <p class="muted">Código para <strong id="result-name"></strong></p>
451|       <p id="result-code" class="big-code"></p>
452|       <p class="muted">Válido hasta el <span id="result-date"></span></p>
453|       <div class="actions">
454|         <button id="copy-btn" class="button" type="button">Copiar</button>
455|         <a id="wa-btn" class="button whatsapp" target="_blank" rel="noopener noreferrer">Enviar por WhatsApp</a>
456|       </div>
457|     </div>
458| 
459|     <div class="list-header">
460|       <h2>Códigos <span id="count" class="muted"></span></h2>
461|       <button id="refresh" class="link-btn" type="button">Actualizar</button>
462|     </div>
463|     <input id="search" type="search" placeholder="Buscar por nombre…" aria-label="Buscar por nombre">
464|     <div id="list"></div>
465|     <p id="empty" class="muted" hidden>Todavía no hay códigos. Crea el primero arriba.</p>
466|     <p id="no-results" class="muted" hidden>No hay códigos con ese nombre.</p>
467|   </section>
468| 
469|   <div id="toast" role="status" aria-live="polite" hidden></div>
470| </div>
471| <script type="application/json" id="config">${config}</script>
472| <script nonce="${nonce}">${ADMIN_JS}</script>
473| </body>
474| </html>`;
475| }
476| 
477| export function adminCsp(nonce: string): string {
478|   return [
479|     "default-src 'none'",
480|     `script-src 'nonce-${nonce}'`,
481|     `style-src 'nonce-${nonce}'`,
482|     "connect-src 'self'",
483|     "img-src data:",
484|     "base-uri 'none'",
485|     "form-action 'none'",
486|     "frame-ancestors 'none'",
487|   ].join("; ");
488| }
```

### FILE: server/src/pages/layout.ts (commit 9770723f)
```ts
  1| /** Shared styling for the HTML pages (public pages and admin panel). */
  2| import { escapeHtml } from "../lib/http";
  3| 
  4| export const BASE_CSS = `
  5| :root {
  6|   --accent: #D9480F;
  7|   --accent-strong: #B83D0C;
  8|   --accent-soft: #FDE5D8;
  9|   --text: #1B1B1F;
 10|   --muted: #5F5B57;
 11|   --bg: #FFF8F3;
 12|   --card: #FFFFFF;
 13|   --border: #EFE3DA;
 14|   --ok: #2B8A3E;
 15|   --ok-soft: #E3F4E6;
 16|   --warn: #9C6500;
 17|   --warn-soft: #FFF1D6;
 18|   --bad: #C92A2A;
 19|   --bad-soft: #FDE2E2;
 20|   color-scheme: light dark;
 21| }
 22| @media (prefers-color-scheme: dark) {
 23|   :root {
 24|     --accent: #FF7A3D;
 25|     --accent-strong: #FF9160;
 26|     --accent-soft: #3A2318;
 27|     --text: #F3EEEA;
 28|     --muted: #B5ADA7;
 29|     --bg: #141316;
 30|     --card: #1E1C20;
 31|     --border: #2F2B30;
 32|     --ok: #69DB7C;
 33|     --ok-soft: #1D3322;
 34|     --warn: #FFC56B;
 35|     --warn-soft: #3A2E17;
 36|     --bad: #FF8787;
 37|     --bad-soft: #3B1F21;
 38|   }
 39| }
 40| * { box-sizing: border-box; }
 41| html { -webkit-text-size-adjust: 100%; }
 42| body {
 43|   margin: 0;
 44|   background: var(--bg);
 45|   color: var(--text);
 46|   font: 16px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
 47| }
 48| a { color: var(--accent); }
 49| a:hover { color: var(--accent-strong); }
 50| .wrap { max-width: 760px; margin: 0 auto; padding: 20px 16px 48px; }
 51| .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 18px; text-decoration: none; color: var(--text); }
 52| .brand-dot { width: 28px; height: 28px; border-radius: 8px; background: var(--accent); display: inline-block; }
 53| header.top { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }
 54| nav.links { display: flex; gap: 14px; flex-wrap: wrap; font-size: 14px; }
 55| h1 { font-size: 28px; line-height: 1.25; margin: 8px 0 4px; }
 56| h2 { font-size: 20px; margin: 28px 0 8px; }
 57| h3 { font-size: 17px; margin: 20px 0 6px; }
 58| p, li { color: var(--text); }
 59| .muted { color: var(--muted); }
 60| .card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 20px; }
 61| .button {
 62|   display: inline-block; background: var(--accent); color: #fff; border: 0; border-radius: 12px;
 63|   padding: 12px 18px; font-weight: 600; font-size: 16px; text-decoration: none; cursor: pointer;
 64| }
 65| .button:hover { background: var(--accent-strong); color: #fff; }
 66| footer.bottom { margin-top: 40px; font-size: 14px; color: var(--muted); }
 67| `;
 68| 
 69| export interface PageOptions {
 70|   lang: "es" | "en";
 71|   title: string;
 72|   appName: string;
 73|   /** Pre-rendered, already-escaped HTML for the <main> element. */
 74|   body: string;
 75|   /** Pre-rendered, already-escaped HTML for the header navigation. */
 76|   nav?: string;
 77|   footer?: string;
 78| }
 79| 
 80| export function renderPage(opts: PageOptions): string {
 81|   return `<!doctype html>
 82| <html lang="${opts.lang}">
 83| <head>
 84| <meta charset="utf-8">
 85| <meta name="viewport" content="width=device-width, initial-scale=1">
 86| <title>${escapeHtml(opts.title)} · ${escapeHtml(opts.appName)}</title>
 87| <link rel="icon" href="data:,">
 88| <style>${BASE_CSS}</style>
 89| </head>
 90| <body>
 91| <div class="wrap">
 92| <header class="top">
 93|   <a class="brand" href="/support${opts.lang === "en" ? "?lang=en" : ""}"><span class="brand-dot" aria-hidden="true"></span>${escapeHtml(opts.appName)}</a>
 94|   ${opts.nav ?? ""}
 95| </header>
 96| <main>
 97| ${opts.body}
 98| </main>
 99| ${opts.footer ? `<footer class="bottom">${opts.footer}</footer>` : ""}
100| </div>
101| </body>
102| </html>`;
103| }
104| 
105| /** CSP for the static public pages: no scripts at all. */
106| export const PUBLIC_PAGE_CSP =
107|   "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
```

### FILE: server/src/pages/legal.ts (commit c3bbf1e6)
```ts
  1| /**
  2|  * Public pages: /privacy, /terms, /support (required by the app stores) and /data (sources and licences
  3|  * of the food data). Spanish by default, ?lang=en.
  4|  */
  5| import type { Env } from "../env";
  6| import { appName, coachName, contactEmail, creditConfig, whatsappNumber } from "../env";
  7| import { escapeHtml } from "../lib/http";
  8| import { renderPage } from "./layout";
  9| import { MACROS_INCLUDED_PHOTOS, PHOTO_PACK_SIZE } from "../../../src/lib/serviceCatalog";
 10| 
 11| export type PageKind = "privacy" | "terms" | "support" | "data" | "delete-account";
 12| type Lang = "es" | "en";
 13| 
 14| interface Ctx {
 15|   app: string; // escaped
 16|   owner: string; // escaped
 17|   phone: string; // escaped, human readable
 18|   wa: string; // escaped https://wa.me/<number>
 19|   email: string; // escaped, "" while not configured
 20|   q: string; // "" or "?lang=en"
 21|   plusPhotos: number; // credits included with Plus/Coach (one-time purchase)
 22|   packPhotos: number; // credits per photo pack
 23|   coachPhotos: number; // credits per Coach month
 24|   coachDays: number; // days per Coach month
 25| }
 26| 
 27| /** 18296101655 → "+1 (829) 610-1655". */
 28| export function formatPhone(digits: string): string {
 29|   if (/^1\d{10}$/.test(digits)) {
 30|     return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
 31|   }
 32|   return `+${digits}`;
 33| }
 34| 
 35| const TITLES: Record<PageKind, Record<Lang, string>> = {
 36|   privacy: { es: "Política de privacidad", en: "Privacy Policy" },
 37|   terms: { es: "Términos de uso", en: "Terms of Use" },
 38|   support: { es: "Soporte", en: "Support" },
 39|   data: { es: "Datos de alimentos", en: "Food data" },
 40|   "delete-account": { es: "Borrar tu cuenta", en: "Delete your account" },
 41| };
 42| 
 43| const EFFECTIVE: Record<Lang, string> = {
 44|   es: "Vigente desde el 29 de noviembre de 2026",
 45|   en: "Effective November 29, 2026",
 46| };
 47| 
 48| function privacyEs(c: Ctx): string {
 49|   return `
 50| <p><strong>${c.app}</strong> («la app») es una aplicación para contar calorías creada por <strong>${c.owner}</strong> («nosotros»). Esta política explica qué datos usa la app, para qué los usa, con quién se comparten y cuánto tiempo se guardan.</p>
 51| 
 52| <h2>Resumen</h2>
 53| <ul>
 54|   <li>No necesitas una cuenta: no te pedimos correo ni contraseña. Si quieres, puedes vincular tus compras con Apple o con Google (opcional); aun así no guardamos tu correo ni tu nombre. La app puede pedirte un nombre de pila opcional, que se queda solo en tu teléfono.</li>
 55|   <li>Tu diario de comidas, peso, agua, perfil y ajustes se guardan en tu dispositivo, no en nuestros servidores.</li>
 56|   <li>Antes de tu primera foto con IA te pedimos permiso para enviarla a Anthropic. Las fotos no las guardamos.</li>
 57|   <li>No vendemos tus datos personales.</li>
 58| </ul>
 59| 
 60| <h2>1. Datos que se guardan en tu dispositivo</h2>
 61| <p>Tu nombre de pila (si decides escribirlo), tu diario de comidas, tus registros de peso y agua, tu perfil (los datos que usas para calcular tu meta, como estatura, peso u objetivo) y tus ajustes se guardan en tu teléfono. No se envían a nuestros servidores. Si desinstalas la app, estos datos se borran. La app te permite exportarlos o hacer una copia de seguridad; tú decides dónde guardar ese archivo. En el modo Avanzado puedes guardar medidas del cuerpo (también solo en tu teléfono y en tus copias de seguridad) y fotos de progreso: esas fotos se guardan solo en tu teléfono, sin la ubicación, no se envían a nadie y no van en las copias de seguridad de Come Feliz. Lo mismo vale para las fotos que tomas para anotar una comida después: solo se envían a analizar si tú lo pides (con el aviso de la sección 2) y se borran cuando marcas que ya la anotaste.</p>
 62| <p>La copia de seguridad del propio teléfono es otra cosa: la hacen Apple o Google en tu cuenta, si la tienes activada, y nosotros no la vemos. En iPhone, la app deja tu diario y tus fotos fuera de la copia de iCloud y de la del ordenador: para pasarlos a otro iPhone, guarda un respaldo de Come Feliz y restáuralo en el nuevo. En Android, la copia de Google incluye solo tu diario, y solo si el teléfono tiene bloqueo de pantalla (Google la cifra con él); tus fotos de progreso pasan a un teléfono nuevo solo si copias los datos de teléfono a teléfono, con cable o por wifi. En los dos puedes guardar cualquier foto de progreso donde quieras con su botón de compartir. La lista de alimentos de la app no va en esas copias: la app la vuelve a crear. Lo que solo vale para el teléfono anterior (la cuenta vinculada, las compras guardadas en el teléfono, tu permiso para la IA y los recordatorios programados) no pasa al nuevo: allí se comprueba o se pide otra vez.</p>
 63| 
 64| <h2>2. Fotos analizadas con inteligencia artificial</h2>
 65| <p>Antes de tu primera foto con IA, la app te pide permiso para enviar tus fotos a Anthropic. Cuando usas esta función, la foto se envía a nuestro servidor y, desde allí, a <strong>Anthropic</strong> (el modelo de IA Claude), con el único fin de estimar los alimentos del plato y sus calorías y nutrientes. A Anthropic solo le llega la foto con las instrucciones del análisis: ni tu nombre, ni tu diario, ni tus identificadores. Nosotros no guardamos las fotos: se procesan y se descartan. Si en el futuro cambiamos de proveedor de IA, la app te volverá a pedir permiso antes de enviar ninguna foto. Puedes retirar este permiso cuando quieras en Ajustes → «Fotos con IA»: tus fotos siguientes no se enviarán hasta que vuelvas a aceptar. Anthropic las trata como proveedor de servicios según su <a href="https://www.anthropic.com/legal/privacy">política de privacidad</a>.</p>
 66| <p>Para aplicar el límite diario de fotos y evitar cobros duplicados, nuestro servidor guarda, asociado a tu identificador anónimo de compras: cuántas fotos analizaste cada día y un registro de cada análisis con el resultado nutricional (los alimentos y cantidades estimados), si salió bien o por qué falló, el modelo usado y el número de «tokens» consumidos. Ese registro nunca incluye la foto.</p>
 67| <p>Si usas «Reportar un problema con este resultado» después de una foto con IA, nuestro servidor guarda, asociado a tu identificador anónimo de compras: el motivo que elegiste, tu comentario si escribes uno y lo que la app te mostró (los alimentos, sus gramos y sus calorías). Nunca la foto. Lo usamos solo para revisar y mejorar la foto con IA, y se borra a los 180 días o al eliminar tu cuenta vinculada.</p>
 68| 
 69| <h2>3. Búsqueda de productos y códigos de barras</h2>
 70| <p>La búsqueda de alimentos por nombre funciona dentro de la app. Cuando escaneas un código de barras, el código se envía primero a nuestro servidor, que lo busca en su lista de productos y no lo guarda. Si no lo encuentra, o cuando pides buscar un producto por su nombre en el supermercado, el código o el texto buscado se envían a <a href="https://world.openfoodfacts.org/privacy">Open Food Facts</a>, una base de datos abierta de alimentos. En ninguno de los dos casos enviamos datos que te identifiquen, aunque, como en cualquier conexión a internet, se recibe la dirección IP de tu conexión. Las fuentes de los datos de alimentos están en <a href="/data${c.q}">Datos de alimentos</a>.</p>
 71| <p>Si anotas comidas por voz, usas el dictado del teclado de tu teléfono: Apple o Google convierten tu voz en texto según los ajustes de tu teléfono y sus propias políticas. Come Feliz no graba audio ni pide permiso de micrófono; solo recibe el texto, que se interpreta en el teléfono sin enviarlo a nuestro servidor.</p>
 72| 
 73| <h2>4. Compras</h2>
 74| <p>Las compras las procesan Apple (App Store) o Google (Google Play); nosotros no recibimos los datos de tu tarjeta. Usamos <a href="https://www.revenuecat.com/privacy">RevenueCat</a> para gestionar y restaurar las compras mediante un identificador de usuario anónimo, que no contiene tu nombre ni tu correo. La app lo obtiene de una clave aleatoria que crea en tu teléfono y guarda en su almacenamiento seguro (no se copia a otros dispositivos ni a las copias de seguridad); con esa clave demuestra a nuestro servidor que las peticiones vienen de tu teléfono, sin que la clave privada salga nunca de él. Nuestro servidor consulta a RevenueCat, con ese identificador, tus permisos y tu lista de compras (qué productos compraste, cuándo y si fueron reembolsados) para comprobar si tienes acceso a las herramientas de pago (Macros Avanzada, Rutina Avanzada o la Versión completa) y calcular tus créditos de fotos con IA. Guarda temporalmente el resultado de esa consulta y, por cada compra que da créditos (identificada por el número de transacción de la tienda), cuántos créditos da y cuántos se han usado; así, restaurar tus compras en otro teléfono no duplica los créditos (ver «Cuánto tiempo guardamos los datos»).</p>
 75| 
 76| <h3>Vincular tus compras con Apple o Google (opcional)</h3>
 77| <p>En Ajustes puedes vincular tus compras con «Iniciar sesión con Apple» o con Google, para usar tus compras, tus créditos de fotos con IA y tus retos y planes en otro teléfono. Es opcional: sin vincular, la app funciona igual, y tu diario nunca sale de tu teléfono. Al vincular, Apple o Google envían a la app un comprobante firmado de tu inicio de sesión, que nuestro servidor verifica. Guardamos solo el identificador opaco que Apple o Google asignan a tu cuenta para esta app (no tu correo, tu nombre ni tu foto, aunque Google los incluya en el comprobante), el identificador anónimo de compras de la cuenta vinculada y, por cada teléfono vinculado, un resumen (hash) de su clave pública con la fecha en que se vinculó y la de su último uso. No guardamos el comprobante: solo un hash suyo hasta que caduca, para que no se pueda usar dos veces. Usamos estos datos únicamente para comprobar que un teléfono pertenece a la misma persona antes de darle acceso a esas compras. En Ajustes puedes desvincular un teléfono o eliminar la cuenta vinculada (te pediremos iniciar sesión otra vez). Al eliminarla borramos el identificador de Apple o Google, los teléfonos vinculados y su relación con el identificador de compras; tus compras siguen en Apple, Google y RevenueCat. Cuando quitas un teléfono de la cuenta, o sales de ella desde ese teléfono, guardamos que ese teléfono fue quitado (el resumen de su clave, el identificador de compras de la cuenta y la fecha), para que no pueda volver a usar esas compras sin iniciar sesión otra vez; ese registro se conserva aunque elimines la cuenta. Con Apple también puedes retirar el acceso en los ajustes del iPhone (tu nombre → «Iniciar sesión con Apple»).</p>
 78| 
 79| <p>Retos y planes con ${c.owner}, cuando estén disponibles: para comprarlos hace falta una cuenta vinculada con Apple o Google. Nuestro servidor guarda el registro de cada compra de retos, planes, herramientas y fotos (número de transacción, producto, fecha y, si la hubo, la devolución; se conserva como historial aunque haya devolución), el estado de cada reto o plan (en qué día empezó, cuándo termina y si lo pausaste) y las marcas de avance que hagas en la app (qué comidas, series y días marcaste). Las usamos solo para darte acceso a tu reto o plan en tus teléfonos. Se borran con «Borrar mis datos del plan» o al eliminar la cuenta; el registro mínimo de la compra se conserva para que la misma compra no cuente dos veces.</p>
 80| 
 81| <h2>5. Anuncios</h2>
 82| <p>La versión gratuita muestra anuncios de Google AdMob. Al abrir la app, el SDK de Google consulta primero si en tu país hace falta un formulario de consentimiento y, donde la ley lo exige, te lo muestra; solo después se inicia la publicidad. AdMob puede usar el identificador de publicidad de tu dispositivo y datos técnicos similares para mostrar y medir anuncios. En iPhone se te pide permiso mediante App Tracking Transparency (ATT): si no lo das, la app pide a AdMob solo anuncios no personalizados. En Android no existe ese permiso: donde no se exige el formulario (por ejemplo, en República Dominicana), AdMob puede usar el ID de publicidad salvo que lo borres o desactives en los ajustes del teléfono (Ajustes → Google → Anuncios, o Privacidad → Anuncios). Si retiras tu consentimiento en Ajustes → «Privacidad de anuncios» dentro de la app (cuando aplica), la app deja de pedir anuncios. No hay anuncios ni se inicia AdMob mientras tengas una compra que los quite: Macros Avanzada, Rutina Avanzada o la Versión completa; un plan con coach mientras dura; un reto mientras dura. Si tienes varias a la vez, los anuncios no vuelven hasta que termine la última. Más información: <a href="https://policies.google.com/technologies/partner-sites">cómo usa Google los datos</a>.</p>
 83| 
 84| <h2>6. Códigos, resúmenes y mensajes del coach</h2>
 85| <p>La versión de la app que se publica en las tiendas no canjea códigos: todo se compra dentro de la app con Apple o Google. Los antiguos códigos propios de la app (formato MF-XXXX-XXXX) están desactivados. Si en una versión de prueba canjeas un código oficial de Apple o de Google, nosotros solo sabemos, a través de RevenueCat, que ese producto se compró y cuándo: no recibimos tu nombre ni tu correo.</p>
 86| <p>El seguimiento de los planes con coach es por el chat de la app (sección 4). Si una compra anterior tuya lo incluía, puedes además enviarle a tu coach un resumen de tu día o de tu semana por WhatsApp: tu nombre si lo escribiste, las fechas, calorías y macros, los días anotados y el agua; el peso, solo si lo activas. Tú eliges qué datos van y lees el mensaje antes de enviarlo. Solo se envía si tú lo decides: la app abre WhatsApp con el mensaje escrito y eres tú quien lo manda desde tu cuenta. El resumen no pasa por nuestro servidor.</p>
 87| <p>Tu coach puede escribir mensajes cortos que la app te muestra en Hoy (para todos o solo para sus clientes con un plan). Si activas «Mensajes del coach como notificación», guardamos en nuestro servidor el identificador de notificaciones de tu teléfono junto con tu identificador anónimo de compras y tu idioma, y el mensaje se entrega a través del servicio de notificaciones de Expo y de Apple o Google. Si lo apagas, lo borramos.</p>
 88| 
 89| <h3>Chat con tu coach y archivos (PDF)</h3>
 90| <p>Si tu plan incluye el chat con ${c.owner}, tus mensajes, tus notas de voz y los archivos PDF (por ejemplo tu plan) viajan <strong>cifrados de extremo a extremo</strong>: nuestro servidor solo guarda texto cifrado y no puede leerlos. Los mensajes de texto se guardan en el servidor hasta 12 meses, y las notas de voz y los PDF, 90 días; después se borran. Pasados esos plazos ya no puedes volver a descargar un PDF del servidor, así que guárdalo antes. Además, tu teléfono y el equipo de ${c.owner} guardan una copia descifrada para que puedas leerlos: tú decides qué haces con lo que guardas o compartes desde la app. Si ${c.owner} usa su asistente con inteligencia artificial para preparar una respuesta o un resumen, el texto de ese chat, ya descifrado en su programa, se envía a Anthropic (Claude) para redactar un borrador; sin tu nombre ni tus datos de contacto, y Come Feliz no lo guarda. Las respuestas automáticas, si ${c.owner} las enciende, solo envían textos que él mismo aprobó antes, y no sirven como servicio de emergencias: si estás en peligro, llama al 911 o a tu número de emergencias.</p>
 91| <p>Tu plan y sus versiones: cuando ${c.owner} ajusta tu plan, el servidor guarda cada versión cifrada de extremo a extremo (no puede leerlas), junto con la nota «Qué cambió», que también va cifrada, para que puedas consultar las anteriores en «Mi plan». Se borran al retirar el plan, con «Borrar mis datos del plan» o al eliminar la cuenta. El aviso «Tu plan se actualizó» no lleva el contenido.</p>
 92| <p>Revisión semanal: el recordatorio es una notificación local que programa tu teléfono, sin contenido; el día y la hora se quedan en el teléfono. Las medidas (cintura y cadera) y las fotos de progreso son opcionales. Las medidas van dentro del mensaje cifrado de la revisión. Las fotos solo salen del teléfono si activas «Enviar las fotos»: antes se reducen y se les quitan los datos de ubicación, y viajan cifradas de extremo a extremo como los demás adjuntos del chat; el servidor las guarda 90 días sin poder verlas y después las borra. ${c.owner} las ve en su programa, sin guardarlas en disco. Si no activas el envío, las fotos se guardan solo en tu teléfono, con tus fotos de progreso. La app no interpreta tus medidas ni tus fotos.</p>
 93| 
 94| <h2>7. Datos técnicos</h2>
 95| <p>Nuestro servidor funciona en Cloudflare. Como cualquier servicio web, procesa datos técnicos como la dirección IP para responder a la app y proteger el servicio. Para evitar abusos, contamos por dirección IP las consultas de compras a RevenueCat y las sesiones que abren los teléfonos nuevos, por teléfono (un resumen cifrado de su clave, no su número ni su nombre) las sesiones que abre cada uno, y por identificador de compras, las actualizaciones que pide la app. Para que una sesión no se pueda reutilizar, guardamos la hora de la última sesión de cada identificador. Nuestros registros técnicos nunca incluyen tus fotos ni los comprobantes o identificadores de Apple o Google. Todas las conexiones están cifradas (HTTPS).</p>
 96| 
 97| <h2>8. Cuánto tiempo guardamos los datos</h2>
 98| <ul>
 99|   <li>Fotos: no se guardan.</li>
100|   <li>Registros de cada análisis con IA (resultado nutricional, modelo y tokens, nunca la foto): se borran entre 2 y 3 días después.</li>
101|   <li>Contadores diarios de fotos: se borran a los 45 días.</li>
102|   <li>Reportes de un resultado de la foto con IA (motivo, comentario y lo que mostró la app, nunca la foto): 180 días, o hasta que elimines tu cuenta vinculada.</li>
103|   <li>Resultado de la consulta a RevenueCat (permisos y créditos de fotos calculados): vale como máximo 1 hora (60 segundos si no tienes acceso) y se borra en un máximo de 24 horas.</li>
104|   <li>Registro de créditos por compra (número de transacción de la tienda, producto, fecha, créditos que da y créditos usados; no incluye tu identificador de compras, salvo en un acceso regalado directamente desde RevenueCat): se conserva sin fecha de borrado, porque si lo borráramos, restaurar las compras volvería a dar los mismos créditos. Si una compra se reembolsa, sus créditos dejan de contar.</li>
105|   <li>Contadores de consultas de compras y de sesiones (por dirección IP, por teléfono y por identificador de compras): se borran entre 48 y 72 horas después.</li>
106|   <li>Hora de la última sesión de la app (con tu identificador anónimo): se borra entre 1 y 2 días después de esa sesión.</li>
107|   <li>Chat con tu coach (siempre cifrado): mensajes de texto, 12 meses; notas de voz y archivos PDF, 90 días. Tu teléfono y el del coach pueden conservar su copia.</li>
108|   <li>Fotos de la revisión semanal (cifradas, solo si activas su envío): 90 días. Versiones de tu plan (cifradas): mientras el plan exista.</li>
109|   <li>Cuenta vinculada, solo si decides vincular (identificador de Apple o Google, identificador de compras y hash de la clave de cada teléfono vinculado, con sus fechas): se conserva mientras la cuenta exista y se borra cuando la eliminas en la app. Desvincular un teléfono borra solo los datos de ese teléfono.</li>
110|   <li>Teléfonos quitados de una cuenta vinculada (resumen de la clave del teléfono, identificador de compras de la cuenta y fecha): se conservan sin fecha de borrado, también después de eliminar la cuenta, para que un teléfono quitado no recupere esas compras. Si ese teléfono vuelve a iniciar sesión en la cuenta, su registro se borra.</li>
111|   <li>Códigos de un solo uso para vincular (10 minutos) y hashes de comprobantes ya usados (hasta que caducan, como máximo 1 hora): se borran en un máximo de 24 horas después de caducar.</li>
112|   <li>Registro técnico de cada llamada a la IA (modelo, tokens, costo estimado y resultado; sin tus identificadores ni tus datos): 90 días.</li>
113|   <li>Avisos de RevenueCat sobre compras (solo el número del aviso, para no procesarlo dos veces): 30 días.</li>
114|   <li>Identificador de notificaciones del teléfono, solo si activas los mensajes del coach como notificación: hasta que lo apagues, o 60 días sin abrir la app.</li>
115|   <li>Mensajes del coach (no llevan datos tuyos): 30 días después de dejar de mostrarse.</li>
116|   <li>Registros de solicitudes de Cloudflare: Cloudflare puede conservarlos unos días, según su plan.</li>
117| </ul>
118| 
119| <h2>9. Venta de datos</h2>
120| <p>No vendemos ni alquilamos tus datos personales.</p>
121| 
122| <h2>10. Edad</h2>
123| <p>La app está pensada para personas adultas (18 años o más). No está dirigida a menores de edad y no recopilamos a sabiendas datos de menores.</p>
124| 
125| <h2 id="borrar">11. Cómo borrar tus datos</h2>
126| <p>Los datos de tu dispositivo se borran al desinstalar la app (o al borrar los datos de la app en los ajustes del teléfono). Para pedir que eliminemos los datos que nuestro servidor asocia a tu identificador anónimo de compras (registros de análisis, contadores, caché y hora de la última sesión), escríbenos por <a href="${c.wa}">WhatsApp al ${c.phone}</a>. El registro de créditos por compra no contiene ese identificador y se conserva para que restaurar las compras no duplique los créditos. Si vinculaste tus compras con Apple o Google, puedes eliminar la cuenta vinculada tú mismo en la app: Ajustes → «Eliminar cuenta vinculada» (también desde un teléfono nuevo, después de vincularlo).</p>
127| 
128| <h2>12. Cambios en esta política</h2>
129| <p>Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha de vigencia. Si los cambios son importantes, también lo avisaremos en la app.</p>
130| 
131| <h2>13. Contacto</h2>
132| <p>${c.owner} — <a href="${c.wa}">WhatsApp ${c.phone}</a></p>`;
133| }
134| 
135| function privacyEn(c: Ctx): string {
136|   return `
137| <p><strong>${c.app}</strong> ("the app") is a calorie-counting app made by <strong>${c.owner}</strong> ("we"). This policy explains what data the app uses, why, who it is shared with and how long it is kept.</p>
138| 
139| <h2>Summary</h2>
140| <ul>
141|   <li>You do not need an account: we never ask for an email or a password. If you want, you can link your purchases with Apple or Google (optional); even then we do not store your email or name. The app may ask for an optional first name, which stays only on your phone.</li>
142|   <li>Your food diary, weight, water, profile and settings are stored on your device, not on our servers.</li>
143|   <li>Before your first AI photo we ask for your permission to send it to Anthropic. We do not store the photos.</li>
144|   <li>We do not sell your personal data.</li>
145| </ul>
146| 
147| <h2>1. Data stored on your device</h2>
148| <p>Your first name (if you choose to enter it), food diary, weight and water logs, profile (the details used to calculate your goal, such as height, weight or target) and settings are stored on your phone. They are not sent to our servers. If you uninstall the app, this data is deleted. The app lets you export it or make a backup; you choose where to keep that file. In Advanced mode you can save body measurements (also only on your phone and in your backups) and progress photos: those photos are saved only on your phone, without the location, are not sent to anyone and are not in Come Feliz backups. The same goes for the photos you take to log a meal later: they are only sent for analysis if you ask (with the notice in section 2) and are deleted when you mark the meal as logged.</p>
149| <p>Your phone's own backup is a different thing: Apple or Google make it in your account, if it is on, and we don't see it. On iPhone, the app keeps your diary and your photos out of iCloud Backup and computer backups: to move them to another iPhone, save a Come Feliz backup and restore it on the new one. On Android, the Google backup includes only your diary, and only if the phone has a screen lock (Google encrypts it with it); your progress photos move to a new phone only if you copy your data phone to phone, by cable or Wi-Fi. On both, you can save any progress photo wherever you like with its share button. The app's food list is not in those backups: the app creates it again. What only applies to the old phone (the linked account, the purchases saved on the phone, your AI consent and the scheduled reminders) does not move to the new one: there it is checked or asked again.</p>
150| 
151| <h2>2. Photos analyzed with artificial intelligence</h2>
152| <p>Before your first AI photo, the app asks for your permission to send your photos to Anthropic. When you use this feature, the photo is sent to our server and from there to <strong>Anthropic</strong> (the Claude AI model), solely to estimate the foods on the plate and their calories and nutrients. Anthropic receives only the photo and the analysis instructions: not your name, your diary or your identifiers. We do not store the photos: they are processed and discarded. If we ever change AI provider, the app will ask for your permission again before sending any photo. You can withdraw this permission at any time in Settings → “AI photos”: your next photos won’t be sent until you agree again. Anthropic handles them as a service provider under its <a href="https://www.anthropic.com/legal/privacy">privacy policy</a>.</p>
153| <p>To enforce the daily photo limit and avoid duplicate charges, our server keeps, linked to your anonymous purchase identifier: how many photos you analyzed each day, and a record of each analysis with the nutrition result (the estimated foods and amounts), whether it succeeded or why it failed, the model used and the number of "tokens" consumed. That record never includes the photo.</p>
154| <p>If you use “Report a problem with this result” after an AI photo, our server keeps, linked to your anonymous purchase identifier: the reason you chose, your comment if you write one and what the app showed you (the foods, their grams and calories). Never the photo. We use it only to review and improve the AI photo, and it is deleted after 180 days or when you delete your linked account.</p>
155| 
156| <h2>3. Product search and barcodes</h2>
157| <p>Searching foods by name works inside the app. When you scan a barcode, the code is first sent to our server, which looks it up in its product list and does not store it. If it is not found, or when you ask to search grocery products by name, the code or the search text is sent to <a href="https://world.openfoodfacts.org/privacy">Open Food Facts</a>, an open food database. In neither case do we send data that identifies you, although, as with any internet connection, your connection's IP address is received. The sources of the food data are listed in <a href="/data${c.q}">Food data</a>.</p>
158| <p>If you log meals by voice, you use your phone keyboard’s dictation: Apple or Google turn your voice into text according to your phone’s settings and their own policies. Come Feliz does not record audio or ask for microphone access; it only receives the text, which is interpreted on the phone without sending it to our server.</p>
159| 
160| <h2>4. Purchases</h2>
161| <p>Purchases are processed by Apple (App Store) or Google (Google Play); we never receive your card details. We use <a href="https://www.revenuecat.com/privacy">RevenueCat</a> to manage and restore purchases through an anonymous app user ID, which does not contain your name or email. The app derives it from a random key it creates on your phone and keeps in the phone's secure storage (it is not copied to other devices or to backups); with that key it proves to our server that requests come from your phone, and the private key never leaves it. Using that ID, our server asks RevenueCat for your entitlements and your list of purchases (which products you bought, when, and whether they were refunded) to check whether you have access to the paid tools (Advanced Macros, Advanced Training or the Full version) and to calculate your AI photo credits. It keeps the answer for a short time and, for each purchase that gives credits (identified by the store's transaction number), how many credits it gives and how many have been used; this way, restoring your purchases on another phone does not duplicate the credits (see "How long we keep data").</p>
162| 
163| <h3>Linking your purchases with Apple or Google (optional)</h3>
164| <p>In Settings you can link your purchases with Sign in with Apple or with Google, so you can use your purchases, your AI photo credits and your challenges and plans on another phone. It is optional: without linking, the app works the same, and your diary never leaves your phone. When you link, Apple or Google give the app a signed proof of your sign-in, which our server verifies. We keep only the opaque identifier Apple or Google assign to your account for this app (not your email, name or photo, even if Google includes them in the proof), the anonymous purchase ID of the linked account and, for each linked phone, a hash of its public key with the date it was linked and when it was last used. We do not keep the proof itself: only a hash of it until it expires, so it cannot be used twice. We use this data only to check that a phone belongs to the same person before giving it access to those purchases. In Settings you can unlink a phone or delete the linked account (we will ask you to sign in again). When you delete it, we erase the Apple or Google identifier, the linked phones and their link to the purchase ID; your purchases stay with Apple, Google and RevenueCat. When you remove a phone from the account, or leave it from that phone, we record that the phone was removed (the hash of its key, the account's purchase ID and the date), so it cannot use those purchases again without signing in again; this record is kept even if you delete the account. With Apple you can also remove access in your iPhone settings (your name → Sign in with Apple).</p>
165| 
166| <p>Challenges and plans with ${c.owner}, when available: buying them needs an account linked with Apple or Google. Our server keeps the record of each purchase of challenges, plans, tools and photos (transaction number, product, date and, if there was one, the refund; kept as history even after a refund), the state of each challenge or plan (the day it started, when it ends and whether you paused it) and the progress marks you make in the app (which meals, sets and days you marked). We use them only to give you access to your challenge or plan on your phones. They are deleted with "Delete my plan data" or when you delete the account; the minimal purchase record is kept so the same purchase never counts twice.</p>
167| 
168| <h2>5. Ads</h2>
169| <p>The free version shows ads from Google AdMob. When the app opens, Google's SDK first checks whether a consent form is needed in your country and, where the law requires it, shows it to you; only then do ads start. AdMob may use your device's advertising identifier and similar technical data to show and measure ads. On iPhone you are asked for permission through App Tracking Transparency (ATT): if you don't allow it, the app asks AdMob for non-personalized ads only. Android has no such permission: where the form isn't required (for example, in the Dominican Republic), AdMob may use the Advertising ID unless you delete or turn it off in the phone's settings (Settings → Google → Ads, or Privacy → Ads). If you withdraw your consent in Settings → "Ad privacy" inside the app (where it applies), the app stops requesting ads. There are no ads and AdMob is never started while you have a purchase that removes them: Advanced Macros, Advanced Training or the Full version; a coach plan while it lasts; a challenge while it lasts. If you have several at once, ads don't come back until the last one ends. Learn more about <a href="https://policies.google.com/technologies/partner-sites">how Google uses data</a>.</p>
170| 
171| <h2>6. Codes, summaries and messages from the coach</h2>
172| <p>The version of the app published in the stores does not redeem codes: everything is bought inside the app with Apple or Google. The app's former own codes (format MF-XXXX-XXXX) are disabled. If you redeem an official Apple or Google code in a test version, through RevenueCat we only learn that the product was purchased and when: we do not receive your name or email.</p>
173| <p>Follow-up for coach plans is through the in-app chat (section 4). If an earlier purchase of yours included it, you can also send your coach a summary of your day or week on WhatsApp: your name if you entered it, the dates, calories and macros, the days logged and water; weight, only if you turn it on. You choose which data goes in and read the message before sending it. It is sent only if you choose to: the app opens WhatsApp with the message ready and you send it from your own account. The summary does not go through our server.</p>
174| <p>Your coach can write short messages that the app shows you on Today (for everyone or only for clients with a plan). If you turn on “Messages from the coach as notifications”, we keep your phone’s notification identifier on our server together with your anonymous purchase ID and your language, and the message is delivered through Expo’s notification service and Apple or Google. If you turn it off, we delete it.</p>
175| 
176| <h3>Chat with your coach and files (PDF)</h3>
177| <p>If your plan includes the chat with ${c.owner}, your messages, voice notes and PDF files (for example your plan) travel <strong>end-to-end encrypted</strong>: our server only stores encrypted text and cannot read it. Text messages are kept on the server for up to 12 months, and voice notes and PDFs for 90 days; after that they are deleted. Once that time has passed you can no longer download a PDF from the server, so save it first. Your phone and ${c.owner}’s computer also keep a decrypted copy so you can read them: what you do with files you save or share from the app is up to you. If ${c.owner} uses the artificial-intelligence assistant of the coach’s program to prepare a reply or a summary, the text of that chat, already decrypted in that program, is sent to Anthropic (Claude) to draft a reply, without your name or contact details, and Come Feliz does not store it. Automatic replies, if ${c.owner} turns them on, only send texts the coach approved beforehand, and they are not an emergency service: if you are in danger, call 911 or your local emergency number.</p>
178| <p>Your plan and its versions: when ${c.owner} adjusts your plan, the server keeps each version end-to-end encrypted (it cannot read them), with the «What changed» note, also encrypted, so you can look at the earlier ones in «My plan». They are deleted when the plan is withdrawn, with «Delete my plan data» or when you delete the account. The «Your plan was updated» notice carries no content.</p>
179| <p>Weekly check-in: the reminder is a local notification your phone schedules, with no content; its day and time stay on the phone. Measurements (waist and hip) and progress photos are optional. Measurements go inside the encrypted check-in message. Photos only leave the phone if you turn on «Send the photos»: first they are made smaller and their location data is removed, and they travel end-to-end encrypted like the chat's other attachments; the server keeps them 90 days without being able to see them, then deletes them. ${c.owner} sees them in the coach's program, without saving them to disk. If you leave sending off, the photos are kept only on your phone, with your progress photos. The app does not interpret your measurements or your photos.</p>
180| 
181| <h2>7. Technical data</h2>
182| <p>Our server runs on Cloudflare. Like any web service, it processes technical data such as the IP address to respond to the app and protect the service. To prevent abuse, we count purchase checks sent to RevenueCat and the sessions opened by new phones per IP address, the sessions each phone opens per phone (a hash of its key, not its number or name), and the refreshes the app requests per purchase ID. So that a session cannot be reused, we keep the time of the last session of each ID. Our technical logs never include your photos or Apple or Google proofs or identifiers. All connections are encrypted (HTTPS).</p>
183| 
184| <h2>8. How long we keep data</h2>
185| <ul>
186|   <li>Photos: not stored.</li>
187|   <li>Records of each AI analysis (nutrition result, model and tokens, never the photo): deleted 2 to 3 days later.</li>
188|   <li>Daily photo counters: deleted after 45 days.</li>
189|   <li>Reports of an AI photo result (reason, comment and what the app showed, never the photo): 180 days, or until you delete your linked account.</li>
190|   <li>RevenueCat check result (calculated entitlements and photo credits): valid for at most 1 hour (60 seconds if you have no access) and deleted within 24 hours.</li>
191|   <li>Per-purchase credit record (store transaction number, product, date, credits it gives and credits used; it does not include your purchase ID, except for access granted directly from RevenueCat): kept with no deletion date, because if we deleted it, restoring purchases would give the same credits again. If a purchase is refunded, its credits stop counting.</li>
192|   <li>Purchase check and session counters (per IP address, per phone and per purchase ID): deleted 48 to 72 hours later.</li>
193|   <li>Time of the app's last session (with your anonymous ID): deleted 1 to 2 days after that session.</li>
194|   <li>Chat with your coach (always encrypted): text messages, 12 months; voice notes and PDF files, 90 days. Your phone and the coach’s computer may keep their own copy.</li>
195|   <li>Weekly check-in photos (encrypted, only if you turn sending on): 90 days. Versions of your plan (encrypted): as long as the plan exists.</li>
196|   <li>Linked account, only if you choose to link (Apple or Google identifier, purchase ID and the key hash of each linked phone, with their dates): kept while the account exists and deleted when you delete it in the app. Unlinking a phone deletes only that phone's data.</li>
197|   <li>Phones removed from a linked account (the hash of the phone's key, the account's purchase ID and the date): kept with no deletion date, also after the account is deleted, so a removed phone cannot get those purchases back. If that phone signs in to the account again, its record is deleted.</li>
198|   <li>Single-use linking codes (10 minutes) and hashes of used proofs (until they expire, at most 1 hour): deleted within 24 hours after they expire.</li>
199|   <li>Technical record of each AI call (model, tokens, estimated cost and outcome; without your identifiers or your data): 90 days.</li>
200|   <li>RevenueCat purchase notices (only the notice number, so it isn't processed twice): 30 days.</li>
201|   <li>Your phone’s notification identifier, only if you turn on the coach’s messages as notifications: until you turn it off, or 60 days without opening the app.</li>
202|   <li>Coach messages (they carry no data about you): 30 days after they stop being shown.</li>
203|   <li>Cloudflare request logs: Cloudflare may keep them for a few days, depending on its plan.</li>
204| </ul>
205| 
206| <h2>9. Sale of data</h2>
207| <p>We do not sell or rent your personal data.</p>
208| 
209| <h2>10. Age</h2>
210| <p>The app is intended for adults (18 years or older). It is not directed to minors and we do not knowingly collect data from minors.</p>
211| 
212| <h2 id="delete">11. Deleting your data</h2>
213| <p>The data on your device is deleted when you uninstall the app (or clear the app's data in your phone settings). To ask us to delete the data our server links to your anonymous purchase ID (analysis records, counters, cache and time of the last session), message us on <a href="${c.wa}">WhatsApp at ${c.phone}</a>. The per-purchase credit record does not contain that ID and is kept so that restoring purchases does not duplicate credits. If you linked your purchases with Apple or Google, you can delete the linked account yourself in the app: Settings → "Delete linked account" (also from a new phone, after linking it).</p>
214| 
215| <h2>12. Changes to this policy</h2>
216| <p>If we change this policy, we will post the new version on this page with its effective date. If the changes are significant, we will also let you know in the app.</p>
217| 
218| <h2>13. Contact</h2>
219| <p>${c.owner} — <a href="${c.wa}">WhatsApp ${c.phone}</a></p>`;
220| }
221| 
222| function termsEs(c: Ctx): string {
223|   return `
224| <p>Al usar <strong>${c.app}</strong> aceptas estos términos. Si no estás de acuerdo, no uses la app. La app está pensada para personas adultas (18 años o más).</p>
225| 
226| <h2>1. No es consejo médico</h2>
227| <p>La app es una herramienta informativa para llevar el registro de lo que comes. No ofrece consejo médico ni nutricional y no sustituye a un médico, nutricionista u otro profesional de la salud. Consulta a un profesional antes de hacer cambios importantes en tu alimentación, sobre todo si tienes alguna condición de salud, estás embarazada o lactando, o tienes antecedentes de trastornos de la conducta alimentaria.</p>
228| 
229| <h2>2. Las cifras son estimaciones</h2>
230| <p>Las calorías y los nutrientes que muestra la app, incluidas las estimaciones de la foto con IA y los datos de productos de Open Food Facts, son aproximados y pueden ser inexactos. Revísalos y ajústalos cuando haga falta.</p>
231| 
232| <h2>3. Compras</h2>
233| <p>Las compras se procesan a través de Apple o Google. Los planes de pago único se compran una sola vez y puedes restaurarlos en otro dispositivo usando la misma cuenta de la tienda. Los paquetes de fotos con IA son productos consumibles: sus créditos se gastan al usarlos. Los reembolsos se piden a la tienda donde compraste (Apple o Google), que decide según sus políticas.</p>
234| <p>Retos y planes con ${c.owner}, cuando estén disponibles:</p>
235| <ul>
236|   <li>Para pedir un reembolso, hazlo a través de Apple o Google, la tienda donde pagaste: ellos deciden si devuelven todo, una parte o nada, y no hay devoluciones automáticas.</li>
237|   <li>Además, puedes escribirnos para que ${c.owner} revise tu caso (por ejemplo, si el plan no es adecuado para ti, si no te llegó o si todavía no has empezado un reto). ${c.owner} puede decidir, a su criterio, ayudarte con una solución o con la devolución; escribirnos no garantiza ninguna devolución.</li>
238|   <li>Puedes pausar un plan una vez, hasta 14 días, por enfermedad, viaje o lesión.</li>
239|   <li>Los resultados dependen de muchos factores y son individuales: no los prometemos ni los garantizamos.</li>
240|   <li>Para que revisemos tu caso, ${c.email ? `escríbenos un correo a <a href="mailto:${c.email}">${c.email}</a>` : "escríbenos un correo (publicaremos la dirección aquí antes de que se puedan comprar)"}. Si prefieres, también por <a href="${c.wa}">WhatsApp al ${c.phone}</a> (escribe solo lo necesario; no mandes datos de salud). Cada caso se revisa de forma individual, fuera de la app; no se tramitan devoluciones dentro de la app.</li>
241|   <li>Si hay devolución, el dinero lo devuelve la tienda donde pagaste. En iPhone solo tú puedes pedírselo a Apple, y Apple decide si devuelve todo o una parte; si lo necesitas, te decimos cómo pedirlo.</li>
242| </ul>
243| <p>Nada de esta sección limita los derechos que te reconocen las leyes de protección al consumidor de tu país.</p>
244| 
245| <h2>4. Foto con IA</h2>
246| <p>Cada foto analizada con IA gasta un crédito, solo cuando recibes el resultado del análisis (también si la IA no encuentra comida en la foto y te lo indica). Si el análisis falla por cualquier motivo (por ejemplo, tarda demasiado, la IA no puede o no quiere analizar la foto, o el servicio da un error), el crédito se devuelve y la foto no cuenta para el límite diario. Macros Avanzada y la Versión completa incluyen ${MACROS_INCLUDED_PHOTOS} fotos (una sola vez por cuenta) y cada paquete de fotos suma ${PHOTO_PACK_SIZE}; los planes con coach no incluyen fotos. Los créditos comprados no vencen, y los de compras anteriores (paquetes de ${c.packPhotos}, Plus, Coach o meses de Coach) se conservan. Además, para evitar abusos, hay un límite diario de fotos por persona, de análisis fallidos por persona y de fotos analizándose a la vez. La función puede cambiar, fallar o no estar disponible temporalmente.</p>
247| 
248| <h2>5. Herramientas, retos y planes</h2>
249| <p>Macros Avanzada, Rutina Avanzada y la Versión completa son compras únicas: son tuyas para siempre y quitan los anuncios. Un plan con coach te da la Versión completa y quita los anuncios mientras dura; un reto quita los anuncios mientras dura. No se puede tener dos planes con coach a la vez; al terminar uno, puedes renovar la misma línea sin repetir el formulario. Hay un número máximo de planes nuevos por semana: si se llena, la app no deja pagar hasta la semana siguiente. Los antiguos escalones Básico, Plus y Coach ya no se venden; quien los tenga conserva lo que compró.</p>
250| 
251| <h2>6. Uso aceptable</h2>
252| <p>No uses la app con fines ilegales ni intentes dañar, saturar o abusar del servicio (por ejemplo, enviando solicitudes automatizadas).</p>
253| 
254| <h2>7. Responsabilidad</h2>
255| <p>La app se ofrece «tal cual». En la medida en que lo permita la ley, no somos responsables de daños derivados del uso de la app o de sus estimaciones.</p>
256| 
257| <h2>8. Cambios</h2>
258| <p>Podemos actualizar estos términos. Publicaremos la nueva versión en esta página con su fecha de vigencia.</p>
259| 
260| <h2>9. Contacto</h2>
261| <p>${c.owner} — <a href="${c.wa}">WhatsApp ${c.phone}</a></p>`;
262| }
263| 
264| function termsEn(c: Ctx): string {
265|   return `
266| <p>By using <strong>${c.app}</strong> you agree to these terms. If you do not agree, please do not use the app. The app is intended for adults (18 years or older).</p>
267| 
268| <h2>1. Not medical advice</h2>
269| <p>The app is an informational tool for tracking what you eat. It does not provide medical or nutritional advice and is not a substitute for a doctor, dietitian or other health professional. Consult a professional before making significant changes to your diet, especially if you have a health condition, are pregnant or breastfeeding, or have a history of eating disorders.</p>
270| 
271| <h2>2. Numbers are estimates</h2>
272| <p>The calories and nutrients shown in the app, including AI photo estimates and product data from Open Food Facts, are approximate and may be inaccurate. Review and adjust them when needed.</p>
273| 
274| <h2>3. Purchases</h2>
275| <p>Purchases are processed by Apple or Google. One-time plans are bought once and can be restored on another device using the same store account. AI photo packs are consumable products: their credits are used up as you use them. Refunds are requested from the store where you bought (Apple or Google), which decides under its own policies.</p>
276| <p>Challenges and plans with ${c.owner}, when available:</p>
277| <ul>
278|   <li>To ask for a refund, go through Apple or Google, the store where you paid: they decide whether to refund all of it, a part or nothing, and no refund is automatic.</li>
279|   <li>You can also write to us so that ${c.owner} reviews your case (for example, if the plan is not right for you, did not reach you or you have not yet started a challenge). ${c.owner} may decide, at his discretion, to help with a solution or a refund; writing to us does not guarantee any refund.</li>
280|   <li>You can pause a plan once, for up to 14 days, because of illness, travel or injury.</li>
281|   <li>Results depend on many factors and vary from person to person: we do not promise or guarantee them.</li>
282|   <li>For us to review your case, ${c.email ? `email us at <a href="mailto:${c.email}">${c.email}</a>` : "email us (we will publish the address here before they can be bought)"}. If you prefer, you can also use <a href="${c.wa}">WhatsApp at ${c.phone}</a> (write only what is needed; do not send health data). Each case is reviewed one by one, outside the app; refunds are not handled inside the app.</li>
283|   <li>If there is a refund, the money is returned by the store where you paid. On iPhone only you can ask Apple for it, and Apple decides whether to refund all of it or a part; if you need it, we tell you how to ask.</li>
284| </ul>
285| <p>Nothing in this section limits the rights the consumer protection laws of your country give you.</p>
286| 
287| <h2>4. AI photo</h2>
288| <p>Each photo analyzed with AI uses one credit, only when you receive the analysis result (including when the AI finds no food in the photo and tells you so). If the analysis fails for any reason (for example, it takes too long, the AI cannot or will not analyze the photo, or the service returns an error), the credit is given back and the photo does not count toward the daily limit. Advanced Macros and the Full version include ${MACROS_INCLUDED_PHOTOS} photos (once per account) and each photo pack adds ${PHOTO_PACK_SIZE}; coach plans include no photos. Purchased credits never expire, and those from earlier purchases (packs of ${c.packPhotos}, Plus, Coach or Coach months) are kept. To prevent abuse there are also per-person limits on photos per day, failed analyses per day and photos being analyzed at once. The feature may change, fail or be temporarily unavailable.</p>
289| 
290| <h2>5. Tools, challenges and plans</h2>
291| <p>Advanced Macros, Advanced Training and the Full version are one-time purchases: they are yours for good and remove ads. A coach plan gives you the Full version and removes ads while it lasts; a challenge removes ads while it lasts. You can't have two coach plans at once; when one ends, you can renew the same line without filling in the form again. There is a maximum number of new plans per week: when it is full, the app does not let you pay until the next week. The former Basic, Plus and Coach tiers are no longer sold; whoever has one keeps what they bought.</p>
292| 
293| <h2>6. Acceptable use</h2>
294| <p>Do not use the app for unlawful purposes or try to harm, overload or abuse the service (for example, by sending automated requests).</p>
295| 
296| <h2>7. Liability</h2>
297| <p>The app is provided "as is". To the extent permitted by law, we are not liable for damages arising from the use of the app or its estimates.</p>
298| 
299| <h2>8. Changes</h2>
300| <p>We may update these terms. We will post the new version on this page with its effective date.</p>
301| 
302| <h2>9. Contact</h2>
303| <p>${c.owner} — <a href="${c.wa}">WhatsApp ${c.phone}</a></p>`;
304| }
305| 
306| function supportEs(c: Ctx): string {
307|   return `
308| <div class="card">
309|   <p>¿Tienes una pregunta o un problema con <strong>${c.app}</strong>? Escríbenos y te ayudamos.</p>
310|   <p><a class="button" href="${c.wa}">Escríbenos por WhatsApp</a></p>
311|   <p class="muted">WhatsApp: ${c.phone}</p>
312| </div>
313| 
314| <h2>Preguntas frecuentes</h2>
315| 
316| <h3>¿Cómo borro mi cuenta?</h3>
317| <p>En la app: Ajustes → «Eliminar cuenta vinculada». Sin la app: mira <a href="/delete-account">Borrar tu cuenta</a>.</p>
318| 
319| <h3>¿Cómo restauro mis compras?</h3>
320| <p>Abre la app → Ajustes → «Ver planes» (pantalla «Versión completa») → «Restaurar compras». Usa la misma cuenta de Apple o Google con la que compraste. Tus retos y planes se recuperan al iniciar sesión con tu cuenta de Apple o Google en Ajustes.</p>
321| 
322| <h3>¿Puedo canjear un código?</h3>
323| <p>La versión de la tienda no canjea códigos: todo se compra dentro de la app. Si tienes un código oficial de Apple o de Google de una versión de prueba, puedes canjearlo directamente en la tienda:</p>
324| <ul>
325|   <li>iPhone: App Store → tu foto de perfil → «Canjear tarjeta regalo o código».</li>
326|   <li>Android: Google Play → tu foto de perfil → «Pagos y suscripciones» → «Canjear código».</li>
327| </ul>
328| <p>Después abre la app con internet y espera unos segundos.</p>
329| 
330| <h3>¿Qué son los créditos de fotos?</h3>
331| <p>Cada foto analizada con IA usa un crédito (si el análisis falla, no se gasta). Macros Avanzada y la Versión completa incluyen ${MACROS_INCLUDED_PHOTOS}; cada paquete de fotos suma ${PHOTO_PACK_SIZE}, y los créditos de compras anteriores se conservan. Los créditos comprados no vencen. En la app ves cuántos te quedan. Si compraste un paquete y no aparece, abre la app con internet y espera unos segundos.</p>
332| 
333| <h3>¿Cómo hago una copia de seguridad de mis datos?</h3>
334| <p>Tus datos se guardan solo en tu teléfono. Usa la opción de exportar o copia de seguridad en los ajustes de la app y guarda el archivo en un lugar seguro (por ejemplo, tu nube o tu correo). Para recuperarlos en otro teléfono, importa ese archivo desde la app. Si desinstalas la app sin copia de seguridad, los datos se pierden.</p>
335| 
336| <h3>La foto con IA no reconoce bien mi comida</h3>
337| <p>Toma la foto desde arriba, con buena luz y con todo el plato a la vista. Revisa siempre las porciones y ajústalas si hace falta: los valores son estimaciones.</p>
338| 
339| <h3>¿Cómo borro mis datos?</h3>
340| <p>Consulta la <a href="/privacy${c.q}">política de privacidad</a>.</p>`;
341| }
342| 
343| function supportEn(c: Ctx): string {
344|   return `
345| <div class="card">
346|   <p>Have a question or a problem with <strong>${c.app}</strong>? Message us and we will help.</p>
347|   <p><a class="button" href="${c.wa}">Message us on WhatsApp</a></p>
348|   <p class="muted">WhatsApp: ${c.phone}</p>
349| </div>
350| 
351| <h2>Frequently asked questions</h2>
352| 
353| <h3>How do I delete my account?</h3>
354| <p>In the app: Settings → "Delete linked account". Without the app: see <a href="/delete-account?lang=en">Delete your account</a>.</p>
355| 
356| <h3>How do I restore my purchases?</h3>
357| <p>Open the app → Settings → "See plans" (the "Full version" screen) → "Restore purchases". Use the same Apple or Google account you bought with. Your challenges and plans come back when you sign in with your Apple or Google account in Settings.</p>
358| 
359| <h3>Can I redeem a code?</h3>
360| <p>The store version does not redeem codes: everything is bought inside the app. If you have an official Apple or Google code from a test version, you can redeem it directly in the store:</p>
361| <ul>
362|   <li>iPhone: App Store → your profile picture → "Redeem Gift Card or Code".</li>
363|   <li>Android: Google Play → your profile picture → "Payments &amp; subscriptions" → "Redeem code".</li>
364| </ul>
365| <p>Then open the app with an internet connection and wait a few seconds.</p>
366| 
367| <h3>What are photo credits?</h3>
368| <p>Each photo analyzed with AI uses one credit (if the analysis fails, it is not used). Advanced Macros and the Full version include ${MACROS_INCLUDED_PHOTOS}; each photo pack adds ${PHOTO_PACK_SIZE}, and credits from earlier purchases are kept. Purchased credits never expire. The app shows how many you have left. If you bought a pack and it does not show up, open the app with an internet connection and wait a few seconds.</p>
369| 
370| <h3>How do I back up my data?</h3>
371| <p>Your data is stored only on your phone. Use the export or backup option in the app settings and keep the file somewhere safe (for example, your cloud storage or email). To restore it on another phone, import that file from the app. If you uninstall the app without a backup, the data is lost.</p>
372| 
373| <h3>The AI photo does not recognize my food well</h3>
374| <p>Take the photo from above, in good light, with the whole plate visible. Always review the portions and adjust them if needed: the values are estimates.</p>
375| 
376| <h3>How do I delete my data?</h3>
377| <p>See the <a href="/privacy${c.q}">privacy policy</a>.</p>`;
378| }
379| 
380| /*
381|  * /data: attribution of every food database, and how the server's copy of Open Food Facts was
382|  * derived (ODbL 1.0, section 4.6: offer the derived database or the method of making it). Keep the
383|  * list of filters in step with products/rows.ts and src/lib/barcode.ts.
384|  */
385| function dataEs(c: Ctx): string {
386|   return `
387| <p>${c.app} usa estas bases de datos de alimentos. Gracias a quienes las mantienen.</p>
388| 
389| <h2>Alimentos y platos (dentro de la app)</h2>
390| <ul>
391|   <li><a href="https://fdc.nal.usda.gov/">USDA FoodData Central</a> (Foundation Foods, SR Legacy y FNDDS), del Departamento de Agricultura de EE. UU.: dominio público. Cada alimento enlaza su registro.</li>
392|   <li>UK CoFID 2021 (McCance and Widdowson’s): «Contains public sector information licensed under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">Open Government Licence v3.0</a>».</li>
393| </ul>
394| 
395| <h2>Productos de marca (código de barras)</h2>
396| <ul>
397|   <li>USDA FoodData Central, Branded Foods: dominio público. Son los datos de la etiqueta que envía el fabricante.</li>
398|   <li><a href="https://world.openfoodfacts.org/">Open Food Facts</a>: © colaboradores de Open Food Facts. La base de datos está disponible bajo la <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License (ODbL) 1.0</a> y sus contenidos, bajo la <a href="https://opendatacommons.org/licenses/dbcl/1-0/">Database Contents License</a>. Las fotos de los productos son de sus colaboradores, con licencia <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.es">Creative Commons BY-SA</a>; la app las muestra tal cual, con su crédito.</li>
399| </ul>
400| 
401| <h2>Cómo se hizo nuestra copia de Open Food Facts</h2>
402| <p>Nuestro servidor usa una base derivada de Open Food Facts, que se ofrece bajo la misma licencia ODbL 1.0. Se obtuvo así:</p>
403| <ol>
404|   <li>Exportación completa de Open Food Facts (todos los países), descargada en septiembre de 2026.</li>
405|   <li>Se quedan los productos con nombre y con calorías, proteína, grasa y carbohidratos por 100 g; con 902 kcal o menos y macros que suman 101 g o menos; con calorías coherentes con los macros (4-4-9, dentro de un 20 % o 30 kcal), y sin errores de calidad marcados por Open Food Facts. Con códigos repetidos, el registro más reciente.</li>
406|   <li>Se quedan los códigos de barras con dígito de control válido (los UPC-E se leen como su UPC-A). Se quitan los códigos de tienda, de peso variable, de cupón y de caja (prefijos 02, 04, 05, 2, 98 y 99, y EAN-8 que empiezan por 0 o 2), porque el mismo número es otro producto en cada tienda o país. Si el mismo código aparece escrito de dos formas (por ejemplo, con o sin ceros a la izquierda), se queda el primero del archivo.</li>
407|   <li>Se quitan los productos cuyo código también está en USDA Branded Foods: para esos se usa la etiqueta del USDA.</li>
408|   <li>De cada producto se guardan: nombre, primera marca, calorías, proteína, carbohidratos, grasa, fibra, azúcares y sodio por 100 g, y la porción de la etiqueta con sus gramos. Se quitan espacios sobrantes; los nombres se cortan a 200 caracteres y las marcas a 100, y se descartan fibra, azúcares o sodio imposibles.</li>
409| </ol>
410| <p>Si quieres una copia de esta base derivada, escríbenos por <a href="${c.wa}">WhatsApp al ${c.phone}</a> y te la enviamos.</p>
411| 
412| <h2>Aviso</h2>
413| <p>Los valores son orientativos y pueden no coincidir con el producto que tienes en la mano: revisa la etiqueta. No sustituyen el consejo de un profesional de la salud.</p>`;
414| }
415| 
416| function dataEn(c: Ctx): string {
417|   return `
418| <p>${c.app} uses these food databases. Thanks to the people who maintain them.</p>
419| 
420| <h2>Foods and dishes (inside the app)</h2>
421| <ul>
422|   <li><a href="https://fdc.nal.usda.gov/">USDA FoodData Central</a> (Foundation Foods, SR Legacy and FNDDS), from the U.S. Department of Agriculture: public domain. Each food links to its record.</li>
423|   <li>UK CoFID 2021 (McCance and Widdowson’s): “Contains public sector information licensed under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">Open Government Licence v3.0</a>”.</li>
424| </ul>
425| 
426| <h2>Branded products (barcode)</h2>
427| <ul>
428|   <li>USDA FoodData Central, Branded Foods: public domain. These are the label data sent by the manufacturer.</li>
429|   <li><a href="https://world.openfoodfacts.org/">Open Food Facts</a>: © Open Food Facts contributors. The database is available under the <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License (ODbL) 1.0</a> and its contents under the <a href="https://opendatacommons.org/licenses/dbcl/1-0/">Database Contents License</a>. Product photos belong to their contributors under a <a href="https://creativecommons.org/licenses/by-sa/3.0/">Creative Commons BY-SA</a> licence; the app shows them unchanged, with their credit.</li>
430| </ul>
431| 
432| <h2>How our copy of Open Food Facts was made</h2>
433| <p>Our server uses a database derived from Open Food Facts, offered under the same ODbL 1.0 licence. It was made like this:</p>
434| <ol>
435|   <li>Full Open Food Facts export (all countries), downloaded in September 2026.</li>
436|   <li>Kept: products with a name and with calories, protein, fat and carbohydrates per 100 g; 902 kcal or less and macros adding up to 101 g or less; calories consistent with the macros (4-4-9, within 20 % or 30 kcal); no quality errors flagged by Open Food Facts. For repeated codes, the most recent record.</li>
437|   <li>Kept: barcodes with a valid check digit (UPC-E read as its UPC-A). Removed: store, variable-weight, coupon and case codes (prefixes 02, 04, 05, 2, 98 and 99, and EAN-8 starting with 0 or 2), because the same number is a different product in each store or country. If the same code appears written in two ways (for example, with or without leading zeros), the first one in the file is kept.</li>
438|   <li>Removed: products whose barcode is also in USDA Branded Foods; for those the USDA label is used.</li>
439|   <li>Stored for each product: name, first brand, calories, protein, carbohydrates, fat, fiber, sugars and sodium per 100 g, and the label serving with its grams. Extra spaces are removed; names are cut at 200 characters and brands at 100, and impossible fiber, sugar or sodium values are dropped.</li>
440| </ol>
441| <p>If you would like a copy of this derived database, message us on <a href="${c.wa}">WhatsApp at ${c.phone}</a> and we will send it.</p>
442| 
443| <h2>Note</h2>
444| <p>Values are a guide and may not match the product in your hand: check the label. They are not a substitute for advice from a health professional.</p>`;
445| }
446| 
447| /**
448|  * /delete-account: how to delete the account in the app, and how to ask for it without the app (Google Play
449|  * asks for a web page; docs/FASE_B.md). By email when CONTACT_EMAIL is set, else by WhatsApp.
450|  */
451| function deleteEs(c: Ctx): string {
452|   const ask = c.email
453|     ? `escríbenos un correo a <a href="mailto:${c.email}">${c.email}</a>`
454|     : `escríbenos por <a href="${c.wa}">WhatsApp al ${c.phone}</a>`;
455|   return `
456| <p>Puedes borrar tu cuenta de <strong>${c.app}</strong> y sus datos de dos maneras.</p>
457| <h2>En la app</h2>
458| <p>Ajustes → «Eliminar cuenta vinculada». Te pedimos iniciar sesión otra vez con Apple o Google para confirmar que eres tú. Se borra al momento.</p>
459| <h2>Sin la app</h2>
460| <p>Si ya no tienes la app, ${ask} con el asunto «Borrar mi cuenta» y el número de pedido de una compra (está en el recibo de Apple o de Google), para comprobar que la cuenta es tuya. Te confirmamos cuando esté hecho.</p>
461| <h2>Qué se borra</h2>
462| <ul>
463|   <li>Tu cuenta: el identificador de Apple o Google y los teléfonos vinculados.</li>
464|   <li>Tus planes y retos, y su avance (las comidas, series y días que marcaste).</li>
465|   <li>Los informes de problemas con resultados de la IA.</li>
466|   <li>Los formularios de salud y hábitos que enviaste para tu plan.</li>
467|   <li>Los mensajes del chat con ${c.owner} y su llave de cifrado.</li>
468|   <li>Los archivos del chat (PDF y notas de voz), las fotos de tus revisiones semanales y sus partes.</li>
469|   <li>Los planes que ${c.owner} te preparó y todas sus versiones.</li>
470|   <li>El identificador de notificaciones de tu teléfono (push).</li>
471| </ul>
472| <h2>Qué se conserva</h2>
473| <ul>
474|   <li>Un registro mínimo de cada compra (número de transacción, producto y fecha), para que restaurar no duplique créditos ni retos. No contiene tu nombre ni tu correo.</li>
475|   <li>Lo que Apple, Google y RevenueCat guardan de tus compras, según sus políticas.</li>
476| </ul>
477| <p>Tu diario de comidas, tu peso y tus fotos están solo en tu teléfono: se borran al desinstalar la app. Más detalles en la <a href="/privacy${c.q}">política de privacidad</a>.</p>`;
478| }
479| 
480| function deleteEn(c: Ctx): string {
481|   const ask = c.email
482|     ? `email us at <a href="mailto:${c.email}">${c.email}</a>`
483|     : `message us on <a href="${c.wa}">WhatsApp at ${c.phone}</a>`;
484|   return `
485| <p>You can delete your <strong>${c.app}</strong> account and its data in two ways.</p>
486| <h2>In the app</h2>
487| <p>Settings → "Delete linked account". We ask you to sign in again with Apple or Google to confirm it is you. It is deleted at once.</p>
488| <h2>Without the app</h2>
489| <p>If you no longer have the app, ${ask} with the subject "Delete my account" and the order number of a purchase (it is on the Apple or Google receipt), so we can check the account is yours. We confirm when it is done.</p>
490| <h2>What is deleted</h2>
491| <ul>
492|   <li>Your account: the Apple or Google identifier and the linked phones.</li>
493|   <li>Your plans and challenges, and their progress (the meals, sets and days you marked).</li>
494|   <li>Reports about problems with AI results.</li>
495|   <li>The health and habits forms you sent for your plan.</li>
496|   <li>The chat messages with ${c.owner} and their encryption key.</li>
497|   <li>The chat files (PDF and voice notes), the photos of your weekly check-ins and their parts.</li>
498|   <li>The plans ${c.owner} prepared for you and all their versions.</li>
499|   <li>Your phone's notification (push) identifier.</li>
500| </ul>
501| <h2>What is kept</h2>
502| <ul>
503|   <li>A minimal record of each purchase (transaction number, product and date), so that restoring does not duplicate credits or challenges. It does not contain your name or email.</li>
504|   <li>What Apple, Google and RevenueCat keep about your purchases, under their own policies.</li>
505| </ul>
506| <p>Your food diary, weight and photos are only on your phone: they are deleted when you uninstall the app. More details in the <a href="/privacy${c.q}">privacy policy</a>.</p>`;
507| }
508| 
509| const CONTENT: Record<PageKind, Record<Lang, (c: Ctx) => string>> = {
510|   privacy: { es: privacyEs, en: privacyEn },
511|   terms: { es: termsEs, en: termsEn },
512|   support: { es: supportEs, en: supportEn },
513|   data: { es: dataEs, en: dataEn },
514|   "delete-account": { es: deleteEs, en: deleteEn },
515| };
516| 
517| export function renderLegalPage(kind: PageKind, lang: Lang, env: Env): string {
518|   const digits = whatsappNumber(env);
519|   const credits = creditConfig(env);
520|   const ctx: Ctx = {
521|     app: escapeHtml(appName(env)),
522|     owner: escapeHtml(coachName(env)),
523|     phone: escapeHtml(formatPhone(digits)),
524|     wa: escapeHtml(`https://wa.me/${digits}`),
525|     email: escapeHtml(contactEmail(env)),
526|     q: lang === "en" ? "?lang=en" : "",
527|     plusPhotos: credits.plusIncludedPhotos,
528|     packPhotos: credits.packPhotos,
529|     coachPhotos: credits.coachMonthPhotos,
530|     coachDays: credits.coachMonthDays,
531|   };
532|   const labels =
533|     lang === "en"
534|       ? { privacy: "Privacy", terms: "Terms", support: "Support", data: "Food data", other: "Español", otherLang: "es" as Lang }
535|       : { privacy: "Privacidad", terms: "Términos", support: "Soporte", data: "Datos", other: "English", otherLang: "en" as Lang };
536|   const otherQ = labels.otherLang === "en" ? "?lang=en" : "";
537|   const nav = `<nav class="links">
538|   <a href="/privacy${ctx.q}">${labels.privacy}</a>
539|   <a href="/terms${ctx.q}">${labels.terms}</a>
540|   <a href="/support${ctx.q}">${labels.support}</a>
541|   <a href="/data${ctx.q}">${labels.data}</a>
542|   <a href="/${kind}${otherQ}" hreflang="${labels.otherLang}" lang="${labels.otherLang}">${labels.other}</a>
543| </nav>`;
544| 
545|   const title = TITLES[kind][lang];
546|   const body = `<h1>${escapeHtml(title)}</h1>
547| <p class="muted">${EFFECTIVE[lang]}</p>
548| ${CONTENT[kind][lang](ctx)}`;
549|   const footer = `© 2026 ${ctx.owner} · ${ctx.app}`;
550|   return renderPage({ lang, title, appName: appName(env), body, nav, footer });
551| }
```

### FILE: server/src/pages/panel.ts (commit 63129a1e)
```ts
  1| /**
  2|  * GET /panel — self-contained coach messages panel (Spanish, mobile first). Only served while
  3|  * COACH_MESSAGES_ENABLED is on. The password is asked once, kept in sessionStorage and sent as
  4|  * `Authorization: Bearer`. All data is rendered with textContent; the page never builds HTML from data.
  5|  */
  6| import type { Env } from "../env";
  7| import { appName } from "../env";
  8| import { MESSAGE_MAX_CHARS } from "../lib/coachMessages";
  9| import { escapeHtml } from "../lib/http";
 10| import { BASE_CSS } from "./layout";
 11| 
 12| const PANEL_CSS = `
 13| .wrap { max-width: 640px; }
 14| label, legend { display: block; font-weight: 600; font-size: 14px; margin: 14px 0 6px; padding: 0; }
 15| input[type=password], textarea, select {
 16|   width: 100%; font: inherit; padding: 12px 14px; border-radius: 12px;
 17|   border: 1px solid var(--border); background: var(--bg); color: var(--text);
 18| }
 19| textarea { resize: vertical; min-height: 96px; }
 20| input:focus-visible, textarea:focus, select:focus, button:focus-visible, a:focus-visible {
 21|   outline: 2px solid var(--accent); outline-offset: 2px;
 22| }
 23| fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
 24| .choice { display: flex; align-items: flex-start; gap: 10px; font-weight: 400; font-size: 16px; margin: 8px 0; cursor: pointer; }
 25| .choice input { width: 20px; height: 20px; margin: 2px 0 0; flex: none; accent-color: var(--accent); }
 26| .counter { font-size: 13px; color: var(--muted); text-align: right; margin: 4px 0 0; }
 27| .counter.over { color: var(--bad); font-weight: 700; }
 28| .hint { font-size: 13px; color: var(--muted); margin: 4px 0 0; }
 29| .button.full { width: 100%; margin-top: 18px; }
 30| .button:disabled { opacity: .6; cursor: default; }
 31| h1 { font-size: 24px; }
 32| h2 { margin: 0 0 4px; }
 33| .list-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 32px; }
 34| .list-header h2 { margin: 0; }
 35| #list { margin-top: 12px; }
 36| .item { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 14px 16px; margin-bottom: 10px; }
 37| .item-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
 38| .text { font-size: 16px; margin: 8px 0 0; overflow-wrap: anywhere; white-space: pre-wrap; }
 39| .text-en { font-size: 14px; color: var(--muted); font-style: italic; margin: 4px 0 0; overflow-wrap: anywhere; }
 40| .meta { font-size: 14px; color: var(--muted); margin-top: 6px; }
 41| .badge { font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px; white-space: nowrap; }
 42| .badge.ok { background: var(--ok-soft); color: var(--ok); }
 43| .badge.warn { background: var(--warn-soft); color: var(--warn); }
 44| .badge.bad { background: var(--bad-soft); color: var(--bad); }
 45| .audience { font-size: 13px; font-weight: 600; color: var(--muted); }
 46| .item-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
 47| .chip {
 48|   font: inherit; font-size: 14px; font-weight: 600; padding: 8px 12px; border-radius: 10px;
 49|   border: 1px solid var(--border); background: var(--bg); color: var(--text); cursor: pointer;
 50| }
 51| .chip:hover { border-color: var(--accent); }
 52| .chip.danger { color: var(--bad); }
 53| .chip:disabled { opacity: .5; cursor: default; }
 54| .error { color: var(--bad); font-size: 14px; margin: 10px 0 0; }
 55| .link-btn { background: none; border: 0; color: var(--accent); font: inherit; font-weight: 600; cursor: pointer; padding: 6px 0; }
 56| #toast {
 57|   position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%);
 58|   background: var(--text); color: var(--bg); padding: 12px 18px; border-radius: 12px;
 59|   font-size: 15px; box-shadow: 0 6px 24px rgba(0,0,0,.25); max-width: calc(100% - 32px); z-index: 10;
 60| }
 61| [hidden] { display: none !important; }
 62| `;
 63| 
 64| const PANEL_JS = `
 65| (function () {
 66|   "use strict";
 67|   var $ = function (id) { return document.getElementById(id); };
 68|   var config = {};
 69|   try { config = JSON.parse($("config").textContent || "{}"); } catch (e) {}
 70|   var APP = config.appName || "Come Feliz";
 71|   var MAX = config.maxChars || 280;
 72|   var KEY = "cf_admin_password";
 73|   var memoryPassword = "";
 74|   var messages = [];
 75|   var toastTimer = null;
 76|   var refreshTimers = [];
 77| 
 78|   function getPassword() {
 79|     try { return sessionStorage.getItem(KEY) || memoryPassword; } catch (e) { return memoryPassword; }
 80|   }
 81|   function setPassword(value) {
 82|     memoryPassword = value || "";
 83|     try {
 84|       if (value) sessionStorage.setItem(KEY, value); else sessionStorage.removeItem(KEY);
 85|     } catch (e) {}
 86|   }
 87| 
 88|   function el(tag, className, text) {
 89|     var node = document.createElement(tag);
 90|     if (className) node.className = className;
 91|     if (text !== undefined && text !== null) node.textContent = String(text);
 92|     return node;
 93|   }
 94| 
 95|   function toast(message) {
 96|     var t = $("toast");
 97|     t.textContent = message;
 98|     t.hidden = false;
 99|     clearTimeout(toastTimer);
100|     toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
101|   }
102| 
103|   function AuthError() {}
104| 
105|   async function api(path, options) {
106|     options = options || {};
107|     var headers = { "Authorization": "Bearer " + getPassword() };
108|     var init = { method: options.method || "GET", headers: headers, cache: "no-store" };
109|     if (options.body !== undefined) {
110|       headers["Content-Type"] = "application/json";
111|       init.body = JSON.stringify(options.body);
112|     }
113|     var res;
114|     try {
115|       res = await fetch("/panel/api" + path, init);
116|     } catch (e) {
117|       throw new Error("Sin conexión. Revisa tu internet e inténtalo de nuevo.");
118|     }
119|     var data = null;
120|     try { data = await res.json(); } catch (e) {}
121|     if (res.status === 401) {
122|       logout();
123|       showLoginError((data && data.message) || "Contraseña incorrecta.");
124|       throw new AuthError();
125|     }
126|     if (!res.ok) throw new Error((data && data.message) || ("Error del servidor (" + res.status + ")."));
127|     return data;
128|   }
129| 
130|   function handleError(e) {
131|     if (e instanceof AuthError) return;
132|     toast(e && e.message ? e.message : "Algo salió mal.");
133|   }
134| 
135|   function showLoginError(message) {
136|     var p = $("login-error");
137|     p.textContent = message;
138|     p.hidden = false;
139|   }
140| 
141|   function showLogin() {
142|     $("login-view").hidden = false;
143|     $("main-view").hidden = true;
144|     $("logout").hidden = true;
145|     $("password").focus();
146|   }
147| 
148|   function showMain() {
149|     $("login-view").hidden = true;
150|     $("main-view").hidden = false;
151|     $("logout").hidden = false;
152|   }
153| 
154|   function logout() {
155|     setPassword("");
156|     messages = [];
157|     refreshTimers.forEach(clearTimeout);
158|     refreshTimers = [];
159|     renderList();
160|     showLogin();
161|   }
162| 
163|   // Code points, like the server (an emoji counts as one).
164|   function length(value) { return Array.from(value.trim()).length; }
165| 
166|   function updateCounter(input, counter) {
167|     var n = length(input.value);
168|     counter.textContent = n + "/" + MAX;
169|     counter.classList.toggle("over", n > MAX);
170|   }
171| 
172|   function formatDate(iso) {
173|     try {
174|       return new Date(iso).toLocaleString("es-DO", {
175|         timeZone: "America/Santo_Domingo", day: "2-digit", month: "2-digit", year: "numeric",
176|         hour: "numeric", minute: "2-digit"
177|       });
178|     } catch (e) {
179|       return String(iso);
180|     }
181|   }
182| 
183|   var STATUS = {
184|     active: { label: "Se está mostrando", cls: "ok" },
185|     expired: { label: "Terminado", cls: "warn" },
186|     deleted: { label: "Borrado", cls: "bad" }
187|   };
188|   var AUDIENCE = { all: "Para todos", coach: "Solo quien conserva el Coach antiguo" };
189| 
190|   function renderItem(m) {
191|     var item = el("article", "item");
192|     var top = el("div", "item-top");
193|     var status = STATUS[m.status] || STATUS.expired;
194|     top.appendChild(el("span", "badge " + status.cls, status.label));
195|     top.appendChild(el("span", "audience", AUDIENCE[m.audience] || ""));
196|     item.appendChild(top);
197|     item.appendChild(el("p", "text", m.textEs));
198|     if (m.textEn) item.appendChild(el("p", "text-en", "Inglés: " + m.textEn));
199|     item.appendChild(el("div", "meta", "Enviado: " + formatDate(m.createdAt)));
200|     item.appendChild(el("div", "meta",
201|       (m.status === "active" ? "Se muestra hasta: " : "Se mostró hasta: ") + formatDate(m.expiresAt)));
202|     item.appendChild(el("div", "meta", m.push
203|       ? "Notificación: " + m.pushSent + " enviadas · " + m.pushFailed + " fallidas"
204|       : "Sin notificación"));
205| 
206|     if (m.status !== "deleted") {
207|       var actions = el("div", "item-actions");
208|       var b = el("button", "chip danger", "Borrar");
209|       b.type = "button";
210|       b.addEventListener("click", function () { deleteMessage(m, b); });
211|       actions.appendChild(b);
212|       item.appendChild(actions);
213|     }
214|     return item;
215|   }
216| 
217|   function renderList() {
218|     var list = $("list");
219|     list.replaceChildren();
220|     messages.forEach(function (m) { list.appendChild(renderItem(m)); });
221|     $("empty").hidden = messages.length !== 0;
222|   }
223| 
224|   async function loadMessages() {
225|     var data = await api("/messages");
226|     messages = (data && data.messages) || [];
227|     renderList();
228|   }
229| 
230|   function refreshSoon() {
231|     // Notifications go out after the answer: reload to show the counts.
232|     [4000, 15000].forEach(function (ms) {
233|       refreshTimers.push(setTimeout(function () { loadMessages().catch(handleError); }, ms));
234|     });
235|   }
236| 
237|   async function deleteMessage(m, button) {
238|     if (!confirm("¿Borrar este mensaje? Dejará de verse en la app. Las notificaciones que ya llegaron no se pueden quitar.")) return;
239|     button.disabled = true;
240|     try {
241|       var data = await api("/messages/" + encodeURIComponent(m.id) + "/delete", { method: "POST", body: {} });
242|       messages = messages.map(function (x) { return x.id === m.id ? data.message : x; });
243|       renderList();
244|       toast("Mensaje borrado");
245|     } catch (e) {
246|       handleError(e);
247|       button.disabled = false;
248|     }
249|   }
250| 
251|   function audienceValue() {
252|     var checked = document.querySelector("input[name=audience]:checked");
253|     return checked ? checked.value : "all";
254|   }
255| 
256|   function resetForm() {
257|     $("text-es").value = "";
258|     $("text-en").value = "";
259|     $("audience-all").checked = true;
260|     $("days").value = "1";
261|     $("push").checked = false;
262|     updateCounter($("text-es"), $("count-es"));
263|     updateCounter($("text-en"), $("count-en"));
264|   }
265| 
266|   // --- wiring ---
267|   $("app-name").textContent = APP;
268|   document.title = "Mensajes · " + APP;
269|   $("text-es").addEventListener("input", function () { updateCounter($("text-es"), $("count-es")); });
270|   $("text-en").addEventListener("input", function () { updateCounter($("text-en"), $("count-en")); });
271|   updateCounter($("text-es"), $("count-es"));
272|   updateCounter($("text-en"), $("count-en"));
273| 
274|   $("login-form").addEventListener("submit", async function (ev) {
275|     ev.preventDefault();
276|     var password = $("password").value;
277|     if (!password) return;
278|     $("login-error").hidden = true;
279|     setPassword(password);
280|     var button = $("login-btn");
281|     button.disabled = true;
282|     try {
283|       await loadMessages();
284|       $("password").value = "";
285|       showMain();
286|     } catch (e) {
287|       if (!(e instanceof AuthError)) showLoginError(e.message);
288|     } finally {
289|       button.disabled = false;
290|     }
291|   });
292| 
293|   $("logout").addEventListener("click", logout);
294| 
295|   $("create-form").addEventListener("submit", async function (ev) {
296|     ev.preventDefault();
297|     var textEs = $("text-es").value.trim();
298|     var textEn = $("text-en").value.trim();
299|     if (!textEs) { toast("Escribe el mensaje en español."); $("text-es").focus(); return; }
300|     if (length(textEs) > MAX || length(textEn) > MAX) { toast("Cada mensaje puede tener hasta " + MAX + " caracteres."); return; }
301|     var audience = audienceValue();
302|     var push = $("push").checked;
303|     if (push && !confirm(audience === "coach"
304|         ? "¿Enviar también una notificación a quien conserva el Coach antiguo? Una notificación enviada no se puede quitar."
305|         : "¿Enviar también una notificación a todos los que usan la app? Una notificación enviada no se puede quitar.")) return;
306|     var button = $("create-btn");
307|     button.disabled = true;
308|     try {
309|       var data = await api("/messages", {
310|         method: "POST",
311|         body: { textEs: textEs, textEn: textEn, audience: audience, days: Number($("days").value), push: push }
312|       });
313|       messages.unshift(data.message);
314|       renderList();
315|       resetForm();
316|       toast(push ? "Mensaje enviado. Las notificaciones salen en unos segundos." : "Mensaje enviado");
317|       if (push) refreshSoon();
318|     } catch (e) {
319|       handleError(e);
320|     } finally {
321|       button.disabled = false;
322|     }
323|   });
324| 
325|   $("refresh").addEventListener("click", async function () {
326|     try { await loadMessages(); toast("Lista actualizada"); } catch (e) { handleError(e); }
327|   });
328| 
329|   if (getPassword()) {
330|     loadMessages().then(showMain, function (e) { if (!(e instanceof AuthError)) { showMain(); handleError(e); } });
331|   } else {
332|     showLogin();
333|   }
334| })();
335| `;
336| 
337| export function renderPanelPage(env: Env, nonce: string): string {
338|   // JSON inside <script type="application/json">: escape "<" so the data can never close the tag.
339|   const config = JSON.stringify({ appName: appName(env), maxChars: MESSAGE_MAX_CHARS }).replace(/</g, "\\u003c");
340|   return `<!doctype html>
341| <html lang="es">
342| <head>
343| <meta charset="utf-8">
344| <meta name="viewport" content="width=device-width, initial-scale=1">
345| <meta name="robots" content="noindex, nofollow">
346| <title>Mensajes · ${escapeHtml(appName(env))}</title>
347| <link rel="icon" href="data:,">
348| <style nonce="${nonce}">${BASE_CSS}${PANEL_CSS}</style>
349| </head>
350| <body>
351| <div class="wrap">
352|   <header class="top">
353|     <span class="brand"><span class="brand-dot" aria-hidden="true"></span><span><span id="app-name"></span> · Mensajes</span></span>
354|     <button id="logout" class="link-btn" type="button" hidden>Salir</button>
355|   </header>
356| 
357|   <section id="login-view" hidden>
358|     <div class="card">
359|       <h1>Mensajes del coach</h1>
360|       <p class="muted">Escribe tu contraseña de administrador para enviar mensajes a la app.</p>
361|       <form id="login-form" autocomplete="on">
362|         <label for="password">Contraseña</label>
363|         <input id="password" type="password" autocomplete="current-password" required>
364|         <p id="login-error" class="error" role="alert" hidden></p>
365|         <button id="login-btn" class="button full" type="submit">Entrar</button>
366|       </form>
367|     </div>
368|   </section>
369| 
370|   <section id="main-view" hidden>
371|     <div class="card">
372|       <h2>Nuevo mensaje</h2>
373|       <p class="muted">La app lo muestra al abrirse. Cada persona ve el mensaje más reciente que le toca.</p>
374|       <form id="create-form" autocomplete="off">
375|         <label for="text-es">Mensaje (español)</label>
376|         <textarea id="text-es" maxlength="${MESSAGE_MAX_CHARS}" required rows="4" placeholder="Ej.: ¡Buenos días! Hoy toca tomar mucha agua 💧" aria-describedby="count-es"></textarea>
377|         <p id="count-es" class="counter" aria-live="polite"></p>
378| 
379|         <label for="text-en">Mensaje en inglés (opcional)</label>
380|         <textarea id="text-en" maxlength="${MESSAGE_MAX_CHARS}" rows="3" placeholder="Ej.: Good morning! Drink plenty of water today 💧" aria-describedby="count-en hint-en"></textarea>
381|         <p id="count-en" class="counter" aria-live="polite"></p>
382|         <p id="hint-en" class="hint">Si lo dejas vacío, quien usa la app en inglés lo ve en español.</p>
383| 
384|         <fieldset>
385|           <legend>¿Para quién?</legend>
386|           <label class="choice"><input id="audience-all" type="radio" name="audience" value="all" checked> Todos los que usan la app</label>
387|           <label class="choice"><input id="audience-coach" type="radio" name="audience" value="coach"> Solo quien conserva el Coach antiguo (ya no se vende)</label>
388|           <p class="hint">Los clientes de un reto o de un plan con coach se atienden por el chat de la Central, no por aquí.</p>
389|         </fieldset>
390| 
391|         <label for="days">Mostrar durante</label>
392|         <select id="days">
393|           <option value="1" selected>1 día</option>
394|           <option value="3">3 días</option>
395|           <option value="7">7 días</option>
396|         </select>
397| 
398|         <label class="choice"><input id="push" type="checkbox"> Enviar también como notificación</label>
399|         <p class="hint">Solo llega a quienes activaron las notificaciones en la app.</p>
400| 
401|         <button id="create-btn" class="button full" type="submit">Enviar mensaje</button>
402|       </form>
403|     </div>
404| 
405|     <div class="list-header">
406|       <h2>Mensajes recientes</h2>
407|       <button id="refresh" class="link-btn" type="button">Actualizar</button>
408|     </div>
409|     <div id="list"></div>
410|     <p id="empty" class="muted" hidden>Todavía no hay mensajes. Escribe el primero arriba.</p>
411|   </section>
412| 
413|   <div id="toast" role="status" aria-live="polite" hidden></div>
414| </div>
415| <script type="application/json" id="config">${config}</script>
416| <script nonce="${nonce}">${PANEL_JS}</script>
417| </body>
418| </html>`;
419| }
```

### FILE: server/src/router.ts (commit 9770723f)
```ts
 1| /** Minimal router: exact paths and `:param` segments, 404/405 handling. */
 2| import { errorResponse } from "./lib/http";
 3| 
 4| export type Handler<E> = (request: Request, env: E, ctx: ExecutionContext, params: Record<string, string>) =>
 5|   Promise<Response> | Response;
 6| 
 7| interface Route<E> {
 8|   method: string;
 9|   segments: string[];
10|   handler: Handler<E>;
11| }
12| 
13| function split(path: string): string[] {
14|   return path.split("/").filter((s) => s.length > 0);
15| }
16| 
17| function match(segments: string[], parts: string[]): Record<string, string> | null {
18|   if (segments.length !== parts.length) return null;
19|   const params: Record<string, string> = {};
20|   for (let i = 0; i < segments.length; i++) {
21|     const seg = segments[i]!;
22|     const part = parts[i]!;
23|     if (seg.startsWith(":")) {
24|       try {
25|         params[seg.slice(1)] = decodeURIComponent(part);
26|       } catch {
27|         return null;
28|       }
29|     } else if (seg !== part) {
30|       return null;
31|     }
32|   }
33|   return params;
34| }
35| 
36| export class Router<E> {
37|   private routes: Route<E>[] = [];
38| 
39|   on(method: string, path: string, handler: Handler<E>): this {
40|     this.routes.push({ method: method.toUpperCase(), segments: split(path), handler });
41|     return this;
42|   }
43| 
44|   get(path: string, handler: Handler<E>): this {
45|     return this.on("GET", path, handler);
46|   }
47| 
48|   post(path: string, handler: Handler<E>): this {
49|     return this.on("POST", path, handler);
50|   }
51| 
52|   async handle(request: Request, env: E, ctx: ExecutionContext): Promise<Response> {
53|     const url = new URL(request.url);
54|     const parts = split(url.pathname);
55|     const method = request.method.toUpperCase();
56|     const allowed = new Set<string>();
57| 
58|     for (const route of this.routes) {
59|       const params = match(route.segments, parts);
60|       if (!params) continue;
61|       allowed.add(route.method);
62|       if (route.method === method) return route.handler(request, env, ctx, params);
63|       if (method === "HEAD" && route.method === "GET") {
64|         const res = await route.handler(request, env, ctx, params);
65|         return new Response(null, { status: res.status, headers: res.headers });
66|       }
67|     }
68| 
69|     if (allowed.size > 0) {
70|       if (allowed.has("GET")) allowed.add("HEAD");
71|       const res = errorResponse(405, "method_not_allowed", "Método no permitido.");
72|       res.headers.set("Allow", [...allowed].join(", "));
73|       return res;
74|     }
75|     return errorResponse(404, "not_found", "Ruta no encontrada.");
76|   }
77| }
```

### FILE: server/src/routes/account.ts (commit c3bbf1e6)
```ts
  1| /**
  2|  * Optional account linking with Sign in with Apple / Google (docs/API.md, «Cuenta vinculada»).
  3|  *
  4|  *   POST /v1/account/nonce   → { nonce, expiresAt }           single-use, 10 min, bound to the session
  5|  *   POST /v1/account/link    { provider, idToken, nonce }     → { appUserId, switched }
  6|  *   POST /v1/account/unlink  {}                               → { appUserId, unlinked }
  7|  *   POST /v1/account/delete  { provider, idToken, nonce, authorizationCode? } → { deleted, appUserId, appleTokenRevoked }
  8|  *   POST /v1/account/devices {}                               → { devices: [{ deviceId, thisDevice, createdAt, lastSeen }] }
  9|  *   POST /v1/account/revoke  { deviceId, provider, idToken, nonce } → { revoked, thisDevice, appUserId }
 10|  *
 11|  * All require `Authorization: Bearer <session>`. A device key is registered for an account only with a
 12|  * server-verified identity token of that account, so knowing an app user id gives nothing.
 13|  * Nothing identifying (tokens, subjects, app user ids) is logged; email and name are never stored.
 14|  */
 15| import type { Env } from "../env";
 16| import { perIpHourlyLimit } from "../env";
 17| import {
 18|   AccountConflict,
 19|   accountByIdentity,
 20|   accountOfAppUserId,
 21|   consumeNonce,
 22|   createNonce,
 23|   deleteAccount,
 24|   deviceDataStatements,
 25|   linkIdentity,
 26|   listDevices,
 27|   markTokenUsed,
 28|   NONCE_RE,
 29|   revokeDevice,
 30|   dropOrphanPushToken,
 31|   standaloneAppUserId,
 32|   unlinkDevice,
 33| } from "../lib/accounts";
 34| import { appleRevokeConfig, revokeAppleAuthorization } from "../lib/appleRevoke";
 35| import { hourBucket } from "../lib/dates";
 36| import { HttpError, isRecord, json, limiterIp, rateLimited, readJsonBody } from "../lib/http";
 37| import {
 38|   checkNonce,
 39|   ID_TOKEN_SKEW_MS,
 40|   IdTokenError,
 41|   type JwksCache,
 42|   JwksUnavailableError,
 43|   MAX_ID_TOKEN_LENGTH,
 44|   type Provider,
 45|   providerConfig,
 46|   PROVIDERS,
 47|   verifyIdToken,
 48| } from "../lib/oidc";
 49| import { requireSessionIdentity, type SessionIdentity } from "../lib/session";
 50| import { reserveAttempt } from "../lib/usage";
 51| 
 52| /**
 53|  * Requests to /v1/account/* allowed per IP per hour (all four endpoints together), by default
 54|  * (ACCOUNT_REQUESTS_PER_IP_PER_HOUR overrides it). Linking is rare, but carriers share IPs (CGNAT).
 55|  */
 56| export const ACCOUNT_REQUESTS_PER_IP_PER_HOUR = 60;
 57| /** Nonces allowed per app user id per hour. */
 58| export const NONCES_PER_USER_PER_HOUR = 10;
 59| 
 60| const MAX_BODY_BYTES = 16 * 1024;
 61| const MAX_AUTH_CODE_LENGTH = 2048;
 62| 
 63| export interface AccountDeps {
 64|   now?: () => number;
 65|   /** Transport for the providers' JWKS and Apple's token endpoints (tests). */
 66|   fetchImpl?: typeof fetch;
 67|   jwksCache?: JwksCache;
 68| }
 69| 
 70| 
 71| /** Session (401/503) then the per-IP limit (429). */
 72| async function start(request: Request, env: Env, now: number): Promise<SessionIdentity> {
 73|   const session = await requireSessionIdentity(request, env, now);
 74|   const ipLimit = perIpHourlyLimit(env.ACCOUNT_REQUESTS_PER_IP_PER_HOUR, ACCOUNT_REQUESTS_PER_IP_PER_HOUR);
 75|   if ((await reserveAttempt(env.DB, `account:${limiterIp(request)}`, hourBucket(now), ipLimit)) === null) {
 76|     throw rateLimited("account_ip");
 77|   }
 78|   return session;
 79| }
 80| 
 81| function deviceOf(session: SessionIdentity): string {
 82|   if (!session.keyHash) throw new HttpError(401, "session_invalid", "La sesión de la app no es válida. Inténtalo de nuevo.");
 83|   return session.keyHash;
 84| }
 85| 
 86| const isProvider = (v: unknown): v is Provider => typeof v === "string" && (PROVIDERS as readonly string[]).includes(v);
 87| 
 88| function notConfigured(provider: Provider): HttpError {
 89|   const name = provider === "apple" ? "Apple" : "Google";
 90|   return new HttpError(503, "not_configured", `El inicio de sesión con ${name} no está configurado en el servidor.`);
 91| }
 92| 
 93| interface TokenBody {
 94|   provider: Provider;
 95|   idToken: string;
 96|   nonce: string;
 97|   authorizationCode: string | null;
 98| }
 99| 
100| function parseTokenBody(body: unknown): TokenBody {
101|   const b = isRecord(body) ? body : {};
102|   const code = b.authorizationCode;
103|   if (
104|     !isProvider(b.provider) ||
105|     typeof b.idToken !== "string" ||
106|     b.idToken.length === 0 ||
107|     b.idToken.length > MAX_ID_TOKEN_LENGTH ||
108|     typeof b.nonce !== "string" ||
109|     !NONCE_RE.test(b.nonce) ||
110|     (code !== undefined && code !== null && (typeof code !== "string" || code.length === 0 || code.length > MAX_AUTH_CODE_LENGTH))
111|   ) {
112|     throw new HttpError(400, "bad_request", "Datos de inicio de sesión no válidos.");
113|   }
114|   return { provider: b.provider, idToken: b.idToken, nonce: b.nonce, authorizationCode: typeof code === "string" ? code : null };
115| }
116| 
117| const identityInvalid = (reason: string) =>
118|   new HttpError(401, "identity_invalid", "No pudimos verificar tu inicio de sesión. Inténtalo de nuevo.", { reason });
119| 
120| /**
121|  * provider configured (503) → single-use nonce of this session (401 nonce_invalid) → token signature
122|  * and claims (401 identity_invalid / 502 identity_unavailable) → nonce claim or freshness → token not
123|  * used before. Returns the verified subject and audience.
124|  */
125| async function verifiedIdentity(
126|   env: Env,
127|   body: TokenBody,
128|   session: SessionIdentity,
129|   now: number,
130|   deps: AccountDeps,
131| ): Promise<{ subject: string; aud: string }> {
132|   const cfg = providerConfig(env, body.provider);
133|   if (!cfg) throw notConfigured(body.provider);
134|   if (!(await consumeNonce(env.DB, body.nonce, session.appUserId, now))) {
135|     throw new HttpError(401, "nonce_invalid", "La solicitud venció. Inténtalo de nuevo.");
136|   }
137|   try {
138|     const claims = await verifyIdToken(body.idToken, cfg, { now, fetchImpl: deps.fetchImpl, cache: deps.jwksCache });
139|     await checkNonce(body.provider, claims, body.nonce, now);
140|     if (!(await markTokenUsed(env.DB, body.idToken, claims.exp * 1000 + ID_TOKEN_SKEW_MS))) throw new IdTokenError("reused");
141|     return { subject: claims.sub, aud: claims.aud };
142|   } catch (err) {
143|     if (err instanceof IdTokenError) {
144|       console.warn("account_identity_rejected", { provider: body.provider, reason: err.reason });
145|       throw identityInvalid(err.reason);
146|     }
147|     if (err instanceof JwksUnavailableError) {
148|       console.error("account_jwks_unavailable", { provider: body.provider });
149|       throw new HttpError(502, "identity_unavailable", "No pudimos comprobar tu inicio de sesión ahora. Inténtalo en unos minutos.");
150|     }
151|     throw err;
152|   }
153| }
154| 
155| /** POST /v1/account/nonce — body optional `{ provider }` (503 if that provider is not configured). */
156| export async function handleAccountNonce(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
157|   const now = (deps.now ?? Date.now)();
158|   const session = await start(request, env, now);
159|   const body = await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
160|   if (isRecord(body) && body.provider !== undefined) {
161|     if (!isProvider(body.provider)) throw new HttpError(400, "bad_request", "Proveedor no válido.");
162|     if (!providerConfig(env, body.provider)) throw notConfigured(body.provider);
163|   }
164|   if ((await reserveAttempt(env.DB, `account-nonce:${session.appUserId}`, hourBucket(now), NONCES_PER_USER_PER_HOUR)) === null) {
165|     throw rateLimited("account_nonce_user");
166|   }
167|   const { nonce, expiresAt } = await createNonce(env.DB, session.appUserId, now);
168|   return json({ nonce, expiresAt: new Date(expiresAt).toISOString() });
169| }
170| 
171| /** POST /v1/account/link */
172| export async function handleAccountLink(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
173|   const now = (deps.now ?? Date.now)();
174|   const session = await start(request, env, now);
175|   const keyHash = deviceOf(session);
176|   const body = parseTokenBody(await readJsonBody(request, MAX_BODY_BYTES));
177|   const { subject } = await verifiedIdentity(env, body, session, now, deps);
178|   try {
179|     const { account, outcome } = await linkIdentity(env.DB, { provider: body.provider, subject, keyHash, now });
180|     console.log("account_link", { provider: body.provider, outcome });
181|     return json({ appUserId: account.app_user_id, switched: account.app_user_id !== session.appUserId });
182|   } catch (err) {
183|     if (err instanceof AccountConflict) {
184|       throw new HttpError(
185|         409,
186|         "already_linked",
187|         err.reason === "provider"
188|           ? "Esta cuenta ya está vinculada con otra cuenta de ese proveedor."
189|           : "Este teléfono ya está vinculado con otra cuenta. Desvincúlalo primero.",
190|         { reason: err.reason },
191|       );
192|     }
193|     throw err;
194|   }
195| }
196| 
197| /**
198|  * Best-effort push-token cleanup after a change that is already done (unlink, revoke): a failure here is logged
199|  * (error name only, never data) and never turns the completed change into a 500 (audit G02).
200|  */
201| async function tidyPushToken(env: Env, appUserId: string): Promise<void> {
202|   try {
203|     await dropOrphanPushToken(env.DB, appUserId);
204|   } catch (err) {
205|     console.log("push_token_cleanup_failed", { error: err instanceof Error ? err.name : "unknown" });
206|   }
207| }
208| 
209| /** POST /v1/account/unlink — this device leaves its account; the app goes back to its own id. */
210| export async function handleAccountUnlink(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
211|   const now = (deps.now ?? Date.now)();
212|   const session = await start(request, env, now);
213|   const keyHash = deviceOf(session);
214|   await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
215|   const left = await unlinkDevice(env.DB, keyHash, now);
216|   const unlinked = left !== null;
217|   // Its coach-notifications token on the account's id goes too, if this phone registered it.
218|   if (left) await tidyPushToken(env, left);
219|   console.log("account_unlink", { unlinked });
220|   // Its own id, or (if it founded the account, whose id that is) its detached id.
221|   return json({ appUserId: await standaloneAppUserId(env.DB, keyHash), unlinked });
222| }
223| 
224| /**
225|  * POST /v1/account/delete — needs a session for the account's app user id and a fresh identity token
226|  * (re-authentication) of one of its identities. Deletes the account, its identities and devices;
227|  * purchases stay in the stores / RevenueCat.
228|  */
229| export async function handleAccountDelete(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
230|   const now = (deps.now ?? Date.now)();
231|   const session = await start(request, env, now);
232|   const keyHash = deviceOf(session);
233|   const body = parseTokenBody(await readJsonBody(request, MAX_BODY_BYTES));
234|   const { subject, aud } = await verifiedIdentity(env, body, session, now, deps);
235|   const account = await accountByIdentity(env.DB, body.provider, subject);
236|   if (!account) throw new HttpError(404, "account_not_found", "Esa cuenta no está vinculada.");
237|   if (account.app_user_id !== session.appUserId) {
238|     throw new HttpError(403, "account_mismatch", "Esa cuenta no es la que está vinculada con este teléfono.");
239|   }
240|   // The coach-notifications token of the account's id goes in the same batch (audit G02): once this returns,
241|   // the deletion is complete, and a failure anywhere rolls everything back (a retry finishes it).
242|   await deleteAccount(env.DB, account.id, { appUserId: account.app_user_id, now });
243| 
244|   let appleTokenRevoked: boolean | null = null;
245|   const revoke = body.provider === "apple" ? appleRevokeConfig(env) : null;
246|   if (revoke && body.authorizationCode) {
247|     appleTokenRevoked = await revokeAppleAuthorization(revoke, aud, body.authorizationCode, { now, fetchImpl: deps.fetchImpl });
248|   }
249|   console.log("account_delete", { provider: body.provider, appleTokenRevoked });
250|   return json({ deleted: true, appUserId: await standaloneAppUserId(env.DB, keyHash), appleTokenRevoked });
251| }
252| 
253| /** POST /v1/account/devices — the phones registered in this session's account. */
254| export async function handleAccountDevices(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
255|   const now = (deps.now ?? Date.now)();
256|   const session = await start(request, env, now);
257|   const keyHash = deviceOf(session);
258|   await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
259|   const account = await accountOfAppUserId(env.DB, session.appUserId);
260|   if (!account) throw new HttpError(404, "account_not_found", "Este teléfono no está vinculado con una cuenta.");
261|   return json({ devices: await listDevices(env.DB, account.id, keyHash) });
262| }
263| 
264| const DEVICE_ID_RE = /^[A-Za-z0-9_-]{16}$/;
265| 
266| /**
267|  * POST /v1/account/revoke — removes one phone from the account, including the one that created it.
268|  * Like delete, it needs a fresh identity token of the account (a stolen phone can't lock out the
269|  * owner). The account, its identities and purchases stay; the removed phone loses access at once
270|  * and gets back in only by signing in with an identity of the account.
271|  */
272| export async function handleAccountRevoke(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
273|   const now = (deps.now ?? Date.now)();
274|   const session = await start(request, env, now);
275|   const keyHash = deviceOf(session);
276|   const raw = await readJsonBody(request, MAX_BODY_BYTES);
277|   const deviceId = isRecord(raw) ? raw.deviceId : undefined;
278|   if (typeof deviceId !== "string" || !DEVICE_ID_RE.test(deviceId)) throw new HttpError(400, "bad_request", "Teléfono no válido.");
279|   const body = parseTokenBody(raw);
280|   const { subject } = await verifiedIdentity(env, body, session, now, deps);
281|   const account = await accountByIdentity(env.DB, body.provider, subject);
282|   if (!account) throw new HttpError(404, "account_not_found", "Esa cuenta no está vinculada.");
283|   if (account.app_user_id !== session.appUserId) {
284|     throw new HttpError(403, "account_mismatch", "Esa cuenta no es la que está vinculada con este teléfono.");
285|   }
286|   const removed = await revokeDevice(env.DB, account.id, deviceId, now);
287|   if (!removed) throw new HttpError(404, "device_not_found", "Ese teléfono ya no está vinculado con la cuenta.");
288|   // If the removed phone registered the account's coach-notifications token, it stops getting them.
289|   await tidyPushToken(env, account.app_user_id);
290|   const thisDevice = removed === keyHash;
291|   console.log("account_revoke", { thisDevice });
292|   return json({
293|     revoked: true,
294|     thisDevice,
295|     // The id this phone uses now: unchanged unless it removed itself.
296|     appUserId: thisDevice ? await standaloneAppUserId(env.DB, keyHash) : session.appUserId,
297|   });
298| }
299| 
300| /**
301|  * POST /v1/device/delete-data — «Borrar todos mis datos de este teléfono» for a phone WITHOUT a linked account (a free user;
302|  * no purchase or receipt needed: the session proves the device id). Deletes what the server holds for that id
303|  * (lib/accounts.ts deviceDataStatements) in one batch. A linked account is refused with `account_linked`: its data goes with
304|  * POST /v1/account/delete (re-authentication), never through this route. Idempotent: nothing left → { deleted: true }.
305|  */
306| /** Device data deletions allowed per app user id per clock hour. */
307| export const DEVICE_DELETES_PER_HOUR = 5;
308| 
309| export async function handleDeviceDataDelete(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
310|   const now = (deps.now ?? Date.now)();
311|   const session = await requireSessionIdentity(request, env, now);
312|   if ((await reserveAttempt(env.DB, `device-delete:${session.appUserId}`, hourBucket(now), DEVICE_DELETES_PER_HOUR)) === null) {
313|     throw rateLimited("device_delete");
314|   }
315|   if (await env.DB.prepare("SELECT 1 AS one FROM accounts WHERE app_user_id = ?").bind(session.appUserId).first()) {
316|     throw new HttpError(409, "account_linked", "Este teléfono tiene una cuenta vinculada: bórrala en Ajustes › Cuenta.");
317|   }
318|   await env.DB.batch(deviceDataStatements(env.DB, session.appUserId));
319|   console.log("device_data_delete");
320|   return json({ deleted: true });
321| }
```

### FILE: server/src/routes/admin.ts (commit 9770723f)
```ts
  1| /** Admin API (/admin/api/*), protected with `Authorization: Bearer <ADMIN_PASSWORD>`. */
  2| import type { Env } from "../env";
  3| import { secret } from "../env";
  4| import { getCodeWithDevices, listCodesWithDevices, toAdminCode } from "../lib/codeStore";
  5| import { generateCode } from "../lib/codes";
  6| import { timingSafeEqualStrings } from "../lib/crypto";
  7| import { addMonthsEndOfDayDR, extendExpiry, hourBucket } from "../lib/dates";
  8| import { errorResponse, HttpError, isRecord, json, limiterIp, readJsonBody } from "../lib/http";
  9| import { releaseAttempt, reserveAttempt } from "../lib/usage";
 10| 
 11| export const MAX_FAILED_LOGINS_PER_HOUR = 20;
 12| /**
 13|  * Failed logins from all addresses together in one hour (security review, 3 October 2026): someone with
 14|  * many addresses can't keep guessing; above it the panel waits until the next hour, also for its owner.
 15|  */
 16| export const MAX_FAILED_LOGINS_ALL_PER_HOUR = 100;
 17| /** Shortest ADMIN_PASSWORD the panel accepts: a shorter one leaves it closed (503 weak_password). */
 18| export const MIN_ADMIN_PASSWORD_LENGTH = 16;
 19| const MAX_BODY_BYTES = 16 * 1024;
 20| 
 21| export { limiterAddress } from "../lib/http";
 22| 
 23| /**
 24|  * Throws an HttpError unless the request carries the admin password.
 25|  * Brute-force limits: every request first reserves an attempt atomically, per address (max 20 per IPv4
 26|  * address or IPv6 /64 per hour) and for everyone together (max 100 per hour), before the password is
 27|  * compared; a correct password gives both attempts back, so normal use of the panel never locks anyone out.
 28|  */
 29| export async function requireAdmin(request: Request, env: Env, now: number = Date.now()): Promise<void> {
 30|   const password = secret(env.ADMIN_PASSWORD);
 31|   if (!password) throw new HttpError(503, "not_configured", "Falta configurar ADMIN_PASSWORD en el servidor.");
 32|   if (password.length < MIN_ADMIN_PASSWORD_LENGTH) {
 33|     throw new HttpError(503, "weak_password", `ADMIN_PASSWORD es demasiado corta: usa al menos ${MIN_ADMIN_PASSWORD_LENGTH} caracteres.`);
 34|   }
 35| 
 36|   const limiterKey = `admin:${limiterIp(request)}`;
 37|   const allKey = "admin:*";
 38|   const hour = hourBucket(now);
 39|   if ((await reserveAttempt(env.DB, limiterKey, hour, MAX_FAILED_LOGINS_PER_HOUR)) === null) {
 40|     throw new HttpError(429, "too_many_attempts", "Demasiados intentos fallidos. Espera una hora.");
 41|   }
 42|   if ((await reserveAttempt(env.DB, allKey, hour, MAX_FAILED_LOGINS_ALL_PER_HOUR)) === null) {
 43|     await releaseAttempt(env.DB, limiterKey, hour);
 44|     console.warn({ event: "rate_limited", limiter: "admin_all" });
 45|     throw new HttpError(429, "too_many_attempts", "Demasiados intentos fallidos. Espera una hora.");
 46|   }
 47| 
 48|   const header = request.headers.get("Authorization") ?? "";
 49|   const match = /^Bearer\s+(.+)$/i.exec(header);
 50|   const given = match?.[1]?.trim() ?? "";
 51|   if (!given || !(await timingSafeEqualStrings(given, password))) {
 52|     throw new HttpError(401, "unauthorized", "Contraseña incorrecta.");
 53|   }
 54|   await releaseAttempt(env.DB, limiterKey, hour);
 55|   await releaseAttempt(env.DB, allKey, hour);
 56| }
 57| 
 58| function intInRange(value: unknown, min: number, max: number, fallback: number): number | null {
 59|   if (value === undefined || value === null || value === "") return fallback;
 60|   const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
 61|   if (!Number.isInteger(n) || n < min || n > max) return null;
 62|   return n;
 63| }
 64| 
 65| function cleanText(value: unknown, max: number): string {
 66|   if (typeof value !== "string") return "";
 67|   return Array.from(value.replace(/[\u0000-\u001f\u007f]/g, " ").trim()).slice(0, max).join("");
 68| }
 69| 
 70| export async function handleListCodes(_request: Request, env: Env): Promise<Response> {
 71|   const now = Date.now();
 72|   const rows = await listCodesWithDevices(env.DB);
 73|   return json({ codes: rows.map((row) => toAdminCode(row, now)) });
 74| }
 75| 
 76| export async function handleCreateCode(request: Request, env: Env): Promise<Response> {
 77|   const body = await readJsonBody(request, MAX_BODY_BYTES);
 78|   if (!isRecord(body)) return errorResponse(400, "bad_request", "Datos no válidos.");
 79| 
 80|   const clientName = cleanText(body.clientName, 80);
 81|   if (!clientName) return errorResponse(400, "bad_request", "Escribe el nombre del cliente.");
 82|   const months = intInRange(body.months, 1, 12, 1);
 83|   if (months === null) return errorResponse(400, "bad_request", "Los meses deben ser un número entre 1 y 12.");
 84|   const maxDevices = intInRange(body.maxDevices, 1, 5, 2);
 85|   if (maxDevices === null) return errorResponse(400, "bad_request", "Los dispositivos deben ser entre 1 y 5.");
 86|   const note = cleanText(body.note, 300) || null;
 87| 
 88|   const now = Date.now();
 89|   const id = crypto.randomUUID();
 90|   const expiresAt = addMonthsEndOfDayDR(now, months);
 91| 
 92|   // Retry on the (very unlikely) chance of a duplicate code.
 93|   for (let attempt = 0; attempt < 5; attempt++) {
 94|     const { code, displayCode } = generateCode();
 95|     const res = await env.DB.prepare(
 96|       `INSERT INTO codes (id, code, display_code, client_name, note, created_at, expires_at, revoked, max_devices)
 97|        VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
 98|        ON CONFLICT(code) DO NOTHING`,
 99|     )
100|       .bind(id, code, displayCode, clientName, note, now, expiresAt, maxDevices)
101|       .run();
102|     if ((res.meta.changes ?? 0) > 0) {
103|       const row = await getCodeWithDevices(env.DB, id);
104|       if (!row) break;
105|       return json({ code: toAdminCode(row, now) }, 201);
106|     }
107|   }
108|   return errorResponse(500, "internal_error", "No se pudo crear el código. Inténtalo de nuevo.");
109| }
110| 
111| async function loadOr404(env: Env, id: string) {
112|   const row = await getCodeWithDevices(env.DB, id);
113|   if (!row) throw new HttpError(404, "not_found", "Código no encontrado.");
114|   return row;
115| }
116| 
117| export async function handleExtendCode(request: Request, env: Env, id: string): Promise<Response> {
118|   const body = await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
119|   const months = intInRange(isRecord(body) ? body.months : undefined, 1, 12, 1);
120|   if (months === null) return errorResponse(400, "bad_request", "Los meses deben ser un número entre 1 y 12.");
121| 
122|   const row = await loadOr404(env, id);
123|   const now = Date.now();
124|   const expiresAt = extendExpiry(row.expires_at, months, now);
125|   await env.DB.prepare("UPDATE codes SET expires_at = ? WHERE id = ?").bind(expiresAt, id).run();
126|   return json({ code: toAdminCode({ ...row, expires_at: expiresAt }, now) });
127| }
128| 
129| export async function handleRevokeCode(_request: Request, env: Env, id: string): Promise<Response> {
130|   const row = await loadOr404(env, id);
131|   await env.DB.prepare("UPDATE codes SET revoked = 1 WHERE id = ?").bind(id).run();
132|   return json({ code: toAdminCode({ ...row, revoked: 1 }) });
133| }
134| 
135| export async function handleResetDevices(_request: Request, env: Env, id: string): Promise<Response> {
136|   const row = await loadOr404(env, id);
137|   await env.DB.prepare("DELETE FROM code_devices WHERE code_id = ?").bind(id).run();
138|   return json({ code: toAdminCode({ ...row, devices: 0 }) });
139| }
140| 
141| /** Permanently deletes a code and everything linked to it (e.g. when a client asks for deletion). */
142| export async function handleDeleteCode(_request: Request, env: Env, id: string): Promise<Response> {
143|   await loadOr404(env, id);
144|   await env.DB.batch([
145|     env.DB.prepare("DELETE FROM code_devices WHERE code_id = ?").bind(id),
146|     env.DB.prepare("DELETE FROM usage WHERE usage_key IN (?, ?)").bind(`code:${id}`, `attempts:code:${id}`),
147|     env.DB.prepare("DELETE FROM ai_requests WHERE usage_key = ?").bind(`code:${id}`),
148|     env.DB.prepare("DELETE FROM codes WHERE id = ?").bind(id),
149|   ]);
150|   return json({ deleted: true, id });
151| }
```

### FILE: server/src/routes/aiReport.ts (commit 9770723f)
```ts
 1| /**
 2|  * POST /v1/ai/report — the person reports a result of the AI photo («Reportar un problema con este
 3|  * resultado»). Header `Authorization: Bearer <session>`. Body:
 4|  *
 5|  *   { reason: "wrong_food" | "wrong_amount" | "offensive" | "other", note?: string (≤ 500),
 6|  *     requestKey?: string (the analysis' Idempotency-Key), items?: [{ name, grams, kcal }] (≤ 20) }
 7|  *
 8|  * Answers `{ ok: true }`. Never receives the photo. At most AI_REPORTS_PER_HOUR per app user id. Kept for
 9|  * RETENTION.aiReportDays (lib/usage.ts) and deleted with the account. Nothing identifying is logged.
10|  */
11| import type { Env } from "../env";
12| import { hourBucket } from "../lib/dates";
13| import { HttpError, isRecord, json, rateLimited, readJsonBody } from "../lib/http";
14| import { IDEMPOTENCY_KEY_RE } from "../lib/idempotency";
15| import { requireSession } from "../lib/session";
16| import { reserveAttempt } from "../lib/usage";
17| 
18| export const AI_REPORT_REASONS = ["wrong_food", "wrong_amount", "offensive", "other"] as const;
19| export type AiReportReason = (typeof AI_REPORT_REASONS)[number];
20| 
21| export const AI_REPORT_LIMITS = { perHour: 10, noteChars: 500, items: 20, nameChars: 120 } as const;
22| const MAX_BODY_BYTES = 8 * 1024;
23| 
24| export interface AiReportDeps {
25|   now?: () => number;
26| }
27| 
28| export type AiReportItem = { name: string; grams: number; kcal: number };
29| export type AiReportInput = { reason: AiReportReason; note: string | null; requestKey: string | null; items: AiReportItem[] };
30| 
31| const bad = (message: string) => new HttpError(400, "bad_request", message);
32| 
33| /** Text written by a person: no control characters except line breaks, trimmed. */
34| function cleanText(value: string): string {
35|   // eslint-disable-next-line no-control-regex
36|   return value.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "").trim();
37| }
38| 
39| const amount = (v: unknown, max: number): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max;
40| 
41| /** The report as sent by the app, or a 400 saying what is wrong. */
42| export function parseAiReport(body: unknown): AiReportInput {
43|   if (!isRecord(body)) throw bad("Falta el reporte.");
44|   const reason = body.reason;
45|   if (typeof reason !== "string" || !(AI_REPORT_REASONS as readonly string[]).includes(reason)) throw bad("Falta el motivo del reporte.");
46| 
47|   let note: string | null = null;
48|   if (body.note !== undefined && body.note !== null) {
49|     if (typeof body.note !== "string") throw bad("El comentario no es válido.");
50|     const text = cleanText(body.note);
51|     if ([...text].length > AI_REPORT_LIMITS.noteChars) throw bad("El comentario es demasiado largo.");
52|     note = text === "" ? null : text;
53|   }
54| 
55|   let requestKey: string | null = null;
56|   if (body.requestKey !== undefined && body.requestKey !== null) {
57|     if (typeof body.requestKey !== "string" || !IDEMPOTENCY_KEY_RE.test(body.requestKey)) throw bad("La foto reportada no es válida.");
58|     requestKey = body.requestKey;
59|   }
60| 
61|   const items: AiReportItem[] = [];
62|   if (body.items !== undefined && body.items !== null) {
63|     if (!Array.isArray(body.items) || body.items.length > AI_REPORT_LIMITS.items) throw bad("El resultado reportado no es válido.");
64|     for (const raw of body.items) {
65|       if (!isRecord(raw) || typeof raw.name !== "string") throw bad("El resultado reportado no es válido.");
66|       const name = cleanText(raw.name);
67|       if (name === "" || [...name].length > AI_REPORT_LIMITS.nameChars) throw bad("El resultado reportado no es válido.");
68|       if (!amount(raw.grams, 5000) || !amount(raw.kcal, 20000)) throw bad("El resultado reportado no es válido.");
69|       items.push({ name, grams: Math.round(raw.grams), kcal: Math.round(raw.kcal) });
70|     }
71|   }
72|   return { reason: reason as AiReportReason, note, requestKey, items };
73| }
74| 
75| export async function handleAiReport(request: Request, env: Env, deps: AiReportDeps = {}): Promise<Response> {
76|   const now = (deps.now ?? Date.now)();
77|   const appUserId = await requireSession(request, env, now);
78|   const report = parseAiReport(await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large"));
79|   if ((await reserveAttempt(env.DB, `ai-report:${appUserId}`, hourBucket(now), AI_REPORT_LIMITS.perHour)) === null) {
80|     throw rateLimited("ai_report");
81|   }
82|   await env.DB.prepare(
83|     "INSERT INTO ai_reports (app_user_id, request_key, reason, note, result, created_at) VALUES (?, ?, ?, ?, ?, ?)",
84|   )
85|     .bind(appUserId, report.requestKey, report.reason, report.note, report.items.length > 0 ? JSON.stringify(report.items) : null, now)
86|     .run();
87|   console.log({ event: "ai_report", reason: report.reason });
88|   return json({ ok: true });
89| }
```

### FILE: server/src/routes/analyze.ts (commit 5c8df55a)
```ts
  1| /**
  2|  * POST /v1/analyze-photo
  3|  *
  4|  * Order of work (cheap checks first, nothing billable before every limit is reserved):
  5|  *   1. ANTHROPIC_API_KEY configured                      → 503 not_configured
  6|  *   2. identity from headers only (body not read yet)     → 401 session_* / not_entitled, 429, 502, 503
  7|  *   3. Idempotency-Key (or X-Idempotency-Key) header      → 400 idempotency_key_required / bad_request
  8|  *   4. body read with a streaming byte limit              → 413 image_too_large
  9|  *   5. body validation                                    → 400 bad_request
 10|  *   6. claim the key (lib/idempotency.ts)                 → stored 200 or stored error replayed,
 11|  *                                                            409 in_progress, 502 ambiguous (stale attempt)
 12|  *   7. one D1 batch takes, and records in the attempt's row, attempts → per-user daily cap →
 13|  *      daily cap of the user's budget → 1 photo credit    → 429 daily_limit / 503 service_busy / 402 no_credits
 14|  *      The attempt unit also needs fewer than PARALLEL_PHOTOS_PER_USER attempts of the user in progress
 15|  *      (→ 429 too_many_in_progress) and fewer than FAILED_PHOTOS_PER_USER_PER_DAY billed calls without a
 16|  *      result today (→ 429 too_many_failures). Budget (D-2): users whose pools are all store sandbox
 17|  *      purchases run on the sandbox counter and limits, never on the production ones.
 18|  *      With no credit left, RevenueCat is re-read once bypassing the cache (a pack may have just been
 19|  *      bought) before answering 402.
 20|  *   8. reserved → calling (owner-checked), then Claude. The user pays (credit + daily unit) only for a
 21|  *      stored result: on any failure both are given back to their exact pool/day. Attempts never are;
 22|  *      the global daily cap only if nothing billable happened. The attempt row, its failure mark and
 23|  *      the call's cost row (ai_calls) stay whatever is given back.
 24|  *   9. calling → done with the result, then 200. If the result cannot be stored: 409 in_progress, and
 25|  *      the same key later gets the stored result or 502 ambiguous — Claude is never called twice.
 26|  * Every error answered after step 6 is stored and replayed for the same key.
 27|  * RevenueCat (steps 2 and 7) shares one time budget per request (RC_TIMEOUT_MS).
 28|  */
 29| import { type AiCallInfo, AiError, type AiSuccess, analyzePhoto, type ClientOverrides } from "../ai/analyze";
 30| import type { Env } from "../env";
 31| import {
 32|   DEFAULT_MODEL,
 33|   dailyPhotoLimit,
 34|   failedPhotosPerUser,
 35|   globalDailyPhotoLimit,
 36|   parallelPhotosPerUser,
 37|   revenueCatTimeoutMs,
 38|   sandboxDailyPhotoLimit,
 39|   sandboxUserDailyPhotoLimit,
 40|   secret,
 41| } from "../env";
 42| import { type Budget, type PoolSpec, poolBalance, spendablePools } from "../lib/credits";
 43| import { drDayString } from "../lib/dates";
 44| import { errorBody, errorResponse, HttpError, json, readJsonBody } from "../lib/http";
 45| import {
 46|   type Attempt,
 47|   type AttemptFailure,
 48|   type CallRecord,
 49|   type Claim,
 50|   claimRequest,
 51|   completeAttempt,
 52|   currentAnswer,
 53|   endAttempt,
 54|   GLOBAL_USAGE_KEY,
 55|   IDEMPOTENCY_KEY_RE,
 56|   isOpen,
 57|   markCalling,
 58|   requestHash,
 59|   reserveUnits,
 60|   staleAfterMs,
 61| } from "../lib/idempotency";
 62| import { type Identity, type IdentityDeps, lookupRevenueCat, reserveRefresh, resolveIdentity } from "../lib/identity";
 63| import { allowsPhotos, RcBudget } from "../lib/revenuecat";
 64| import { getUsage } from "../lib/usage";
 65| import { type AnalyzeInput, MAX_IMAGE_CHARS, validateAnalyzeBody } from "../lib/validation";
 66| 
 67| export { GLOBAL_USAGE_KEY };
 68| 
 69| /** Room for the JSON envelope around the base64 image. */
 70| export const MAX_BODY_BYTES = MAX_IMAGE_CHARS + 64 * 1024;
 71| /** Attempts per user per day (successes + failures), as a multiple of the daily photo limit. */
 72| export const ATTEMPTS_MULTIPLIER = 3;
 73| /** Header on answers replayed from a stored result or error. */
 74| export const REPLAYED_HEADER = "Idempotency-Replayed";
 75| 
 76| export interface AnalyzeDeps extends IdentityDeps {
 77|   /** Test hook: SDK transport overrides for the Claude call. */
 78|   ai?: ClientOverrides;
 79|   now?: () => number;
 80| }
 81| 
 82| const DAILY_LIMIT_MESSAGE = (limit: number) =>
 83|   `Llegaste al límite de ${limit} fotos por hoy. Mañana podrás analizar más.`;
 84| const IN_PROGRESS_MESSAGE = "Esta foto ya se está analizando. Espera unos segundos.";
 85| 
 86| export async function handleAnalyzePhoto(request: Request, env: Env, deps: AnalyzeDeps = {}): Promise<Response> {
 87|   const clock = deps.now ?? Date.now;
 88|   const started = clock();
 89|   // One structured log line per request (never the image, keys, pool keys or ids).
 90|   const log: Record<string, unknown> = { event: "analyze_photo" };
 91|   let response: Response | undefined;
 92|   try {
 93|     response = await run(request, env, deps, clock, log);
 94|     return response;
 95|   } catch (err) {
 96|     if (err instanceof HttpError) {
 97|       log.outcome ??= err.code;
 98|       response = errorResponse(err.status, err.code, err.message, err.extra);
 99|       return response;
100|     }
101|     log.outcome ??= "internal_error";
102|     throw err;
103|   } finally {
104|     log.status = response?.status ?? 500;
105|     log.total_ms = clock() - started;
106|     if ((response?.status ?? 500) >= 500) console.error(log);
107|     else console.log(log);
108|   }
109| }
110| 
111| function logAi(log: Record<string, unknown>, info: AiCallInfo): void {
112|   log.model = info.model;
113|   log.input_tokens = info.usage.inputTokens;
114|   log.output_tokens = info.usage.outputTokens;
115|   log.cache_creation_input_tokens = info.usage.cacheCreationInputTokens;
116|   log.cache_read_input_tokens = info.usage.cacheReadInputTokens;
117|   log.ai_ms = info.durationMs;
118|   log.stop_reason = info.stopReason;
119|   log.anthropic_id = info.requestId;
120| }
121| 
122| function callRecord(info: AiCallInfo, outcome: string): CallRecord {
123|   return {
124|     model: info.model,
125|     outcome,
126|     stopReason: info.stopReason,
127|     inputTokens: info.usage.inputTokens,
128|     outputTokens: info.usage.outputTokens,
129|   };
130| }
131| 
132| /** Informational read: a failure never affects the answer (null instead). */
133| async function quietly<T>(read: () => Promise<T>): Promise<T | null> {
134|   try {
135|     return await read();
136|   } catch {
137|     return null;
138|   }
139| }
140| 
141| async function run(
142|   request: Request,
143|   env: Env,
144|   deps: AnalyzeDeps,
145|   clock: () => number,
146|   log: Record<string, unknown>,
147| ): Promise<Response> {
148|   // 1. Configuration.
149|   const apiKey = secret(env.ANTHROPIC_API_KEY);
150|   if (!apiKey) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
151| 
152|   // 2. Identity from headers, before touching the body. One RevenueCat budget for the whole request.
153|   const now = clock();
154|   const rcBudget = deps.rcBudget ?? new RcBudget(revenueCatTimeoutMs(env));
155|   const identity = await resolveIdentity(request, env, now, { fetchImpl: deps.fetchImpl, rcBudget });
156|   log.identity = identity.kind;
157| 
158|   // 3. Idempotency key (required: a retry of the same photo must never be billed twice).
159|   const idemKey =
160|     request.headers.get("Idempotency-Key")?.trim() || request.headers.get("X-Idempotency-Key")?.trim() || "";
161|   if (idemKey === "") {
162|     throw new HttpError(400, "idempotency_key_required", "Falta la cabecera Idempotency-Key.");
163|   }
164|   if (!IDEMPOTENCY_KEY_RE.test(idemKey)) {
165|     throw new HttpError(400, "bad_request", "La cabecera Idempotency-Key no es válida.");
166|   }
167| 
168|   // 4–5. Body (streamed with a byte limit) and validation.
169|   const body = await readJsonBody(request, MAX_BODY_BYTES, "image_too_large");
170|   const validation = validateAnalyzeBody(body);
171|   if (!validation.ok) throw new HttpError(validation.status, validation.error, validation.message);
172| 
173|   // 6. Claim the key.
174|   const budget: Budget = identity.kind === "revenuecat" ? identity.budget : "production";
175|   log.budget = budget;
176|   const limit = budget === "sandbox" ? sandboxUserDailyPhotoLimit(env) : dailyPhotoLimit(env);
177|   const day = drDayString(now);
178|   const claim = await claimRequest(env.DB, identity.usageKey, idemKey, now, {
179|     day,
180|     staleMs: staleAfterMs(env),
181|     requestHash: await requestHash(validation.value),
182|     budget,
183|   });
184|   if (claim.kind !== "new") return answerClaim(claim, env, identity, limit, day, log);
185| 
186|   return runAttempt(request, env, deps, clock, log, {
187|     identity,
188|     attempt: claim.attempt,
189|     input: validation.value,
190|     apiKey,
191|     limit,
192|     budget,
193|     rcBudget,
194|   });
195| }
196| 
197| /** Answer for a key that is not new: stored result, stored error or 409. Never touches any unit. */
198| async function answerClaim(
199|   claim: Exclude<Claim, { kind: "new" }>,
200|   env: Env,
201|   identity: Identity,
202|   limit: number,
203|   day: string,
204|   log: Record<string, unknown>,
205| ): Promise<Response> {
206|   if (claim.kind === "in_progress") {
207|     log.outcome = "in_progress";
208|     throw new HttpError(409, "in_progress", IN_PROGRESS_MESSAGE);
209|   }
210|   if (claim.kind === "key_reused") {
211|     log.outcome = "key_reused";
212|     throw new HttpError(422, "idempotency_key_reused", "Esta clave ya se usó con otra foto. Envía la foto con una clave nueva.");
213|   }
214|   if (claim.kind === "replay_error") {
215|     log.outcome = `replay:${String(claim.error.body.error)}`;
216|     return json(claim.error.body, claim.error.status, { [REPLAYED_HEADER]: "true" });
217|   }
218|   log.outcome = "replay";
219|   const used = await quietly(() => getUsage(env.DB, identity.usageKey, day));
220|   const balance =
221|     identity.kind === "revenuecat" ? await quietly(() => poolBalance(env.DB, identity.rc.pools)) : null;
222|   return json(
223|     {
224|       ...claim.response,
225|       remainingToday: used === null ? null : Math.max(0, limit - used),
226|       creditsRemaining: balance?.remaining ?? null,
227|     },
228|     200,
229|     { [REPLAYED_HEADER]: "true" },
230|   );
231| }
232| 
233| interface AttemptContext {
234|   identity: Identity;
235|   attempt: Attempt;
236|   input: AnalyzeInput;
237|   apiKey: string;
238|   limit: number;
239|   budget: Budget;
240|   rcBudget: RcBudget;
241| }
242| 
243| async function runAttempt(
244|   request: Request,
245|   env: Env,
246|   deps: AnalyzeDeps,
247|   clock: () => number,
248|   log: Record<string, unknown>,
249|   ctx: AttemptContext,
250| ): Promise<Response> {
251|   const db = env.DB;
252|   const { identity, attempt, limit } = ctx;
253|   let pools: readonly PoolSpec[] | null = identity.kind === "revenuecat" ? identity.rc.pools : null;
254|   /** Set once the attempt's outcome is decided (stored, or left durable for the cron). */
255|   let ended = false;
256|   /** Set once the row says `calling`: from then on the call may be billed. */
257|   let callStarted = false;
258| 
259|   /** Ends the attempt with `err` as its stored terminal error and gives back what it owes. */
260|   const end = async (err: HttpError, failure: Omit<AttemptFailure, "error">): Promise<HttpError> => {
261|     ended = true;
262|     const error = { status: err.status, body: errorBody(err.code, err.message, err.extra) };
263|     await endAttempt(db, attempt, { ...failure, error }, clock());
264|     return err;
265|   };
266|   /** Rejections before Claude: nothing billable happened, so the global unit goes back too. */
267|   const reject = (err: HttpError) => end(err, { outcome: err.code, releaseGlobal: true });
268|   /** This Worker lost the attempt (it was ended as stale): answer what its row says now. */
269|   const lost = async (): Promise<Response> => {
270|     ended = true;
271|     log.outcome = "attempt_lost";
272|     const answer = await quietly(() => currentAnswer(db, attempt));
273|     if (answer && answer.kind !== "new") return answerClaim(answer, env, identity, limit, drDayString(clock()), log);
274|     throw new HttpError(409, "in_progress", IN_PROGRESS_MESSAGE);
275|   };
276| 
277|   try {
278|     // 7. Reservations: one batch, recorded in the attempt's row.
279|     const globalLimit = ctx.budget === "sandbox" ? sandboxDailyPhotoLimit(env) : globalDailyPhotoLimit(env) || null;
280|     const plan = {
281|       attemptsLimit: ATTEMPTS_MULTIPLIER * limit,
282|       dailyLimit: limit,
283|       globalLimit,
284|       pools,
285|       failedCallsLimit: failedPhotosPerUser(env),
286|       parallelLimit: parallelPhotosPerUser(env),
287|       staleMs: staleAfterMs(env),
288|     };
289|     let reservation = await reserveUnits(db, attempt, plan, clock());
290|     if (!isOpen(reservation.status)) return await lost();
291|     if (reservation.attemptBlockedBy === "parallel") {
292|       throw await reject(new HttpError(429, "too_many_in_progress", "Ya tienes otras fotos analizándose. Espera a que terminen."));
293|     }
294|     if (reservation.attemptBlockedBy === "failures") {
295|       throw await reject(
296|         new HttpError(429, "too_many_failures", "Hoy varias fotos no se pudieron analizar. Inténtalo de nuevo mañana."),
297|       );
298|     }
299|     if (!reservation.attempt || !reservation.daily) {
300|       throw await reject(new HttpError(429, "daily_limit", DAILY_LIMIT_MESSAGE(limit), { limit }));
301|     }
302|     if (plan.globalLimit !== null && !reservation.global) {
303|       throw await reject(
304|         new HttpError(503, "service_busy", "El servicio de fotos con IA llegó a su límite de hoy. Inténtalo de nuevo mañana."),
305|       );
306|     }
307|     if (identity.kind === "revenuecat" && !reservation.credit) {
308|       const fresh = await refreshedPools(request, env, identity, clock(), deps, ctx.rcBudget, log);
309|       if (fresh) {
310|         pools = fresh;
311|         reservation = await reserveUnits(db, attempt, { ...plan, pools }, clock());
312|         if (!isOpen(reservation.status)) return await lost();
313|       }
314|       if (!reservation.credit) {
315|         log.credits_remaining = 0;
316|         throw await reject(
317|           new HttpError(402, "no_credits", "No te quedan fotos con IA. Compra un paquete para seguir.", { remaining: 0 }),
318|         );
319|       }
320|     }
321| 
322|     // 8. reserved → calling. Only the owner of a reserved attempt may call Claude.
323|     const model = env.CLAUDE_MODEL?.trim() || DEFAULT_MODEL;
324|     if (!(await markCalling(db, attempt, model, clock()))) return await lost();
325|     callStarted = true;
326| 
327|     let outcome: AiSuccess;
328|     try {
329|       outcome = await analyzePhoto(env, ctx.apiKey, ctx.input, deps.ai);
330|     } catch (err) {
331|       if (!(err instanceof AiError)) {
332|         await end(new HttpError(500, "internal_error", "Error interno del servidor."), {
333|           outcome: "internal_error",
334|           releaseGlobal: false,
335|           call: { model, outcome: "internal_error", stopReason: null, inputTokens: null, outputTokens: null },
336|         });
337|         throw err;
338|       }
339|       // No result, no charge: the credit goes back to its exact pool and the daily unit is given back.
340|       // The global cap only when nothing was billed, so it keeps bounding real spend; attempts never.
341|       logAi(log, err.info);
342|       log.outcome = `ai_error:${err.detail}`;
343|       log.billable = err.billable;
344|       if (err.status !== null) log.anthropic_status = err.status;
345|       throw await end(new HttpError(502, "ai_error", err.message), {
346|         outcome: `ai_error:${err.detail}`,
347|         releaseGlobal: !err.billable,
348|         call: callRecord(err.info, `ai_error:${err.detail}`),
349|       });
350|     }
351| 
352|     // 9. calling → done. No success without a stored result.
353|     logAi(log, outcome);
354|     log.items = outcome.result.items.length;
355|     const stored = { items: outcome.result.items, notes: outcome.result.notes };
356|     const saved = await storeResult(db, attempt, stored, callRecord(outcome, "ok"), clock);
357|     ended = true;
358|     if (saved === "lost") return await lost();
359|     if (saved === "unknown") {
360|       // The row stays `calling`: the same key gets the stored result if the write did land, otherwise
361|       // 502 ambiguous once stale (credit and daily unit given back). Never a second call.
362|       log.outcome = "result_not_stored";
363|       throw new HttpError(409, "in_progress", IN_PROGRESS_MESSAGE);
364|     }
365|     log.outcome = "ok";
366|     const finalPools = pools;
367|     const balance =
368|       identity.kind === "revenuecat" && finalPools ? await quietly(() => poolBalance(db, finalPools)) : null;
369|     const creditsRemaining = balance?.remaining ?? null;
370|     if (identity.kind === "revenuecat") log.credits_remaining = creditsRemaining;
371|     return json({ ...stored, remainingToday: Math.max(0, limit - reservation.dailyCount), creditsRemaining });
372|   } catch (err) {
373|     if (!ended) {
374|       // Anything unexpected after the claim still ends the attempt (stored, replayed, compensated),
375|       // so a retry with the same key never runs it again.
376|       const httpError = err instanceof HttpError ? err : new HttpError(500, "internal_error", "Error interno del servidor.");
377|       await end(httpError, {
378|         outcome: httpError.code,
379|         releaseGlobal: !callStarted,
380|         ...(callStarted
381|           ? { call: { model: null, outcome: "internal_error", stopReason: null, inputTokens: null, outputTokens: null } }
382|           : {}),
383|       });
384|     }
385|     throw err;
386|   }
387| }
388| 
389| /** calling → done, retried once. "lost": the attempt was ended by someone else; "unknown": D1 failed twice. */
390| async function storeResult(
391|   db: D1Database,
392|   attempt: Attempt,
393|   stored: Record<string, unknown>,
394|   call: CallRecord,
395|   clock: () => number,
396| ): Promise<"stored" | "lost" | "unknown"> {
397|   for (let tries = 0; tries < 2; tries++) {
398|     try {
399|       return (await completeAttempt(db, attempt, stored, call, clock())) ? "stored" : "lost";
400|     } catch {
401|       // retry once
402|     }
403|   }
404|   console.error({ event: "analyze_photo_result_not_stored" });
405|   return "unknown";
406| }
407| 
408| /**
409|  * With no credit left and a cached lookup, re-reads RevenueCat once (bypassing the cache; limited per
410|  * user and per IP; within the request's RevenueCat budget) in case a pack was just bought. Returns the
411|  * fresh pools, or null when there is nothing new to try.
412|  */
413| async function refreshedPools(
414|   request: Request,
415|   env: Env,
416|   identity: Extract<Identity, { kind: "revenuecat" }>,
417|   now: number,
418|   deps: AnalyzeDeps,
419|   budget: RcBudget,
420|   log: Record<string, unknown>,
421| ): Promise<PoolSpec[] | null> {
422|   if (identity.rc.fresh) return null;
423|   if (!(await reserveRefresh(env, identity.appUserId, now))) return null;
424|   log.credit_refresh = true;
425|   let rc;
426|   try {
427|     rc = await lookupRevenueCat(request, env, identity.appUserId, now, {
428|       forceRefresh: true,
429|       fetchImpl: deps.fetchImpl,
430|       budget,
431|     });
432|   } catch (err) {
433|     // Per-IP lookup limit reached: answer with what we know (no credits).
434|     if (err instanceof HttpError && err.status === 429) return null;
435|     throw err;
436|   }
437|   const spend = spendablePools(rc.pools);
438|   // Only the pools of the budget this attempt runs on (its global unit is already on that budget).
439|   if (spend.budget !== identity.budget && spend.pools.length > 0) return null;
440|   if (!allowsPhotos(rc.tier) && spend.pools.length === 0) {
441|     throw new HttpError(401, "not_entitled", "Te quedaste sin fotos con IA. Macros Avanzada incluye 10, y puedes comprar un paquete de fotos.");
442|   }
443|   return spend.pools;
444| }
```

### FILE: server/src/routes/assistant.ts (commit 9770723f)
```ts
 1| /**
 2|  * Asistente de Marcos (docs/ASISTENTE_COACH_CLAUDE.md). Signed requests of the coach's program, like the rest of
 3|  * /v1/coach-app/*. The program decrypts the chat and sends the text it needs help with; this server asks Claude and
 4|  * answers. It stores NOTHING and logs no content.
 5|  *
 6|  *   POST /v1/coach-app/assistant/draft    { name?, messages, note?, faq?, hint? } → { draft, warnings, label }
 7|  *   POST /v1/coach-app/assistant/summary  { name?, messages, note?, tags?, faq?, facts } → { summary, actions }
 8|  *   POST /v1/coach-app/assistant/classify { name?, messages, faq? } → { decision: auto|marcos|crisis, category, reply?, reason? }
 9|  *
10|  * Off unless ASSISTANT_ENABLED=true (503 not_enabled) and ANTHROPIC_API_KEY is set (503 not_configured).
11|  */
12| import type { Env } from "../env";
13| import { assistantEnabled, assistantRequestsPerHour, secret } from "../env";
14| import type { ClientOverrides } from "../ai/analyze";
15| import {
16|   ASSISTANT_LABEL,
17|   ASSISTANT_LIMITS,
18|   classifyAndAnswer,
19|   draftReply,
20|   type Facts,
21|   parseCommon,
22|   parseMessages,
23|   summarizeClient,
24| } from "../lib/assistant";
25| import { hourBucket } from "../lib/dates";
26| import { HttpError, isRecord, json, rateLimited } from "../lib/http";
27| import { reserveAttempt } from "../lib/usage";
28| import { type ChatDeps, coachRequest } from "./chat";
29| 
30| export interface AssistantDeps extends ChatDeps {
31|   /** TEST ONLY: a fake transport for the Anthropic SDK. */
32|   claude?: ClientOverrides;
33| }
34| 
35| async function start(request: Request, env: Env, deps: AssistantDeps) {
36|   if (!assistantEnabled(env)) throw new HttpError(503, "not_enabled", "El asistente todavía no está encendido.");
37|   const key = secret(env.ANTHROPIC_API_KEY);
38|   if (!key) throw new HttpError(503, "not_configured", "El asistente no está configurado en el servidor.");
39|   const c = await coachRequest(request, env, deps, ASSISTANT_LIMITS.body);
40|   // One budget per coach: the program is the only caller.
41|   if ((await reserveAttempt(env.DB, "assistant", hourBucket(c.now), assistantRequestsPerHour(env))) === null) throw rateLimited("assistant");
42|   return { key, body: c.body };
43| }
44| 
45| const refused = () => new HttpError(422, "ai_refused", "Claude no pudo trabajar con este mensaje. Escríbelo tú.");
46| 
47| export async function handleAssistantDraft(request: Request, env: Env, deps: AssistantDeps = {}): Promise<Response> {
48|   const { key, body } = await start(request, env, deps);
49|   const common = parseCommon(body);
50|   const lines = parseMessages(body.messages);
51|   const hint = typeof body.hint === "string" ? body.hint.slice(0, 300).trim() : "";
52|   const res = await draftReply(env, key, { ...common, lines, hint }, deps.claude);
53|   if (res.refused) throw refused();
54|   return json({ draft: res.draft, warnings: res.warnings, label: ASSISTANT_LABEL, mode: "draft" });
55| }
56| 
57| function parseFacts(raw: unknown): Facts {
58|   const f = isRecord(raw) ? raw : {};
59|   const n = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 100_000 ? v : null);
60|   return {
61|     daysSinceClient: n(f.daysSinceClient),
62|     daysSinceCoach: n(f.daysSinceCoach),
63|     unread: n(f.unread) ?? 0,
64|     plan: typeof f.plan === "string" ? f.plan.slice(0, 300).trim() : "",
65|   };
66| }
67| 
68| export async function handleAssistantSummary(request: Request, env: Env, deps: AssistantDeps = {}): Promise<Response> {
69|   const { key, body } = await start(request, env, deps);
70|   const common = parseCommon(body);
71|   const lines = parseMessages(body.messages, 0);
72|   const res = await summarizeClient(env, key, { ...common, lines, facts: parseFacts(body.facts) }, deps.claude);
73|   if (res.refused) throw refused();
74|   return json({ summary: res.summary, actions: res.actions, mode: "followup" });
75| }
76| 
77| export async function handleAssistantClassify(request: Request, env: Env, deps: AssistantDeps = {}): Promise<Response> {
78|   const { key, body } = await start(request, env, deps);
79|   const { name, faq } = parseCommon(body);
80|   const lines = parseMessages(body.messages);
81|   const d = await classifyAndAnswer(env, key, { name, faq, lines }, deps.claude);
82|   return json({ ...d, label: ASSISTANT_LABEL, mode: "auto" });
83| }
```

### FILE: server/src/routes/chat.ts (commit a6884a17)
```ts
  1| /**
  2|  * Chat between Marcos and his clients (docs/CENTRAL_COACH.md, batch C2; docs/API.md «Chat con el coach»). The
  3|  * server stores cf-box-v1 boxes it cannot read. With CHAT_ENABLED off every route answers 503 not_enabled first.
  4|  *
  5|  * Client (phone session + linked account):
  6|  *   POST /v1/chat/info                         → { coachBoxKey, myKey }
  7|  *   POST /v1/chat/key   { publicKey }          → { ok }
  8|  *   POST /v1/chat/send  { id, kind, box }      → { seq, createdAt }
  9|  *   POST /v1/chat/list  { after? | latest? | before? } → { messages, more }  (after: forward from a cursor, more = newer exist;
 10|  *                                              latest / before: the newest page / the page before a message, more = older exist)
 11|  *   POST /v1/chat/read  { upTo }               → { ok }
 12|  *   POST /v1/chat/file  { id, idx }            → { box, total }   one sealed part of a PDF (docs/CHAT_PLANES_PDF.md)
 13|  *   POST /v1/chat/plan-file { id, idx }        → { box, total }   one sealed part of a plan's PDF (audit point 53), only
 14|  *                                              while that plan is visible to the client (same rule as /v1/chat/plans)
 15|  *   POST /v1/chat/photo-part { id, idx, total, box } → { ok }    one sealed part of a check-in photo (point 60)
 16|  *   /v1/chat/info also says who attends the client: coach { id, name } (audit point 65, docs/DISENO-DOS-COACHES.md).
 17|  * Every client route except info (two public keys), /v1/chat/plans (diets already delivered) and /v1/chat/plan-file answers 403 plan_required without a personalized plan (chatEligible).
 18|  * Coach's desktop program (Ed25519 signature, X-Coach-Timestamp / X-Coach-Signature):
 19|  *   POST /v1/coach-app/threads                     → { threads }
 20|  *   POST /v1/coach-app/messages { client, after? } → { messages, more, clientKey }
 21|  *   POST /v1/coach-app/send { client, id, kind, box } → { seq, createdAt, notified }
 22|  *   POST /v1/coach-app/read { client, upTo }       → { ok }
 23|  *   POST /v1/coach-app/file-part { client, id, idx, total, box, planId? } → { ok }   then /send with kind "pdf" and the same id;
 24|  *     with planId the file is that plan's PDF instead (no message, no notice; the plan's content carries its header)
 25|  *   POST /v1/coach-app/photo-part { client, id, idx } → { box, total }   a part of a client's check-in photo (point 60)
 26|  *   POST /v1/coach-app/plan-put { client, id, kind: diet|routine|full, box, serviceId? } → { ok, notified }
 27|  *   POST /v1/coach-app/plan-list { client }        → { plans }
 28|  *   POST /v1/coach-app/plan-delete { client, id }  → { ok }   (its earlier versions go too)
 29|  *   POST /v1/coach-app/plan-version { client, serviceId, version, box } → { ok, version, notified, replay? }   (point 48)
 30|  *   plan-put takes an optional serviceId (routes/intake.ts): the plan is then linked to that client's purchase.
 31|  *   While that purchase is still «in_review» the client is not notified and does not see the plan yet: the one
 32|  *   notice is the delivery's (service-status → delivered). Replacing a plan the client already sees makes a new
 33|  *   version (the earlier ones are kept, never changed) and notifies «Tu plan se actualizó», without content.
 34|  * Client: POST /v1/chat/plans → { plans } (diets and routines from the coach, encrypted; each with its `version`).
 35|  *   POST /v1/chat/plan-versions { id } → { versions }   POST /v1/chat/plan-version { id, version } → { version, box, createdAt }
 36|  * The coach's plan services and health forms: routes/intake.ts.
 37|  *
 38|  * When Marcos answers, the client's phone gets «Marcos te respondió», never the text. Nothing identifying is logged.
 39|  */
 40| import type { Env } from "../env";
 41| import { chatEnabled, secret } from "../env";
 42| import {
 43|   acceptCoachTimestamp,
 44|   CHAT_KINDS,
 45|   CHAT_LIMITS,
 46|   type ChatKind,
 47|   type ChatRow,
 48|   chatView,
 49|   checkParties,
 50|   chatEligible,
 51|   isBoxKey,
 52|   MESSAGE_ID,
 53|   parseBox,
 54|   SERVICE_ID,
 55|   verifyCoachRequest,
 56| } from "../lib/chat";
 57| import { attendingCoach, coachFullName } from "../lib/coaches";
 58| import { hourBucket } from "../lib/dates";
 59| import { HttpError, isRecord, json, rateLimited, readBodyLimited } from "../lib/http";
 60| import { isAccount } from "../lib/planStore";
 61| import { EXPO_PUSH_URL, PUSH_TIMEOUT_MS } from "../lib/push";
 62| import { requireSession } from "../lib/session";
 63| import { reserveAttempt } from "../lib/usage";
 64| 
 65| const SMALL_BODY = 4 * 1024;
 66| const SEND_BODY = 600 * 1024;
 67| 
 68| export interface ChatDeps {
 69|   now?: () => number;
 70|   fetchImpl?: typeof fetch;
 71| }
 72| 
 73| function enabledOrFail(env: Env): void {
 74|   if (!chatEnabled(env)) throw new HttpError(503, "not_enabled", "El chat con el coach todavía no está disponible.");
 75| }
 76| 
 77| export function coachBoxKey(env: Env): string {
 78|   const key = secret(env.COACH_BOX_KEY)?.trim() ?? "";
 79|   if (!isBoxKey(key)) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
 80|   return key;
 81| }
 82| 
 83| function parseJson(bytes: Uint8Array, allowEmpty = false): unknown {
 84|   const text = new TextDecoder().decode(bytes);
 85|   if (text.trim() === "") {
 86|     if (allowEmpty) return {};
 87|     throw new HttpError(400, "bad_request", "Falta el cuerpo de la solicitud.");
 88|   }
 89|   try {
 90|     return JSON.parse(text) as unknown;
 91|   } catch {
 92|     throw new HttpError(400, "bad_request", "El cuerpo no es JSON válido.");
 93|   }
 94| }
 95| 
 96| const seqOf = (v: unknown): number => (Number.isSafeInteger(v) && (v as number) >= 0 ? (v as number) : 0);
 97| 
 98| function kindOf(v: unknown): ChatKind {
 99|   if (typeof v !== "string" || !(CHAT_KINDS as readonly string[]).includes(v)) throw new HttpError(400, "bad_request", "Tipo de mensaje no válido.");
100|   return v as ChatKind;
101| }
102| 
103| function idOf(v: unknown): string {
104|   if (typeof v !== "string" || !MESSAGE_ID.test(v)) throw new HttpError(400, "bad_request", "Falta el identificador del mensaje.");
105|   return v;
106| }
107| 
108| async function clientKey(db: D1Database, appUserId: string): Promise<string | null> {
109|   const row = await db.prepare("SELECT box_public_key FROM chat_keys WHERE app_user_id = ?").bind(appUserId).first<{ box_public_key: string }>();
110|   return row?.box_public_key ?? null;
111| }
112| 
113| async function listMessages(db: D1Database, appUserId: string, after: number) {
114|   const { results } = await db
115|     .prepare("SELECT seq, id, app_user_id, sender, kind, box, created_at, read_at FROM chat_messages WHERE app_user_id = ? AND seq > ? ORDER BY seq LIMIT ?")
116|     .bind(appUserId, after, CHAT_LIMITS.listPage + 1)
117|     .all<ChatRow>();
118|   return { messages: results.slice(0, CHAT_LIMITS.listPage).map(chatView), more: results.length > CHAT_LIMITS.listPage };
119| }
120| 
121| /**
122|  * The newest page of a conversation: the last `listPage` messages (before `before` when given), oldest first.
123|  * `more` tells whether there are older messages. The phone opens a long chat with this, then follows by cursor.
124|  */
125| async function listRecent(db: D1Database, appUserId: string, before: number | null) {
126|   const { results } = await db
127|     .prepare("SELECT seq, id, app_user_id, sender, kind, box, created_at, read_at FROM chat_messages WHERE app_user_id = ? AND (? IS NULL OR seq < ?) ORDER BY seq DESC LIMIT ?")
128|     .bind(appUserId, before, before, CHAT_LIMITS.listPage + 1)
129|     .all<ChatRow>();
130|   return { messages: results.slice(0, CHAT_LIMITS.listPage).reverse().map(chatView), more: results.length > CHAT_LIMITS.listPage };
131| }
132| 
133| /** Stores a message once: a retry with the same id answers the stored one. */
134| async function store(db: D1Database, appUserId: string, sender: "client" | "coach", id: string, kind: ChatKind, box: unknown, now: number) {
135|   const text = JSON.stringify(box);
136|   await db
137|     .prepare("INSERT OR IGNORE INTO chat_messages (id, app_user_id, sender, kind, box, bytes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
138|     .bind(id, appUserId, sender, kind, text, text.length, now)
139|     .run();
140|   const row = await db
141|     .prepare("SELECT seq, created_at, app_user_id, sender FROM chat_messages WHERE id = ?")
142|     .bind(id)
143|     .first<{ seq: number; created_at: number; app_user_id: string; sender: string }>();
144|   if (!row || row.app_user_id !== appUserId || row.sender !== sender) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
145|   return { seq: row.seq, createdAt: row.created_at, fresh: row.created_at === now };
146| }
147| 
148| async function markRead(db: D1Database, appUserId: string, sender: "client" | "coach", upTo: number, now: number): Promise<void> {
149|   await db
150|     .prepare("UPDATE chat_messages SET read_at = ? WHERE app_user_id = ? AND sender = ? AND seq <= ? AND read_at IS NULL")
151|     .bind(now, appUserId, sender, upTo)
152|     .run();
153| }
154| 
155| /* ---------- client ---------- */
156| 
157| async function client(request: Request, env: Env, deps: ChatDeps, maxBody: number, needPlan = true) {
158|   enabledOrFail(env);
159|   const now = (deps.now ?? Date.now)();
160|   const appUserId = await requireSession(request, env, now);
161|   if (!(await isAccount(env.DB, appUserId))) {
162|     throw new HttpError(403, "account_required", "Para escribirle al coach necesitas iniciar sesión con Apple o Google.");
163|   }
164|   // The chat belongs to the clients of a personalized plan; the server decides, not the phone (docs/CHAT_PLANES_PDF.md).
165|   if (needPlan && !(await chatEligible(env.DB, appUserId, now))) {
166|     throw new HttpError(403, "plan_required", "El chat está disponible con un plan.");
167|   }
168|   const body = parseJson(await readBodyLimited(request, maxBody, "payload_too_large"), true);
169|   if (!isRecord(body)) throw new HttpError(400, "bad_request", "El cuerpo no es válido.");
170|   return { now, appUserId, body };
171| }
172| 
173| export async function handleChatInfo(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
174|   // Not gated: «Mi plan» needs the coach's public key to open diets already delivered, also after a plan lapsed.
175|   const c = await client(request, env, deps, SMALL_BODY, false);
176|   const coachId = await attendingCoach(env.DB, c.appUserId);
177|   return json({ coachBoxKey: coachBoxKey(env), myKey: await clientKey(env.DB, c.appUserId), coach: { id: coachId, name: coachFullName(env, coachId) } });
178| }
179| 
180| export async function handleChatKey(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
181|   const c = await client(request, env, deps, SMALL_BODY);
182|   if (!isBoxKey(c.body.publicKey)) throw new HttpError(400, "bad_request", "La llave no es válida.");
183|   if ((await reserveAttempt(env.DB, `chat-key:${c.appUserId}`, hourBucket(c.now), 10)) === null) throw rateLimited("chat_key");
184|   await env.DB.prepare(
185|     "INSERT INTO chat_keys (app_user_id, box_public_key, updated_at) VALUES (?, ?, ?) ON CONFLICT(app_user_id) DO UPDATE SET box_public_key = excluded.box_public_key, updated_at = excluded.updated_at",
186|   )
187|     .bind(c.appUserId, c.body.publicKey, c.now)
188|     .run();
189|   return json({ ok: true });
190| }
191| 
192| export async function handleChatSend(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
193|   const c = await client(request, env, deps, SEND_BODY);
194|   const coach = coachBoxKey(env);
195|   const kind = kindOf(c.body.kind);
196|   // Files come from Marcos only: a client sends text and voice notes.
197|   if (kind === "pdf") throw new HttpError(403, "coach_only", "Solo el coach envía archivos.");
198|   const id = idOf(c.body.id);
199|   const mine = await clientKey(env.DB, c.appUserId);
200|   if (!mine) throw new HttpError(409, "key_required", "Primero registra la llave del teléfono.");
201|   const box = parseBox(c.body.box, kind);
202|   checkParties(box, mine, coach);
203|   const limit = kind === "audio" ? CHAT_LIMITS.audioPerHour : CHAT_LIMITS.textPerHour;
204|   if ((await reserveAttempt(env.DB, `chat-${kind}:${c.appUserId}`, hourBucket(c.now), limit)) === null) throw rateLimited(`chat_${kind}`);
205|   const saved = await store(env.DB, c.appUserId, "client", id, kind, box, c.now);
206|   return json({ seq: saved.seq, createdAt: saved.createdAt });
207| }
208| 
209| export async function handleChatList(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
210|   const c = await client(request, env, deps, SMALL_BODY);
211|   if ((await reserveAttempt(env.DB, `chat-list:${c.appUserId}`, hourBucket(c.now), 240)) === null) throw rateLimited("chat_list");
212|   // `latest: true` → the newest page; `before: seq` → the page just before that message (older history on demand).
213|   if (c.body.latest === true) return json(await listRecent(env.DB, c.appUserId, null));
214|   if (Number.isSafeInteger(c.body.before) && (c.body.before as number) > 0) return json(await listRecent(env.DB, c.appUserId, c.body.before as number));
215|   return json(await listMessages(env.DB, c.appUserId, seqOf(c.body.after)));
216| }
217| 
218| export async function handleChatRead(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
219|   const c = await client(request, env, deps, SMALL_BODY);
220|   await markRead(env.DB, c.appUserId, "coach", seqOf(c.body.upTo), c.now);
221|   return json({ ok: true });
222| }
223| 
224| /* ---------- coach's desktop program ---------- */
225| 
226| /**
227|  * A signed request of the coach's program for content that is not the chat (routes/content.ts): it needs the
228|  * program's key, not CHAT_ENABLED.
229|  */
230| export async function coachRequest(request: Request, env: Env, deps: ChatDeps, maxBody: number) {
231|   return coach(request, env, deps, maxBody, false);
232| }
233| 
234| async function coach(request: Request, env: Env, deps: ChatDeps, maxBody: number, chatOnly = true) {
235|   if (chatOnly) enabledOrFail(env);
236|   const now = (deps.now ?? Date.now)();
237|   const bytes = await readBodyLimited(request, maxBody, "payload_too_large");
238|   const ts = await verifyCoachRequest(request, bytes, secret(env.COACH_APP_PUBLIC_KEY)?.trim() ?? null, now);
239|   if (!(await acceptCoachTimestamp(env.DB, ts))) throw new HttpError(401, "coach_replay", "Esta petición ya se usó.");
240|   if ((await reserveAttempt(env.DB, "coach-app", hourBucket(now), CHAT_LIMITS.coachRequestsPerHour)) === null) throw rateLimited("coach_app");
241|   const body = parseJson(bytes, true);
242|   if (!isRecord(body)) throw new HttpError(400, "bad_request", "El cuerpo no es válido.");
243|   return { now, body };
244| }
245| 
246| async function clientOf(db: D1Database, v: unknown): Promise<{ id: string; key: string }> {
247|   if (typeof v !== "string" || v.length > 128) throw new HttpError(400, "bad_request", "Falta el cliente.");
248|   const key = await clientKey(db, v);
249|   if (!key) throw new HttpError(404, "not_found", "Ese cliente no tiene chat.");
250|   return { id: v, key };
251| }
252| 
253| export async function handleCoachThreads(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
254|   await coach(request, env, deps, SMALL_BODY);
255|   const { results } = await env.DB.prepare(
256|     `SELECT k.app_user_id AS client, k.box_public_key AS clientKey,
257|             MAX(m.seq) AS lastSeq, MAX(m.created_at) AS lastAt,
258|             SUM(CASE WHEN m.sender = 'client' AND m.read_at IS NULL THEN 1 ELSE 0 END) AS unread
259|        FROM chat_keys k LEFT JOIN chat_messages m ON m.app_user_id = k.app_user_id
260|       GROUP BY k.app_user_id ORDER BY lastAt IS NULL, lastAt DESC LIMIT 1000`,
261|   ).all();
262|   return json({ threads: results });
263| }
264| 
265| export async function handleCoachMessages(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
266|   const c = await coach(request, env, deps, SMALL_BODY);
267|   const who = await clientOf(env.DB, c.body.client);
268|   // Same cursors as /v1/chat/list: `latest: true` → newest page; `before: seq` → the page before it; else by `after`.
269|   if (c.body.latest === true) return json({ ...(await listRecent(env.DB, who.id, null)), clientKey: who.key });
270|   if (Number.isSafeInteger(c.body.before) && (c.body.before as number) > 0) {
271|     return json({ ...(await listRecent(env.DB, who.id, c.body.before as number)), clientKey: who.key });
272|   }
273|   return json({ ...(await listMessages(env.DB, who.id, seqOf(c.body.after))), clientKey: who.key });
274| }
275| 
276| export async function handleCoachSend(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
277|   const c = await coach(request, env, deps, SEND_BODY);
278|   const kind = kindOf(c.body.kind);
279|   const id = idOf(c.body.id);
280|   const who = await clientOf(env.DB, c.body.client);
281|   const box = parseBox(c.body.box, kind);
282|   checkParties(box, coachBoxKey(env), who.key);
283|   if (kind === "pdf") await requireCompleteFile(env.DB, id, who.id);
284|   const saved = await store(env.DB, who.id, "coach", id, kind, box, c.now);
285|   const notified = saved.fresh ? await notifyClient(env, who.id, deps.fetchImpl ?? fetch) : false;
286|   return json({ seq: saved.seq, createdAt: saved.createdAt, notified });
287| }
288| 
289| export async function handleCoachRead(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
290|   const c = await coach(request, env, deps, SMALL_BODY);
291|   const who = await clientOf(env.DB, c.body.client);
292|   await markRead(env.DB, who.id, "client", seqOf(c.body.upTo), c.now);
293|   return json({ ok: true });
294| }
295| 
296| /* ---------- PDF files (docs/CHAT_PLANES_PDF.md) ---------- */
297| 
298| /** A file must have all its parts before the message that carries it can be stored. */
299| async function requireCompleteFile(db: D1Database, id: string, appUserId: string): Promise<void> {
300|   // A plan's PDF (plan_id set) never becomes a chat message, nor does a client's check-in photo.
301|   const file = await db.prepare("SELECT total FROM chat_files WHERE id = ? AND app_user_id = ? AND plan_id IS NULL AND sender = 'coach'").bind(id, appUserId).first<{ total: number }>();
302|   const have = await db.prepare("SELECT COUNT(*) AS n FROM chat_file_parts WHERE file_id = ?").bind(id).first<{ n: number }>();
303|   if (!file || (have?.n ?? 0) !== file.total) throw new HttpError(409, "file_incomplete", "El archivo no se subió completo.");
304| }
305| 
306| /** Coach: one part of a file, sealed for the client and for him. Retrying a part replaces it. */
307| export async function handleCoachFilePart(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
308|   const c = await coach(request, env, deps, SEND_BODY);
309|   const id = idOf(c.body.id);
310|   const who = await clientOf(env.DB, c.body.client);
311|   const { idx, total } = c.body;
312|   if (!Number.isSafeInteger(idx) || !Number.isSafeInteger(total) || (total as number) < 1 || (total as number) > CHAT_LIMITS.pdfMaxParts || (idx as number) < 0 || (idx as number) >= (total as number)) {
313|     throw new HttpError(400, "bad_request", "La parte del archivo no es válida.");
314|   }
315|   const box = parseBox(c.body.box, "pdfpart");
316|   checkParties(box, coachBoxKey(env), who.key);
317|   // A plan's PDF (audit point 53): linked to the plan's id, never to a chat message.
318|   const planId = c.body.planId === undefined || c.body.planId === null ? null : idOf(c.body.planId);
319|   if ((await env.DB.prepare("SELECT 1 AS ok FROM chat_messages WHERE id = ?").bind(id).first()) !== null) {
320|     throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
321|   }
322|   const text = JSON.stringify(box);
323|   const prior = await env.DB.prepare("SELECT app_user_id, total, plan_id, sender FROM chat_files WHERE id = ?").bind(id).first<{ app_user_id: string; total: number; plan_id: string | null; sender: string }>();
324|   if (prior && (prior.app_user_id !== who.id || (prior.plan_id ?? null) !== planId || prior.sender !== "coach")) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
325|   // A chat file keeps its number of parts; a plan's PDF may be generated again (a retried delivery, a new version):
326|   // with another number of parts its old parts go first, so a shorter file never keeps a stale tail.
327|   if (prior && prior.total !== total) {
328|     if (planId === null) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
329|     await env.DB.batch([
330|       env.DB.prepare("DELETE FROM chat_file_parts WHERE file_id = ?").bind(id),
331|       env.DB.prepare("UPDATE chat_files SET total = ?, bytes = 0, created_at = ? WHERE id = ?").bind(total, c.now, id),
332|     ]);
333|   }
334|   // Quota: everything already stored for this client (including the parts of THIS file id), minus only the
335|   // part being replaced, plus the new part (audit G04: the current file's own bytes used to be left out).
336|   // The client's own check-in photos have their own quota (point 60).
337|   const used = await env.DB.prepare("SELECT COALESCE(SUM(bytes), 0) AS n FROM chat_files WHERE app_user_id = ? AND sender = 'coach'").bind(who.id).first<{ n: number }>();
338|   const replaced = prior
339|     ? await env.DB.prepare("SELECT LENGTH(box) AS n FROM chat_file_parts WHERE file_id = ? AND idx = ?").bind(id, idx).first<{ n: number }>()
340|     : null;
341|   if ((used?.n ?? 0) - (replaced?.n ?? 0) + text.length > CHAT_LIMITS.pdfBytesPerClient) throw new HttpError(409, "too_many_files", "Este cliente ya tiene demasiados archivos: espera a que se borren los viejos.");
342|   if ((await reserveAttempt(env.DB, "coach-file-parts", hourBucket(c.now), CHAT_LIMITS.pdfPartsPerHour)) === null) throw rateLimited("coach_file_parts");
343|   await env.DB.batch([
344|     env.DB.prepare("INSERT OR IGNORE INTO chat_files (id, app_user_id, total, bytes, created_at, plan_id) VALUES (?, ?, ?, 0, ?, ?)").bind(id, who.id, total, c.now, planId),
345|     env.DB.prepare("INSERT OR REPLACE INTO chat_file_parts (file_id, idx, box) VALUES (?, ?, ?)").bind(id, idx, text),
346|     env.DB.prepare("UPDATE chat_files SET bytes = COALESCE((SELECT SUM(LENGTH(box)) FROM chat_file_parts WHERE file_id = ?), 0) WHERE id = ?").bind(id, id),
347|   ]);
348|   return json({ ok: true });
349| }
350| 
351| /** Client: one part of a file of its own conversation. Another client's file answers 404. */
352| export async function handleChatFile(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
353|   const c = await client(request, env, deps, SMALL_BODY);
354|   const id = idOf(c.body.id);
355|   const idx = c.body.idx;
356|   if (!Number.isSafeInteger(idx) || (idx as number) < 0 || (idx as number) >= CHAT_LIMITS.pdfMaxParts) throw new HttpError(400, "bad_request", "La parte del archivo no es válida.");
357|   if ((await reserveAttempt(env.DB, `chat-file:${c.appUserId}`, hourBucket(c.now), CHAT_LIMITS.pdfPartsPerHour)) === null) throw rateLimited("chat_file");
358|   const row = await env.DB.prepare(
359|     `SELECT p.box, f.total FROM chat_file_parts p JOIN chat_files f ON f.id = p.file_id
360|        JOIN chat_messages m ON m.id = f.id AND m.kind = 'pdf'
361|       WHERE p.file_id = ? AND p.idx = ? AND f.app_user_id = ? AND m.app_user_id = ? AND f.sender = 'coach'`,
362|   )
363|     .bind(id, idx, c.appUserId, c.appUserId)
364|     .first<{ box: string; total: number }>();
365|   if (!row) throw new HttpError(404, "not_found", "Ese archivo ya no está disponible.");
366|   return json({ box: JSON.parse(row.box) as unknown, total: row.total });
367| }
368| 
369| /**
370|  * Client: one part of the PDF of one of its plans (audit point 53). Not gated by the chat's plan rule, like
371|  * /v1/chat/plans: the PDF goes with a plan the client can already read. Hidden while that purchase is still being
372|  * prepared or was not viable (the same rule as plansOf), and gone when the plan is withdrawn or after 90 days.
373|  */
374| export async function handleChatPlanFile(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
375|   const c = await client(request, env, deps, SMALL_BODY, false);
376|   const id = idOf(c.body.id);
377|   const idx = c.body.idx;
378|   if (!Number.isSafeInteger(idx) || (idx as number) < 0 || (idx as number) >= CHAT_LIMITS.pdfMaxParts) throw new HttpError(400, "bad_request", "La parte del archivo no es válida.");
379|   if ((await reserveAttempt(env.DB, `chat-file:${c.appUserId}`, hourBucket(c.now), CHAT_LIMITS.pdfPartsPerHour)) === null) throw rateLimited("chat_file");
380|   const row = await env.DB.prepare(
381|     `SELECT p.box, f.total FROM chat_file_parts p JOIN chat_files f ON f.id = p.file_id
382|        JOIN coach_plans cp ON cp.id = f.plan_id AND cp.app_user_id = f.app_user_id AND cp.deleted_at IS NULL
383|       WHERE p.file_id = ? AND p.idx = ? AND f.app_user_id = ?
384|         AND NOT EXISTS (SELECT 1 FROM plan_services s WHERE s.id = cp.service_id AND s.state IN ('form_pending', 'in_review', 'not_viable'))`,
385|   )
386|     .bind(id, idx, c.appUserId)
387|     .first<{ box: string; total: number }>();
388|   if (!row) throw new HttpError(404, "not_found", "Ese archivo ya no está disponible.");
389|   return json({ box: JSON.parse(row.box) as unknown, total: row.total });
390| }
391| 
392| /* ---------- check-in photos from the client (point 60) ---------- */
393| 
394| function partOf(body: Record<string, unknown>, maxParts: number): { idx: number; total: number } {
395|   const { idx, total } = body;
396|   if (!Number.isSafeInteger(idx) || !Number.isSafeInteger(total) || (total as number) < 1 || (total as number) > maxParts || (idx as number) < 0 || (idx as number) >= (total as number)) {
397|     throw new HttpError(400, "bad_request", "La parte del archivo no es válida.");
398|   }
399|   return { idx: idx as number, total: total as number };
400| }
401| 
402| /**
403|  * Client: POST /v1/chat/photo-part { id, idx, total, box } → { ok }. One part of a check-in photo, sealed by the phone
404|  * for Marcos and for itself (the server can't open it). The photo is named only inside the encrypted check-in text
405|  * (src/lib/checkin.ts), so nothing here says what it shows or which check-in it belongs to. Retrying a part replaces it.
406|  */
407| export async function handleChatPhotoPart(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
408|   const c = await client(request, env, deps, SEND_BODY);
409|   const coach = coachBoxKey(env);
410|   const id = idOf(c.body.id);
411|   const { idx, total } = partOf(c.body, CHAT_LIMITS.photoMaxParts);
412|   const mine = await clientKey(env.DB, c.appUserId);
413|   if (!mine) throw new HttpError(409, "key_required", "Primero registra la llave del teléfono.");
414|   const box = parseBox(c.body.box, "pdfpart");
415|   checkParties(box, mine, coach);
416|   if ((await env.DB.prepare("SELECT 1 AS ok FROM chat_messages WHERE id = ?").bind(id).first()) !== null) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
417|   const prior = await env.DB.prepare("SELECT app_user_id, total, sender FROM chat_files WHERE id = ?").bind(id).first<{ app_user_id: string; total: number; sender: string }>();
418|   if (prior && (prior.app_user_id !== c.appUserId || prior.total !== total || prior.sender !== "client")) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
419|   const text = JSON.stringify(box);
420|   const used = await env.DB.prepare("SELECT COALESCE(SUM(bytes), 0) AS n FROM chat_files WHERE app_user_id = ? AND sender = 'client'").bind(c.appUserId).first<{ n: number }>();
421|   const replaced = prior ? await env.DB.prepare("SELECT LENGTH(box) AS n FROM chat_file_parts WHERE file_id = ? AND idx = ?").bind(id, idx).first<{ n: number }>() : null;
422|   if ((used?.n ?? 0) - (replaced?.n ?? 0) + text.length > CHAT_LIMITS.photoBytesPerClient) throw new HttpError(409, "too_many_files", "Ya hay demasiadas fotos guardadas: espera a que se borren las viejas.");
423|   if ((await reserveAttempt(env.DB, `chat-photo:${c.appUserId}`, hourBucket(c.now), CHAT_LIMITS.photoPartsPerHour)) === null) throw rateLimited("chat_photo");
424|   await env.DB.batch([
425|     env.DB.prepare("INSERT OR IGNORE INTO chat_files (id, app_user_id, total, bytes, created_at, sender) VALUES (?, ?, ?, 0, ?, 'client')").bind(id, c.appUserId, total, c.now),
426|     env.DB.prepare("INSERT OR REPLACE INTO chat_file_parts (file_id, idx, box) VALUES (?, ?, ?)").bind(id, idx, text),
427|     env.DB.prepare("UPDATE chat_files SET bytes = COALESCE((SELECT SUM(LENGTH(box)) FROM chat_file_parts WHERE file_id = ?), 0) WHERE id = ?").bind(id, id),
428|   ]);
429|   return json({ ok: true });
430| }
431| 
432| /** Coach: POST /v1/coach-app/photo-part { client, id, idx } → { box, total }: one part of that client's check-in photo. */
433| export async function handleCoachPhotoPart(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
434|   const c = await coach(request, env, deps, SMALL_BODY);
435|   const who = await clientOf(env.DB, c.body.client);
436|   const id = idOf(c.body.id);
437|   const idx = c.body.idx;
438|   if (!Number.isSafeInteger(idx) || (idx as number) < 0 || (idx as number) >= CHAT_LIMITS.photoMaxParts) throw new HttpError(400, "bad_request", "La parte del archivo no es válida.");
439|   const row = await env.DB.prepare(
440|     `SELECT p.box, f.total FROM chat_file_parts p JOIN chat_files f ON f.id = p.file_id
441|       WHERE p.file_id = ? AND p.idx = ? AND f.app_user_id = ? AND f.sender = 'client'`,
442|   )
443|     .bind(id, idx, who.id)
444|     .first<{ box: string; total: number }>();
445|   if (!row) throw new HttpError(404, "not_found", "Esa foto ya no está disponible.");
446|   return json({ box: JSON.parse(row.box) as unknown, total: row.total });
447| }
448| 
449| /** «Marcos te respondió», without the text: the notification goes through Apple, Google and Expo. */
450| export async function notifyClient(env: Env, appUserId: string, fetchImpl: typeof fetch, what: "chat" | "plan" | "plan_update" | "status" = "chat"): Promise<boolean> {
451|   const row = await env.DB.prepare("SELECT token, locale FROM push_tokens WHERE app_user_id = ?").bind(appUserId).first<{ token: string; locale: string }>();
452|   if (!row) return false;
453|   // The coach who attends this client (audit point 65): Génesis's clients read her name, not Marcos's.
454|   const name = coachFullName(env, await attendingCoach(env.DB, appUserId));
455|   const en = row.locale === "en";
456|   const bodies = {
457|     // A new version (point 48): generic, without the coach's name or any content.
458|     plan_update: en ? "Your plan was updated." : "Tu plan se actualizó.",
459|     plan: en ? `${name} sent you a plan.` : `${name} te envió un plan.`,
460|     status: en ? `There is news about your plan.` : `Hay novedades sobre tu plan.`,
461|     chat: en ? `${name} replied in the chat.` : `${name} te respondió en el chat.`,
462|   } as const;
463|   const body = bodies[what];
464|   const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" };
465|   const access = secret(env.EXPO_ACCESS_TOKEN);
466|   if (access) headers.Authorization = `Bearer ${access}`;
467|   try {
468|     const res = await fetchImpl(EXPO_PUSH_URL, {
469|       method: "POST",
470|       headers,
471|       // A new version opens «Mi plan» like a delivery: older apps know the type «plan», not a new one.
472|       body: JSON.stringify([{ to: row.token, title: name, body, sound: "default", data: { type: what === "plan_update" ? "plan" : what } }]),
473|       signal: AbortSignal.timeout(PUSH_TIMEOUT_MS),
474|     });
475|     return res.ok;
476|   } catch {
477|     console.warn({ event: "chat_push_failed" });
478|     return false;
479|   }
480| }
481| 
482| /* ---------- plans per client (batch C6) ---------- */
483| 
484| type PlanRow = { id: string; kind: "diet" | "routine" | "full"; box: string; created_at: number; updated_at: number; version: number | null };
485| const planView = (r: PlanRow) => ({ id: r.id, kind: r.kind, box: JSON.parse(r.box) as unknown, createdAt: r.created_at, updatedAt: r.updated_at, version: r.version ?? 1 });
486| 
487| /** States of a purchase whose plan the client does not see yet (or will never see). */
488| const HIDDEN_STATES = "('form_pending', 'in_review', 'not_viable')";
489| 
490| /** The client's plans; for the client (`forClient`), not those of a purchase Marcos has not delivered yet. */
491| async function plansOf(db: D1Database, appUserId: string, forClient = false) {
492|   const hidden = forClient ? ` AND NOT EXISTS (SELECT 1 FROM plan_services s WHERE s.id = coach_plans.service_id AND s.state IN ${HIDDEN_STATES})` : "";
493|   const { results } = await db
494|     .prepare(`SELECT id, kind, box, created_at, updated_at, version FROM coach_plans WHERE app_user_id = ? AND deleted_at IS NULL${hidden} ORDER BY updated_at DESC LIMIT ?`)
495|     .bind(appUserId, CHAT_LIMITS.plansPerClient)
496|     .all<PlanRow>();
497|   return results.map(planView);
498| }
499| 
500| export async function handleChatPlans(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
501|   const c = await client(request, env, deps, SMALL_BODY, false);
502|   if ((await reserveAttempt(env.DB, `chat-plans:${c.appUserId}`, hourBucket(c.now), 120)) === null) throw rateLimited("chat_plans");
503|   return json({ plans: await plansOf(env.DB, c.appUserId, true) });
504| }
505| 
506| type PlanState = { app_user_id: string; version: number; deleted_at: number | null; service_id: string | null };
507| 
508| /** Whether the client already sees this purchase's plan (no purchase, or one past «in_review»). */
509| async function serviceVisible(db: D1Database, serviceId: string | null): Promise<boolean> {
510|   if (serviceId === null) return true;
511|   const row = await db.prepare(`SELECT 1 AS hidden FROM plan_services WHERE id = ? AND state IN ${HIDDEN_STATES}`).bind(serviceId).first();
512|   return row === null;
513| }
514| 
515| /**
516|  * Point 48: the plan the client already sees becomes version `row.version + 1`. In one transaction, conditional on
517|  * the version read: the version it replaces is kept in coach_plan_versions (only inserted, never changed), then the
518|  * latest is replaced in coach_plans and copied to the history too. False when another upload got there first.
519|  */
520| async function putNextVersion(db: D1Database, id: string, from: number, kind: string, text: string, serviceId: string | null, now: number): Promise<boolean> {
521|   const copy = `INSERT OR IGNORE INTO coach_plan_versions (plan_id, version, app_user_id, box, bytes, created_at)
522|     SELECT id, version, app_user_id, box, bytes, updated_at FROM coach_plans WHERE id = ? AND version = ? AND deleted_at IS NULL`;
523|   const res = await db.batch([
524|     db.prepare(copy).bind(id, from),
525|     db
526|       .prepare("UPDATE coach_plans SET kind = ?, box = ?, bytes = ?, updated_at = ?, version = ?, service_id = COALESCE(?, service_id) WHERE id = ? AND version = ? AND deleted_at IS NULL")
527|       .bind(kind, text, text.length, now, from + 1, serviceId, id, from),
528|     db.prepare(copy).bind(id, from + 1),
529|   ]);
530|   return (res[1]?.meta.changes ?? 0) === 1;
531| }
532| 
533| export async function handleCoachPlanPut(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
534|   const c = await coach(request, env, deps, SEND_BODY);
535|   const who = await clientOf(env.DB, c.body.client);
536|   const id = idOf(c.body.id);
537|   const kind = c.body.kind;
538|   if (kind !== "diet" && kind !== "routine" && kind !== "full") throw new HttpError(400, "bad_request", "Tipo de plan no válido.");
539|   const box = parseBox(c.body.box, "plan");
540|   checkParties(box, coachBoxKey(env), who.key);
541|   // An optional purchase («Retos y planes», phase C): it must be one of this client's services.
542|   const serviceId = c.body.serviceId === undefined || c.body.serviceId === null ? null : c.body.serviceId;
543|   let preparing = false;
544|   if (serviceId !== null) {
545|     if (typeof serviceId !== "string" || !SERVICE_ID.test(serviceId)) throw new HttpError(400, "bad_request", "El servicio no es válido.");
546|     const own = await env.DB.prepare("SELECT kind, state FROM plan_services WHERE id = ? AND app_user_id = ?").bind(serviceId, who.id).first<{ kind: string; state: string }>();
547|     if (!own) throw new HttpError(404, "not_found", "Ese servicio no es de este cliente.");
548|     // Only a personalized plan Marcos is preparing or has delivered: never one the client deleted or got refunded.
549|     if (own.kind !== "plan" || (own.state !== "in_review" && own.state !== "delivered" && own.state !== "active" && own.state !== "paused")) {
550|       throw new HttpError(409, "wrong_state", "Ese plan ya no admite cambios.", { state: own.state });
551|     }
552|     preparing = own.state === "in_review";
553|   }
554|   const owner = await env.DB.prepare("SELECT app_user_id, version, deleted_at, service_id FROM coach_plans WHERE id = ?").bind(id).first<PlanState>();
555|   if (owner && owner.app_user_id !== who.id) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
556|   const text = JSON.stringify(box);
557|   // Point 48: replacing a plan the client already sees makes a new version and keeps the one before, never overwrites it.
558|   if (owner && owner.deleted_at === null) {
559|     if (serviceId !== null && owner.service_id !== null && owner.service_id !== serviceId) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
560|     if (!preparing && (await serviceVisible(env.DB, owner.service_id ?? serviceId))) {
561|       const version = await nextVersion(env.DB, id, owner.version, kind, text, serviceId, c.now);
562|       const notified = await notifyClient(env, who.id, deps.fetchImpl ?? fetch, "plan_update");
563|       return json({ ok: true, notified, version });
564|     }
565|   }
566|   if (!owner) {
567|     const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM coach_plans WHERE app_user_id = ? AND deleted_at IS NULL").bind(who.id).first<{ n: number }>();
568|     if ((count?.n ?? 0) >= CHAT_LIMITS.plansPerClient) throw new HttpError(409, "too_many_plans", "Este cliente ya tiene demasiados planes: retira alguno.");
569|   }
570|   // The checks above give clear errors; this write repeats them atomically, so two uploads at the same moment
571|   // can't put a plan under another client's id or go past the limit. A withdrawn plan starts again at version 1.
572|   const put = await env.DB.prepare(
573|     `INSERT INTO coach_plans (id, app_user_id, kind, box, bytes, created_at, updated_at, service_id)
574|      SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM coach_plans WHERE app_user_id = ? AND deleted_at IS NULL AND id <> ?) < ?
575|      ON CONFLICT(id) DO UPDATE SET kind = excluded.kind, box = excluded.box, bytes = excluded.bytes, updated_at = excluded.updated_at,
576|        version = CASE WHEN coach_plans.deleted_at IS NULL THEN coach_plans.version ELSE 1 END, deleted_at = NULL,
577|        service_id = COALESCE(excluded.service_id, coach_plans.service_id)
578|      WHERE coach_plans.app_user_id = excluded.app_user_id`,
579|   )
580|     .bind(id, who.id, kind, text, text.length, c.now, c.now, serviceId, who.id, id, CHAT_LIMITS.plansPerClient)
581|     .run();
582|   if (!put.meta.changes) {
583|     const latest = await env.DB.prepare("SELECT app_user_id FROM coach_plans WHERE id = ?").bind(id).first<{ app_user_id: string }>();
584|     if (latest && latest.app_user_id !== who.id) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
585|     throw new HttpError(409, "too_many_plans", "Este cliente ya tiene demasiados planes: retira alguno.");
586|   }
587|   // Still being prepared: no notice now (the client can't see it yet); «Entregar» sends the only one.
588|   const notified = preparing ? false : await notifyClient(env, who.id, deps.fetchImpl ?? fetch, "plan");
589|   return json({ ok: true, notified });
590| }
591| 
592| /** The next version of a plan the client sees, or 409 when the history is full or another upload got there first. */
593| async function nextVersion(db: D1Database, id: string, from: number, kind: string, text: string, serviceId: string | null, now: number): Promise<number> {
594|   if (from >= CHAT_LIMITS.planVersions) throw new HttpError(409, "too_many_versions", "Este plan ya tiene demasiadas versiones.", { version: from });
595|   if (!(await putNextVersion(db, id, from, kind, text, serviceId, now))) {
596|     const latest = await db.prepare("SELECT version FROM coach_plans WHERE id = ?").bind(id).first<{ version: number }>();
597|     throw new HttpError(409, "version_conflict", "Otra versión de este plan se subió a la vez. Vuelve a abrirlo.", { version: latest?.version ?? null });
598|   }
599|   return from + 1;
600| }
601| 
602| /**
603|  * POST /v1/coach-app/plan-version { client, serviceId, version, box } → { ok, version, notified } (point 48): «Entregar
604|  * versión N» of the plan delivered for a purchase that is delivered, active or paused. `version` is the one the Central
605|  * means to create (the current one + 1). Retrying after a lost answer is safe: a version that already exists answers
606|  * ok again, stores nothing and sends no second notice. The client's phone gets «Tu plan se actualizó», no content.
607|  */
608| export async function handleCoachPlanVersion(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
609|   const c = await coach(request, env, deps, SEND_BODY);
610|   const who = await clientOf(env.DB, c.body.client);
611|   const serviceId = c.body.serviceId;
612|   if (typeof serviceId !== "string" || !SERVICE_ID.test(serviceId) || serviceId.length > 56) throw new HttpError(400, "bad_request", "El servicio no es válido.");
613|   const version = c.body.version;
614|   if (!Number.isSafeInteger(version) || (version as number) < 2) throw new HttpError(400, "bad_request", "La versión no es válida.");
615|   const own = await env.DB.prepare("SELECT kind, state FROM plan_services WHERE id = ? AND app_user_id = ?").bind(serviceId, who.id).first<{ kind: string; state: string }>();
616|   if (!own) throw new HttpError(404, "not_found", "Ese servicio no es de este cliente.");
617|   if (own.kind !== "plan" || (own.state !== "delivered" && own.state !== "active" && own.state !== "paused")) {
618|     throw new HttpError(409, "wrong_state", "Solo un plan entregado, activo o en pausa admite una versión nueva.", { state: own.state });
619|   }
620|   const id = `svcplan_${serviceId}`;
621|   const row = await env.DB.prepare("SELECT app_user_id, version, deleted_at, service_id FROM coach_plans WHERE id = ? AND app_user_id = ? AND deleted_at IS NULL")
622|     .bind(id, who.id)
623|     .first<PlanState>();
624|   if (!row) throw new HttpError(404, "not_found", "Ese plan no está entregado.");
625|   // A retry of a version that was already stored: the same answer, nothing new, no second notice.
626|   // `replay: true`: the version number alone can't tell a retry from a different draft, so the Central compares the
627|   // stored plan with the one it meant to send before it calls it delivered.
628|   if ((version as number) <= row.version) return json({ ok: true, version: row.version, notified: false, replay: true });
629|   if (version !== row.version + 1) throw new HttpError(409, "version_conflict", "La versión no sigue a la última entregada. Vuelve a abrir el plan.", { version: row.version });
630|   const box = parseBox(c.body.box, "plan");
631|   checkParties(box, coachBoxKey(env), who.key);
632|   try {
633|     await nextVersion(env.DB, id, row.version, "full", JSON.stringify(box), null, c.now);
634|   } catch (e) {
635|     // Two clicks of the same delivery at once: the one that lost finds its version stored by the other.
636|     const now = await env.DB.prepare("SELECT version FROM coach_plans WHERE id = ?").bind(id).first<{ version: number }>();
637|     if (e instanceof HttpError && e.code === "version_conflict" && (now?.version ?? 0) >= (version as number)) return json({ ok: true, version: now!.version, notified: false, replay: true });
638|     throw e;
639|   }
640|   const notified = await notifyClient(env, who.id, deps.fetchImpl ?? fetch, "plan_update");
641|   return json({ ok: true, version, notified });
642| }
643| 
644| /** A plan of this client that the client may read (not withdrawn, not of a purchase still being prepared). */
645| async function readablePlan(db: D1Database, appUserId: string, raw: unknown) {
646|   const id = idOf(raw);
647|   const row = await db
648|     .prepare(`SELECT id, kind, box, created_at, updated_at, version FROM coach_plans WHERE id = ? AND app_user_id = ? AND deleted_at IS NULL
649|        AND NOT EXISTS (SELECT 1 FROM plan_services s WHERE s.id = coach_plans.service_id AND s.state IN ${HIDDEN_STATES})`)
650|     .bind(id, appUserId)
651|     .first<PlanRow>();
652|   if (!row) throw new HttpError(404, "not_found", "Ese plan ya no está disponible.");
653|   return row;
654| }
655| 
656| /**
657|  * POST /v1/chat/plan-versions { id } → { versions: [{ version, createdAt }] } (newest first): the versions of one of
658|  * the client's plans, without their content. Like /v1/chat/plans it needs no current plan: history stays readable.
659|  */
660| export async function handleChatPlanVersions(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
661|   const c = await client(request, env, deps, SMALL_BODY, false);
662|   if ((await reserveAttempt(env.DB, `chat-plan-versions:${c.appUserId}`, hourBucket(c.now), 120)) === null) throw rateLimited("chat_plan_versions");
663|   const row = await readablePlan(env.DB, c.appUserId, c.body.id);
664|   const { results } = await env.DB.prepare("SELECT version, created_at FROM coach_plan_versions WHERE plan_id = ? AND app_user_id = ? ORDER BY version DESC LIMIT ?")
665|     .bind(row.id, c.appUserId, CHAT_LIMITS.planVersions)
666|     .all<{ version: number; created_at: number }>();
667|   const versions = results.map((r) => ({ version: r.version, createdAt: r.created_at }));
668|   // A plan never revised has no history rows: its only version is the one in coach_plans.
669|   if (!versions.some((v) => v.version === (row.version ?? 1))) versions.unshift({ version: row.version ?? 1, createdAt: row.updated_at });
670|   return json({ versions });
671| }
672| 
673| /** POST /v1/chat/plan-version { id, version } → { version, box, createdAt }: one earlier version, sealed as it was sent. */
674| export async function handleChatPlanVersion(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
675|   const c = await client(request, env, deps, SMALL_BODY, false);
676|   if ((await reserveAttempt(env.DB, `chat-plan-version:${c.appUserId}`, hourBucket(c.now), 240)) === null) throw rateLimited("chat_plan_version");
677|   const row = await readablePlan(env.DB, c.appUserId, c.body.id);
678|   const version = c.body.version;
679|   if (!Number.isSafeInteger(version) || (version as number) < 1) throw new HttpError(400, "bad_request", "La versión no es válida.");
680|   if (version === (row.version ?? 1)) return json({ version, box: JSON.parse(row.box) as unknown, createdAt: row.updated_at });
681|   const old = await env.DB.prepare("SELECT box, created_at FROM coach_plan_versions WHERE plan_id = ? AND app_user_id = ? AND version = ?")
682|     .bind(row.id, c.appUserId, version)
683|     .first<{ box: string; created_at: number }>();
684|   if (!old) throw new HttpError(404, "not_found", "Esa versión ya no está disponible.");
685|   return json({ version, box: JSON.parse(old.box) as unknown, createdAt: old.created_at });
686| }
687| 
688| export async function handleCoachPlanList(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
689|   const c = await coach(request, env, deps, SMALL_BODY);
690|   const who = await clientOf(env.DB, c.body.client);
691|   return json({ plans: await plansOf(env.DB, who.id), clientKey: who.key });
692| }
693| 
694| export async function handleCoachPlanDelete(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
695|   const c = await coach(request, env, deps, SMALL_BODY);
696|   const who = await clientOf(env.DB, c.body.client);
697|   const id = idOf(c.body.id);
698|   // Withdrawn plans keep no content: the box is replaced by an empty object, every earlier version goes too, and so
699|   // does the plan's PDF (audit point 53).
700|   await env.DB.batch([
701|     env.DB.prepare("UPDATE coach_plans SET deleted_at = ?, box = '{}', bytes = 2, version = 1 WHERE id = ? AND app_user_id = ?").bind(c.now, id, who.id),
702|     env.DB.prepare("DELETE FROM coach_plan_versions WHERE plan_id = ? AND app_user_id = ?").bind(id, who.id),
703|     env.DB.prepare("DELETE FROM chat_file_parts WHERE file_id IN (SELECT id FROM chat_files WHERE plan_id = ? AND app_user_id = ?)").bind(id, who.id),
704|     env.DB.prepare("DELETE FROM chat_files WHERE plan_id = ? AND app_user_id = ?").bind(id, who.id),
705|   ]);
706|   return json({ ok: true });
707| }
708| 
```

### FILE: server/src/routes/coach.ts (commit 9770723f)
```ts
 1| /** POST /v1/redeem-code and POST /v1/code-status */
 2| import type { Env } from "../env";
 3| import { secret } from "../env";
 4| import { bindDevice, getCodeById, getCodeByNormalized, isDeviceBound } from "../lib/codeStore";
 5| import { isWellFormedCode, normalizeCode } from "../lib/codes";
 6| import { hourBucket } from "../lib/dates";
 7| import { errorResponse, isRecord, json, limiterIp, readJsonBody } from "../lib/http";
 8| import { signToken, verifyToken } from "../lib/token";
 9| import { reserveAttempt } from "../lib/usage";
10| 
11| export const MAX_REDEEM_ATTEMPTS_PER_HOUR = 20;
12| const MAX_BODY_BYTES = 8 * 1024;
13| const DEVICE_ID_RE = /^[A-Za-z0-9._:-]{8,128}$/;
14| 
15| function notConfigured(): Response {
16|   return errorResponse(503, "not_configured", "El servidor no está configurado.");
17| }
18| 
19| export async function handleRedeemCode(request: Request, env: Env): Promise<Response> {
20|   const tokenSecret = secret(env.TOKEN_SECRET);
21|   if (!tokenSecret) return notConfigured();
22| 
23|   const body = await readJsonBody(request, MAX_BODY_BYTES);
24|   if (!isRecord(body) || typeof body.code !== "string" || typeof body.deviceId !== "string") {
25|     return errorResponse(400, "bad_request", "Faltan el código o el identificador del dispositivo.");
26|   }
27|   const deviceId = body.deviceId.trim();
28|   if (!DEVICE_ID_RE.test(deviceId) || body.code.length > 64) {
29|     return errorResponse(400, "bad_request", "Datos no válidos.");
30|   }
31| 
32|   const now = Date.now();
33|   // Reserve the attempt atomically before looking at the code (brute-force protection).
34|   if ((await reserveAttempt(env.DB, limiterIp(request), hourBucket(now), MAX_REDEEM_ATTEMPTS_PER_HOUR)) === null) {
35|     return errorResponse(429, "too_many_attempts", "Demasiados intentos. Espera una hora e inténtalo de nuevo.");
36|   }
37| 
38|   const normalized = normalizeCode(body.code);
39|   const row = isWellFormedCode(normalized) ? await getCodeByNormalized(env.DB, normalized) : null;
40|   if (!row) return errorResponse(404, "invalid_code", "El código no existe. Revisa que esté bien escrito.");
41|   if (row.revoked) return errorResponse(403, "revoked", "Este código fue desactivado por tu coach.");
42|   if (row.expires_at <= now) return errorResponse(410, "expired", "Este código ya venció. Pide uno nuevo a tu coach.");
43| 
44|   const bound = await bindDevice(env.DB, row.id, deviceId, row.max_devices, now);
45|   if (!bound) {
46|     return errorResponse(
47|       409,
48|       "device_limit",
49|       "Este código ya se usa en el máximo de dispositivos permitido. Pide a tu coach que lo libere.",
50|     );
51|   }
52| 
53|   const token = await signToken({ cid: row.id, did: deviceId, tier: "coach", exp: row.expires_at }, tokenSecret);
54|   return json({
55|     token,
56|     tier: "coach",
57|     expiresAt: new Date(row.expires_at).toISOString(),
58|     clientName: row.client_name,
59|   });
60| }
61| 
62| export async function handleCodeStatus(request: Request, env: Env): Promise<Response> {
63|   const tokenSecret = secret(env.TOKEN_SECRET);
64|   if (!tokenSecret) return notConfigured();
65| 
66|   const body = await readJsonBody(request, MAX_BODY_BYTES);
67|   if (!isRecord(body) || typeof body.token !== "string" || body.token.trim() === "") {
68|     return errorResponse(400, "bad_request", "Falta el token.");
69|   }
70| 
71|   const now = Date.now();
72|   // Signature only: an expired token can come back to life if the coach extended the code.
73|   const check = await verifyToken(body.token, tokenSecret, now, false);
74|   if (!check.ok) return json({ valid: false, reason: "invalid" });
75| 
76|   const row = await getCodeById(env.DB, check.payload.cid);
77|   if (!row) return json({ valid: false, reason: "invalid" });
78|   if (row.revoked) return json({ valid: false, reason: "revoked" });
79|   if (row.expires_at <= now) return json({ valid: false, reason: "expired" });
80|   // Devices released by the coach must redeem the code again.
81|   if (!(await isDeviceBound(env.DB, row.id, check.payload.did))) return json({ valid: false, reason: "invalid" });
82| 
83|   const token = await signToken(
84|     { cid: row.id, did: check.payload.did, tier: "coach", exp: row.expires_at },
85|     tokenSecret,
86|   );
87|   return json({ valid: true, token, tier: "coach", expiresAt: new Date(row.expires_at).toISOString() });
88| }
```

### FILE: server/src/routes/coachMessages.ts (commit 9770723f)
```ts
 1| /**
 2|  * Coach messages for the app (docs/API.md, «Mensajes del coach»). All need
 3|  * `Authorization: Bearer <session token>`; the app user id is its `sub`.
 4|  *
 5|  *   POST /v1/coach/messages  { locale }         → { enabled, message: { id, text, createdAt, audience } | null }
 6|  *   POST /v1/push/register   { token, locale }  → { ok: true }   (503 not_enabled with the feature off)
 7|  *   POST /v1/push/unregister                    → { ok: true }   (also with the feature off)
 8|  *
 9|  * With COACH_MESSAGES_ENABLED off, /v1/coach/messages answers `{ enabled: false, message: null }` before
10|  * anything else (no session check, no D1, no RevenueCat). Otherwise the user's tier comes from the cached
11|  * RevenueCat lookup (as /v1/credits); if RevenueCat is not configured or fails, the user is treated as
12|  * not Coach: messages for everyone are still returned and the request never fails for that.
13|  * Nothing identifying (tokens, app user ids) is logged.
14|  */
15| import type { Env } from "../env";
16| import { coachMessagesEnabled } from "../env";
17| import { currentMessage, toAppMessage } from "../lib/coachMessages";
18| import { hourBucket } from "../lib/dates";
19| import { HttpError, isRecord, json, rateLimited, readJsonBody } from "../lib/http";
20| import { type IdentityDeps, lookupRevenueCat } from "../lib/identity";
21| import { type CoachStatus, coachStatus, deletePushToken, isValidPushToken, refreshPushToken, upsertPushToken } from "../lib/push";
22| import { requireSession, requireSessionIdentity } from "../lib/session";
23| import { reserveAttempt } from "../lib/usage";
24| import { normalizeLocale } from "../lib/validation";
25| 
26| const MAX_BODY_BYTES = 4 * 1024;
27| /** POST /v1/push/register requests per app user id per clock hour (invalid ones count too). */
28| export const PUSH_REGISTRATIONS_PER_USER_PER_HOUR = 10;
29| 
30| export interface CoachMessagesDeps extends IdentityDeps {
31|   now?: () => number;
32| }
33| 
34| /** Coach status from RevenueCat, or null when it can't be known (not configured, failure, limit). */
35| async function lookupCoachStatus(
36|   request: Request,
37|   env: Env,
38|   appUserId: string,
39|   now: number,
40|   deps: CoachMessagesDeps,
41| ): Promise<CoachStatus | null> {
42|   try {
43|     const rc = await lookupRevenueCat(request, env, appUserId, now, { fetchImpl: deps.fetchImpl, budget: deps.rcBudget });
44|     return coachStatus(rc);
45|   } catch (err) {
46|     // RevenueCat failures are already logged by lookupRevenueCat; here only the error code (never ids).
47|     console.warn({ event: "coach_status_unknown", code: err instanceof HttpError ? err.code : "internal_error" });
48|     return null;
49|   }
50| }
51| 
52| /** POST /v1/coach/messages — the newest message for this user, in the app's language. */
53| export async function handleCoachMessage(request: Request, env: Env, deps: CoachMessagesDeps = {}): Promise<Response> {
54|   if (!coachMessagesEnabled(env)) return json({ enabled: false, message: null });
55|   const now = (deps.now ?? Date.now)();
56|   const appUserId = await requireSession(request, env, now);
57| 
58|   const body = await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
59|   const given = isRecord(body) && typeof body.locale === "string" ? body.locale : null;
60|   const locale = normalizeLocale(given);
61| 
62|   const coach = await lookupCoachStatus(request, env, appUserId, now, deps);
63|   const row = await currentMessage(env.DB, now, coach?.isCoach ?? false);
64|   // Keeps push targeting current (and the token alive) for users who turned on notifications.
65|   await refreshPushToken(env.DB, appUserId, { coach, locale: given === null ? null : locale, now });
66| 
67|   return json({ enabled: true, message: row ? toAppMessage(row, locale) : null });
68| }
69| 
70| /** POST /v1/push/register — stores this user's Expo push token (replacing the previous one). */
71| export async function handlePushRegister(request: Request, env: Env, deps: CoachMessagesDeps = {}): Promise<Response> {
72|   if (!coachMessagesEnabled(env)) {
73|     throw new HttpError(503, "not_enabled", "Las notificaciones del coach no están activadas.");
74|   }
75|   const now = (deps.now ?? Date.now)();
76|   const { appUserId, keyHash } = await requireSessionIdentity(request, env, now);
77|   const key = `push-register:${appUserId}`;
78|   if ((await reserveAttempt(env.DB, key, hourBucket(now), PUSH_REGISTRATIONS_PER_USER_PER_HOUR)) === null) {
79|     throw rateLimited("push_register_user");
80|   }
81| 
82|   const body = await readJsonBody(request, MAX_BODY_BYTES);
83|   const token = isRecord(body) && typeof body.token === "string" ? body.token.trim() : "";
84|   if (!isValidPushToken(token)) throw new HttpError(400, "bad_request", "El token de notificaciones no es válido.");
85|   const locale = normalizeLocale(isRecord(body) ? body.locale : undefined);
86| 
87|   const coach = await lookupCoachStatus(request, env, appUserId, now, deps);
88|   await upsertPushToken(env.DB, { appUserId, token, locale, coach, now, keyHash });
89|   return json({ ok: true });
90| }
91| 
92| /** POST /v1/push/unregister — deletes this user's push token (the body is not read). */
93| export async function handlePushUnregister(request: Request, env: Env, deps: CoachMessagesDeps = {}): Promise<Response> {
94|   const now = (deps.now ?? Date.now)();
95|   const appUserId = await requireSession(request, env, now);
96|   await deletePushToken(env.DB, appUserId);
97|   return json({ ok: true });
98| }
```

### FILE: server/src/routes/content.ts (commit f27acaab)
```ts
 1| /**
 2|  * The 28-day challenge as Marcos publishes it (docs/CENTRAL_COACH.md, batch C7; app: src/lib/guideTemplate.ts).
 3|  *
 4|  *   POST /v1/coach-app/template-put { template } → { ok, id, publishedAt }   (coach's program, signed)
 5|  *   GET  /v1/content/guide-template               → { body, signature, publishedAt } or 404 none
 6|  *
 7|  * The body is served exactly as stored and signed with PLANS_SIGNING_KEY over «come-feliz/guide-template/v1\n<body>»;
 8|  * the app checks it with its PLANS_PUBLIC_KEY and checks every food and exercise before using it. Public: it is the
 9|  * same for everyone and has nothing personal.
10|  */
11| import { type Env, perIpHourlyLimit } from "../env";
12| import { bytesToBase64Url } from "../lib/base64url";
13| import { hourBucket } from "../lib/dates";
14| import { HttpError, isRecord, json, limiterIp, rateLimited } from "../lib/http";
15| import { GUIDE_DAYS, signingKey } from "../lib/plans";
16| import { reserveAttempt } from "../lib/usage";
17| import { type ChatDeps, coachRequest } from "./chat";
18| 
19| const MAX_TEMPLATE_CHARS = 300_000;
20| const PREFIX = "come-feliz/guide-template/v1";
21| /** Longest daily tip per language (app: TIP_MAX_CHARS in src/lib/guideTips.ts). */
22| export const TIP_MAX_CHARS = 160;
23| 
24| /**
25|  * A day's optional tip (`tip`, and `tipBulk` for Aumento when it is derived): absent, or { es, en } strings of at most
26|  * TIP_MAX_CHARS. Challenges published before tips existed have none and stay valid.
27|  */
28| const validTip = (v: unknown) =>
29|   v === undefined || (isRecord(v) && typeof v.es === "string" && typeof v.en === "string" && v.es.trim().length <= TIP_MAX_CHARS && v.en.trim().length <= TIP_MAX_CHARS);
30| const validTips = (days: unknown[]) => days.every((d) => !isRecord(d) || (validTip(d.tip) && validTip(d.tipBulk)));
31| 
32| export async function handleTemplatePut(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
33|   const c = await coachRequest(request, env, deps, MAX_TEMPLATE_CHARS + 4096);
34|   const t = c.body.template;
35|   // A light check here; the app checks every food and exercise against its own lists.
36|   if (!isRecord(t) || t.v !== 1 || typeof t.id !== "string" || !/^[a-z0-9-]{3,40}$/.test(t.id) || typeof t.title !== "string") {
37|     throw new HttpError(400, "bad_request", "El reto no es válido.");
38|   }
39|   if (!Array.isArray(t.cut) || t.cut.length !== GUIDE_DAYS || (t.bulk !== undefined && (!Array.isArray(t.bulk) || t.bulk.length !== GUIDE_DAYS))) {
40|     throw new HttpError(400, "bad_request", `El reto debe tener ${GUIDE_DAYS} días.`);
41|   }
42|   if (t.messages !== undefined && (!Array.isArray(t.messages) || t.messages.length !== GUIDE_DAYS || t.messages.some((m) => typeof m !== "string" || m.length > 600))) {
43|     throw new HttpError(400, "bad_request", "Los mensajes del reto no son válidos.");
44|   }
45|   if (!validTips(t.cut) || (Array.isArray(t.bulk) && !validTips(t.bulk))) {
46|     throw new HttpError(400, "bad_request", `Los consejos del reto no son válidos (máximo ${TIP_MAX_CHARS} caracteres en cada idioma).`);
47|   }
48|   const body = JSON.stringify(t);
49|   if (body.length > MAX_TEMPLATE_CHARS) throw new HttpError(413, "payload_too_large", "El reto es demasiado grande.");
50|   await env.DB.prepare("INSERT INTO content_templates (kind, template_id, body, published_at) VALUES ('guide', ?, ?, ?)").bind(t.id, body, c.now).run();
51|   return json({ ok: true, id: t.id, publishedAt: c.now });
52| }
53| 
54| /**
55|  * Reads of the published challenge per IP per clock hour (CONTENT_READS_PER_IP_PER_HOUR overrides it). The app reads it
56|  * a few times a day and phones keep it for five minutes; the limit only stops a script (audit of 7 December 2026).
57|  */
58| export const CONTENT_READS_PER_IP_PER_HOUR = 120;
59| 
60| export async function handleGuideTemplate(env: Env, request: Request, now: number = Date.now()): Promise<Response> {
61|   const limit = perIpHourlyLimit(env.CONTENT_READS_PER_IP_PER_HOUR, CONTENT_READS_PER_IP_PER_HOUR);
62|   if ((await reserveAttempt(env.DB, `content:${limiterIp(request)}`, hourBucket(now), limit)) === null) throw rateLimited("content_ip");
63|   const row = await env.DB.prepare("SELECT body, published_at FROM content_templates WHERE kind = 'guide' ORDER BY seq DESC LIMIT 1").first<{ body: string; published_at: number }>();
64|   if (!row) return json({ error: "not_found", message: "Todavía no hay un reto publicado." }, 404);
65|   const key = await signingKey(env.PLANS_SIGNING_KEY);
66|   if (!key) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
67|   const signature = await crypto.subtle.sign({ name: "Ed25519" }, key, new TextEncoder().encode(`${PREFIX}\n${row.body}`));
68|   return json({ body: row.body, signature: bytesToBase64Url(new Uint8Array(signature)), publishedAt: row.published_at }, 200, { "Cache-Control": "public, max-age=300" });
69| }
```

### FILE: server/src/routes/credits.ts (commit 9770723f)
```ts
 1| /**
 2|  * POST /v1/credits — tier, AI photo credits and Coach months of a RevenueCat user.
 3|  *
 4|  * Header `Authorization: Bearer <session token>` (required; the app user id is its `sub`;
 5|  * X-App-User-Id and X-Coach-Token are not used here). Body optional: `{ "refresh": true }`
 6|  * (or `?refresh=1`) bypasses the RevenueCat cache — the app sends it right after a purchase or a code
 7|  * redemption. Refreshes are limited per app user id and hour; over the limit the cached data is
 8|  * returned with `refreshed: false`.
 9|  */
10| import type { Env } from "../env";
11| import { poolBalance, spendablePools, upsertPools } from "../lib/credits";
12| import { isRecord, json, readJsonBody } from "../lib/http";
13| import { type IdentityDeps, lookupRevenueCat, reserveRefresh } from "../lib/identity";
14| import { requireSession } from "../lib/session";
15| 
16| const MAX_BODY_BYTES = 4 * 1024;
17| 
18| export interface CreditsDeps extends IdentityDeps {
19|   now?: () => number;
20| }
21| 
22| function wantsRefresh(request: Request, body: unknown): boolean {
23|   if (isRecord(body) && body.refresh === true) return true;
24|   const q = new URL(request.url).searchParams.get("refresh")?.trim().toLowerCase();
25|   return q === "1" || q === "true";
26| }
27| 
28| export async function handleCredits(request: Request, env: Env, deps: CreditsDeps = {}): Promise<Response> {
29|   const now = (deps.now ?? Date.now)();
30|   const appUserId = await requireSession(request, env, now);
31| 
32|   const body = await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
33|   const refresh = wantsRefresh(request, body) && (await reserveRefresh(env, appUserId, now));
34| 
35|   const rc = await lookupRevenueCat(request, env, appUserId, now, { forceRefresh: refresh, fetchImpl: deps.fetchImpl });
36|   // Pools are per store purchase, so aliases and restored purchases see the same counters.
37|   await upsertPools(env.DB, rc.pools, now);
38|   // The credits this user can spend (D-2: sandbox credits only when everything is sandbox). They stay
39|   // usable without Plus/Coach (V12), so they are reported whatever the tier.
40|   const spend = spendablePools(rc.pools);
41|   const balance = await poolBalance(env.DB, spend.pools);
42| 
43|   return json({
44|     tier: rc.tier,
45|     credits: balance,
46|     sandbox: spend.budget === "sandbox",
47|     coachUntil: rc.coachUntil !== null && rc.coachUntil > now ? new Date(rc.coachUntil).toISOString() : null,
48|     refreshed: rc.fresh,
49|   });
50| }
```

### FILE: server/src/routes/intake.ts (commit 47f19869)
```ts
  1| /**
  2|  * «Retos y planes», phase C (docs/FASE_C_PLAN_PERSONALIZADO.md, «Datos y servidor»): the health form of a
  3|  * personalized plan and the coach's side of its service. The phone encrypts the form (cf-box-v1) for Marcos and
  4|  * for the client; the server stores the box and cannot read it. With PLANS_ENABLED off every route answers 503
  5|  * not_enabled before anything else.
  6|  *
  7|  *   Client (phone session + linked account):
  8|  *   POST /v1/plans/intake { serviceId, box }                      → { ok, state, serverTime, intakeAt }
  9|  *     intakeAt: when the server first received this plan's form (a corrected form does not move it): the client
 10|  *     shows «Tu plan llega a más tardar el …» from it (src/lib/planDelivery.ts, 2 business days).
 11|  *   Coach's desktop program (signed, like /v1/coach-app/threads):
 12|  *   POST /v1/coach-app/services                                   → { services }
 13|  *     each { id, client, product, state, weeks, createdAt, startDate, endDate, hasIntake, intakeAt, dueFrom, reusesForm, coach, locale }
 14|  *     dueFrom: when the 2-business-day delivery countdown started: the form's arrival, or the payment of a renewal that
 15|  *     reuses the earlier form (reusesForm: true); null while a form is still needed
 16|  *     coach: "marcos" | "genesis", who attends it (audit point 65); locale: the language of the client's phone as its
 17|  *     push registration said ("es" | "en"), or null when unknown (the Central's plan PDF follows it, audit point 53)
 18|  *   POST /v1/coach-app/intake { serviceId }                       → { box, updatedAt } or 404
 19|  *   POST /v1/coach-app/service-status { serviceId, to }           → { ok, state, notified }
 20|  *     to: "delivered" | "not_viable", only from «in_review» (src/lib/planService.ts, the server's steps)
 21|  *   POST /v1/coach-app/service-coach { serviceId, coach }         → { ok, coach }
 22|  *     who attends a personalized plan: "marcos" | "genesis" (docs/DISENO-DOS-COACHES.md). Any state but «deleted».
 23|  *
 24|  * The notice to the client carries no content. Nothing identifying is logged.
 25|  */
 26| import type { Env } from "../env";
 27| import { plansEnabled } from "../env";
 28| import { parseBox, SERVICE_ID } from "../lib/chat";
 29| import { coachIdOf, isCoachId } from "../lib/coaches";
 30| import { hourBucket } from "../lib/dates";
 31| import { HttpError, isRecord, json, rateLimited, readJsonBody } from "../lib/http";
 32| import { getService, intakeOwner, isAccount, reaskMissingRenewalForms } from "../lib/planStore";
 33| import { productInfo } from "../lib/plans";
 34| import { isPlanLimit, setWeeklyPlanLimit, weekBounds, weeklyPlanLimit } from "../lib/planCapacity";
 35| import { lineOf, serviceLabel, toolLabel } from "../../../src/lib/serviceCatalog";
 36| import { requireSession } from "../lib/session";
 37| import { reserveAttempt } from "../lib/usage";
 38| import { type ChatDeps, coachBoxKey, coachRequest, notifyClient } from "./chat";
 39| import { PLANS_LIMITS, serviceIdOf, type PlansDeps } from "./plans";
 40| 
 41| /** The form's box is at most 60 000 characters of ciphertext; the JSON around it fits in 96 KB. */
 42| const INTAKE_BODY_BYTES = 96 * 1024;
 43| const SMALL_BODY_BYTES = 2 * 1024;
 44| 
 45| /** The coach's moves on a service of a plan: in_review → delivered | not_viable (src/lib/planService.ts). */
 46| const COACH_TARGETS = ["delivered", "not_viable"] as const;
 47| 
 48| /** Whether the coach's program may move a service from `from` to `to`: only the two steps out of «in_review». */
 49| export function coachMayMove(from: string, to: string): boolean {
 50|   return from === "in_review" && (COACH_TARGETS as readonly string[]).includes(to);
 51| }
 52| 
 53| function enabledOrFail(env: Env): void {
 54|   if (!plansEnabled(env)) throw new HttpError(503, "not_enabled", "Los retos y planes todavía no están disponibles.");
 55| }
 56| 
 57| async function chatKeyOf(db: D1Database, appUserId: string): Promise<string | null> {
 58|   const row = await db.prepare("SELECT box_public_key FROM chat_keys WHERE app_user_id = ?").bind(appUserId).first<{ box_public_key: string }>();
 59|   return row?.box_public_key ?? null;
 60| }
 61| 
 62| /**
 63|  * Stores the form and moves the service from «form_pending» to «in_review» in one transaction. The insert only
 64|  * happens while the service is still waiting for its form (a delivered plan keeps its form), so a race with the
 65|  * coach's program can't change a delivered plan. Returns false if the service was not in one of those states.
 66|  */
 67| async function saveIntake(db: D1Database, serviceId: string, appUserId: string, box: string, now: number): Promise<boolean> {
 68|   const [saved] = await db.batch([
 69|     db
 70|       .prepare(
 71|         `INSERT INTO plan_intakes (service_id, box, created_at, updated_at)
 72|          SELECT ?, ?, ?, ? FROM plan_services
 73|           WHERE id = ? AND app_user_id = ? AND kind = 'plan' AND state IN ('form_pending', 'in_review')
 74|          ON CONFLICT(service_id) DO UPDATE SET box = excluded.box, updated_at = excluded.updated_at`,
 75|       )
 76|       .bind(serviceId, box, now, now, serviceId, appUserId),
 77|     db
 78|       .prepare("UPDATE plan_services SET state = 'in_review', updated_at = ? WHERE id = ? AND app_user_id = ? AND state = 'form_pending'")
 79|       .bind(now, serviceId, appUserId),
 80|   ]);
 81|   return (saved?.meta.changes ?? 0) > 0;
 82| }
 83| 
 84| /** POST /v1/plans/intake — the client's health form (a new one replaces the last while the plan is not delivered). */
 85| export async function handlePlansIntake(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
 86|   enabledOrFail(env);
 87|   const now = (deps.now ?? Date.now)();
 88|   const appUserId = await requireSession(request, env, now);
 89|   if (!(await isAccount(env.DB, appUserId))) {
 90|     throw new HttpError(403, "account_required", "Para los retos y planes necesitas iniciar sesión con Apple o Google.");
 91|   }
 92|   if ((await reserveAttempt(env.DB, `plans-intake:${appUserId}`, hourBucket(now), PLANS_LIMITS.intake)) === null) {
 93|     throw rateLimited("plans_intake");
 94|   }
 95|   const body = await readJsonBody(request, INTAKE_BODY_BYTES, "payload_too_large");
 96|   const id = serviceIdOf(body);
 97|   const s = await getService(env.DB, appUserId, id);
 98|   if (!s) throw new HttpError(404, "not_found", "No encontramos ese reto o plan.");
 99|   if (s.kind !== "plan") throw new HttpError(409, "not_a_plan", "Solo un plan personalizado tiene formulario.", { state: s.state });
100|   if (s.state !== "form_pending" && s.state !== "in_review") {
101|     throw new HttpError(409, "wrong_state", "El formulario ya no se puede cambiar.", { state: s.state });
102|   }
103|   const raw = isRecord(body) ? body.box : undefined;
104|   const box = parseBox(raw, "intake");
105|   const mine = await chatKeyOf(env.DB, appUserId);
106|   if (!mine) throw new HttpError(409, "key_required", "Primero registra la llave del teléfono.");
107|   if (box.from !== mine) throw new HttpError(400, "wrong_sender", "El formulario no viene de la llave registrada.");
108|   if (!box.keys.some((k) => k.to === coachBoxKey(env))) {
109|     throw new HttpError(400, "wrong_recipient", "El formulario no está cifrado para el coach.");
110|   }
111|   if (!(await saveIntake(env.DB, id, appUserId, JSON.stringify(box), now))) {
112|     const latest = await getService(env.DB, appUserId, id);
113|     throw new HttpError(409, "wrong_state", "El formulario ya no se puede cambiar.", { state: latest?.state ?? null });
114|   }
115|   const first = await env.DB.prepare("SELECT created_at FROM plan_intakes WHERE service_id = ?").bind(id).first<{ created_at: number }>();
116|   return json({ ok: true, state: s.state === "form_pending" ? "in_review" : s.state, serverTime: now, intakeAt: first?.created_at ?? now });
117| }
118| 
119| /* ---------- coach's desktop program ---------- */
120| 
121| /** The coach's routes: the plans switch first, then the signed request. */
122| async function coachGate(request: Request, env: Env, deps: ChatDeps, maxBody: number) {
123|   enabledOrFail(env);
124|   return coachRequest(request, env, deps, maxBody);
125| }
126| 
127| function serviceIdFromCoach(body: Record<string, unknown>): string {
128|   const id = body.serviceId;
129|   if (typeof id !== "string" || !SERVICE_ID.test(id)) throw new HttpError(400, "bad_request", "Falta el reto o plan.");
130|   return id;
131| }
132| 
133| /** Length of a plan product in weeks (a plan_8 is 8 weeks); null for an unknown product. */
134| function productWeeks(product: string): number | null {
135|   const days = productInfo(product)?.days;
136|   return days ? days / 7 : null;
137| }
138| 
139| /**
140|  * POST /v1/coach-app/services { includeTest? } — the plans to work on: their state, whether they have a form and when it
141|  * first arrived (the Central counts the 2 business days from it), and the dates of a started plan. Never their content.
142|  *
143|  * Sandbox purchases (Apple's reviewer, TestFlight, Google's test accounts: `plan_purchases.sandbox`, planStore.ts) are not
144|  * real jobs: left out unless `includeTest: true`, and then marked `test: true` so the Central shows them as «Prueba» and
145|  * never counts them as late. A service whose purchase row is missing (none today) counts as real.
146|  */
147| export async function handleCoachServices(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
148|   const c = await coachGate(request, env, deps, SMALL_BODY_BYTES);
149|   const includeTest = c.body.includeTest === true;
150|   // A renewal whose reused form was deleted goes back to «form_pending» first: the client is asked for the form again, so
151|   // the list never shows a renewal «in review» with no form to work from.
152|   await reaskMissingRenewalForms(env.DB, c.now);
153|   const { results } = await env.DB.prepare(
154|     `SELECT s.id, s.app_user_id AS client, s.product, s.state, s.created_at AS createdAt, s.start_date AS startDate,
155|             s.end_date AS endDate, i.created_at AS intakeAt, s.coach AS coach, t.locale AS locale,
156|             COALESCE(p.sandbox, 0) AS sandbox, s.renewal_of AS renewalOf, p.purchased_at AS purchasedAt
157|        FROM plan_services s LEFT JOIN plan_intakes i ON i.service_id = s.id
158|        LEFT JOIN push_tokens t ON t.app_user_id = s.app_user_id
159|        LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key
160|       WHERE s.kind = 'plan' AND s.state <> 'deleted' AND (? = 1 OR COALESCE(p.sandbox, 0) = 0)
161|       ORDER BY s.created_at DESC, s.id LIMIT 1000`,
162|   )
163|     .bind(includeTest ? 1 : 0)
164|     .all<{ id: string; client: string; product: string; state: string; createdAt: number; startDate: string | null; endDate: string | null; intakeAt: number | null; coach: string | null; locale: string | null; sandbox: number; renewalOf: string | null; purchasedAt: number | null }>();
165|   // Plans that are still open, per client: a second one at the same time is flagged (audit E9) unless it renews the first.
166|   const open = new Map<string, { id: string; renewalOf: string | null }[]>();
167|   for (const r of results) {
168|     if (!OPEN_PLAN_STATES.includes(r.state)) continue;
169|     open.set(r.client, [...(open.get(r.client) ?? []), { id: r.id, renewalOf: r.renewalOf }]);
170|   }
171|   const concurrent = (r: { id: string; client: string; renewalOf: string | null; state: string }) =>
172|     OPEN_PLAN_STATES.includes(r.state) && (open.get(r.client) ?? []).some((o) => o.id !== r.id && o.id !== r.renewalOf && o.renewalOf !== r.id);
173|   // A renewal uses the form of the plan it renews (followed back through renewal_of). If that form was deleted after the
174|   // renewal was paid, reaskMissingRenewalForms above already moved it back to «form_pending» (the client fills it again).
175|   const renewalForm = new Map<string, boolean>();
176|   for (const r of results) if (r.renewalOf !== null && r.intakeAt === null) renewalForm.set(r.id, (await intakeOwner(env.DB, r.id)) !== null);
177|   return json({
178|     services: results.map((r) => ({
179|       id: r.id,
180|       client: r.client,
181|       product: r.product,
182|       // The plan type (Plan completo, Plan Glúteos, Solo rutina, Solo dieta) and its Central label, from the one catalogue.
183|       line: lineOf(r.product),
184|       label: serviceLabel(r.product),
185|       renewalOf: r.renewalOf,
186|       concurrent: concurrent(r),
187|       state: r.state,
188|       weeks: productWeeks(r.product),
189|       createdAt: r.createdAt,
190|       startDate: r.startDate,
191|       endDate: r.endDate,
192|       // A renewal reuses the form of the plan it renews: it has a form to work from without one of its own.
193|       hasIntake: r.intakeAt !== null || renewalForm.get(r.id) === true,
194|       intakeAt: r.intakeAt,
195|       // When the 2-business-day countdown started (owner, 7 Dec 2026): its own form's arrival, or, for a renewal that reuses
196|       // the earlier form, the moment the renewal was paid. Null while a form is still needed.
197|       dueFrom: r.intakeAt ?? (renewalForm.get(r.id) === true ? (r.purchasedAt ?? r.createdAt) : null),
198|       // The renewal uses the earlier form only while it has none of its own (a form sent again replaces it).
199|       reusesForm: r.intakeAt === null && renewalForm.get(r.id) === true,
200|       coach: coachIdOf(r.coach),
201|       locale: r.locale === "en" || r.locale === "es" ? r.locale : null,
202|       test: r.sandbox === 1,
203|     })),
204|     clientPurchases: await clientPurchases(env.DB, includeTest),
205|   });
206| }
207| 
208| /** Plan states in which a plan is still open (paid and not over). */
209| const OPEN_PLAN_STATES = ["form_pending", "in_review", "delivered", "active", "paused"];
210| 
211| /**
212|  * What else each client bought, for the Central to show read-only (audit §5.5.3): retos (with their state) and tools / photo
213|  * packs (tool_purchases, migration 0023; refunded ones kept and marked). Test purchases only with includeTest, marked.
214|  */
215| async function clientPurchases(db: D1Database, includeTest: boolean) {
216|   const retos = (
217|     await db
218|       .prepare(
219|         `SELECT s.app_user_id AS client, s.product, s.state, COALESCE(p.purchased_at, s.created_at) AS purchasedAt, p.refunded_at AS refundedAt,
220|                 COALESCE(p.sandbox, 0) AS sandbox
221|            FROM plan_services s LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key
222|           WHERE s.kind = 'guide' AND s.state <> 'deleted' AND (? = 1 OR COALESCE(p.sandbox, 0) = 0)
223|           ORDER BY purchasedAt DESC LIMIT 1000`,
224|       )
225|       .bind(includeTest ? 1 : 0)
226|       .all<{ client: string; product: string; state: string; purchasedAt: number; refundedAt: number | null; sandbox: number }>()
227|   ).results;
228|   const tools = (
229|     await db
230|       .prepare(
231|         `SELECT app_user_id AS client, product, purchased_at AS purchasedAt, refunded_at AS refundedAt, sandbox FROM tool_purchases
232|           WHERE (? = 1 OR sandbox = 0) ORDER BY purchased_at DESC LIMIT 1000`,
233|       )
234|       .bind(includeTest ? 1 : 0)
235|       .all<{ client: string; product: string; purchasedAt: number; refundedAt: number | null; sandbox: number }>()
236|   ).results;
237|   return [
238|     ...retos.map((r) => ({ client: r.client, kind: "reto" as const, product: r.product, label: serviceLabel(r.product), state: r.state, purchasedAt: r.purchasedAt, refunded: r.refundedAt !== null, test: r.sandbox === 1 })),
239|     ...tools.map((r) => ({ client: r.client, kind: "tool" as const, product: r.product, label: toolLabel(r.product), state: null, purchasedAt: r.purchasedAt, refunded: r.refundedAt !== null, test: r.sandbox === 1 })),
240|   ];
241| }
242| 
243| /** POST /v1/coach-app/intake — the box of a plan's health form, for the coach to open. */
244| export async function handleCoachIntake(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
245|   const c = await coachGate(request, env, deps, SMALL_BODY_BYTES);
246|   const id = serviceIdFromCoach(c.body);
247|   // A renewal has no form of its own: it reuses the one of the plan it renews (migration 0023).
248|   const owner = (await intakeOwner(env.DB, id)) ?? id;
249|   const row = await env.DB.prepare("SELECT box, updated_at AS updatedAt FROM plan_intakes WHERE service_id = ?").bind(owner).first<{ box: string; updatedAt: number }>();
250|   if (!row) throw new HttpError(404, "not_found", "Ese plan no tiene formulario.");
251|   return json({ box: JSON.parse(row.box) as unknown, updatedAt: row.updatedAt });
252| }
253| 
254| /** POST /v1/coach-app/service-status — «Entregar» (delivered) or «No viable» (not_viable), only from «in_review». */
255| export async function handleCoachServiceStatus(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
256|   const c = await coachGate(request, env, deps, SMALL_BODY_BYTES);
257|   const id = serviceIdFromCoach(c.body);
258|   const to = c.body.to;
259|   if (typeof to !== "string" || !(COACH_TARGETS as readonly string[]).includes(to)) {
260|     throw new HttpError(400, "bad_request", "Estado no válido.");
261|   }
262|   const s = await env.DB.prepare("SELECT app_user_id, kind, state, renewal_of FROM plan_services WHERE id = ?")
263|     .bind(id)
264|     .first<{ app_user_id: string; kind: string; state: string; renewal_of: string | null }>();
265|   if (!s || s.kind !== "plan") throw new HttpError(404, "not_found", "No encontramos ese plan.");
266|   if (!coachMayMove(s.state, to)) throw new HttpError(409, "wrong_state", "Este plan no se puede cambiar a ese estado.", { state: s.state });
267|   // Never two plans at once for the same client (audit E9): another plan delivered or running blocks delivering this one,
268|   // unless this one renews it (the renewal then starts when that one ends).
269|   if (to === "delivered") {
270|     const other = await env.DB.prepare(
271|       `SELECT product FROM plan_services WHERE app_user_id = ? AND kind = 'plan' AND state IN ('delivered', 'active', 'paused')
272|          AND id <> ? AND id IS NOT ? LIMIT 1`,
273|     )
274|       .bind(s.app_user_id, id, s.renewal_of)
275|       .first<{ product: string }>();
276|     if (other) {
277|       throw new HttpError(
278|         409,
279|         "plan_concurrent",
280|         `Este cliente ya tiene otro plan en curso (${serviceLabel(other.product)}). Un cliente no puede tener dos planes a la vez: espera a que termine o márcalo como no viable antes de entregar este.`,
281|         { other: other.product },
282|       );
283|     }
284|   }
285|   // «Entregar» only once the plan itself was sent and linked to this purchase (plan-put with serviceId).
286|   if (to === "delivered") {
287|     const plan = await env.DB.prepare("SELECT 1 AS one FROM coach_plans WHERE service_id = ? AND deleted_at IS NULL LIMIT 1").bind(id).first<{ one: number }>();
288|     if (!plan) throw new HttpError(409, "plan_missing", "Primero envía el plan de este cliente.");
289|   }
290|   const moved = await env.DB.prepare("UPDATE plan_services SET state = ?, updated_at = ? WHERE id = ? AND state = 'in_review'")
291|     .bind(to, c.now, id)
292|     .run();
293|   if ((moved.meta.changes ?? 0) === 0) throw new HttpError(409, "wrong_state", "Este plan no se puede cambiar a ese estado.", { state: s.state });
294|   // The notice says that a plan arrived or was answered, never what is in it.
295|   const notified = await notifyClient(env, s.app_user_id, deps.fetchImpl ?? fetch, to === "delivered" ? "plan" : "status");
296|   return json({ ok: true, state: to, notified });
297| }
298| 
299| /**
300|  * POST /v1/coach-app/service-coach — who attends a personalized plan (audit point 65). A label: it changes the name the
301|  * client sees and the Central's «Mis clientes» filter, not who can read anything (one shared Central key).
302|  */
303| export async function handleCoachServiceCoach(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
304|   const c = await coachGate(request, env, deps, SMALL_BODY_BYTES);
305|   const id = serviceIdFromCoach(c.body);
306|   const coach = c.body.coach;
307|   if (!isCoachId(coach)) throw new HttpError(400, "bad_request", "Coach no válido.");
308|   const moved = await env.DB.prepare("UPDATE plan_services SET coach = ?, updated_at = ? WHERE id = ? AND kind = 'plan' AND state <> 'deleted'")
309|     .bind(coach, c.now, id)
310|     .run();
311|   if ((moved.meta.changes ?? 0) === 0) throw new HttpError(404, "not_found", "No encontramos ese plan.");
312|   return json({ ok: true, coach });
313| }
314| 
315| /**
316|  * POST /v1/coach-app/plan-limit { limit? } — the weekly limit on new coach plans (owner, 7 Dec 2026; default 10). Without
317|  * `limit` it only reads it; with an integer 0–500 it changes it. Also says how many plans were created this week.
318|  */
319| export async function handleCoachPlanLimit(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
320|   const c = await coachGate(request, env, deps, SMALL_BODY_BYTES);
321|   if (c.body.limit !== undefined) {
322|     if (!isPlanLimit(c.body.limit)) throw new HttpError(400, "bad_request", "El cupo debe ser un número entero entre 0 y 500.");
323|     await setWeeklyPlanLimit(env.DB, c.body.limit, c.now);
324|   }
325|   const { start, end } = weekBounds(c.now);
326|   const created = await env.DB.prepare(
327|     `SELECT COUNT(*) AS n FROM plan_services s LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key
328|       WHERE s.kind = 'plan' AND s.created_at >= ? AND s.created_at < ? AND COALESCE(p.sandbox, 0) = 0`,
329|   )
330|     .bind(start, end)
331|     .first<{ n: number }>();
332|   return json({ limit: await weeklyPlanLimit(env.DB), usedThisWeek: created?.n ?? 0, resetsAt: end });
333| }
```

### FILE: server/src/routes/panel.ts (commit 9770723f)
```ts
  1| /**
  2|  * Coach messages panel API (/panel/api/*). src/index.ts puts every route behind `requireAdmin`
  3|  * (routes/admin.ts: `Authorization: Bearer <ADMIN_PASSWORD>`, brute-force limit) and answers 404 for
  4|  * /panel and /panel/* while COACH_MESSAGES_ENABLED is off.
  5|  *
  6|  *   GET  /panel/api/messages             → { messages: [...] }  the 30 newest, deleted ones included
  7|  *   POST /panel/api/messages             { textEs, textEn?, audience, days, push } → 201 { message }
  8|  *   POST /panel/api/messages/:id/delete  → { message }  soft delete: the app stops showing it at once
  9|  *
 10|  * With `push: true` the notification is sent after the answer, in ctx.waitUntil (lib/push.ts); the panel
 11|  * sees push_sent / push_failed grow when it reloads the list.
 12|  */
 13| import type { Env } from "../env";
 14| import { coachName, secret } from "../env";
 15| import {
 16|   type Audience,
 17|   AUDIENCES,
 18|   cleanMessageText,
 19|   DEFAULT_DISPLAY_DAYS,
 20|   DISPLAY_DAYS,
 21|   insertMessage,
 22|   isTooLong,
 23|   listMessages,
 24|   MESSAGE_MAX_CHARS,
 25|   softDeleteMessage,
 26|   toPanelMessage,
 27| } from "../lib/coachMessages";
 28| import { errorResponse, HttpError, isRecord, json, readJsonBody } from "../lib/http";
 29| import { sendCoachPush } from "../lib/push";
 30| 
 31| const MAX_BODY_BYTES = 16 * 1024;
 32| 
 33| export interface PanelDeps {
 34|   now?: () => number;
 35|   /** Transport for Expo's push API (tests). */
 36|   fetchImpl?: typeof fetch;
 37| }
 38| 
 39| export async function handleListMessages(_request: Request, env: Env, deps: PanelDeps = {}): Promise<Response> {
 40|   const now = (deps.now ?? Date.now)();
 41|   const rows = await listMessages(env.DB);
 42|   return json({ messages: rows.map((row) => toPanelMessage(row, now)) });
 43| }
 44| 
 45| function parseDays(value: unknown): number | null {
 46|   if (value === undefined || value === null || value === "") return DEFAULT_DISPLAY_DAYS;
 47|   const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
 48|   return DISPLAY_DAYS.includes(n) ? n : null;
 49| }
 50| 
 51| export async function handleCreateMessage(
 52|   request: Request,
 53|   env: Env,
 54|   ctx: ExecutionContext,
 55|   deps: PanelDeps = {},
 56| ): Promise<Response> {
 57|   const body = await readJsonBody(request, MAX_BODY_BYTES);
 58|   if (!isRecord(body)) return errorResponse(400, "bad_request", "Datos no válidos.");
 59| 
 60|   const textEs = cleanMessageText(body.textEs);
 61|   if (!textEs) return errorResponse(400, "bad_request", "Escribe el mensaje en español.");
 62|   if (isTooLong(textEs)) {
 63|     return errorResponse(400, "bad_request", `El mensaje en español tiene más de ${MESSAGE_MAX_CHARS} caracteres.`);
 64|   }
 65|   const textEn = cleanMessageText(body.textEn) || null;
 66|   if (textEn && isTooLong(textEn)) {
 67|     return errorResponse(400, "bad_request", `El mensaje en inglés tiene más de ${MESSAGE_MAX_CHARS} caracteres.`);
 68|   }
 69|   if (!AUDIENCES.includes(body.audience as Audience)) {
 70|     return errorResponse(400, "bad_request", "Elige para quién es el mensaje.");
 71|   }
 72|   const audience = body.audience as Audience;
 73|   const days = parseDays(body.days);
 74|   if (days === null) return errorResponse(400, "bad_request", "Elige cuántos días se muestra: 1, 3 o 7.");
 75|   if (body.push !== undefined && typeof body.push !== "boolean") return errorResponse(400, "bad_request", "Datos no válidos.");
 76|   const push = body.push === true;
 77| 
 78|   const now = (deps.now ?? Date.now)();
 79|   const row = await insertMessage(env.DB, { textEs, textEn, audience, days, push }, now);
 80|   if (push) {
 81|     const sending = sendCoachPush(env.DB, row, {
 82|       title: coachName(env),
 83|       accessToken: secret(env.EXPO_ACCESS_TOKEN)?.trim() || null,
 84|       fetchImpl: deps.fetchImpl,
 85|       now,
 86|     }).catch((err: unknown) => {
 87|       // The error kind only (never tokens or ids).
 88|       console.error({ event: "coach_push_error", kind: err instanceof Error ? err.name : "unknown" });
 89|     });
 90|     ctx.waitUntil(sending);
 91|   }
 92|   return json({ message: toPanelMessage(row, now) }, 201);
 93| }
 94| 
 95| export async function handleDeleteMessage(_request: Request, env: Env, id: string, deps: PanelDeps = {}): Promise<Response> {
 96|   const now = (deps.now ?? Date.now)();
 97|   const row = id ? await softDeleteMessage(env.DB, id, now) : null;
 98|   if (!row) throw new HttpError(404, "not_found", "Mensaje no encontrado.");
 99|   return json({ message: toPanelMessage(row, now) });
100| }
```

### FILE: server/src/routes/plans.ts (commit 47f19869)
```ts
  1| /**
  2|  * «Retos y planes», phase B (docs/FASE_B.md, docs/API.md «Retos y planes»). All POST, with the phone's
  3|  * session (`Authorization: Bearer`) and a linked account: the session's `sub` must be an account.
  4|  *
  5|  *   POST /v1/plans/sync      { refresh? }                     → { serverTime, accountEpoch, purchasesChecked, services }
  6|  *   POST /v1/plans/activate  { serviceId, startDate }         → { serverTime, service }
  7|  *   POST /v1/plans/pause     { serviceId }                    → { serverTime, service }
  8|  *   POST /v1/plans/resume    { serviceId }                    → { serverTime, service }
  9|  *   POST /v1/plans/events    { events: [...] }                → { serverTime, accepted, rejected }
 10|  *   POST /v1/plans/delete    { serviceId }                    → { ok: true, epoch }
 11|  *   POST /v1/plans/capacity  { product, hold? }               → { serverTime, limit, used, full, resetsAt, held, limited }
 12|  *
 13|  * With PLANS_ENABLED off every route answers 503 not_enabled before anything else. The purchases come from
 14|  * RevenueCat, never from the phone; if RevenueCat fails, sync still answers with what the server has
 15|  * (`purchasesChecked: false`). Each service carries a «valid until» signed with PLANS_SIGNING_KEY.
 16|  * Nothing identifying is logged.
 17|  */
 18| import type { Env } from "../env";
 19| import { plansEnabled, revenueCatTimeoutMs, secret } from "../env";
 20| import { hourBucket } from "../lib/dates";
 21| import { HttpError, isRecord, json, rateLimited, readJsonBody } from "../lib/http";
 22| import {
 23|   accountEpoch,
 24|   activate,
 25|   applyEvents,
 26|   applyRefunds,
 27|   applyTime,
 28|   deleteServiceData,
 29|   deleteServiceIntake,
 30|   deliveryStart,
 31|   ensureServices,
 32|   getService,
 33|   isAccount,
 34|   listServices,
 35|   marksOf,
 36|   type MarkRow,
 37|   otherRunningPlan,
 38|   pause,
 39|   recordPurchases,
 40|   reaskMissingRenewalForms,
 41|   recordToolPurchases,
 42|   resume,
 43|   type ServiceRow,
 44| } from "../lib/planStore";
 45| import { coachIdOf } from "../lib/coaches";
 46| import { checkCapacity, releaseHold } from "../lib/planCapacity";
 47| import { isAllowedStartDate, MAX_EVENTS_PER_REQUEST, parseEvent, productInfo, signFields, signingKey, validUntil } from "../lib/plans";
 48| import { fetchSubscriber, RevenueCatError } from "../lib/revenuecat";
 49| import { requireSession } from "../lib/session";
 50| import { reserveAttempt } from "../lib/usage";
 51| 
 52| const SMALL_BODY_BYTES = 2 * 1024;
 53| const EVENTS_BODY_BYTES = 96 * 1024;
 54| 
 55| /** Requests per app user id per clock hour. */
 56| export const PLANS_LIMITS = { sync: 60, events: 240, change: 30, intake: 10 } as const;
 57| 
 58| export interface PlansDeps {
 59|   now?: () => number;
 60|   fetchImpl?: typeof fetch;
 61| }
 62| 
 63| interface Caller {
 64|   appUserId: string;
 65|   now: number;
 66| }
 67| 
 68| async function start(request: Request, env: Env, deps: PlansDeps, limiter: keyof typeof PLANS_LIMITS): Promise<Caller> {
 69|   if (!plansEnabled(env)) throw new HttpError(503, "not_enabled", "Los retos y planes todavía no están disponibles.");
 70|   const now = (deps.now ?? Date.now)();
 71|   const appUserId = await requireSession(request, env, now);
 72|   if (!(await isAccount(env.DB, appUserId))) {
 73|     throw new HttpError(403, "account_required", "Para los retos y planes necesitas iniciar sesión con Apple o Google.");
 74|   }
 75|   if ((await reserveAttempt(env.DB, `plans-${limiter}:${appUserId}`, hourBucket(now), PLANS_LIMITS[limiter])) === null) {
 76|     throw rateLimited(`plans_${limiter}`);
 77|   }
 78|   return { appUserId, now };
 79| }
 80| 
 81| async function keyOrFail(env: Env): Promise<CryptoKey> {
 82|   const key = await signingKey(env.PLANS_SIGNING_KEY);
 83|   if (!key) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
 84|   return key;
 85| }
 86| 
 87| /** A service as the app receives it, with its marks and its signed validity. */
 88| async function view(db: D1Database, s: ServiceRow, marks: readonly MarkRow[], key: CryptoKey, now: number) {
 89|   const until = validUntil(s.state, s.end_date, now);
 90|   const fields = {
 91|     appUserId: s.app_user_id,
 92|     id: s.id,
 93|     product: s.product,
 94|     state: s.state,
 95|     startDate: s.start_date,
 96|     endDate: s.end_date,
 97|     validUntil: until,
 98|     epoch: s.epoch,
 99|     serverTime: now,
100|   };
101|   return {
102|     id: s.id,
103|     product: s.product,
104|     kind: s.kind,
105|     state: s.state,
106|     round: s.round,
107|     template: s.template,
108|     startDate: s.start_date,
109|     endDate: s.end_date,
110|     pausesUsed: s.pauses_used,
111|     pausedAt: s.paused_at,
112|     epoch: s.epoch,
113|     validUntil: until,
114|     serverTime: now,
115|     signature: await signFields(key, fields),
116|     // Who attends it (audit point 65): shown to the client, outside the signed text on purpose (a display label; adding
117|     // it to the signature would make every installed app reject the services as «bad_signature»).
118|     coach: coachIdOf(s.coach),
119|     // Outside the signature too (display only): when the 2-business-day delivery countdown started (its own form, or the
120|     // payment of a renewal that reuses the earlier form; null while a form is still needed), and whether it renews a plan.
121|     dueFrom: await deliveryStart(db, s),
122|     renewal: !!s.renewal_of,
123|     marks: s.state === "deleted" ? [] : marks.map((m) => ({ target: m.target, done: m.done === 1 })),
124|   };
125| }
126| 
127| async function oneService(env: Env, caller: Caller, id: string, key: CryptoKey) {
128|   const s = await getService(env.DB, caller.appUserId, id);
129|   if (!s) throw new HttpError(404, "not_found", "No encontramos ese reto o plan.");
130|   const marks = (await marksOf(env.DB, [s.id])).get(s.id) ?? [];
131|   return { serverTime: caller.now, service: await view(env.DB, s, marks, key, caller.now) };
132| }
133| 
134| export function serviceIdOf(body: unknown): string {
135|   const id = isRecord(body) ? body.serviceId : undefined;
136|   if (typeof id !== "string" || !/^[A-Za-z0-9_-]{8,64}$/.test(id)) throw new HttpError(400, "bad_request", "Falta el reto o plan.");
137|   return id;
138| }
139| 
140| /**
141|  * Reads the account's purchases from RevenueCat and applies them: new purchases get their service, refunds end
142|  * theirs. Used by /v1/plans/sync and by the RevenueCat webhook (routes/webhooks.ts), so a refund or a purchase
143|  * reaches the Central without waiting for the client to open the app. Idempotent. Throws RevenueCatError.
144|  */
145| export async function refreshPlanPurchases(env: Env, appUserId: string, rcKey: string, fetchImpl: typeof fetch, now: number): Promise<void> {
146|   const info = await fetchSubscriber(appUserId, rcKey, fetchImpl, now, revenueCatTimeoutMs(env));
147|   await recordPurchases(env.DB, appUserId, info.planPurchases, now);
148|   await recordToolPurchases(env.DB, appUserId, info.toolPurchases ?? [], now);
149|   // A plan bought with a held slot (planCapacity.ts) now counts as a service: its hold is released.
150|   if ((await ensureServices(env.DB, appUserId, now)) > 0) await releaseHold(env.DB, appUserId);
151|   await applyRefunds(env.DB, appUserId, now);
152| }
153| 
154| /**
155|  * POST /v1/plans/capacity { product, hold? } — whether a new coach plan can be bought this week (owner, 7 Dec 2026: weekly
156|  * limit, 10 by default, set in the Central). With `hold: true` and a free slot, the slot is held for 30 minutes so the client
157|  * can pay; the app never opens the store's sheet when `full` is true. Retos: never limited.
158|  */
159| export async function handlePlansCapacity(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
160|   const caller = await start(request, env, deps, "change");
161|   const body = await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large");
162|   const product = isRecord(body) ? body.product : undefined;
163|   if (typeof product !== "string" || !productInfo(product)) throw new HttpError(400, "bad_request", "Producto no válido.");
164|   const hold = isRecord(body) && body.hold === true;
165|   const cap = await checkCapacity(env.DB, caller.appUserId, product, hold, caller.now);
166|   return json({ serverTime: caller.now, ...cap });
167| }
168| 
169| /** POST /v1/plans/sync — registers new purchases and refunds, then lists the account's services. */
170| export async function handlePlansSync(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
171|   const caller = await start(request, env, deps, "sync");
172|   await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large", true);
173|   const key = await keyOrFail(env);
174|   const rcKey = secret(env.REVENUECAT_SECRET_KEY);
175|   if (!rcKey) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
176| 
177|   let purchasesChecked = true;
178|   try {
179|     await refreshPlanPurchases(env, caller.appUserId, rcKey, deps.fetchImpl ?? fetch, caller.now);
180|   } catch (err) {
181|     if (!(err instanceof RevenueCatError)) throw err;
182|     // What the server already has is still valid; new purchases and refunds wait for the next sync.
183|     console.error({ event: "plans_revenuecat_error", kind: err.kind, status: err.status ?? null });
184|     purchasesChecked = false;
185|   }
186|   await applyTime(env.DB, caller.appUserId, caller.now);
187|   // A renewal whose reused form was deleted asks for the form again (it never waits «in review» with no form).
188|   await reaskMissingRenewalForms(env.DB, caller.now, caller.appUserId);
189| 
190|   const services = await listServices(env.DB, caller.appUserId);
191|   const marks = await marksOf(env.DB, services.map((s) => s.id));
192|   return json({
193|     serverTime: caller.now,
194|     accountEpoch: await accountEpoch(env.DB, caller.appUserId),
195|     purchasesChecked,
196|     services: await Promise.all(services.map((s) => view(env.DB, s, marks.get(s.id) ?? [], key, caller.now))),
197|   });
198| }
199| 
200| /** POST /v1/plans/activate — the client chooses day 1 (today or tomorrow). */
201| export async function handlePlansActivate(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
202|   const caller = await start(request, env, deps, "change");
203|   const body = await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large");
204|   const id = serviceIdOf(body);
205|   const startDate = isRecord(body) ? body.startDate : undefined;
206|   if (typeof startDate !== "string" || !isAllowedStartDate(startDate, caller.now)) {
207|     throw new HttpError(400, "bad_start_date", "El día 1 tiene que ser hoy o mañana.");
208|   }
209|   const key = await keyOrFail(env);
210|   const s = await getService(env.DB, caller.appUserId, id);
211|   if (!s) throw new HttpError(404, "not_found", "No encontramos ese reto o plan.");
212|   // Never two plans at once (audit E9): a renewal starts once the plan it continues has ended.
213|   if (s.state === "delivered" && (await otherRunningPlan(env.DB, s))) {
214|     throw new HttpError(409, "plan_running", "Ya tienes otro plan en curso. Este empieza cuando termine el actual.", { state: s.state });
215|   }
216|   if (!(await activate(env.DB, s, startDate, caller.now))) {
217|     throw new HttpError(409, "wrong_state", "Este reto o plan no se puede empezar ahora.", { state: s.state });
218|   }
219|   return json(await oneService(env, caller, id, key));
220| }
221| 
222| /** POST /v1/plans/pause — a running plan, once, up to 14 days. */
223| export async function handlePlansPause(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
224|   const caller = await start(request, env, deps, "change");
225|   const id = serviceIdOf(await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large"));
226|   const key = await keyOrFail(env);
227|   const s = await getService(env.DB, caller.appUserId, id);
228|   if (!s) throw new HttpError(404, "not_found", "No encontramos ese reto o plan.");
229|   if (!(await pause(env.DB, s, caller.now))) {
230|     throw new HttpError(409, "cannot_pause", "Solo un plan en curso se puede pausar, y una sola vez.", { state: s.state });
231|   }
232|   return json(await oneService(env, caller, id, key));
233| }
234| 
235| /** POST /v1/plans/resume — ends the pause; the days it lasted move the last day. */
236| export async function handlePlansResume(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
237|   const caller = await start(request, env, deps, "change");
238|   const id = serviceIdOf(await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large"));
239|   const key = await keyOrFail(env);
240|   const s = await getService(env.DB, caller.appUserId, id);
241|   if (!s) throw new HttpError(404, "not_found", "No encontramos ese reto o plan.");
242|   if (!(await resume(env.DB, s, caller.now))) {
243|     throw new HttpError(409, "wrong_state", "Este plan no está pausado.", { state: s.state });
244|   }
245|   return json(await oneService(env, caller, id, key));
246| }
247| 
248| /** POST /v1/plans/events — the phone's queue of marks; each event applied once, in the server's order. */
249| export async function handlePlansEvents(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
250|   const caller = await start(request, env, deps, "events");
251|   const body = await readJsonBody(request, EVENTS_BODY_BYTES, "payload_too_large");
252|   const list = isRecord(body) ? body.events : undefined;
253|   if (!Array.isArray(list)) throw new HttpError(400, "bad_request", "Faltan los eventos.");
254|   if (list.length > MAX_EVENTS_PER_REQUEST) throw new HttpError(413, "too_many_events", "Demasiados eventos en un envío.", { max: MAX_EVENTS_PER_REQUEST });
255|   const events = [];
256|   const rejected: { id: string; reason: string }[] = [];
257|   for (const raw of list) {
258|     const e = parseEvent(raw);
259|     if (e) events.push(e);
260|     else if (isRecord(raw) && typeof raw.id === "string" && raw.id.length <= 64) rejected.push({ id: raw.id, reason: "bad_event" });
261|   }
262|   const result = await applyEvents(env.DB, caller.appUserId, events, caller.now);
263|   return json({ serverTime: caller.now, accepted: result.accepted, rejected: [...rejected, ...result.rejected] });
264| }
265| 
266| /** POST /v1/plans/delete — «Borrar mis datos del plan». */
267| export async function handlePlansDelete(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
268|   const caller = await start(request, env, deps, "change");
269|   const id = serviceIdOf(await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large"));
270|   const s = await getService(env.DB, caller.appUserId, id);
271|   if (!s) throw new HttpError(404, "not_found", "No encontramos ese reto o plan.");
272|   const epoch = s.state === "deleted" ? s.epoch : await deleteServiceData(env.DB, s, caller.now);
273|   // The health form goes too (migration 0018), in its own statement; it runs even when the service was already
274|   // deleted, so a retry after a failure finishes the job. A failure is said, so the phone asks again.
275|   try {
276|     await deleteServiceIntake(env.DB, s.id);
277|   } catch {
278|     console.error({ event: "plan_intake_delete_failed" });
279|     throw new HttpError(503, "delete_failed", "No pudimos borrar todo. Inténtalo de nuevo.");
280|   }
281|   // A renewal that was reusing this form now needs a new one: the app asks for it (the next sync repeats this if it fails).
282|   await reaskMissingRenewalForms(env.DB, caller.now, caller.appUserId).catch(() => undefined);
283|   return json({ ok: true, epoch });
284| }
```

### FILE: server/src/routes/products.ts (commit c553f6b3)
```ts
  1| /**
  2|  * GET /v1/products/:code — a branded product by barcode, from the products database (binding
  3|  * PRODUCTS, a separate D1 database loaded with `npm run products:build`).
  4|  *
  5|  * Public and without a session: it only reads public data (USDA Branded Foods and a filtered copy
  6|  * of Open Food Facts) and stores nothing. When the product isn't here (404) or the database isn't
  7|  * set up (503) the app asks Open Food Facts itself, as before.
  8|  */
  9| import { type Env, perIpHourlyLimit } from "../env";
 10| import { barcodeKeys } from "../lib/barcode";
 11| import { hourBucket } from "../lib/dates";
 12| import { errorResponse, json, limiterIp, rateLimited } from "../lib/http";
 13| import { reserveAttempt } from "../lib/usage";
 14| 
 15| type Row = {
 16|   source: "usda" | "off";
 17|   gtin: string;
 18|   name: string;
 19|   brand: string | null;
 20|   kcal: number;
 21|   protein: number;
 22|   carbs: number;
 23|   fat: number;
 24|   fiber: number | null;
 25|   sugar: number | null;
 26|   sodium: number | null;
 27|   serving_label: string | null;
 28|   serving_grams: number | null;
 29|   ref: string;
 30| };
 31| 
 32| const FIELDS = "gtin, name, brand, kcal, protein, carbs, fat, fiber, sugar, sodium, serving_label, serving_grams, ref";
 33| 
 34| /**
 35|  * Lookups per IP per clock hour (PRODUCT_LOOKUPS_PER_IP_PER_HOUR overrides it). The route is public and reads a D1
 36|  * database, so it is counted (audit of 7 December 2026); high because a carrier's shared IP (CGNAT) carries many
 37|  * people and a person scanning a shopping cart makes dozens of lookups. Phones cache each answer for a day.
 38|  */
 39| export const PRODUCT_LOOKUPS_PER_IP_PER_HOUR = 600;
 40| 
 41| /** The data doesn't change between loads, so phones may keep an answer for a day (a miss for an hour). */
 42| const FOUND_CACHE = "public, max-age=86400";
 43| const MISSING_CACHE = "public, max-age=3600";
 44| 
 45| const notFound = () => {
 46|   const res = errorResponse(404, "product_not_found", "Producto no encontrado.");
 47|   res.headers.set("Cache-Control", MISSING_CACHE);
 48|   return res;
 49| };
 50| 
 51| const withoutNull = <T extends Record<string, unknown>>(o: T) =>
 52|   Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null)) as Partial<T>;
 53| 
 54| export async function handleProduct(request: Request, env: Env, code: string, now: number = Date.now()): Promise<Response> {
 55|   if (!/^\d{8,14}$/.test(code)) return errorResponse(400, "invalid_barcode", "Código de barras no válido.");
 56|   if (!env.PRODUCTS) return errorResponse(503, "products_unavailable", "La búsqueda de productos no está activada.");
 57|   // Only requests that would read the products database are counted (the counters live in the main database).
 58|   const limit = perIpHourlyLimit(env.PRODUCT_LOOKUPS_PER_IP_PER_HOUR, PRODUCT_LOOKUPS_PER_IP_PER_HOUR);
 59|   if ((await reserveAttempt(env.DB, `products:${limiterIp(request)}`, hourBucket(now), limit)) === null) throw rateLimited("products_ip");
 60|   // Wrong check digit, or a store/coupon code that names a different product in each shop.
 61|   const keys = barcodeKeys(code);
 62|   if (keys.length === 0) return notFound();
 63| 
 64|   const [first, second = first] = keys as [string, string?];
 65|   const { results } = await env.PRODUCTS.prepare(
 66|     `SELECT 'usda' AS source, ${FIELDS} FROM usda_products WHERE gtin IN (?1, ?2)
 67|      UNION ALL
 68|      SELECT 'off' AS source, ${FIELDS} FROM off_products WHERE gtin IN (?1, ?2)`,
 69|   )
 70|     .bind(first, second)
 71|     .all<Row>();
 72|   // The code as scanned before its UPC-E reading; the manufacturer's label (USDA) before Open Food Facts.
 73|   const rank = (r: Row) => keys.indexOf(r.gtin) * 2 + (r.source === "usda" ? 0 : 1);
 74|   const row = [...results].sort((a, b) => rank(a) - rank(b))[0];
 75|   if (!row) return notFound();
 76| 
 77|   return json(
 78|     {
 79|       product: {
 80|         code,
 81|         name: row.name,
 82|         ...(row.brand ? { brand: row.brand } : {}),
 83|         per100g: withoutNull({
 84|           kcal: row.kcal,
 85|           protein: row.protein,
 86|           carbs: row.carbs,
 87|           fat: row.fat,
 88|           fiber: row.fiber,
 89|           sugar: row.sugar,
 90|           sodium: row.sodium,
 91|         }),
 92|         serving: row.serving_grams ? { label: row.serving_label, grams: row.serving_grams } : null,
 93|         source: row.source,
 94|         ref: row.ref,
 95|       },
 96|     },
 97|     200,
 98|     { "Cache-Control": FOUND_CACHE },
 99|   );
100| }
```

### FILE: server/src/routes/session.ts (commit 9770723f)
```ts
  1| /**
  2|  * POST /v1/session — the app proves it holds the private key behind its app user id.
  3|  *
  4|  * Body: `{ appUserId, publicKey, timestamp, signature }` (publicKey: base64url of 32 bytes; timestamp:
  5|  * epoch ms; signature: base64url of 64 bytes, Ed25519 over the UTF-8 message
  6|  * "come-feliz/session/v1\n<appUserId>\n<timestamp>"). Response: `{ token, expiresAt }`.
  7|  *
  8|  * `appUserId` is the device's own id ("cf_" + base64url(SHA-256(publicKey))) or, for a device linked
  9|  * to an account (POST /v1/account/link), that account's app user id; the latter token carries `dev`.
 10|  *
 11|  * Order (cheap checks first; D1 is written only after the signature verifies, except the limiter):
 12|  *   TOKEN_SECRET → body → shape (400) → timestamp within ±5 min → signature → limit: a device seen in
 13|  *   the last day counts against its own hourly limit; a new device or a bad signature against the
 14|  *   IP's (so phones behind a shared carrier IP only share it for new installs) → bad signature (401)
 15|  *   → id is the key's own id, or the key is registered in that id's account (else key_mismatch)
 16|  *   → timestamp strictly greater than the last accepted one for this key (atomic) → token.
 17|  */
 18| import type { Env } from "../env";
 19| import { perIpHourlyLimit, usableTokenSecret } from "../env";
 20| import { base64UrlToBytes, bytesToBase64Url } from "../lib/base64url";
 21| import { hourBucket } from "../lib/dates";
 22| import { HttpError, isRecord, json, limiterIp, limiterNetwork, rateLimited, readJsonBody, reserveAll } from "../lib/http";
 23| import { accountOfAppUserId, deviceMayUse, derivedAppUserIds, standaloneAppUserId, touchDevice } from "../lib/accounts";
 24| import {
 25|   acceptTimestamp,
 26|   APP_USER_ID_RE,
 27|   keyHashOf,
 28|   lastAcceptedTimestamp,
 29|   MAX_CLOCK_SKEW_MS,
 30|   SESSION_TTL_MS,
 31|   sessionMessage,
 32|   SESSIONS_PER_DEVICE_PER_HOUR,
 33|   SESSIONS_PER_IP_PER_HOUR,
 34|   verifyEd25519,
 35| } from "../lib/session";
 36| import { signSessionToken } from "../lib/token";
 37| import { reserveAttempt } from "../lib/usage";
 38| 
 39| /** New phones per IPv6 /48 per hour, and in total per hour (M-1). High enough for a launch day. */
 40| export const SESSIONS_PER_NETWORK_PER_HOUR = 1000;
 41| export const NEW_SESSIONS_PER_HOUR = 3000;
 42| 
 43| const MAX_BODY_BYTES = 2 * 1024;
 44| 
 45| export interface SessionDeps {
 46|   now?: () => number;
 47| }
 48| 
 49| /** Canonical base64url of exactly `length` bytes, or null. */
 50| function fixedBytes(value: unknown, length: number): Uint8Array<ArrayBuffer> | null {
 51|   if (typeof value !== "string") return null;
 52|   const bytes = base64UrlToBytes(value);
 53|   return bytes && bytes.length === length && bytesToBase64Url(bytes) === value ? bytes : null;
 54| }
 55| 
 56| const invalid = (reason: string, extra: Record<string, unknown> = {}) =>
 57|   new HttpError(401, "session_invalid", "No se pudo verificar este dispositivo.", { reason, ...extra });
 58| 
 59| export async function handleSession(request: Request, env: Env, deps: SessionDeps = {}): Promise<Response> {
 60|   const now = (deps.now ?? Date.now)();
 61|   const tokenSecret = usableTokenSecret(env.TOKEN_SECRET);
 62|   if (!tokenSecret) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
 63| 
 64|   const body = await readJsonBody(request, MAX_BODY_BYTES);
 65|   const appUserId = isRecord(body) && typeof body.appUserId === "string" ? body.appUserId : "";
 66|   const publicKey = isRecord(body) ? fixedBytes(body.publicKey, 32) : null;
 67|   const signature = isRecord(body) ? fixedBytes(body.signature, 64) : null;
 68|   const timestamp = isRecord(body) ? body.timestamp : undefined;
 69|   if (!APP_USER_ID_RE.test(appUserId) || !publicKey || !signature || !Number.isSafeInteger(timestamp) || (timestamp as number) <= 0) {
 70|     throw new HttpError(400, "bad_request", "Datos de sesión no válidos.");
 71|   }
 72|   const ts = timestamp as number;
 73|   const keyHash = await keyHashOf(publicKey);
 74|   const ownId = `cf_${keyHash}`;
 75| 
 76|   // serverTime lets a device with a wrong clock correct its offset and try again.
 77|   if (Math.abs(now - ts) > MAX_CLOCK_SKEW_MS) throw invalid("timestamp", { serverTime: now });
 78|   const signed = await verifyEd25519(publicKey, sessionMessage(appUserId, ts), signature);
 79|   // Known device (a session accepted in the last day): its own limit. Otherwise the IP's.
 80|   const known = signed && (await lastAcceptedTimestamp(env.DB, ownId)) > 0;
 81|   const hour = hourBucket(now);
 82|   if (known) {
 83|     const limit = perIpHourlyLimit(env.SESSIONS_PER_DEVICE_PER_HOUR, SESSIONS_PER_DEVICE_PER_HOUR);
 84|     if ((await reserveAttempt(env.DB, `session-device:${keyHash}`, hour, limit)) === null) throw rateLimited("session_device");
 85|   } else {
 86|     // A new phone: its IP (or IPv6 /64), its IPv6 /48 and the total of new phones this hour (M-1).
 87|     const network = limiterNetwork(request);
 88|     await reserveAll((key, limit) => reserveAttempt(env.DB, key, hour, limit), [
 89|       { name: "session_ip", key: `session:${limiterIp(request)}`, limit: perIpHourlyLimit(env.SESSIONS_PER_IP_PER_HOUR, SESSIONS_PER_IP_PER_HOUR) },
 90|       { name: "session_network", key: network && `session-net:${network}`, limit: perIpHourlyLimit(env.SESSIONS_PER_NETWORK_PER_HOUR, SESSIONS_PER_NETWORK_PER_HOUR) },
 91|       { name: "session_total", key: "session-total", limit: perIpHourlyLimit(env.NEW_SESSIONS_PER_HOUR, NEW_SESSIONS_PER_HOUR) },
 92|     ]);
 93|   }
 94|   if (!signed) throw invalid("signature");
 95|   // An account's id only for its registered devices (registered with a verified identity token);
 96|   // otherwise one of the device's own ids. A device removed from an account it founded is told which
 97|   // id to use from now on (appUserId), with nothing of the account.
 98|   if (!(await deviceMayUse(env.DB, appUserId, keyHash))) {
 99|     if ((await derivedAppUserIds(keyHash)).includes(appUserId)) {
100|       throw invalid("device_revoked", { appUserId: await standaloneAppUserId(env.DB, keyHash) });
101|     }
102|     throw invalid("key_mismatch");
103|   }
104|   const linked = (await accountOfAppUserId(env.DB, appUserId)) !== null;
105|   // lastTimestamp lets a device whose clock went back (after an earlier session) sign a newer one.
106|   // Only the key holder gets here: the signature was already verified.
107|   if (!(await acceptTimestamp(env.DB, ownId, ts, now))) {
108|     throw invalid("replay", { lastTimestamp: await lastAcceptedTimestamp(env.DB, ownId) });
109|   }
110|   if (linked) await touchDevice(env.DB, keyHash, now);
111| 
112|   const exp = now + SESSION_TTL_MS;
113|   // Every token names its device, so each request can check that the device still may use the id.
114|   const payload = { typ: "session" as const, sub: appUserId, dev: keyHash, iat: now, exp };
115|   const token = await signSessionToken(payload, tokenSecret);
116|   return json({ token, expiresAt: new Date(exp).toISOString() });
117| }
```

### FILE: server/src/routes/webhooks.ts (commit d0a078fd)
```ts
 1| /**
 2|  * POST /v1/webhooks/revenuecat — RevenueCat webhook (RevenueCat → Project settings → Integrations →
 3|  * Webhooks). Setup: server/README.md.
 4|  *
 5|  *   - Authorization: RevenueCat sends the configured "Authorization header value" as is; it must be
 6|  *     `Bearer <REVENUECAT_WEBHOOK_SECRET>` (compared in constant time) → otherwise 401 unauthorized.
 7|  *     Secret not configured → 503 not_configured.
 8|  *   - Body: JSON `{ "event": { "id", "type", "app_user_id", "original_app_user_id", "aliases",
 9|  *     "transferred_from", "transferred_to", ... } }`, at most 128 KiB (413) → otherwise 400 bad_request.
10|  *   - Any event type (INITIAL_PURCHASE, NON_RENEWING_PURCHASE, RENEWAL, CANCELLATION — refunds included —,
11|  *     EXPIRATION, TRANSFER, TEST, …) drops the cached RevenueCat lookups of every id in the event, so the
12|  *     next request reads RevenueCat again (and a refunded purchase stops counting). Credits are never
13|  *     changed here.
14|  *   - «Retos y planes» (audit point 47): with PLANS_ENABLED and REVENUECAT_SECRET_KEY, each id of the event
15|  *     that is a linked account (at most WEBHOOK_PLAN_ACCOUNTS) is read again from RevenueCat and its plan
16|  *     purchases applied at once, as /v1/plans/sync does (routes/plans.ts, refreshPlanPurchases): a refund
17|  *     ends its service and a new purchase gets one without waiting for the client to open the app. The
18|  *     server still never believes the event's body: only RevenueCat's own answer counts. If RevenueCat
19|  *     can't be read, the answer is 503 so RevenueCat delivers the event again; the repeat (a duplicate)
20|  *     runs this step again, which is idempotent. Otherwise nothing calls RevenueCat here.
21|  *   - Idempotent by event id (table revenuecat_events): a repeated delivery answers 200 with
22|  *     `duplicate: true` and changes nothing else.
23|  * Logs the event type only (never ids).
24|  */
25| import type { Env } from "../env";
26| import { plansEnabled, secret } from "../env";
27| import { timingSafeEqualStrings } from "../lib/crypto";
28| import { HttpError, isRecord, json, readJsonBody } from "../lib/http";
29| import { isAccount } from "../lib/planStore";
30| import { eventUserIds, RevenueCatError, recordWebhookEvent } from "../lib/revenuecat";
31| import { refreshPlanPurchases } from "./plans";
32| 
33| export const WEBHOOK_MAX_BODY_BYTES = 128 * 1024;
34| /** At most this many linked accounts of one event are read again from RevenueCat. */
35| export const WEBHOOK_PLAN_ACCOUNTS = 3;
36| 
37| export interface WebhookDeps {
38|   now?: () => number;
39|   fetchImpl?: typeof fetch;
40| }
41| 
42| /** Applies the plan purchases and refunds of the event's linked accounts. Returns how many were refreshed. */
43| async function refreshPlans(env: Env, ids: readonly string[], now: number, fetchImpl: typeof fetch): Promise<number> {
44|   const rcKey = secret(env.REVENUECAT_SECRET_KEY);
45|   if (!plansEnabled(env) || !rcKey) return 0;
46|   const accounts: string[] = [];
47|   for (const id of ids) {
48|     if (accounts.length >= WEBHOOK_PLAN_ACCOUNTS) break;
49|     // Only a linked account can own a plan purchase: an alias or an anonymous id is never given one.
50|     if (await isAccount(env.DB, id)) accounts.push(id);
51|   }
52|   for (const id of accounts) await refreshPlanPurchases(env, id, rcKey, fetchImpl, now);
53|   return accounts.length;
54| }
55| 
56| export async function handleRevenueCatWebhook(request: Request, env: Env, deps: WebhookDeps = {}): Promise<Response> {
57|   const now = (deps.now ?? Date.now)();
58|   const expected = secret(env.REVENUECAT_WEBHOOK_SECRET)?.trim();
59|   if (!expected) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
60| 
61|   const header = request.headers.get("Authorization")?.trim() ?? "";
62|   const given = /^Bearer[ \t]+(.+)$/i.exec(header)?.[1]?.trim() ?? "";
63|   // Both sides are hashed before comparing, so neither the content nor the length leaks.
64|   if (!(await timingSafeEqualStrings(given, expected))) {
65|     throw new HttpError(401, "unauthorized", "No autorizado.");
66|   }
67| 
68|   const body = await readJsonBody(request, WEBHOOK_MAX_BODY_BYTES);
69|   const event = isRecord(body) && isRecord(body.event) ? body.event : null;
70|   const eventId = typeof event?.id === "string" ? event.id.trim() : "";
71|   if (!event || eventId === "" || eventId.length > 200) throw new HttpError(400, "bad_request", "Evento no válido.");
72| 
73|   const ids = eventUserIds(event);
74|   const { duplicate, invalidated } = await recordWebhookEvent(env.DB, eventId, ids, now);
75|   const type = typeof event.type === "string" && /^[A-Z_]{1,64}$/.test(event.type) ? event.type : "unknown";
76|   let plans = 0;
77|   try {
78|     plans = await refreshPlans(env, ids, now, deps.fetchImpl ?? fetch);
79|   } catch (err) {
80|     if (!(err instanceof RevenueCatError)) throw err;
81|     console.error({ event: "revenuecat_webhook_plans_error", type, kind: err.kind, status: err.status ?? null });
82|     throw new HttpError(503, "revenuecat_unavailable", "No se pudo leer la compra. RevenueCat volverá a enviar el evento.");
83|   }
84|   console.log({ event: "revenuecat_webhook", type, duplicate, invalidated, plans });
85|   return json({ ok: true, duplicate });
86| }
```

### FILE: server/tsconfig.json (commit 9770723f)
```json
 1| {
 2|   "compilerOptions": {
 3|     "target": "ES2022",
 4|     "module": "ESNext",
 5|     "moduleResolution": "Bundler",
 6|     "lib": ["ES2023"],
 7|     "types": ["@cloudflare/workers-types"],
 8|     "strict": true,
 9|     "noUncheckedIndexedAccess": true,
10|     "noImplicitOverride": true,
11|     "isolatedModules": true,
12|     "verbatimModuleSyntax": true,
13|     "resolveJsonModule": true,
14|     "skipLibCheck": true,
15|     "noEmit": true
16|   },
17|   "include": ["src/**/*.ts", "test/**/*.ts", "vitest.config.ts"]
18| }
```

### FILE: server/vitest.config.ts (commit 9770723f)
```ts
1| import { defineConfig } from "vitest/config";
2| 
3| export default defineConfig({
4|   test: {
5|     include: ["test/**/*.test.ts"],
6|     environment: "node",
7|   },
8| });
```

### FILE: server/wrangler.jsonc (commit 9770723f)
```jsonc
  1| {
  2|   "$schema": "node_modules/wrangler/config-schema.json",
  3|   "name": "come-feliz-server",
  4|   "main": "src/index.ts",
  5|   "compatibility_date": "2026-09-25",
  6|   // No hace falta "nodejs_compat": el SDK de Anthropic usa solo APIs web estándar
  7|   // (fetch), comprobado en el runtime local de Workers.
  8|   "observability": { "enabled": true },
  9| 
 10|   // Tareas programadas (hora UTC):
 11|   //   "17 8 * * *"   limpieza diaria de datos viejos + reconciliación;
 12|   //   "*/10 * * * *" reconciliación de análisis de fotos: cierra intentos atascados y devuelve
 13|   //                  créditos/cupos pendientes (src/lib/maintenance.ts). No cambies este texto sin
 14|   //                  cambiar RECONCILE_CRON en ese archivo.
 15|   "triggers": { "crons": ["17 8 * * *", "*/10 * * * *"] },
 16| 
 17|   "d1_databases": [
 18|     {
 19|       "binding": "DB",
 20|       "database_name": "come-feliz",
 21|       // Base creada el 5 de octubre de 2026 en la cuenta de Marcos, región ENAM (este de Norteamérica),
 22|       // con las migraciones 0001 a 0013 aplicadas. En otra cuenta, pon aquí el "database_id" que muestra
 23|       // `npx wrangler d1 create come-feliz` (ver README.md).
 24|       "database_id": "d9d9d303-c88f-4402-ba2f-ae7c7eecaf4f",
 25|       "migrations_dir": "migrations"
 26|     }
 27|     // Productos de marca por código de barras (opcional, base aparte; ver server/README.md,
 28|     // «Productos de marca»). Mientras siga comentado, /v1/products responde 503 y la app pregunta
 29|     // directamente a Open Food Facts, como antes. Para activarlo, quita las // de este bloque:
 30|     // ,{
 31|     //   "binding": "PRODUCTS",
 32|     //   "database_name": "come-feliz-productos",
 33|     //   "database_id": "00000000-0000-0000-0000-000000000000",
 34|     //   "migrations_dir": "migrations-products"
 35|     // }
 36|   ],
 37| 
 38|   // Variables públicas (no secretas). Los secretos se guardan con
 39|   // `npx wrangler secret put NOMBRE`: ANTHROPIC_API_KEY, REVENUECAT_SECRET_KEY y TOKEN_SECRET
 40|   // (firma las sesiones de la app; sin él no funcionan las fotos con IA ni /v1/credits), y
 41|   // REVENUECAT_WEBHOOK_SECRET (webhook de RevenueCat; sin él /v1/webhooks/revenuecat responde 503).
 42|   // ADMIN_PASSWORD (contraseña del panel) solo hace falta si COACH_MESSAGES_ENABLED o
 43|   // COACH_CODES_ENABLED = "true". EXPO_ACCESS_TOKEN es opcional: solo si en Expo activas
 44|   // «Enhanced push security» para las notificaciones.
 45|   "vars": {
 46|     "CLAUDE_MODEL": "claude-opus-5-5",
 47|     "CLAUDE_EFFORT": "medium",
 48|     // Máximo de tokens de salida por foto (incluye lo que "piensa" el modelo). Entre 1000 y 16000.
 49|     "CLAUDE_MAX_TOKENS": "2000",
 50|     // Tiempo máximo de la llamada a Claude en milisegundos (entre 5000 y 120000). Objetivo del
 51|     // propietario: 15000, pendiente del benchmark del modelo.
 52|     "CLAUDE_TIMEOUT_MS": "30000",
 53|     // Tiempo máximo para RevenueCat por petición en milisegundos (cada llamada y el total).
 54|     "RC_TIMEOUT_MS": "8000",
 55|     // Tope anti-abuso de fotos con IA por usuario y día (las fotos se pagan con créditos).
 56|     "DAILY_PHOTO_LIMIT": "30",
 57|     // Tope diario de fotos con IA para TODO el servicio (todos los usuarios). "0" = sin tope.
 58|     "GLOBAL_DAILY_PHOTO_LIMIT": "300",
 59|     // Compras de prueba (sandbox: TestFlight, revisión de Apple, cuentas de prueba de Google): su propio
 60|     // tope diario, que nunca gasta el de producción ("0" = apagadas), y el tope por probador.
 61|     "SANDBOX_DAILY_PHOTO_LIMIT": "30",
 62|     "SANDBOX_USER_DAILY_PHOTO_LIMIT": "10",
 63|     // Por usuario y día: fotos que fallaron después de llamar a Claude (Anthropic pudo cobrarlas).
 64|     // Se le devuelve el crédito, pero al llegar a este número no puede intentar más hasta mañana.
 65|     "FAILED_PHOTOS_PER_USER_PER_DAY": "5",
 66|     // Fotos de un mismo usuario analizándose a la vez.
 67|     "PARALLEL_PHOTOS_PER_USER": "2",
 68|     // Créditos de fotos con IA:
 69|     //   incluidos con Plus o Coach (compra única) · por cada paquete comefeliz_fotos_100
 70|     //   · por cada mes de Coach comefeliz_coach_1m (y los días de Coach que da cada mes).
 71|     "PLUS_INCLUDED_PHOTOS": "150",
 72|     "PACK_PHOTOS": "100",
 73|     "COACH_MONTH_PHOTOS": "60",
 74|     "COACH_MONTH_DAYS": "30",
 75|     // Códigos propios MF-XXXX y panel /admin (sustituidos por códigos oficiales de Apple/Google).
 76|     // "true" los vuelve a activar.
 77|     "COACH_CODES_ENABLED": "false",
 78|     // Mensajes del coach: panel /panel para escribir mensajes cortos (a todos o solo a los clientes del
 79|     // plan Coach), que la app muestra al abrirse y que también pueden salir como notificación.
 80|     // "true" lo activa (necesita la migración 0010 y ADMIN_PASSWORD).
 81|     "COACH_MESSAGES_ENABLED": "false",
 82|     "WHATSAPP_NUMBER": "18296101655",
 83|     // Email for refunds of challenges and plans, shown in the terms. Empty: the terms say it is not published yet.
 84|     "CONTACT_EMAIL": "marcos.feliz@gmail.com",
 85|     // «Retos y planes» phase B (docs/FASE_B.md): /v1/plans/*. Off until the products exist in the stores, the
 86|     // signing key is set (secret PLANS_SIGNING_KEY) and the app with its public key is out.
 87|     "PLANS_ENABLED": "false",
 88|     "CHAT_ENABLED": "false",
 89|     "COACH_APP_PUBLIC_KEY": "",
 90|     "COACH_BOX_KEY": "",
 91|     "APP_NAME": "Come Feliz",
 92|     "COACH_NAME": "Marcos Feliz",
 93|     // Vincular compras con Apple / Google (opcional para el usuario). Vacío = ese botón responde 503.
 94|     // APPLE_BUNDLE_ID: bundle id de la app iOS (separa varios con comas, p. ej. el de la build de desarrollo).
 95|     // GOOGLE_CLIENT_IDS: IDs de cliente OAuth aceptados, separados por comas: el de tipo «Web»
 96|     //   (el que la app pasa como webClientId) y el de tipo «iOS» (docs/PUBLICAR.md).
 97|     "APPLE_BUNDLE_ID": "com.marcosfeliz.comefeliz",
 98|     "GOOGLE_CLIENT_IDS": "",
 99|     // Límites por hora de reloj (UTC) contra abusos (docs/AUDITORIA.md, «Límites por IP»). Las operadoras
100|     // móviles comparten una misma IP entre muchos clientes (CGNAT), así que son altos; súbelos si en los
101|     // registros aparecen 429 legítimos. Sesiones: por IP solo cuentan los teléfonos nuevos (y las firmas
102|     // inválidas); cada teléfono ya conocido tiene su propio tope.
103|     "SESSIONS_PER_IP_PER_HOUR": "300",
104|     "SESSIONS_PER_DEVICE_PER_HOUR": "30",
105|     "RC_LOOKUPS_PER_IP_PER_HOUR": "300",
106|     "ACCOUNT_REQUESTS_PER_IP_PER_HOUR": "60"
107|   }
108| }
```

### LISTA: migraciones del servidor (server/migrations)
- server/migrations/0001_init.sql (1603 bytes)
- server/migrations/0002_hardening.sql (1177 bytes)
- server/migrations/0003_credits.sql (997 bytes)
- server/migrations/0004_credit_pools.sql (1368 bytes)
- server/migrations/0005_sessions.sql (862 bytes)
- server/migrations/0006_attempts.sql (4756 bytes)
- server/migrations/0007_accounts.sql (2240 bytes)
- server/migrations/0008_request_hash.sql (348 bytes)
- server/migrations/0009_budgets.sql (1576 bytes)
- server/migrations/0010_coach_messages.sql (2233 bytes)
- server/migrations/0011_device_revocations.sql (1036 bytes)
- server/migrations/0012_entitlement_invalidations.sql (513 bytes)
- server/migrations/0013_plans.sql (3222 bytes)
- server/migrations/0014_ai_reports.sql (1204 bytes)
- server/migrations/0015_chat.sql (1667 bytes)
- server/migrations/0016_coach_plans.sql (704 bytes)
- server/migrations/0017_content.sql (540 bytes)
- server/migrations/0018_plan_intakes.sql (1778 bytes) — completa en este paquete
- server/migrations/0019_chat_pdf.sql (1757 bytes) — completa en este paquete
- server/migrations/0020_plan_pdf_two_coaches.sql (916 bytes) — completa en este paquete
- server/migrations/0021_plan_versions.sql (1185 bytes) — completa en este paquete
- server/migrations/0022_checkin_photos.sql (716 bytes) — completa en este paquete
- server/migrations/0023_services_catalog.sql (3013 bytes) — completa en este paquete

## Pruebas existentes (solo nombres, sin contenido)
- server/test/account-delete-atomic.test.ts
- server/test/ai-report.test.ts
- server/test/analyze.test.ts
- server/test/assistant.test.ts
- server/test/attempts.test.ts
- server/test/audit-2026-10-03.test.ts
- server/test/audit-gemini.test.ts
- server/test/bench/anthropic.test.ts
- server/test/bench/cli.test.ts
- server/test/bench/dataset.test.ts
- server/test/bench/gemini.test.ts
- server/test/bench/helpers.ts
- server/test/bench/matching.test.ts
- server/test/bench/scoring.test.ts
- server/test/budgets.test.ts
- server/test/chat-e2e.test.ts
- server/test/chat-pdf.test.ts
- server/test/checkin-photos.test.ts
- server/test/client-care.test.ts
- server/test/coach-assistant.test.ts
- server/test/coach-keys.test.ts
- server/test/coach-messages.test.ts
- server/test/cobro.test.ts
- server/test/codes.test.ts
- server/test/content.test.ts
- server/test/delete-account-page.test.ts
- server/test/idempotency.test.ts
- server/test/injection.test.ts
- server/test/legacy.test.ts
- server/test/limiter.test.ts
- server/test/limits-network.test.ts
- server/test/maintenance.test.ts
- server/test/oidc.test.ts
- server/test/plan-intake.test.ts
- server/test/plan-pdf-two-coaches.test.ts
- server/test/plan-versions.test.ts
- server/test/products-build.test.ts
- server/test/push.test.ts
- server/test/quota.test.ts
- server/test/refunds-terms.test.ts
- server/test/revenuecat-timeouts.test.ts
- server/test/revenuecat.test.ts
- server/test/sanitize.test.ts
- server/test/stress-server-plans.test.ts
- server/test/stress-server.test.ts
- server/test/todo-plans.test.ts
- server/test/token.test.ts
- server/test/validation.test.ts
- server/test/webhook.test.ts

