/**
 * GET /panel — self-contained coach messages panel (Spanish, mobile first). Only served while
 * COACH_MESSAGES_ENABLED is on. The password is asked once, kept in sessionStorage and sent as
 * `Authorization: Bearer`. All data is rendered with textContent; the page never builds HTML from data.
 */
import type { Env } from "../env";
import { appName } from "../env";
import { MESSAGE_MAX_CHARS } from "../lib/coachMessages";
import { escapeHtml } from "../lib/http";
import { BASE_CSS } from "./layout";

const PANEL_CSS = `
.wrap { max-width: 640px; }
label, legend { display: block; font-weight: 600; font-size: 14px; margin: 14px 0 6px; padding: 0; }
input[type=password], textarea, select {
  width: 100%; font: inherit; padding: 12px 14px; border-radius: 12px;
  border: 1px solid var(--border); background: var(--bg); color: var(--text);
}
textarea { resize: vertical; min-height: 96px; }
input:focus-visible, textarea:focus, select:focus, button:focus-visible, a:focus-visible {
  outline: 2px solid var(--accent); outline-offset: 2px;
}
fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
.choice { display: flex; align-items: flex-start; gap: 10px; font-weight: 400; font-size: 16px; margin: 8px 0; cursor: pointer; }
.choice input { width: 20px; height: 20px; margin: 2px 0 0; flex: none; accent-color: var(--accent); }
.counter { font-size: 13px; color: var(--muted); text-align: right; margin: 4px 0 0; }
.counter.over { color: var(--bad); font-weight: 700; }
.hint { font-size: 13px; color: var(--muted); margin: 4px 0 0; }
.button.full { width: 100%; margin-top: 18px; }
.button:disabled { opacity: .6; cursor: default; }
h1 { font-size: 24px; }
h2 { margin: 0 0 4px; }
.list-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 32px; }
.list-header h2 { margin: 0; }
#list { margin-top: 12px; }
.item { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 14px 16px; margin-bottom: 10px; }
.item-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
.text { font-size: 16px; margin: 8px 0 0; overflow-wrap: anywhere; white-space: pre-wrap; }
.text-en { font-size: 14px; color: var(--muted); font-style: italic; margin: 4px 0 0; overflow-wrap: anywhere; }
.meta { font-size: 14px; color: var(--muted); margin-top: 6px; }
.badge { font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px; white-space: nowrap; }
.badge.ok { background: var(--ok-soft); color: var(--ok); }
.badge.warn { background: var(--warn-soft); color: var(--warn); }
.badge.bad { background: var(--bad-soft); color: var(--bad); }
.audience { font-size: 13px; font-weight: 600; color: var(--muted); }
.item-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.chip {
  font: inherit; font-size: 14px; font-weight: 600; padding: 8px 12px; border-radius: 10px;
  border: 1px solid var(--border); background: var(--bg); color: var(--text); cursor: pointer;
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
[hidden] { display: none !important; }
`;

