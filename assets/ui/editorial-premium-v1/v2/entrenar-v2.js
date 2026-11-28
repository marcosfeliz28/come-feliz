/* Local editorial specimen. This bridge is not the React Native WebView bridge. */
const atlasV2 = document.getElementById('atlas');
const atlasMessage = (type, key, value) => {
  try {
    const frame = atlasV2.contentWindow;
    frame.dispatchEvent(new frame.MessageEvent('message', {
      data: JSON.stringify({ type, [key]: value }), source: frame,
    }));
    return true;
  } catch { return false; }
};
const atlasPalette = () => {
  try {
    const doc = atlasV2.contentDocument;
    if (!doc || !doc.head) return false;
    const style = doc.createElement('style');
    style.id = 'editorial-preview-v2';
    style.textContent = dark ? `
      body{background:#1c3026;color:#f7f5f1}
      canvas{background:radial-gradient(ellipse at 48% 34%,#385042 0%,#253c30 64%,#1c3026 100%);filter:brightness(1.10) saturate(.90)}
      nav button{background:#2a4537;border-color:#8ba999;color:#f7f5f1;box-shadow:inset 0 1px #ffffff1a}
      details{color:#dce8dd}
    ` : `
      body{background:#e9ede6;color:#183e33}
      canvas{background:radial-gradient(ellipse at 48% 34%,#fafaf4 0%,#e9eee7 70%,#e1e9e0 100%);filter:contrast(1.08) saturate(.88)}
      nav button{background:#fffefa;border-color:#789182;color:#183e33;box-shadow:inset 0 1px #fff}
    `;
    doc.getElementById(style.id)?.remove();
    doc.head.append(style);
    return true;
  } catch { return false; }
};
const zoomAtlasOnce = (force = false) => {
  try {
    const doc = atlasV2.contentDocument;
    if (doc?.body?.dataset.atlas !== 'ready') return false;
    if (doc.__previewZoomed && !force) return true;
    doc.__previewZoomed = true;
    atlasV2.contentWindow.__previewZoomClicks = (atlasV2.contentWindow.__previewZoomClicks || 0) + 1;
    doc.querySelectorAll('nav button')[2]?.click();
    return true;
  } catch { return false; }
};
let syncedDocument = null;
const syncAtlas = () => {
  try {
    if (atlasV2.contentDocument === syncedDocument) return;
    syncedDocument = atlasV2.contentDocument;
  } catch { /* file: retains the standalone atlas without a bridge */ }
  const styled = atlasPalette();
  const translated = atlasMessage('lang', 'lang', lang);
  const turned = atlasMessage('side', 'side', side);
  let tries = 0;
  const zoomWhenReady = () => {
    if (!zoomAtlasOnce() && tries++ < 120) requestAnimationFrame(zoomWhenReady);
  };
  zoomWhenReady();
  document.getElementById('atlasNote').textContent = styled && translated && turned
    ? (lang === 'es'
      ? 'Gira el modelo con sus controles. La lista permite elegir sin tocar el cuerpo.'
      : 'Rotate the model with its controls. The list lets you choose without touching the body.')
    : (lang === 'es'
      ? 'El enlace local del visor requiere abrir esta muestra desde su servidor de vista previa.'
      : 'The local viewer link requires opening this sample through its preview server.');
};
atlasV2.addEventListener('load', syncAtlas);
try { if (atlasV2.contentDocument?.readyState === 'complete') syncAtlas(); } catch { /* file: preview has no same-origin bridge */ }

const CHEST_V2 = [
  ['pushup','Flexiones','Push-ups','ninguno'],
  ['flexion-inclinada','Flexión inclinada','Incline push-up','ninguno'],
  ['press-de-pecho-en-el-piso','Press de pecho en el piso','Dumbbell floor press','mancuerna'],
  ['press-de-pecho-en-maquina','Press de pecho en máquina','Machine chest press','maquina'],
  ['press-plano-con-barra','Press plano con barra','Barbell bench press','barra'],
  ['apertura-en-maquina','Apertura de pecho en máquina','Machine chest fly','maquina'],
];
const drawChest = () => {
  const rows = document.getElementById('exerciseRows');
  rows.replaceChildren();
  for (const [id, es, en, gear] of [...CHEST_V2].sort((a,b)=>a[lang==='es'?1:2].localeCompare(b[lang==='es'?1:2],lang))) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'result-row'; button.dataset.exerciseId = id;
    button.innerHTML = '<span><strong></strong><small></small></span><b aria-hidden="true">›</b>';
    button.querySelector('strong').textContent = lang==='es'?es:en;
    button.querySelector('small').textContent = gear==='ninguno'?copy.gear:gear==='mancuerna'?(lang==='es'?'Mancuerna':'Dumbbell'):gear==='maquina'?(lang==='es'?'Máquina':'Machine'):(lang==='es'?'Barra':'Barbell');
    button.addEventListener('click',()=>{
      document.getElementById('previewNote').textContent = (lang==='es'?'En la app se abre la ficha: ':'The app opens the exercise detail: ')+(lang==='es'?es:en);
    });
    rows.append(button);
  }
};
document.querySelectorAll('[data-side]').forEach(button => button.addEventListener('click', () => {
  side = button.dataset.side;
  names = 'zones';
  selected = side === 'front' ? 'chest' : 'back';
  document.querySelectorAll('[data-side]').forEach(item => {
    const active = item === button;
    item.classList.toggle('selected', active);
    item.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-names]').forEach(item => {
    const active = item.dataset.names === 'zones';
    item.classList.toggle('selected', active);
    item.setAttribute('aria-pressed', String(active));
  });
  render();
  if (side === 'front') {
    document.getElementById('resultsTitle').textContent = lang==='es'?'Ejercicios de Pecho':'Chest exercises';
    drawChest();
  }
  atlasMessage('side','side',side);
  zoomAtlasOnce(true);
  document.getElementById('atlasNote').textContent = lang==='es'
    ? 'Gira el modelo con sus controles. La lista permite elegir sin tocar el cuerpo.'
    : 'Rotate the model with its controls. The list lets you choose without touching the body.';
  button.focus();
}));

const originalRender = render;
render = function () {
  originalRender();
  if (names==='zones' && side==='front' && selected==='chest') {
    document.getElementById('resultsTitle').textContent=lang==='es'?'Ejercicios de Pecho':'Chest exercises';
    drawChest();
  }
};
