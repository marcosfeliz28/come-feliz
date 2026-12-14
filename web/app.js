/* comefeliz.app · mejora progresiva. La página funciona completa sin este archivo.
   Todo dato sensible (precios, WhatsApp, casos, tiendas) sale de datos/planes.json
   y solo se pinta si su interruptor está encendido. Nunca se escribe aquí. */
(function () {
  'use strict';
  var d = document, w = window, $ = function (s, r) { return (r || d).querySelector(s); },
    $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reducido = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ahorro = !!(navigator.connection && navigator.connection.saveData);
  var datos = null;
  var CORREO = 'soporte@comefeliz.app';

  /* ---------- barra flotante ---------- */
  var barra = $('[data-barra]'), ultimoY = w.scrollY;
  var secciones = $$('main > section, footer');
  function sobreNoche() {
    var y = 44, noche = false; /* centro de la píldora */
    for (var k = 0; k < secciones.length; k++) {
      var r = secciones[k].getBoundingClientRect();
      if (r.top <= y && r.bottom > y) { noche = secciones[k].classList.contains('noche'); break; }
    }
    barra.classList.toggle('sobre-noche', noche);
  }
  w.addEventListener('scroll', function () {
    var y = w.scrollY;
    if (!d.documentElement.classList.contains('menu-abierto')) {
      barra.classList.toggle('esta-oculta', y > ultimoY && y > 160 && !barra.contains(d.activeElement));
    }
    ultimoY = y;
    sobreNoche();
  }, { passive: true });
  barra.addEventListener('focusin', function () { barra.classList.remove('esta-oculta'); });
  sobreNoche();
  w.addEventListener('load', sobreNoche);
  w.addEventListener('resize', sobreNoche);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(sobreNoche);

  /* ---------- menú móvil: foco atrapado, Esc, fondo bloqueado ---------- */
  var menu = $('[data-menu]'), abrir = $('[data-abrir-menu]'), html = d.documentElement;
  if (menu && abrir) {
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-modal', 'true');
    var cerrarMenu = function (volver) {
      menu.classList.remove('esta-abierto');
      html.classList.remove('menu-abierto');
      abrir.setAttribute('aria-expanded', 'false');
      if (volver) abrir.focus();
    };
    abrir.addEventListener('click', function (e) {
      e.preventDefault();
      menu.classList.add('esta-abierto');
      html.classList.add('menu-abierto');
      abrir.setAttribute('aria-expanded', 'true');
      $('[data-cerrar-menu]', menu).focus();
    });
    $$('[data-cerrar-menu]', menu).forEach(function (a) {
      a.addEventListener('click', function (e) {
        var destino = a.getAttribute('href');
        cerrarMenu(destino === '#cerrar-menu');
        if (destino === '#cerrar-menu') e.preventDefault();
      });
    });
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { cerrarMenu(true); return; }
      if (e.key !== 'Tab') return;
      var f = $$('a, button', menu), pri = f[0], ult = f[f.length - 1];
      if (e.shiftKey && d.activeElement === pri) { e.preventDefault(); ult.focus(); }
      else if (!e.shiftKey && d.activeElement === ult) { e.preventDefault(); pri.focus(); }
    });
    if (location.hash === '#menu') history.replaceState(null, '', location.pathname + location.search);
  }

  /* ---------- pieza protagonista: teléfono fijado ---------- */
  var areas = $('[data-areas]');
  if (areas && !reducido && !ahorro && 'IntersectionObserver' in w) {
    areas.classList.add('fijada');
    var pantallas = $$('[data-telefono] .telefono__pantalla');
    var activar = function (id) {
      areas.setAttribute('data-activo', id);
      pantallas.forEach(function (p) { p.classList.toggle('es-visible', p.getAttribute('data-pantalla') === id); });
    };
    activar('comida');
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) activar(en.target.getAttribute('data-paso')); });
    }, { rootMargin: w.matchMedia('(min-width: 1120px)').matches ? '-45% 0px -45% 0px' : '-72% 0px -28% 0px' });
    $$('[data-paso]', areas).forEach(function (p) { io.observe(p); });
    var io2 = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { barra.classList.toggle('solida', en.isIntersecting); });
    });
    io2.observe($('.areas__escena', areas));
  }

  /* ---------- revelado de titulares (una sola vez) ---------- */
  if (!reducido && 'IntersectionObserver' in w) {
    var rv = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visto'); rv.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('main section:not(.hero) .titulo').forEach(function (t) {
      var r = t.getBoundingClientRect();
      if (r.top > w.innerHeight) { t.classList.add('revela'); rv.observe(t); }
    });
  }

  /* ---------- formulario ---------- */
  var form = $('[data-form]'), params = new URLSearchParams(location.search);
  var interes = $('#f-interes'), duracionCampo = $('[data-duracion]');
  var elegido = params.get('plan') || params.get('motivo');
  if (elegido && interes && $('option[value="' + elegido.replace(/[^a-z0-9]/g, '') + '"]', interes)) {
    interes.value = elegido.replace(/[^a-z0-9]/g, '');
  }
  var dur = params.get('duracion'), durDe = interes ? interes.value : '';
  if (dur && /^\d{1,2}$/.test(dur)) duracionCampo.value = dur;
  if (interes) interes.addEventListener('change', function () {
    duracionCampo.value = interes.value === durDe && dur && /^\d{1,2}$/.test(dur) ? dur : '';
  });

  function lineaDe(planId) {
    if (!datos) return null;
    var p = (datos.planes || []).filter(function (x) { return x.id === planId; })[0];
    return p ? p.linea : null; /* «Avísame», «Otra consulta»: siempre por correo */
  }
  function whatsappPara(planId) {
    if (!datos) return null;
    var i = datos.interruptores || {}, c = datos.contacto || {};
    var linea = lineaDe(planId);
    if (linea === 'retos') return i.linea_retos_confirmada && c.whatsapp_retos ? String(c.whatsapp_retos).replace(/\D/g, '') : null;
    if (linea === 'coaching') return i.whatsapp_coaching_confirmado && c.whatsapp_coaching ? String(c.whatsapp_coaching).replace(/\D/g, '') : null;
    return null;
  }
  function error(campo, texto) {
    var e = $('#e-' + campo.id.replace('f-', ''));
    campo.setAttribute('aria-invalid', texto ? 'true' : 'false');
    if (e) { e.textContent = texto || ''; e.hidden = !texto; }
    return !texto;
  }
  function textoDe(opt) { return opt ? opt.textContent : ''; }

  if (form) {
    form.noValidate = true;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = $('#f-nombre'), contacto = $('#f-contacto'), edad = $('#f-edad'), priv = $('#f-privacidad');
      var ok = true, primero = null;
      var revisa = function (campo, texto) { if (!error(campo, texto)) { ok = false; primero = primero || campo; } };
      revisa(nombre, nombre.value.trim() ? '' : 'Completa este campo para continuar.');
      var cv = contacto.value.trim();
      var valido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cv) || cv.replace(/\D/g, '').length >= 10;
      revisa(contacto, cv ? (valido ? '' : 'Escribe un WhatsApp o correo válido.') : 'Completa este campo para continuar.');
      revisa(interes, interes.value ? '' : 'Elige una opción para continuar.');
      revisa(edad, edad.checked ? '' : 'Confirma que eres mayor de 18.');
      revisa(priv, priv.checked ? '' : 'Acepta la política de privacidad para continuar.');
      if (!ok) { primero.focus(); return; }

      var obj = $('input[name="objetivo"]:checked', form);
      var lineas = [
        'Hola, soy ' + nombre.value.trim() + '.',
        'Me interesa ' + textoDe(interes.selectedOptions[0]) + (duracionCampo.value ? ' (' + duracionCampo.value + ' semanas)' : '') + '.',
        obj ? 'Objetivo: ' + obj.value + '.' : '',
        $('#f-mensaje').value.trim(),
        'Contacto: ' + cv,
        'Confirmo que soy mayor de 18.'
      ].filter(Boolean).join('\n');
      var wa = whatsappPara(interes.value);
      var url = wa
        ? 'https://wa.me/' + wa + '?text=' + encodeURIComponent(lineas)
        : 'mailto:' + CORREO + '?subject=' + encodeURIComponent('Come Feliz: ' + textoDe(interes.selectedOptions[0])) + '&body=' + encodeURIComponent(lineas);
      w.location.href = url;
    });
    $$('input, select', form).forEach(function (c) {
      c.addEventListener('change', function () { if (c.getAttribute('aria-invalid') === 'true') error(c, ''); });
    });
  }

  /* ---------- planes ---------- */
  var moneda = function (n) {
    try { return new Intl.NumberFormat('es-DO', { style: 'currency', currency: (datos && datos.moneda) || 'USD', maximumFractionDigits: n % 1 ? 2 : 0 }).format(n); }
    catch (e) { return 'US$' + n; }
  };
  function piePlanes() {
    var pie = $('[data-pie-planes]');
    if (!pie) return;
    pie.textContent = $('[data-con-precio="si"]')
      ? 'Precios en ' + ((datos && datos.moneda) || 'USD') + '. Los resultados son individuales. Para mayores de 18.'
      : 'Los resultados son individuales. Para mayores de 18.';
  }
  function pintarPlan(art) {
    var id = art.getAttribute('data-plan');
    var plan = datos && (datos.planes || []).filter(function (p) { return p.id === id; })[0];
    var marcado = $('input[type=radio]:checked', art);
    var semanas = marcado ? Number(marcado.value) : null;
    var cta = $('[data-cta]', art);
    var q = '?plan=' + id + (semanas ? '&duracion=' + semanas : '') + '#formulario';
    cta.setAttribute('href', q);
    if (!plan) return;
    var precioOk = datos.interruptores && datos.interruptores.precio_confirmado === true;
    var tramo = (plan.duraciones || []).filter(function (x) { return semanas ? x.semanas === semanas : x.por_defecto; })[0];
    var precioEl = $('[data-precio]', art), semanaEl = $('[data-precio-semana]', art);
    var conPrecio = precioOk && tramo && typeof tramo.precio === 'number';
    art.setAttribute('data-con-precio', conPrecio ? 'si' : 'no');
    if (conPrecio) {
      precioEl.textContent = moneda(tramo.precio);
      if (!reducido) { precioEl.classList.remove('cambia'); void precioEl.offsetWidth; precioEl.classList.add('cambia'); }
      if (semanaEl && tramo.semanas) { semanaEl.textContent = moneda(Math.round(tramo.precio / tramo.semanas * 100) / 100) + ' por semana'; semanaEl.hidden = false; }
    } else {
      precioEl.textContent = 'Consultar precio';
      if (semanaEl) semanaEl.hidden = true;
    }
    var wa = whatsappPara(id);
    cta.textContent = wa ? 'Pedir por WhatsApp' : 'Escríbenos';
    if (wa) {
      var msg = 'Hola, me interesa ' + plan.nombre.es + (semanas ? ' (' + semanas + ' semanas)' : '') + '.';
      cta.setAttribute('href', 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msg));
    }
    piePlanes();
  }
  $$('[data-plan]').forEach(function (art) {
    $$('input[type=radio]', art).forEach(function (r) { r.addEventListener('change', function () { pintarPlan(art); }); });
    pintarPlan(art);
  });

  /* ---------- datos ---------- */
  function aplicar() {
    var i = datos.interruptores || {};
    $$('[data-plan]').forEach(pintarPlan);
    piePlanes();

    var h = i.herramientas_activas || {}, banda = $('[data-herramientas]'), alguna = false;
    $$('[data-herramienta]').forEach(function (li) { var on = h[li.getAttribute('data-herramienta')] === true; li.hidden = !on; alguna = alguna || on; });
    if (banda) banda.hidden = !alguna;

    var t = i.tienda_publicada || {}, tiendas = datos.tiendas || {}, hay = false;
    $$('[data-tienda]').forEach(function (a) {
      var k = a.getAttribute('data-tienda'), info = tiendas[k] || {};
      var on = t[k] === true && info.url && /^https:\/\//.test(info.url);
      if (on) {
        a.href = info.url;
        if (info.insignia) { a.textContent = ''; var img = d.createElement('img'); img.src = info.insignia; img.alt = k === 'ios' ? 'Descargar en App Store' : 'Disponible en Google Play'; img.height = 48; a.appendChild(img); }
      }
      a.hidden = !on; hay = hay || on;
    });
    var pend = $('[data-tiendas-pendientes]'), avisame = $('[data-avisame]');
    if (pend) pend.hidden = hay;
    if (avisame) avisame.hidden = hay;

    if (i.metodo_confirmado && datos.metodo) {
      $$('[data-metodo]').forEach(function (p) { var v = datos.metodo[p.getAttribute('data-metodo')]; if (v && v.es) { p.textContent = v.es; p.hidden = false; } });
    }
    var gen = (datos.coaches || []).filter(function (c) { return c.nombre === 'Génesis Vargas'; })[0], rolEl = $('[data-rol-genesis]');
    if (gen && gen.rol && gen.rol.es && rolEl) { rolEl.textContent = gen.rol.es; rolEl.hidden = false; }

    var casos = (datos.casos || []).filter(function (c) { return c && c.consentimiento_escrito === true && c.cita && c.retrato; });
    var lista = $('[data-casos]');
    if (casos.length && lista) {
      casos.forEach(function (c) {
        var art = d.createElement('article'); art.className = 'caso';
        var img = d.createElement('img'); img.src = c.retrato; img.alt = c.nombre ? 'Retrato de ' + c.nombre : ''; img.loading = 'lazy'; art.appendChild(img);
        var ul = d.createElement('ul');
        (c.metricas || []).slice(0, 3).forEach(function (m) { var li = d.createElement('li'); li.textContent = m.etiqueta + ': ' + m.valor + (m.fecha ? ' (' + m.fecha + ')' : ''); ul.appendChild(li); });
        art.appendChild(ul);
        var bq = d.createElement('blockquote'); bq.textContent = c.cita; art.appendChild(bq);
        var p = d.createElement('p'); p.className = 'nota'; p.textContent = (c.plan ? c.plan + ' · ' : '') + (c.duracion ? c.duracion + ' · ' : '') + 'Los resultados son individuales.'; art.appendChild(p);
        lista.appendChild(art);
      });
      lista.hidden = false;
      $('#casos-titulo').textContent = 'Historias reales, con permiso.';
      $$('[data-casos-vacio] .entradilla, [data-casos-vacio] .btn').forEach(function (n) { n.hidden = true; });
    }

    var faq = datos.faq_pendientes || {}, cont = $('[data-faq]');
    [['app_gratis', '¿La app es gratis?'], ['como_se_paga', '¿Cómo se paga hoy?'], ['que_incluye', '¿Qué incluye cada plan?']].forEach(function (par) {
      var r = faq[par[0]];
      if (r && r.confirmada === true && r.es && cont) {
        var det = d.createElement('details'), s = d.createElement('summary'), p = d.createElement('p');
        s.textContent = par[1]; p.textContent = r.es; det.appendChild(s); det.appendChild(p); cont.insertBefore(det, cont.firstChild);
      }
    });

    var ruta = $('[data-ruta]');
    if (ruta && whatsappPara('coach')) ruta.textContent = 'Si el plan tiene WhatsApp confirmado, abriremos el chat con tu mensaje; si no, un correo a ' + CORREO + '.';
  }

  if (w.fetch) {
    fetch('datos/planes.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.interruptores) { datos = j; aplicar(); } })
      .catch(function () { /* sin datos: queda el estado de lanzamiento */ });
  }
})();
