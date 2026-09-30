/**
 * GET /admin — self-contained admin panel (Spanish, mobile first). All user data is rendered with
 * textContent; the page never builds HTML from data.
 */
import type { Env } from "../env";
import { appName } from "../env";
import { escapeHtml } from "../lib/http";
import { BASE_CSS } from "./layout";

const ADMIN_CSS = `
.wrap { max-width: 640px; }
label { display: block; font-weight: 600; font-size: 14px; margin: 14px 0 6px; }
input, select {
  width: 100%; font: inherit; padding: 12px 14px; border-radius: 12px;
  border: 1px solid var(--border); background: var(--bg); color: var(--text);
}
input:focus, select:focus, button:focus-visible, a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.button.full { width: 100%; margin-top: 18px; }
.button:disabled { opacity: .6; cursor: default; }
.button.whatsapp { background: #1FA855; }
.button.whatsapp:hover { background: #178F47; }
h1 { font-size: 24px; }
h2 { margin: 0 0 4px; }
.result { margin-top: 16px; text-align: center; border: 2px solid var(--accent); }
.big-code {
  font: 700 30px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 2px; margin: 10px 0; color: var(--accent); overflow-wrap: anywhere;
}
.actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 12px; }
.list-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 32px; }
.list-header h2 { margin: 0; }
#search { margin: 10px 0 12px; }
.item { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 14px 16px; margin-bottom: 10px; }
.item-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.name { font-size: 17px; overflow-wrap: anywhere; }
.code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 15px; margin-top: 2px; }
.meta { font-size: 14px; color: var(--muted); }
.note { font-size: 14px; color: var(--muted); font-style: italic; margin-top: 4px; overflow-wrap: anywhere; }
.badge { font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px; white-space: nowrap; }
.badge.ok { background: var(--ok-soft); color: var(--ok); }
.badge.warn { background: var(--warn-soft); color: var(--warn); }
.badge.bad { background: var(--bad-soft); color: var(--bad); }
.item-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.chip {
  font: inherit; font-size: 14px; font-weight: 600; padding: 8px 12px; border-radius: 10px;
  border: 1px solid var(--border); background: var(--bg); color: var(--text); cursor: pointer; text-decoration: none;
}
.chip:hover { border-color: var(--accent); }
.chip.danger { color: var(--bad); }
.chip:disabled { opacity: .5; cursor: default; }
.error { color: var(--bad); font-size: 14px; margin: 10px 0 0; }
.link-btn { background: none; border: 0; color: var(--accent); font: inherit; font-weight: 600; cursor: pointer; padding: 6px 0; }
#toast {
  position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%);
  background: var(--text); color: var(--bg); padding: 12px 18px; border-radius: 12px;
  font-size: 15px; box-shadow: 0 6px 24px rgba(0,0,0,.25); max-width: calc(100% - 32px); z-index: 10;
}
.offscreen { position: fixed; left: -9999px; top: 0; }
[hidden] { display: none !important; }
`;