const PANEL_JS = `
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var config = {};
  try { config = JSON.parse($("config").textContent || "{}"); } catch (e) {}
  var APP = config.appName || "Come Feliz";
  var MAX = config.maxChars || 280;
  var KEY = "cf_admin_password";
  var memoryPassword = "";
  var messages = [];
  var toastTimer = null;
  var refreshTimers = [];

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
      res = await fetch("/panel/api" + path, init);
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
    messages = [];
    refreshTimers.forEach(clearTimeout);
    refreshTimers = [];
    renderList();
    showLogin();
  }

  // Code points, like the server (an emoji counts as one).
  function length(value) { return Array.from(value.trim()).length; }

  function updateCounter(input, counter) {
    var n = length(input.value);
    counter.textContent = n + "/" + MAX;
    counter.classList.toggle("over", n > MAX);
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleString("es-DO", {
        timeZone: "America/Santo_Domingo", day: "2-digit", month: "2-digit", year: "numeric",
        hour: "numeric", minute: "2-digit"
      });
    } catch (e) {
      return String(iso);
    }
  }

  var STATUS = {
    active: { label: "Se está mostrando", cls: "ok" },
    expired: { label: "Terminado", cls: "warn" },
    deleted: { label: "Borrado", cls: "bad" }
  };
  var AUDIENCE = { all: "Para todos", coach: "Solo quien conserva el Coach antiguo" };

  function renderItem(m) {
    var item = el("article", "item");
    var top = el("div", "item-top");
    var status = STATUS[m.status] || STATUS.expired;
    top.appendChild(el("span", "badge " + status.cls, status.label));
    top.appendChild(el("span", "audience", AUDIENCE[m.audience] || ""));
    item.appendChild(top);
    item.appendChild(el("p", "text", m.textEs));
    if (m.textEn) item.appendChild(el("p", "text-en", "Inglés: " + m.textEn));
    item.appendChild(el("div", "meta", "Enviado: " + formatDate(m.createdAt)));
    item.appendChild(el("div", "meta",
      (m.status === "active" ? "Se muestra hasta: " : "Se mostró hasta: ") + formatDate(m.expiresAt)));
    item.appendChild(el("div", "meta", m.push
      ? "Notificación: " + m.pushSent + " enviadas · " + m.pushFailed + " fallidas"
      : "Sin notificación"));

    if (m.status !== "deleted") {
      var actions = el("div", "item-actions");
      var b = el("button", "chip danger", "Borrar");
      b.type = "button";
      b.addEventListener("click", function () { deleteMessage(m, b); });
      actions.appendChild(b);
      item.appendChild(actions);
    }
    return item;
  }

  function renderList() {
    var list = $("list");
    list.replaceChildren();
    messages.forEach(function (m) { list.appendChild(renderItem(m)); });
    $("empty").hidden = messages.length !== 0;
  }

  async function loadMessages() {
    var data = await api("/messages");
    messages = (data && data.messages) || [];
    renderList();
  }

  function refreshSoon() {
    // Notifications go out after the answer: reload to show the counts.
    [4000, 15000].forEach(function (ms) {
      refreshTimers.push(setTimeout(function () { loadMessages().catch(handleError); }, ms));
    });
  }

  async function deleteMessage(m, button) {
    if (!confirm("¿Borrar este mensaje? Dejará de verse en la app. Las notificaciones que ya llegaron no se pueden quitar.")) return;
    button.disabled = true;
    try {
      var data = await api("/messages/" + encodeURIComponent(m.id) + "/delete", { method: "POST", body: {} });
      messages = messages.map(function (x) { return x.id === m.id ? data.message : x; });
      renderList();
      toast("Mensaje borrado");
    } catch (e) {
      handleError(e);
      button.disabled = false;
    }
  }

  function audienceValue() {
    var checked = document.querySelector("input[name=audience]:checked");
    return checked ? checked.value : "all";
  }

  function resetForm() {
    $("text-es").value = "";
    $("text-en").value = "";
    $("audience-all").checked = true;
    $("days").value = "1";
    $("push").checked = false;
    updateCounter($("text-es"), $("count-es"));
    updateCounter($("text-en"), $("count-en"));
  }

  // --- wiring ---
  $("app-name").textContent = APP;
  document.title = "Mensajes · " + APP;
  $("text-es").addEventListener("input", function () { updateCounter($("text-es"), $("count-es")); });
  $("text-en").addEventListener("input", function () { updateCounter($("text-en"), $("count-en")); });
  updateCounter($("text-es"), $("count-es"));
  updateCounter($("text-en"), $("count-en"));

  $("login-form").addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var password = $("password").value;
    if (!password) return;
    $("login-error").hidden = true;
    setPassword(password);
    var button = $("login-btn");
    button.disabled = true;
    try {
      await loadMessages();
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
    var textEs = $("text-es").value.trim();
    var textEn = $("text-en").value.trim();
    if (!textEs) { toast("Escribe el mensaje en español."); $("text-es").focus(); return; }
    if (length(textEs) > MAX || length(textEn) > MAX) { toast("Cada mensaje puede tener hasta " + MAX + " caracteres."); return; }
    var audience = audienceValue();
    var push = $("push").checked;
    if (push && !confirm(audience === "coach"
        ? "¿Enviar también una notificación a quien conserva el Coach antiguo? Una notificación enviada no se puede quitar."
        : "¿Enviar también una notificación a todos los que usan la app? Una notificación enviada no se puede quitar.")) return;
    var button = $("create-btn");
    button.disabled = true;
    try {
      var data = await api("/messages", {
        method: "POST",
        body: { textEs: textEs, textEn: textEn, audience: audience, days: Number($("days").value), push: push }
      });
      messages.unshift(data.message);
      renderList();
      resetForm();
      toast(push ? "Mensaje enviado. Las notificaciones salen en unos segundos." : "Mensaje enviado");
      if (push) refreshSoon();
    } catch (e) {
      handleError(e);
    } finally {
      button.disabled = false;
    }
  });

  $("refresh").addEventListener("click", async function () {
    try { await loadMessages(); toast("Lista actualizada"); } catch (e) { handleError(e); }
  });

  if (getPassword()) {
    loadMessages().then(showMain, function (e) { if (!(e instanceof AuthError)) { showMain(); handleError(e); } });
  } else {
    showLogin();
  }
})();
`;

