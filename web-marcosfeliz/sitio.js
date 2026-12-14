/* marcosfeliz.com — comportamiento del esqueleto. Sin dependencias. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Datos provisionales: precios y números por confirmar con Marcos. null = «Precio por WhatsApp». */
  var CONFIG = {
    // Número de coaching por confirmar. Mientras sea null, los botones de WhatsApp quedan desactivados.
    whatsappCoaching: null,   // +1 829 610 1655 (por confirmar)
    whatsappRetos: null,      // [pendiente]
    preciosConfirmados: false
  };
  var PLANES = [
    { id: 'coach', nombre: 'Plan con coach', duraciones: { 4: 150, 8: 285, 12: 330 }, grande: true, linea: 'coaching' },
    { id: 'gluteos', nombre: 'Plan glúteos', duraciones: { 4: 128, 8: 242, 12: 280 }, grande: true, linea: 'coaching' },
    { id: 'reto', nombre: 'Reto 28 días', precio: 30, nota: 'Secado o aumento', linea: 'retos' },
    { id: 'rutina', nombre: 'Solo rutina', precio: 70, linea: 'coaching' },
    { id: 'dieta', nombre: 'Solo dieta', precio: 70, linea: 'coaching', porValidar: true }
  ];

  function el(tag, cls, texto) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    return n;
  }
  function precioTexto(valor) {
    return CONFIG.preciosConfirmados && valor != null ? 'US$' + valor : 'Precio por WhatsApp';
  }
  function enlaceWhatsApp(linea, mensaje) {
    var num = linea === 'retos' ? CONFIG.whatsappRetos : CONFIG.whatsappCoaching;
    if (!num) return null;
    return 'https://wa.me/' + String(num).replace(/\D/g, '') + '?text=' + encodeURIComponent(mensaje);
  }
  function aplicarEnlace(a, linea, mensaje) {
    var url = enlaceWhatsApp(linea, mensaje);
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.removeAttribute('aria-disabled'); }
    else { a.href = '#contacto'; a.setAttribute('aria-disabled', 'true'); a.classList.remove('boton--acento'); a.classList.add('boton--linea'); a.title = 'Número por confirmar'; }
  }

  /* Planes: selector 4/8/12 y filas */
  var lista = document.querySelector('[data-lista-planes]');
  var duracion = 4;
  var precios = [];
  function pintarPlanes() {
    if (!lista) return;
    lista.textContent = '';
    precios = [];
    var selector = el('div', 'selector');
    selector.setAttribute('role', 'group');
    selector.setAttribute('aria-label', 'Duración en semanas');
    [4, 8, 12].forEach(function (d) {
      var b = el('button', null, d + ' sem');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(d === duracion));
      b.addEventListener('click', function () {
        duracion = d;
        selector.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        precios.forEach(function (p) {
          p.nodo.textContent = precioTexto(p.plan.duraciones[duracion]);
          p.nodo.classList.remove('pulso'); void p.nodo.offsetWidth; p.nodo.classList.add('pulso');
          aplicarEnlace(p.enlace, p.plan.linea, mensaje(p.plan));
        });
      });
      selector.appendChild(b);
    });
    lista.parentNode.insertBefore(selector, lista);
    PLANES.forEach(function (p) {
      var fila = el('article', 'plan ' + (p.grande ? 'plan--grande' : 'plan--fila'));
      var cab = el('div', 'plan__cabeza');
      cab.appendChild(el('h3', 'display-m', p.nombre));
      var precio = el('p', 'plan__precio', precioTexto(p.duraciones ? p.duraciones[duracion] : p.precio));
      cab.appendChild(precio);
      fila.appendChild(cab);
      if (p.nota) fila.appendChild(el('p', 'plan__nota', p.nota));
      if (p.porValidar) fila.appendChild(el('p', 'legal', 'Nombre por validar.'));
      var a = el('a', 'boton boton--acento', 'Escribir por WhatsApp');
      aplicarEnlace(a, p.linea, mensaje(p));
      fila.appendChild(a);
      lista.appendChild(fila);
      if (p.duraciones) precios.push({ plan: p, nodo: precio, enlace: a });
    });
  }
  function mensaje(p) {
    // Texto provisional hasta W2 de ChatGPT.
    return 'Hola, quiero información del ' + p.nombre + (p.duraciones ? ' de ' + duracion + ' semanas' : '') + '.';
  }
  pintarPlanes();

  /* Selector de plan del formulario */
  var selPlan = document.getElementById('f-plan');
  if (selPlan) {
    var o0 = el('option', null, 'Elige un plan'); o0.value = ''; selPlan.appendChild(o0);
    PLANES.forEach(function (p) { var o = el('option', null, p.nombre); o.value = p.nombre; selPlan.appendChild(o); });
  }

  /* Botones de WhatsApp generales */
  document.querySelectorAll('[data-whatsapp]').forEach(function (a) {
    aplicarEnlace(a, a.getAttribute('data-whatsapp'), 'Hola, quiero empezar con una conversación.');
  });

  /* Formulario: valida, abre WhatsApp o muestra respaldo */
  var form = document.getElementById('formulario');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var campos = [
        ['nombre', form.nombre.value.trim() !== '', form.nombre],
        ['objetivo', !!form.querySelector('input[name="objetivo"]:checked'), null],
        ['plan', form.plan.value !== '', form.plan],
        ['mayor', form.mayor.checked, form.mayor]
      ];
      var primero = null;
      campos.forEach(function (c) {
        var err = document.getElementById('f-' + c[0] + '-e');
        err.hidden = c[1];
        if (c[2]) { if (c[1]) c[2].removeAttribute('aria-invalid'); else c[2].setAttribute('aria-invalid', 'true'); }
        if (!c[1] && !primero) primero = c[2] || form.querySelector('input[name="objetivo"]');
      });
      if (primero) { primero.focus(); return; }
      var texto = 'Hola, soy ' + form.nombre.value.trim() + '. Mi objetivo: ' + form.querySelector('input[name="objetivo"]:checked').value + '. Plan: ' + form.plan.value + '. Tengo 18 años o más.';
      var url = enlaceWhatsApp('coaching', texto);
      form.querySelector('.formulario__respaldo').hidden = false;
      if (url) window.open(url, '_blank', 'noopener');
    });
  }

  /* Menú móvil: foco atrapado, Escape, gesto hacia abajo */
  var menu = document.getElementById('menu');
  var abrir = document.querySelector('.barra__menu');
  var previo = null;
  function enfocables() { return menu.querySelectorAll('a[href], button'); }
  function abrirMenu() {
    previo = document.activeElement;
    menu.hidden = false;
    void menu.offsetWidth;
    menu.classList.add('abierto');
    document.body.classList.add('menu-abierto');
    abrir.setAttribute('aria-expanded', 'true');
    enfocables()[0].focus();
  }
  function cerrarMenu() {
    menu.classList.remove('abierto');
    document.body.classList.remove('menu-abierto');
    abrir.setAttribute('aria-expanded', 'false');
    var fin = function () { menu.hidden = true; };
    if (reducido.matches) fin(); else setTimeout(fin, 400);
    if (previo) previo.focus();
  }
  if (menu && abrir) {
    abrir.addEventListener('click', abrirMenu);
    menu.querySelector('.menu__cerrar').addEventListener('click', cerrarMenu);
    menu.querySelectorAll('.menu__lista a').forEach(function (a) { a.addEventListener('click', cerrarMenu); });
    menu.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); cerrarMenu(); return; }
      if (ev.key !== 'Tab') return;
      var f = enfocables(), a = f[0], z = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); }
      else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
    });
    var y0 = null;
    menu.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    menu.addEventListener('touchend', function (e) {
      if (y0 != null && e.changedTouches[0].clientY - y0 > 80) cerrarMenu();
      y0 = null;
    }, { passive: true });
    window.matchMedia('(min-width: 1200px)').addEventListener('change', function (m) { if (m.matches && !menu.hidden) cerrarMenu(); });
  }

  /* CTA de la barra: aparece solo cuando el CTA del hero sale de pantalla */
  var heroCta = document.querySelector('.hero__cta');
  var barraCta = document.querySelector('.barra__cta');
  if (heroCta && barraCta && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var visible = !es[0].isIntersecting && es[0].boundingClientRect.top < 0;
      barraCta.classList.toggle('visible', visible);
      barraCta.tabIndex = visible ? 0 : -1;
      barraCta.setAttribute('aria-hidden', String(!visible));
    }).observe(heroCta);
  }

  /* Revelado una sola vez */
  var revelar = document.querySelectorAll('.revelar');
  if (reducido.matches || !('IntersectionObserver' in window)) {
    revelar.forEach(function (n) { n.classList.add('visto'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    revelar.forEach(function (n) { io.observe(n); });
  }

  /* FAQ: se muestra solo con ≥ 3 respuestas validadas (ninguna todavía) */
  var faq = document.getElementById('faq');
  var RESPUESTAS_VALIDADAS = [];
  if (faq && RESPUESTAS_VALIDADAS.length >= 3) {
    var cont = faq.querySelector('[data-lista-faq]');
    RESPUESTAS_VALIDADAS.forEach(function (r) {
      var d = el('details'); d.appendChild(el('summary', null, r.p)); d.appendChild(el('p', null, r.r)); cont.appendChild(d);
    });
    faq.hidden = false;
  }
})();