const ADMIN_JS = `
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var config = {};
  try { config = JSON.parse($("config").textContent || "{}"); } catch (e) {}
  var APP = config.appName || "Come Feliz";
  var KEY = "cf_admin_password";
  var memoryPassword = "";
  var codes = [];
  var toastTimer = null;

  function getPassword() {
    try { return sessionStorage.getItem(KEY) || memoryPassword; } catch (e) { return memoryPassword; }
  }
  function setPassword(value) {
    memoryPassword = value || "";
    try {
      if (value) sessionStorage.setItem(KEY, value); else sessionStorage.removeItem(KEY);
    } catch (e) {}
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function toast(message) {
    var t = $("toast");
    t.textContent = message;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
  }

  function AuthError() {}

  async function api(path, options) {
    options = options || {};
    var headers = { "Authorization": "Bearer " + getPassword() };
    var init = { method: options.method || "GET", headers: headers, cache: "no-store" };
    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(options.body);
    }
    var res;
    try {
      res = await fetch("/admin/api" + path, init);
    } catch (e) {
      throw new Error("Sin conexión. Revisa tu internet e inténtalo de nuevo.");
    }
    var data = null;
    try { data = await res.json(); } catch (e) {}
    if (res.status === 401) {
      logout();
      showLoginError((data && data.message) || "Contraseña incorrecta.");
      throw new AuthError();
    }
    if (!res.ok) throw new Error((data && data.message) || ("Error del servidor (" + res.status + ")."));
    return data;
  }

  function handleError(e) {
    if (e instanceof AuthError) return;
    toast(e && e.message ? e.message : "Algo salió mal.");
  }

  function showLoginError(message) {
    var p = $("login-error");
    p.textContent = message;
    p.hidden = false;
  }

  function showLogin() {
    $("login-view").hidden = false;
    $("main-view").hidden = true;
    $("logout").hidden = true;
    $("password").focus();
  }

  function showMain() {
    $("login-view").hidden = true;
    $("main-view").hidden = false;
    $("logout").hidden = false;
  }

  function logout() {
    setPassword("");
    codes = [];
    renderList();
    $("result").hidden = true;
    showLogin();
  }

  function whatsappLink(c) {
    var message = "¡Hola " + c.clientName + "! 🎉 Tu código de " + APP + " es " + c.code +
      ". Es válido hasta el " + c.expiresOn + ". Abre la app → pestaña Coach → «Tengo un código» y escríbelo.";
    return "https://wa.me/?text=" + encodeURIComponent(message);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.className = "offscreen";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e2) {}
      document.body.removeChild(area);
      return ok;
    }
  }

  var lastCreated = null;

  function showResult(c) {
    lastCreated = c;
    $("result-name").textContent = c.clientName;
    $("result-code").textContent = c.code;
    $("result-date").textContent = c.expiresOn;
    $("wa-btn").href = whatsappLink(c);
    $("result").hidden = false;
    $("result").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function normalize(value) {
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/[\\s-]+/g, "");
  }

  var STATUS = {
    active: { label: "Activo", cls: "ok" },
    expired: { label: "Vencido", cls: "warn" },
    revoked: { label: "Revocado", cls: "bad" }
  };

  function renderItem(c) {
    var item = el("article", "item");
    var top = el("div", "item-top");
    top.appendChild(el("strong", "name", c.clientName));
    var status = STATUS[c.status] || STATUS.expired;
    top.appendChild(el("span", "badge " + status.cls, status.label));
    item.appendChild(top);
    item.appendChild(el("div", "code", c.code));
    item.appendChild(el("div", "meta", "Vence: " + c.expiresOn + " · Dispositivos: " + c.devices + "/" + c.maxDevices));
    if (c.note) item.appendChild(el("div", "note", c.note));

    var actions = el("div", "item-actions");
    function addButton(label, className, handler, disabled) {
      var b = el("button", "chip" + (className ? " " + className : ""), label);
      b.type = "button";
      b.disabled = !!disabled;
      b.addEventListener("click", function () { handler(b); });
      actions.appendChild(b);
      return b;
    }
    if (c.status !== "revoked") {
      addButton("+1 mes", "", function (b) { runAction(c, "extend", b); });
      addButton("Revocar", "danger", function (b) { runAction(c, "revoke", b); });
    }
    addButton("Liberar dispositivos", "", function (b) { runAction(c, "reset", b); }, c.devices === 0);
    if (c.status !== "active") {
      addButton("Eliminar", "danger", function (b) { deleteCode(c, b); });
    }
    if (c.status === "active") {
      var share = el("a", "chip", "WhatsApp");
      share.href = whatsappLink(c);
      share.target = "_blank";
      share.rel = "noopener noreferrer";
      actions.appendChild(share);
      addButton("Copiar", "", async function () {
        toast((await copyText(c.code)) ? "Código copiado" : "No se pudo copiar");
      });
    }
    item.appendChild(actions);
    return item;
  }

  function renderList() {
    var query = normalize($("search").value);
    var list = $("list");
    list.replaceChildren();
    var shown = codes.filter(function (c) {
      return !query || normalize(c.clientName).indexOf(query) !== -1 || normalize(c.code).indexOf(query) !== -1;
    });
    shown.forEach(function (c) { list.appendChild(renderItem(c)); });
    $("empty").hidden = codes.length !== 0;
    $("no-results").hidden = !(codes.length && !shown.length);
    $("count").textContent = !codes.length ? "" :
      (shown.length === codes.length ? codes.length + " en total" : shown.length + " de " + codes.length);
  }

  async function loadCodes() {
    var data = await api("/codes");
    codes = (data && data.codes) || [];
    renderList();
  }

  function replaceCode(updated) {
    codes = codes.map(function (c) { return c.id === updated.id ? updated : c; });
    if (lastCreated && lastCreated.id === updated.id && updated.status === "active") showResult(updated);
    renderList();
  }

  async function runAction(c, action, button) {
    if (action === "revoke" &&
        !confirm("¿Revocar el código de " + c.clientName + "? Dejará de funcionar de inmediato.")) return;
    if (action === "reset" &&
        !confirm("¿Liberar los dispositivos de " + c.clientName + "? Tendrá que volver a escribir el código en su teléfono.")) return;
    button.disabled = true;
    var path = "/codes/" + encodeURIComponent(c.id) + "/" +
      (action === "extend" ? "extend" : action === "revoke" ? "revoke" : "reset-devices");
    try {
      var data = await api(path, { method: "POST", body: action === "extend" ? { months: 1 } : {} });
      replaceCode(data.code);
      toast(action === "extend" ? "Extendido hasta el " + data.code.expiresOn :
        action === "revoke" ? "Código revocado" : "Dispositivos liberados");
    } catch (e) {
      handleError(e);
      button.disabled = false;
    }
  }

  async function deleteCode(c, button) {
    if (!confirm("¿Eliminar definitivamente el código de " + c.clientName +
        "? Se borrarán su nombre, su nota y sus dispositivos. No se puede deshacer.")) return;
    button.disabled = true;
    try {
      await api("/codes/" + encodeURIComponent(c.id) + "/delete", { method: "POST", body: {} });
      codes = codes.filter(function (x) { return x.id !== c.id; });
      if (lastCreated && lastCreated.id === c.id) { lastCreated = null; $("result").hidden = true; }
      renderList();
      toast("Código eliminado");
    } catch (e) {
      handleError(e);
      button.disabled = false;
    }
  }

  function fillSelect(select, from, to, selected, label) {
    for (var i = from; i <= to; i++) {
      var option = el("option", "", label(i));
      option.value = String(i);
      if (i === selected) option.selected = true;
      select.appendChild(option);
    }
  }

  // --- wiring ---
  $("app-name").textContent = APP;
  document.title = "Panel · " + APP;
  fillSelect($("months"), 1, 12, 1, function (n) { return n === 1 ? "1 mes" : n + " meses"; });
  fillSelect($("max-devices"), 1, 5, 2, function (n) { return n === 1 ? "1 dispositivo" : n + " dispositivos"; });

  $("login-form").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var password = $("password").value;
    if (!password) return;
    $("login-error").hidden = true;
    setPassword(password);
    var button = $("login-btn");
    button.disabled = true;
    try {
      await loadCodes();
      $("password").value = "";
      showMain();
    } catch (e) {
      if (!(e instanceof AuthError)) showLoginError(e.message);
    } finally {
      button.disabled = false;
    }
  });

  $("logout").addEventListener("click", logout);

  $("create-form").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var name = $("client-name").value.trim();
    if (!name) { toast("Escribe el nombre del cliente."); $("client-name").focus(); return; }
    var button = $("create-btn");
    button.disabled = true;
    try {
      var data = await api("/codes", {
        method: "POST",
        body: {
          clientName: name,
          months: Number($("months").value),
          maxDevices: Number($("max-devices").value),
          note: $("note").value.trim()
        }
      });
      codes.unshift(data.code);
      renderList();
      showResult(data.code);
      $("client-name").value = "";
      $("note").value = "";
      $("months").value = "1";
      $("max-devices").value = "2";
    } catch (e) {
      handleError(e);
    } finally {
      button.disabled = false;
    }
  });

  $("copy-btn").addEventListener("click", async function () {
    if (!lastCreated) return;
    toast((await copyText(lastCreated.code)) ? "Código copiado" : "No se pudo copiar");
  });

  $("search").addEventListener("input", renderList);

  $("refresh").addEventListener("click", async function () {
    try { await loadCodes(); toast("Lista actualizada"); } catch (e) { handleError(e); }
  });

  if (getPassword()) {
    loadCodes().then(showMain, function (e) { if (!(e instanceof AuthError)) { showMain(); handleError(e); } });
  } else {
    showLogin();
  }
})();
`;

