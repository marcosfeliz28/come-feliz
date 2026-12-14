// Genera web/img/og-1200x630.png desde herramientas/og.html. Uso: servir web/ en :8765 y `node web/herramientas/og.js`.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.goto('http://127.0.0.1:8765/herramientas/og.html', { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, '..', 'img', 'og-1200x630.png') });
  await b.close();
})();
