// Tarea C · comprobación de web/ con Playwright (Chromium preinstalado).
// Uso: (cd web && python3 -m http.server 8765 --bind 127.0.0.1) y luego
//      node docs/web-comefeliz/pruebas/qa.js  → informe en pruebas/informe.json y capturas en pruebas/capturas/
// «Sin JS» se simula quitando los <script> del HTML y bloqueando app.js: con JavaScript
// apagado en el contexto, Playwright no puede medir la página.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

// QA_RUTA=en/ recorre la versión inglesa (informe-en.json y capturas con prefijo «en-»).
const RUTA = process.env.QA_RUTA || '';
const BASE = 'http://127.0.0.1:8765/' + RUTA;
const PREFIJO = RUTA ? RUTA.replace(/\W/g, '') + '-' : '';
const OUT = path.join(__dirname, 'capturas');
fs.mkdirSync(OUT, { recursive: true });
const ANCHOS = [360, 390, 768, 1120, 1440];
const MODOS = [
  { id: 'js', js: true, rm: 'no-preference' },
  { id: 'js-rm', js: true, rm: 'reduce' },
  { id: 'nojs', js: false, rm: 'no-preference' },
];

async function instantaneo(p) { await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; }); }

async function nueva(b, W, modo) {
  const ctx = await b.newContext({ viewport: { width: W, height: W >= 1120 ? 900 : 800 }, reducedMotion: modo.rm });
  const p = await ctx.newPage();
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  if (!modo.js) {
    await p.route('**/*', async (r) => {
      const u = r.request().url();
      if (u.endsWith('/app.js')) return r.abort('blockedbyclient');
      if (u === BASE || u.startsWith(BASE + '?') || u.startsWith(BASE + '#')) {
        const resp = await r.fetch();
        const body = (await resp.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
        return r.fulfill({ response: resp, body });
      }
      return r.continue();
    });
  }
  return { ctx, p, errores };
}

const MIDE_CONTRASTE = () => {
  const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v[3] === undefined ? 1 : v[3]]; };
  const L = (c) => { const a = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  const fondo = (el) => { const capas = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) { capas.push(c); if (c[3] >= 0.99) break; } } let base = [247, 245, 241]; for (let i = capas.length - 1; i >= 0; i--) { const c = capas[i]; base = base.map((v, k) => v * (1 - c[3]) + c[k] * c[3]); } return base; };
  const malos = []; let n = 0;
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const t = tw.currentNode; if (!t.textContent.trim()) continue;
    const el = t.parentElement; const cs = getComputedStyle(el);
    if (el.closest('[hidden], .sr, [aria-hidden=true], .barra, .menu, .saltar') || cs.visibility === 'hidden' || !el.getBoundingClientRect().width) continue;
    const fg = parse(cs.color), bg = fondo(el); const fgc = fg.slice(0, 3).map((v, k) => v * fg[3] + bg[k] * (1 - fg[3]));
    const a = L(fgc), b = L(bg); const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const grande = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && Number(cs.fontWeight) >= 700);
    n++; if (r < (grande ? 3 : 4.5)) malos.push(`${r.toFixed(2)} «${t.textContent.trim().slice(0, 30)}»`);
  }
  return { revisados: n, fallos: [...new Set(malos)] };
};