export function renderAdminPage(env: Env, nonce: string): string {
  // JSON inside <script type="application/json">: escape "<" so the data can never close the tag.
  const config = JSON.stringify({ appName: appName(env) }).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Panel · ${escapeHtml(appName(env))}</title>
<link rel="icon" href="data:,">
<style nonce="${nonce}">${BASE_CSS}${ADMIN_CSS}</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <span class="brand"><span class="brand-dot" aria-hidden="true"></span><span><span id="app-name"></span> · Panel</span></span>
    <button id="logout" class="link-btn" type="button" hidden>Salir</button>
  </header>

  <section id="login-view" hidden>
    <div class="card">
      <h1>Panel del coach</h1>
      <p class="muted">Escribe tu contraseña de administrador para gestionar los códigos.</p>
      <form id="login-form" autocomplete="on">
        <label for="password">Contraseña</label>
        <input id="password" type="password" autocomplete="current-password" required>
        <p id="login-error" class="error" role="alert" hidden></p>
        <button id="login-btn" class="button full" type="submit">Entrar</button>
      </form>
    </div>
  </section>

  <section id="main-view" hidden>
    <div class="card">
      <h2>Nuevo código</h2>
      <p class="muted">Crea un código para que tu cliente active el nivel Coach en la app.</p>
      <form id="create-form" autocomplete="off">
        <label for="client-name">Nombre del cliente</label>
        <input id="client-name" maxlength="80" required placeholder="Ej.: Ana Pérez">
        <div class="row">
          <div>
            <label for="months">Duración</label>
            <select id="months"></select>
          </div>
          <div>
            <label for="max-devices">Máx. dispositivos</label>
            <select id="max-devices"></select>
          </div>
        </div>
        <label for="note">Nota (opcional)</label>
        <input id="note" maxlength="300" placeholder="Ej.: plan de 3 meses, pagó en efectivo">
        <button id="create-btn" class="button full" type="submit">Crear código</button>
      </form>
    </div>

    <div id="result" class="card result" hidden>
      <p class="muted">Código para <strong id="result-name"></strong></p>
      <p id="result-code" class="big-code"></p>
      <p class="muted">Válido hasta el <span id="result-date"></span></p>
      <div class="actions">
        <button id="copy-btn" class="button" type="button">Copiar</button>
        <a id="wa-btn" class="button whatsapp" target="_blank" rel="noopener noreferrer">Enviar por WhatsApp</a>
      </div>
    </div>

    <div class="list-header">
      <h2>Códigos <span id="count" class="muted"></span></h2>
      <button id="refresh" class="link-btn" type="button">Actualizar</button>
    </div>
    <input id="search" type="search" placeholder="Buscar por nombre…" aria-label="Buscar por nombre">
    <div id="list"></div>
    <p id="empty" class="muted" hidden>Todavía no hay códigos. Crea el primero arriba.</p>
    <p id="no-results" class="muted" hidden>No hay códigos con ese nombre.</p>
  </section>

  <div id="toast" role="status" aria-live="polite" hidden></div>
</div>
<script type="application/json" id="config">${config}</script>
<script nonce="${nonce}">${ADMIN_JS}</script>
</body>
</html>`;
}

export function adminCsp(nonce: string): string {
  return [
    "default-src 'none'",
    `script-src 'nonce-${nonce}'`,
    `style-src 'nonce-${nonce}'`,
    "connect-src 'self'",
    "img-src data:",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
}
