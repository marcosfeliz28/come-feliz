/* Five catalogue records, rendered literally. No app, account or clinical-review claim. */
(() => {
  'use strict';
  const U = CF.ui, E = U.escape;
  const records = new Map(ANNEX_DATA.map(record => [record.id, record]));
  const detailPages = new Set(['spirulina', 'valeriana', ...records.keys()]);
  const T = (es, en) => CF.t(es, en);
  const copy = () => ANNEX_NOTICE[CF.lang];
  const text = pair => pair[CF.lang];
  const sourceName = source => source.kind === 'fabricante' ? copy().manufacturerSourceName : source.name;
  const sourceLabel = source => {
    const name = E(sourceName(source));
    const tail = source.url === 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9201759/' ? 'meta-analysis (PMC)'
      : source.url === 'https://pubmed.ncbi.nlm.nih.gov/28407621/' ? 'barrier (PubMed)' : null;
    return tail ? name.replace(tail, `<span class="annex-quantity-unit">${tail}</span>`) : name;
  };
  const richText = value => E(value).replaceAll('Asparagus racemosus', '<i lang="la">Asparagus racemosus</i>');
  const section = (id, title, body, extra = '') => `<section class="annex-section ${extra}" id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${E(title)}</h2>${body}</section>`;
  const sourceLink = source => {
    const name = sourceName(source);
    const label = copy().sourceA11y.replace('{{name}}', name);
    const pdf = /\.pdf(?:$|[?#])/i.test(source.url);
    return `<a class="source-link annex-source" href="${E(source.url)}" target="_blank" rel="noopener noreferrer" aria-label="${E(label + (pdf ? T(' · PDF, nueva pestaña', ' · PDF, new tab') : T(' · nueva pestaña', ' · new tab')))}"><span>${sourceLabel(source)}${pdf ? ' · PDF' : ''}</span>${U.icon('arrow')}</a>`;
  };
  const sourceType = source => source.kind === 'fabricante'
    ? T('Etiqueta de un producto', 'Product label')
    : /(?:pubmed|pmc)\.ncbi\.nlm\.nih\.gov/.test(new URL(source.url).hostname)
      ? T('Publicación indexada', 'Indexed publication')
      : T('Documento de referencia', 'Reference document');
  const sources = record => record.sources.map(source => `<div class="annex-reference"><p class="meta">${E(sourceType(source))}</p>${sourceLink(source)}</div>`).join('');
  const noticeText = value => E(value).replaceAll(T('tu médico', 'your doctor'), `<span class="annex-quantity-unit">${E(T('tu médico', 'your doctor'))}</span>`);
  const notice = () => `<details class="annex-notice"><summary><span class="annex-notice-label">${noticeText(T('Información general. Consulta con tu médico.', 'General information. Talk with your doctor.'))}</span></summary><p>${noticeText(copy().notice)}</p></details>`;
  const amountText = value => {
    const keep = ['de 19 a 70 años', 'después de 70', 'ages 19 to 70', 'over 70', '30 gramos al día', '30 grams a day', '600 UI', '800 UI', '600 IU', '800 IU', '15 mcg', '20 mcg', '6 meses', '6 months', '2 cápsulas', '2 capsules', '1000 mg'];
    const escaped = keep.map(value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return E(value).replace(new RegExp(escaped.join('|'), 'g'), match => `<span class="annex-quantity-unit">${match}</span>`);
  };
  const dose = record => {
    if (!Object.hasOwn(record, 'dose')) return '';
    const source = record.sources.find(value => value.url === record.dose.source);
    if (!source) throw Error('The amount must cite one of the record sources.');
    const note = source.kind === 'fabricante' ? copy().doseNote.replace(CF.lang === 'en' ? 'Per {{source}}.' : 'Según {{source}}.', T('Según la etiqueta del fabricante.', 'Per the manufacturer’s label.')) : copy().doseNote.replace('{{source}}', sourceName(source));
    const titles = { reference: T('Cantidad de referencia', 'Reference amount'), studied: T('Cantidades estudiadas', 'Amounts studied'), label: T('Cantidad de la etiqueta', 'Label amount'), none: T('Sin cantidad en la fuente', 'No amount in the source') };
    return section('amount', titles[record.dose.kind],
      `${['none', 'label', 'studied'].includes(record.dose.kind) ? '' : `<p class="annex-dose-kind">${E(copy().doseKind[record.dose.kind])}</p>`}<p class="annex-dose-value" data-dose-kind="${record.dose.kind}">${amountText(text(record.dose.text))}</p><p class="muted annex-dose-note">${E(note)}</p>${record.dose.kind === 'label' ? `<p class="muted">${E(T('Esta cantidad corresponde a la etiqueta enlazada.', 'This amount belongs to the linked product label.'))}</p>` : ''}${sourceLink(source)}`,
      'annex-amount');
  };
  function detail(record) {
    if (CF.state === 'loading') return U.state({ title: T('Cargando ficha', 'Loading entry'), text: T('Estamos preparando la información.', 'Preparing the information.'), icon: 'clock' });
    if (CF.state === 'error') return U.state({ title: T('No pudimos mostrar esta ficha', 'We could not display this entry'), text: T('Vuelve a abrirla para intentarlo otra vez.', 'Open it again to try once more.'), icon: 'error', tone: 'error', action: U.link(T('Volver a abrir', 'Open again'), record.id, 'secondary') });
    if (CF.state === 'empty') return U.state({ title: T('No encontramos ese suplemento', 'We could not find that supplement'), text: T('Vuelve al catálogo para buscar otro nombre.', 'Return to the catalogue to search another name.'), action: U.link(T('Volver a Suplementos', 'Back to Supplements'), 'categorias', 'secondary') });
    const category = copy().category[record.category];
    const onlyManufacturer = record.sources.every(source => source.kind === 'fabricante');
    const evidence = copy().evidence[record.evidence];
    const primarySource = record.sources.find(source => source.kind !== 'fabricante') || record.sources[0];
    const optional = [
      ['howToTake', T('Cómo se toma', 'How it is taken'), false],
      ['sideEffects', T('Efectos secundarios', 'Side effects'), true],
      ['interactions', T('Interacciones', 'Interactions'), true],
      ['foods', T('En qué alimentos está', 'Foods where it is found'), false],
      ['forms', T('Cómo se vende', 'How it is sold'), false],
    ].filter(([key]) => record[key]).map(([key, title, list]) => section(key, title, list ? U.list(text(record[key])) : `<p>${richText(text(record[key]))}</p>`)).join('');
    return U.head(text(record.name), '', category)
      + (record.aka?.length ? `<p class="annex-alias muted">${E(T('Términos de búsqueda: ', 'Search terms: '))}${richText(record.aka.join(', '))}</p>` : '')
      + notice()
      + `<p class="annex-photo-status muted">${E(T('Sin fotografía individual.', 'No individual photograph.'))}</p>`
      + (onlyManufacturer ? `<p class="annex-manufacturer">${E(copy().manufacturerBadge)}</p>` : '')
      + `<div class="flow">`
      + section('what', T('Qué es', 'What it is'), `<p>${richText(text(record.what))}</p>`)
      + section('evidence', T('Qué dice la evidencia', 'What the evidence says'), `<p class="annex-evidence-level">${E(evidence)}</p><p>${E(text(record.evidenceNote))}</p>${sourceLink(primarySource)}<p class="muted">${E(T('El nivel es una clasificación del catálogo, no una recomendación de uso.', 'The level is a catalogue classification, not a recommendation for use.'))}</p>`)
      + dose(record)
      + section('cautions', T('Precauciones', 'Precautions'), U.list(text(record.cautions)), 'annex-cautions')
      + section('used-for', T('Para qué lo usa la gente', 'What people use it for'), U.list(text(record.usedFor)))
      + optional
      + section('sources', T('Fuentes', 'Sources'), sources(record))
      + U.link(T('Explorar suplementos', 'Explore supplements'), 'categorias', 'secondary')
      + '</div>';
  }
  for (const record of records.values()) CF.register(record.id, { render: () => detail(record) });
  CF.register('not-found', { render: () => U.state({ title: T('No encontramos ese suplemento', 'We could not find that supplement'), text: T('Vuelve al catálogo para continuar.', 'Return to the catalogue to continue.'), action: U.link(T('Volver a Suplementos', 'Back to Supplements'), 'categorias', 'secondary') }) });

  // Preserve the catalogue route, filter, query, position and focus in this annex only.
  document.getElementById('content').addEventListener('click', event => {
    if (CF.page !== 'categorias') return;
    const anchor = event.target.closest('.supplement-results a[href]');
    if (!anchor) return;
    const url = new URL(anchor.href), destination = url.searchParams.get('page');
    if (!detailPages.has(destination)) return;
    url.searchParams.set('from-scroll', String(document.getElementById('content').scrollTop));
    anchor.href = url.href;
  });
  const start = CF.start;
  CF.start = () => {
    if (!CF.params.has('page')) { CF.page = 'categorias'; CF.params.set('page', CF.page); }
    if (!['categorias', 'spirulina', 'valeriana', ...records.keys()].includes(CF.page)) CF.page = 'not-found';
    start();
    if (detailPages.has(CF.page) || CF.page === 'not-found') {
      const record = records.get(CF.page);
      if (record || CF.page === 'not-found') document.title = `Come Feliz · ${record ? text(record.name) : T('Ficha no encontrada', 'Entry not found')} · ${T('Diseño candidato', 'Candidate design')}`;
      const back = CF.href('categorias', { 'return-id': record?.id || (detailPages.has(CF.page) ? CF.page : null) });
      document.getElementById('header').innerHTML = `<a class="back" href="${E(back)}">${U.icon('back')}<span>${E(T('Atrás', 'Back'))}</span></a><span class="brand">COME <em>FELIZ</em></span>`;
      CF.applyTextScale(document.getElementById('header'));
    }
    if (CF.page === 'categorias' && CF.params.has('return-id')) {
      const id = CF.params.get('return-id'), position = Number(CF.params.get('from-scroll')) || 0;
      CF.params.delete('return-id'); CF.params.delete('from-scroll');
      history.replaceState(null, '', '?' + CF.params.toString());
      document.fonts.ready.then(() => requestAnimationFrame(() => {
        document.getElementById('content').scrollTop = position;
        const anchor = [...document.querySelectorAll('.supplement-results a[href]')].find(element => new URL(element.href).searchParams.get('page') === id);
        anchor?.focus({ preventScroll: true });
      }));
    }
  };
})();
