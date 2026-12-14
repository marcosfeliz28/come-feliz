// Dictamen de obra 3 (WC6, inglés). Servir web/ en :8765 y `node docs/web-comefeliz/pruebas/ronda3-en.js`.
// Datos simulados (interceptando planes.json): números ficticios que solo viven en esta prueba.
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8765/';
const PROHIBIDAS = ['Consultar', 'Escríbenos', 'Los resultados', 'Completa', 'Confirma'];

async function pagina(b, ruta, modo) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errores = []; p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  const peticiones = []; p.on('request', (q) => peticiones.push(q.url()));
  await p.route('**/datos/planes.json', async (rt) => {
    if (modo === 'sin-datos') return rt.fulfill({ status: 404, body: '' });
    const resp = await rt.fetch(); const j = await resp.json();
    if (modo === 'completos') {
      j.casos = [{ id: 'prueba', consentimiento_escrito: true, nombre: 'Ana Prueba', retrato: '/img/logo-c-96.webp', cita: 'Cita de prueba.', metricas: [{ etiqueta: 'x', valor: '1' }] }];
    }
    if (modo === 'simulados' || modo === 'completos') {
      j.interruptores.precio_confirmado = true;
      j.interruptores.whatsapp_coaching_confirmado = true; j.contacto.whatsapp_coaching = '10000000000';
      j.planes.find((x) => x.id === 'coach').duraciones.find((d) => d.semanas === 8).precio = 100;
      j.interruptores.metodo_confirmado = true; j.metodo.evaluacion = { es: 'Dato ES de prueba', en: 'Test EN data' };
      j.coaches[1].rol = { es: 'Rol ES de prueba', en: 'Test EN role' };
      j.faq_pendientes.app_gratis = { confirmada: true, es: 'Respuesta ES de prueba', en: 'Test EN answer' };
    }
    return rt.fulfill({ response: resp, json: j });
  });
  let wa = null; await ctx.route('https://wa.me/**', (rt) => { wa = rt.request().url(); return rt.abort(); });
  await p.goto(BASE + ruta, { waitUntil: 'load' }); await p.waitForTimeout(500);
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  return { ctx, p, errores, peticiones, getWa: () => wa };
}

(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const modo of ['datos-reales', 'sin-datos', 'simulados']) {
    const { ctx, p, errores, peticiones, getWa } = await pagina(b, 'en/', modo);
    // enseñar los errores del formulario y abrir la FAQ antes de leer el texto
    await p.click('[data-enviar]'); await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelectorAll('details').forEach((x) => { x.open = true; }));
    const texto = await p.evaluate(() => document.body.innerText);
    const r = {
      datosPedidos: peticiones.filter((u) => u.includes('planes.json')).map((u) => u.replace(BASE, '/')),
      prohibidasEncontradas: PROHIBIDAS.filter((s) => texto.includes(s)),
      precioCoach: await p.evaluate(() => document.querySelector('[data-plan="coach"] [data-precio]').textContent),
      pie: await p.evaluate(() => document.querySelector('[data-pie-planes]').textContent),
      errorEjemplo: await p.evaluate(() => document.querySelector('#e-nombre').textContent),
      errores,
    };
    if (modo === 'simulados') {
      r.ctaCoach = await p.evaluate(() => { const a = document.querySelector('[data-plan="coach"] [data-cta]'); return { texto: a.textContent, mensaje: decodeURIComponent((a.href.split('text=')[1] || '')) }; });
      r.metodo = await p.evaluate(() => document.querySelector('[data-metodo="evaluacion"]').textContent);
      r.rolGenesis = await p.evaluate(() => document.querySelector('[data-rol-genesis]').textContent);
      r.faqNueva = await p.evaluate(() => document.querySelector('[data-faq] details summary').textContent);
      // mensaje del formulario
      await p.fill('#f-nombre', 'Test'); await p.fill('#f-contacto', 'test@example.com');
      await p.selectOption('#f-interes', 'coach'); await p.click('label[for="o-secado"]');
      await p.check('#f-edad'); await p.check('#f-privacidad');
      await p.click('[data-enviar]'); await p.waitForTimeout(600);
      const u = getWa(); r.mensajeFormulario = u ? decodeURIComponent(u.split('text=')[1]) : null;
    }
    out[modo] = r;
    await ctx.close();
  }
  // dictamen 4: con datos encendidos, ruta, casos y FAQ 1–3 se pintan en los dos idiomas (regresión de `var t`)
  out.datosEncendidos = {};
  for (const ruta of ['', 'en/']) {
    const { ctx, p, errores } = await pagina(b, ruta, 'completos');
    await p.waitForTimeout(300);
    out.datosEncendidos[ruta || 'es'] = {
      ruta: await p.evaluate(() => document.querySelector('[data-ruta]').textContent),
      casosVisibles: await p.evaluate(() => !document.querySelector('[data-casos]').hidden),
      altRetrato: await p.evaluate(() => { const i = document.querySelector('[data-casos] img'); return i ? i.alt : null; }),
      tituloCasos: await p.evaluate(() => document.querySelector('#casos-titulo').textContent),
      details: await p.evaluate(() => document.querySelectorAll('[data-faq] details').length),
      errores,
    };
    await ctx.close();
  }
  // dictamen 4, punto 3: tras un envío vacío, escribir en contacto y pulsar un chip lo deja marcado al primer clic
  out.chipTrasError = {};
  for (const ruta of ['', 'en/']) {
    const { ctx, p } = await pagina(b, ruta, 'datos-reales');
    await p.click('[data-enviar]'); await p.waitForTimeout(150);
    await p.click('#f-contacto'); await p.keyboard.type('ana@example.com');
    await p.mouse.click(...(await p.evaluate(() => { const l = document.querySelector('label[for="o-secado"]'); l.scrollIntoView({ block: 'center' }); const r = l.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })));
    await p.waitForTimeout(150);
    out.chipTrasError[ruta || 'es'] = { marcado: await p.evaluate(() => document.querySelector('#o-secado').checked), errorContacto: await p.evaluate(() => !document.querySelector('#e-contacto').hidden) };
    await ctx.close();
  }
  // la española sigue en español
  {
    const { ctx, p } = await pagina(b, '', 'datos-reales');
    out.espanol = { precio: await p.evaluate(() => document.querySelector('[data-plan="coach"] [data-precio]').textContent), pie: await p.evaluate(() => document.querySelector('[data-pie-planes]').textContent), lang: await p.evaluate(() => document.documentElement.lang) };
    await ctx.close();
  }
  // cabecera a 390: «View plans» y «Come Feliz» en una línea
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    await p.goto(BASE + 'en/', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    out.cabecera390 = await p.evaluate(() => { const lineas = (e) => { const rg = document.createRange(); rg.selectNodeContents(e); return new Set([...rg.getClientRects()].map((x) => Math.round(x.top))).size; }; return { viewPlans: lineas(document.querySelector('.barra__cta')), comeFeliz: lineas(document.querySelector('.barra__logo span')), textoBoton: document.querySelector('.barra__cta').textContent.trim() }; });
    await p.close();
  }
  out.retoEnPlanesJson = require('../../../web/datos/planes.json').planes.find((x) => x.id === 'reto21').detalle.en;
  console.log(JSON.stringify(out, null, 1));
  require('fs').writeFileSync(require('path').join(__dirname, 'informe-ronda3-en.json'), JSON.stringify(out, null, 1));
  await b.close();
})();