export function renderPanelPage(env: Env, nonce: string): string {
  // JSON inside <script type="application/json">: escape "<" so the data can never close the tag.
  const config = JSON.stringify({ appName: appName(env), maxChars: MESSAGE_MAX_CHARS }).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Mensajes · ${escapeHtml(appName(env))}</title>
<link rel="icon" href="data:,">
<style nonce="${nonce}">${BASE_CSS}${PANEL_CSS}</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <span class="brand"><span class="brand-dot" aria-hidden="true"></span><span><span id="app-name"></span> · Mensajes</span></span>
    <button id="logout" class="link-btn" type="button" hidden>Salir</button>
  </header>

  <section id="login-view" hidden>
    <div class="card">
      <h1>Mensajes del coach</h1>
      <p class="muted">Escribe tu contraseña de administrador para enviar mensajes a la app.</p>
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
      <h2>Nuevo mensaje</h2>
      <p class="muted">La app lo muestra al abrirse. Cada persona ve el mensaje más reciente que le toca.</p>
      <form id="create-form" autocomplete="off">
        <label for="text-es">Mensaje (español)</label>
        <textarea id="text-es" maxlength="${MESSAGE_MAX_CHARS}" required rows="4" placeholder="Ej.: ¡Buenos días! Hoy toca tomar mucha agua 💧" aria-describedby="count-es"></textarea>
        <p id="count-es" class="counter" aria-live="polite"></p>

        <label for="text-en">Mensaje en inglés (opcional)</label>
        <textarea id="text-en" maxlength="${MESSAGE_MAX_CHARS}" rows="3" placeholder="Ej.: Good morning! Drink plenty of water today 💧" aria-describedby="count-en hint-en"></textarea>
        <p id="count-en" class="counter" aria-live="polite"></p>
        <p id="hint-en" class="hint">Si lo dejas vacío, quien usa la app en inglés lo ve en español.</p>

        <fieldset>
          <legend>¿Para quién?</legend>
          <label class="choice"><input id="audience-all" type="radio" name="audience" value="all" checked> Todos los que usan la app</label>
          <label class="choice"><input id="audience-coach" type="radio" name="audience" value="coach"> Solo quien conserva el Coach antiguo (ya no se vende)</label>
          <p class="hint">Los clientes de un reto o de un plan con coach se atienden por el chat de la Central, no por aquí.</p>
        </fieldset>

        <label for="days">Mostrar durante</label>
        <select id="days">
          <option value="1" selected>1 día</option>
          <option value="3">3 días</option>
          <option value="7">7 días</option>
        </select>

        <label class="choice"><input id="push" type="checkbox"> Enviar también como notificación</label>
        <p class="hint">Solo llega a quienes activaron las notificaciones en la app.</p>

        <button id="create-btn" class="button full" type="submit">Enviar mensaje</button>
      </form>
    </div>

    <div class="list-header">
      <h2>Mensajes recientes</h2>
      <button id="refresh" class="link-btn" type="button">Actualizar</button>
    </div>
    <div id="list"></div>
    <p id="empty" class="muted" hidden>Todavía no hay mensajes. Escribe el primero arriba.</p>
  </section>

  <div id="toast" role="status" aria-live="polite" hidden></div>
</div>
<script type="application/json" id="config">${config}</script>
<script nonce="${nonce}">${PANEL_JS}</script>
</body>
</html>`;
}

/** The CSP of the password-protected panel page (/panel): only its own nonce'd script and style, no frames. */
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
