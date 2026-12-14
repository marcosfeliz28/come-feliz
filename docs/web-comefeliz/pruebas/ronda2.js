// Dictamen de obra, ronda 2: puntos 2, 3 y 4. Servir web/ en :8765 y `node docs/web-comefeliz/pruebas/ronda2.js`.
// Los precios de la prueba 4 son ficticios y solo viven aquí (se inyectan interceptando planes.json).
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8765/';

(async () => {
  const b = await chromium.launch();
  const out = {};

  // 2 · el teléfono no va un paso por detrás en móvil
  out.sincronia = {};
  for (const [W, H] of [[360, 640], [390, 844], [768, 1024], [1120, 800], [1440, 900]]) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.goto(BASE, { waitUntil: 'load' });
    await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; return document.fonts.ready; });
    const r = await p.evaluate(async () => {
      const areas = document.querySelector('[data-areas]'), fijo = areas.querySelector('.areas__fijo');
      const ini = areas.getBoundingClientRect().top + scrollY - innerHeight, fin = ini + areas.offsetHeight + innerHeight;
      const ys = []; for (let y = ini; y < fin; y += 40) ys.push(y);
      const res = { muestras: 0, fallos: [] };
      for (const sentido of ['baja', 'sube']) {
        for (const y of sentido === 'baja' ? ys : ys.slice().reverse()) {
          window.scrollTo(0, y); await new Promise((s) => setTimeout(s, 60));
          const limSup = innerWidth >= 1120 ? 0 : fijo.getBoundingClientRect().bottom, limInf = innerHeight * 0.7;
          areas.querySelectorAll('[data-paso]').forEach((paso) => {
            const h = paso.querySelector('.subtitulo').getBoundingClientRect();
            if (h.top >= limSup && h.bottom <= limInf) {
              res.muestras++;
              const act = areas.getAttribute('data-activo');
              if (act !== paso.getAttribute('data-paso')) res.fallos.push(`${sentido} y=${Math.round(y)}: se lee «${paso.dataset.paso}», teléfono en «${act}»`);
            }
          });
        }
      }
      return res;
    });
    out.sincronia[`${W}x${H}`] = { muestras: r.muestras, fallos: r.fallos.length, ejemplos: r.fallos.slice(0, 3) };
    await p.close();
  }

  // 3 · la duración no se arrastra a otro motivo
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    await p.goto(BASE + '?plan=coach&duracion=12#formulario', { waitUntil: 'load' });
    const leer = () => p.evaluate(() => document.querySelector('[data-duracion]').value);
    const r = { alEntrar: await leer() };
    for (const v of ['otro', 'avisame', 'gluteos', 'coach']) { await p.selectOption('#f-interes', v); r[`tras «${v}»`] = await leer(); }
    out.duracion = r;
    await p.close();
  }

  // 4 · el pie «Precios en USD» se recalcula
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    await p.route('**/datos/planes.json', async (rt) => {
      const resp = await rt.fetch(); const j = await resp.json();
      j.interruptores.precio_confirmado = true;
      const coach = j.planes.find((x) => x.id === 'coach');
      coach.duraciones.find((d) => d.semanas === 8).precio = 100; // ficticio
      return rt.fulfill({ response: resp, json: j });
    });
    await p.goto(BASE + '#planes', { waitUntil: 'load' }); await p.waitForTimeout(400);
    const pie = () => p.evaluate(() => document.querySelector('[data-pie-planes]').textContent);
    const precio = () => p.evaluate(() => document.querySelector('[data-plan="coach"] [data-precio]').textContent);
    const r = { conOcho: { precio: await precio(), pie: await pie() } };
    await p.click('label[for="coach-4"]'); await p.waitForTimeout(200);
    r.conCuatro = { precio: await precio(), pie: await pie() };
    await p.click('label[for="coach-8"]'); await p.waitForTimeout(200);
    r.vueltaAOcho = { precio: await precio(), pie: await pie() };
    out.pie = r;
    await p.close();
  }

  console.log(JSON.stringify(out, null, 1));
  require('fs').writeFileSync(require('path').join(__dirname, 'informe-ronda2.json'), JSON.stringify(out, null, 1));
  await b.close();
})();