const MIDE_TACTIL = () => {
  const malos = [];
  document.querySelectorAll('a, button, summary, select, .casilla > label, .chips label, .selector label').forEach((e) => {
    if (e.closest('[hidden]') || e.classList.contains('saltar')) return;
    const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return;
    let vis = true; for (let x = e; x; x = x.parentElement) { if (getComputedStyle(x).display === 'none') { vis = false; break; } }
    if (!vis) return;
    const r = e.getBoundingClientRect(); if (!r.width) return;
    if (r.height < 47.5 || r.width < 47.5) malos.push(`${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  });
  return malos;
};

(async () => {
  const b = await chromium.launch();
  const informe = [];
  for (const W of ANCHOS) for (const modo of MODOS) {
    const tag = `${PREFIJO}${W}-${modo.id}`;
    const { ctx, p, errores } = await nueva(b, W, modo);
    await p.goto(BASE, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    const r = { tag };

    // 13 · barra sobre el hero en la primera pintura, sin scroll
    r.barraInicial = await p.evaluate(() => { const b = document.querySelector('.barra__pildora'); return { sobreNoche: document.querySelector('.barra').classList.contains('sobre-noche'), color: getComputedStyle(b).color }; });
    await p.screenshot({ path: path.join(OUT, `${tag}-inicio.png`) });

    // peso inicial (lo cargado sin hacer scroll)
    r.pesoInicialBytes = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; let t = n.encodedBodySize || n.transferSize || 0; performance.getEntriesByType('resource').forEach((e) => { t += e.encodedBodySize || e.transferSize || 0; }); return t; });

    await instantaneo(p);
    // desbordamiento horizontal recorriendo toda la página
    r.desborde = await p.evaluate(async () => { let peor = 0; const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += 300) { window.scrollTo(0, y); await new Promise((s) => setTimeout(s, 25)); peor = Math.max(peor, document.documentElement.scrollWidth - document.documentElement.clientWidth); } window.scrollTo(0, 0); return peor; });

    // 12 · pieza fijada: nada de los pasos por encima del teléfono y ≥ 16 px libres debajo
    r.piezaFijada = await p.evaluate(async () => {
      const areas = document.querySelector('[data-areas]');
      if (!areas.classList.contains('fijada')) return 'no aplica (cuatro fichas apiladas)';
      const fijo = areas.querySelector('.areas__fijo'), tel = fijo.querySelector('.telefono');
      const ini = areas.getBoundingClientRect().top + scrollY, fin = ini + areas.offsetHeight;
      const fallos = []; let minHueco = Infinity, muestras = 0;
      for (let y = ini; y < fin; y += 60) {
        window.scrollTo(0, y); await new Promise((s) => setTimeout(s, 20));
        const fr = fijo.getBoundingClientRect(), tr = tel.getBoundingClientRect();
        if (fr.top > 1 || fr.bottom < 100) continue; // el bloque aún no está fijado arriba
        muestras++;
        minHueco = Math.min(minHueco, fr.bottom - tr.bottom);
        areas.querySelectorAll('.paso__texto > *').forEach((el) => {
          const er = el.getBoundingClientRect();
          if (er.bottom <= 0 || er.top >= fr.bottom || !er.width) return;
          if (er.right <= tr.left || er.left >= tr.right) return; // al lado del teléfono (escritorio), no encima
          const medio = (Math.max(er.top, 0) + Math.min(er.bottom, fr.bottom)) / 2;
          const top = document.elementFromPoint(er.left + Math.min(er.width / 2, 20), medio);
          if (top && (el.contains(top) || top === el)) fallos.push(`y=${Math.round(y)} «${el.textContent.trim().slice(0, 20)}» visible a ${Math.round(er.top)} px`);
        });
      }
      window.scrollTo(0, 0);
      return { muestras, huecoMinimoBajoTelefono: Math.round(minHueco), textoSobreTelefono: [...new Set(fallos)].slice(0, 5) };
    });

    // 14 · etiquetas de macros completas y sin tocarse
    r.macros = await p.evaluate(async () => {
      const areas = document.querySelector('[data-areas]');
      const paso = areas.querySelector('[data-paso="comida"]'); paso.scrollIntoView({ block: 'center' });
      await new Promise((s) => setTimeout(s, 900));
      const ets = [...document.querySelectorAll('.macros__barra span')].filter((s) => getComputedStyle(s).display !== 'none' && s.getBoundingClientRect().width);
      if (!ets.length) return 'etiquetas ocultas en este modo (barras decorativas)';
      const barras = [...document.querySelectorAll('.macros__barra')].map((x) => x.getBoundingClientRect());
      const malos = [];
      ets.forEach((s, i) => { const r = s.getBoundingClientRect(); const sig = barras[i + 1]; if (sig && r.bottom > sig.top) malos.push(`${s.textContent} toca la barra siguiente`); if (r.right > document.documentElement.clientWidth) malos.push(`${s.textContent} cortada`); });
      return { leidas: ets.map((s) => s.textContent), fallos: malos };
    });

    r.contraste = await p.evaluate(MIDE_CONTRASTE);

    // foco visible con Tab
    const sinFoco = new Set(); let tabulados = 0;
    await p.evaluate(() => window.scrollTo(0, 0));
    for (let i = 0; i < 90; i++) {
      await p.keyboard.press('Tab');
      const f = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; let t = e; if (e.matches('input[type=radio]')) t = e.nextElementSibling || e; const cs = getComputedStyle(t); return { id: (e.id || e.textContent || '').trim().slice(0, 24), ok: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2, vis: t.getBoundingClientRect().width > 0 }; });
      if (!f) break; tabulados++; if (f.vis && !f.ok) sinFoco.add(f.id);
    }
    r.foco = { tabulados, sinFoco: [...sinFoco] };

    // 15 · zonas táctiles (con el menú cerrado y abierto)
    if (W === 360) {
      await p.evaluate(() => window.scrollTo(0, 0));
      r.tactil = await p.evaluate(MIDE_TACTIL);
      if (modo.js) await p.click('[data-abrir-menu]'); else await p.goto(BASE + '#menu');
      await p.waitForTimeout(500);
      r.tactilMenuAbierto = await p.evaluate(() => [...document.querySelectorAll('.menu a')].filter((a) => a.getBoundingClientRect().width).map((a) => { const r = a.getBoundingClientRect(); return r.width < 47.5 || r.height < 47.5 ? `${a.textContent.trim()} ${Math.round(r.width)}×${Math.round(r.height)}` : null; }).filter(Boolean));
      await p.screenshot({ path: path.join(OUT, `${tag}-menu.png`) });
      if (modo.js) await p.keyboard.press('Escape'); else await p.goto(BASE);
      await p.waitForTimeout(300);
    }

    // 17 · interlineado y tracking a 1440 · 19 · rótulo del pie
    if (W === 1440) {
      r.tipografia = await p.evaluate(() => { const m = (sel) => { const e = document.querySelector(sel); const cs = getComputedStyle(e); const fs = parseFloat(cs.fontSize); return { px: fs, interlineado: +(parseFloat(cs.lineHeight) / fs).toFixed(3), tracking: cs.letterSpacing === 'normal' ? 0 : +(parseFloat(cs.letterSpacing) / fs).toFixed(4) }; }; return { display: m('.display'), titulo: m('.titulo'), subtitulo: m('.subtitulo'), entradilla: m('.entradilla') }; });
      r.pie = await p.evaluate(() => { const env = document.querySelector('.pie .envoltura'); const cs = getComputedStyle(env); const ancho = env.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); const m = document.querySelector('.pie__marca'); const img = m.querySelector('img').getBoundingClientRect(), txt = m.querySelector('span'); const rg = document.createRange(); rg.selectNodeContents(txt); const tr = rg.getBoundingClientRect(); const ocupado = tr.right - img.left; return { anchoEnvoltura: Math.round(ancho), ocupado: Math.round(ocupado), porcentaje: +(100 * ocupado / ancho).toFixed(1) }; });
    }

    // textos prohibidos en la página
    r.busqueda = await p.evaluate(() => { const t = document.body.innerText; const out = {}; [['28', /28/], ['58', /58/], ['USD', /USD/], ['$', /\$/], ['teléfono', /\+?\d[\d\s().-]{8,}\d/]].forEach(([k, re]) => { const m = t.match(re); if (m) out[k] = m[0]; }); return out; });

    if (modo.id === 'js' && (W === 390 || W === 1440)) {
      await p.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += 300) { window.scrollTo(0, y); await new Promise((s) => setTimeout(s, 40)); } window.scrollTo(0, 0); });
      await p.waitForTimeout(400);
      await p.screenshot({ path: path.join(OUT, `${tag}-completa.jpg`), fullPage: true, type: 'jpeg', quality: 60 });
    }

    r.erroresConsola = errores.filter((e) => !(modo.id === 'nojs' && /ERR_BLOCKED_BY_CLIENT|ERR_FAILED/.test(e)));
    informe.push(r);
    console.log(JSON.stringify(r));
    await ctx.close();
  }

  // 4 · formulario sin JS: sin marcar «Soy mayor de 18» no se envía
  {
    const { ctx, p } = await nueva(b, 390, MODOS[2]);
    await p.goto(BASE + '#formulario');
    await p.fill('#f-nombre', 'Prueba'); await p.fill('#f-contacto', 'prueba@ejemplo.com');
    await p.selectOption('#f-interes', 'coach'); await p.check('#f-privacidad');
    let navego = false; p.on('framenavigated', () => { navego = true; });
    await p.click('[data-enviar]'); await p.waitForTimeout(500);
    const valido = await p.evaluate(() => document.querySelector('[data-form]').checkValidity());
    const r = { tag: PREFIJO + 'formulario-sin-js', formularioValido: valido, navego, edadInvalida: await p.evaluate(() => !document.querySelector('#f-edad').validity.valid) };
    informe.push(r); console.log(JSON.stringify(r));
    await ctx.close();
  }
  // 11 · motivos que no son planes van por correo aunque haya WhatsApp de coaching.
  // wa.me se intercepta (navegación https); mailto: no genera petición, así que «sin wa.me» = correo.
  // «coach» es el control positivo: con el WhatsApp simulado sí debe ir a wa.me.
  {
    const { ctx, p } = await nueva(b, 390, MODOS[0]);
    await p.route('**/datos/planes.json', async (rt) => { const resp = await rt.fetch(); const j = await resp.json(); j.interruptores.whatsapp_coaching_confirmado = true; j.contacto.whatsapp_coaching = '10000000000'; return rt.fulfill({ response: resp, json: j }); });
    let wa = false;
    await ctx.route('https://wa.me/**', (rt) => { wa = true; return rt.abort(); });
    const res = {};
    for (const motivo of ['avisame', 'otro', 'coach']) {
      wa = false;
      await p.goto(BASE + '#formulario'); await p.waitForTimeout(400);
      await p.fill('#f-nombre', 'Prueba'); await p.fill('#f-contacto', 'prueba@ejemplo.com');
      await p.selectOption('#f-interes', motivo); await p.check('#f-edad'); await p.check('#f-privacidad');
      await p.click('[data-enviar]'); await p.waitForTimeout(800);
      res[motivo] = wa ? 'WhatsApp (wa.me)' : 'correo (mailto:)';
    }
    const r = { tag: PREFIJO + 'ruta-motivos-con-whatsapp-simulado', destino: res };
    informe.push(r); console.log(JSON.stringify(r));
    await ctx.close();
  }

  fs.writeFileSync(path.join(__dirname, RUTA ? `informe-${PREFIJO.slice(0, -1)}.json` : 'informe.json'), JSON.stringify(informe, null, 1));
  await b.close();
})();
