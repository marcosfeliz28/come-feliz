/* Come Feliz · Sesión 2 · Vistas editoriales de Coach y servicios.
 * Cotejo inicial b30103f; Coach/plans/config recotejados sin cambios relevantes en 191584d.
 * Esta propuesta local no activa compras, chat, cuentas ni comunicaciones.
 */
(() => {
  'use strict';
  const { ui } = CF;
  const t = (es, en) => CF.t(es, en);
  const e = text => ui.escape(text);
  const priceByWeeks = { 4: 150, 8: 285, 12: 330, 16: 420 };
  const weekValues = [4, 8, 12, 16];
  const contact = 'marcos.feliz@gmail.com';
  const paragraph = text => `<p>${e(text)}</p>`;
  const preview = () => `<div class="row"><span class="badge">${t('Vista previa', 'Preview')}</span><span class="meta">${t('Compra no disponible', 'Buying is not available')}</span></div>`;
  const roleNote = () => `<p class="helper">${t('Marcos es coach de entrenamiento, no médico ni nutricionista.', 'Marcos is a training coach, not a doctor or a dietitian.')}</p>`;
  const progressBadge = () => `<div><span class="badge">${t('Ejemplo de seguimiento', 'Example plan progress')}</span></div>`;
  const identity = () => `<div class="identity"><span class="avatar" aria-hidden="true">MF</span><div class="grow"><h2>Marcos Feliz</h2><p class="muted">${t('Coach de entrenamiento', 'Training coach')}</p></div></div>`;

  function serviceRow({ title, text, icon, page, unavailable = false, reference = false, status = '' }) {
    const body = `<span class="list-icon">${ui.icon(icon)}</span><span class="grow"><strong>${e(title)}</strong><span class="helper">${e(text)}</span></span><span class="row-end">${reference ? '' : unavailable ? `<span class="badge">${e(status || t('Pronto', 'Soon'))}</span>` : ui.icon('arrow')}</span>`;
    return page && !unavailable && !reference
      ? `<a class="list-row" href="${CF.href(page)}">${body}</a>`
      : `<div class="list-row"${unavailable ? ' aria-disabled="true"' : ''}>${body}</div>`;
  }

  // These are references to app routes outside the eleven-screen prototype.
  // They deliberately have no link, arrow, click handler or external communication.
  function appReference(title, text, icon, route, attributes = '') {
    return `<div class="list-row" data-app-route="${e(route)}" ${attributes}><span class="list-icon">${ui.icon(icon)}</span><span class="grow"><strong>${e(title)}</strong>${text ? `<span class="helper">${e(text)}</span>` : ''}</span></div>`;
  }
  const coachAccess = () => CF.params.get('access') === 'coach';
  const codeRedemptionEnabled = () => CF.params.get('codeRedemption') !== 'off'; // Current app flag is true; override only hides the reference.
  const chatScenario = () => CF.params.get('chat') === 'on'; // Current app flag is false; on is a review scenario.

  function howItWorks() {
    const steps = [
      t('Eliges qué mandar (un saludo, tu resumen de hoy o el de 7 días) y qué datos lleva.', 'You choose what to send (a hello, today’s summary or the last 7 days) and which data goes in it.'),
      t('Lees el mensaje exacto antes de enviarlo. El peso va apagado si no lo activas.', 'You read the exact message before sending it. Weight stays off unless you turn it on.'),
      t('Se abre WhatsApp con el mensaje escrito: tú decides si lo envías. Come Feliz no manda nada por su cuenta.', 'WhatsApp opens with the message written: you decide whether to send it. Come Feliz sends nothing on its own.'),
      t('Marcos Feliz te responde por WhatsApp. Come Feliz no ve esa conversación.', 'Marcos Feliz answers you on WhatsApp. Come Feliz doesn’t see that conversation.'),
    ];
    return `<details class="details-row" id="coach-how"><summary><span>${e(t('Conoce cómo funciona', 'See how it works'))}</span>${ui.icon('plus')}</summary><div class="stack"><p class="muted">${e(t('Cómo te acompaña tu coach y qué puedes compartir', 'How your coach supports you and what you can share'))}</p><ol class="editorial-list">${steps.map(step => `<li>${e(step)}</li>`).join('')}</ol></div></details>`;
  }
  function coachMore() {
    const rawState = CF.params.get('personalPlan') || 'in_review';
    const sampleState = ['form_pending', 'in_review', 'delivered', 'not_viable', 'refunded', 'active', 'paused'].includes(rawState) ? rawState : 'in_review';
    const accessReference = coachAccess()
      ? appReference(t('Escribir a Marcos por WhatsApp', 'Message Marcos on WhatsApp'), t('Comparte tu resumen cuando tú quieras.', 'Share your summary whenever you want.'), 'chat', '/coach-send', 'data-kind="hello" data-requires="coachAccess"')
      : appReference(t('Ver planes', 'See plans'), '', 'plan', '/premium', 'data-requires="no-coachAccess"');
    const redeemReference = codeRedemptionEnabled()
      ? appReference(coachAccess() ? t('Canjear el código de otro mes', 'Redeem another month’s code') : t('Tengo un código', 'I have a code'), '', 'plan', '/redeem', 'data-feature="codeRedemption"')
      : '';
    const chatReferences = chatScenario()
      ? `<div data-feature="chat">${appReference(t('Chat con Marcos Feliz', 'Chat with Marcos Feliz'), '', 'chat', '/chat')}${appReference(t('Revisión semanal', 'Weekly check-in'), '', 'plan', '/checkin')}${appReference(t('Mi plan', 'My plan'), '', 'plan', '/my-plan')}</div>`
      : '';
    return `<section class="flow" aria-labelledby="coach-more-title"><h2 id="coach-more-title">${e(t('Tu acompañamiento', 'Your coaching'))}</h2>
      <div class="stack" data-app-component="PersonalPlans"><div><h3>${e(t('Tus planes personalizados', 'Your personal plans'))}</h3><span class="badge">${e(t('Ejemplo', 'Example'))}</span></div><p class="helper">${e(t('Explora las etapas del seguimiento sin datos personales.', 'Explore the stages of plan progress without personal data.'))}</p>${ui.link(t('Ver seguimiento', 'View plan progress'), 'seguimiento', 'secondary', {state: sampleState})}</div>
      <div>${appReference(t('Resumen antes de enviar', 'Summary before sending'), t('Revisa tu información con calma', 'Look over your information calmly'), 'plan', '/coach-send', 'data-kind="week"')}${appReference(t('Tú eliges qué compartir', 'You choose what to share'), t('Solo compartes lo que tú decidas', 'You only share what you decide'), 'plan', '/coach-send', 'data-kind="today"')}${accessReference}${redeemReference}${chatReferences}</div>
      ${howItWorks()}
    </section>`;
  }
  function serviceResources() {
    const hasExample = CF.params.get('exampleGuide') === 'on';
    const guide = hasExample
      ? appReference(t('Tu reto de ejemplo', 'Your sample challenge'), t('Elige tu día 1', 'Choose your day 1'), 'challenge', '/guide', 'data-condition="example-service-present"')
      : '';
    return `<section class="stack" aria-labelledby="service-resources-title"><h2 id="service-resources-title">${e(t('Recursos', 'Resources'))}</h2><div>${guide}${appReference(t('Biblioteca de ejercicios', 'Exercise library'), t('Ejercicios con dibujo, músculos y pasos', 'Exercises with a drawing, muscles and steps'), 'plan', '/exercises')}</div></section>`;
  }

  const pageNames = {
    coach: () => t('Coach', 'Coach'),
    servicios: () => t('Retos y planes', 'Challenges and plans'),
    reto: () => t('Reto de 21 días', '21-day challenge'),
    plan: () => t('Plan personalizado', 'Personal plan'),
    seguimiento: () => t('Seguimiento', 'Plan progress'),
  };

  function alternativeState(page) {
    if (!['empty', 'loading', 'error'].includes(CF.state)) return '';
    const title = pageNames[page]();
    const pageHeader = ui.head(title) + (page === 'seguimiento' ? progressBadge() : '');
    if (CF.state === 'loading') return pageHeader + ui.state({
      title: t('Cargando información', 'Loading information'),
      text: t('Espera un momento.', 'Please wait a moment.'),
      icon: 'clock',
    });
    if (CF.state === 'error') return pageHeader + ui.state({
      title: t('No se pudo cargar', 'Could not load'),
      text: t('Revisa tu conexión e inténtalo otra vez.', 'Check your connection and try again.'),
      icon: 'error',
      tone: 'error',
      action: ui.link(t('Reintentar', 'Try again'), page),
    });
    const empty = page === 'servicios'
      ? { title: t('No hay servicios disponibles', 'No services are available'), text: t('Vuelve a intentarlo más tarde.', 'Please try again later.'), action: ui.link(t('Volver a Coach', 'Back to Coach'), 'coach', 'secondary') }
      : ['plan', 'reto'].includes(page)
        ? { title: t('No se encontró el servicio', 'Service not found'), text: t('Vuelve a servicios y elige una opción.', 'Go back to services and choose an option.'), action: ui.link(t('Ver servicios', 'Explore services'), 'servicios', 'secondary') }
        : { title: t('Todavía no tienes un plan', 'You do not have a plan yet'), text: t('Cuando Marcos entregue tu plan, podrás verlo aquí.', 'When Marcos delivers your plan, you will be able to see it here.'), action: ui.link(t('Ver servicios', 'Explore services'), 'servicios', 'secondary') };
    return pageHeader + ui.state({ ...empty, icon: 'plan' });
  }

  const guideIncludes = () => [
    t('21 días de comidas, con porciones y macros', '21 days of meals, with portions and macros'),
    t('La rutina de cada día, con instrucciones', 'Each day’s workout, with instructions'),
    t('«Lo comí» para anotar una comida de un toque', '“I ate it” to log a meal in one tap'),
    t('Otra versión en cada ronda, entre las que estén validadas', 'A different version each round, among the approved ones'),
  ];
  const guideExcludes = () => [
    t('No es un plan hecho para ti: para eso está el plan personalizado', 'It isn’t made for you: that’s what the personal plan is for'),
    t('No sustituye a tu médico ni a un nutricionista', 'It doesn’t replace your doctor or a dietitian'),
    t('Los resultados son individuales: no son una promesa', 'Results are individual: they aren’t a promise'),
  ];
  const planIncludes = () => [
    t('Chequeo directo con Marcos: él mismo revisa cómo vas y ajusta tu plan', 'Direct check-in with Marcos: he reviews your progress himself and adjusts your plan'),
    t('Dieta personalizada que arma Marcos para ti', 'A personal diet Marcos puts together for you'),
    t('Rutina personalizada, en casa o en el gimnasio', 'A personal workout, at home or at the gym'),
    t('Seguimiento por WhatsApp: Marcos responde todos los días', 'Follow-up on WhatsApp: Marcos answers every day'),
    t('Ajuste completo del plan cada 21 días', 'A full plan update every 21 days'),
    t('Entrega de 24 a 48 horas después del pago y de enviar tus datos', 'Delivered 24 to 48 hours after you pay and send your details'),
    t('Un formulario y, si el plan las necesita, fotos', 'A form and, if the plan needs them, photos'),
  ];
  const planExcludes = () => [
    t('No es atención médica: no sustituye a tu médico', 'It isn’t medical care: it doesn’t replace your doctor'),
    t('Los resultados son individuales: no son una promesa', 'Results are individual: they aren’t a promise'),
  ];
  const requirements = () => [
    t('Tener 18 años o más', 'Being 18 or older'),
    t('Responder las preguntas de salud antes de pagar', 'Answering the health questions before paying'),
    t('Una cuenta de Apple o Google, cuando la compra esté disponible', 'An Apple or Google account, once buying is available'),
  ];
  const guideRefunds = () => [
    t('Tienes 14 días desde la compra para cambiar de opinión: te devolvemos todo, por cualquier motivo, aunque ya hayas empezado.', 'You have 14 days from the purchase to change your mind: you get all of it back, for any reason, even if you have started.'),
    t('Después, si todavía no has empezado el reto, te devolvemos todo si lo pides. Si ya lo empezaste, no hay devolución: puedes volver a empezarlo una vez.', 'After that, if you have not started the challenge yet, you get all of it back if you ask. Once started there is no refund: you can start it again once.'),
    t('Para pedir una devolución, mándale un correo a Marcos: cada caso se revisa de forma individual, fuera de la app.', 'To ask for a refund, email Marcos: each case is reviewed one by one, outside the app.'),
    t('El dinero lo devuelve la tienda donde pagaste (Apple o Google). En iPhone se lo pides tú a Apple, y Marcos te dice cómo.', 'The money is returned by the store where you paid (Apple or Google). On iPhone you ask Apple for it, and Marcos tells you how.'),
    t('Esto no limita los derechos que te dan las leyes de tu país.', 'This does not limit the rights the laws of your country give you.'),
  ];
  const planRefunds = () => [
    t('Tienes 14 días desde la compra para cambiar de opinión: te devolvemos todo, por cualquier motivo, aunque ya te hayan mandado el plan.', 'You have 14 days from the purchase to change your mind: you get all of it back, for any reason, even if your plan has been sent.'),
    t('Te devolvemos todo sin que lo pidas si Marcos ve que el plan no es adecuado para ti, o si no te lo manda en 3 días hábiles desde que envías el formulario.', 'You get all of it back without asking if Marcos sees the plan is not right for you, or does not send it within 3 working days of your form.'),
    t('Pasados los 14 días, si todavía no te ha mandado nada, te devolvemos todo si lo pides, sin preguntas. Si ya te mandó una parte, te devolvemos las semanas que faltan por mandar.', 'After the 14 days, while nothing has been sent, you get all of it back if you ask, no questions asked. If part of it has been sent, you get back the weeks still to be sent.'),
    t('Si te enfermas, viajas o te lesionas, puedes pausar el plan una vez, hasta 14 días.', 'If you fall ill, travel or get injured, you can pause the plan once, for up to 14 days.'),
    t('Pasados los 14 días, no hay devolución por no ver los resultados esperados: dependen de que sigas el plan al pie de la letra y son individuales.', 'After the 14 days, there is no refund for not getting the results you hoped for: they depend on following the plan to the letter and vary from person to person.'),
    t('Para pedir una devolución, mándale un correo a Marcos: cada caso se revisa de forma individual, fuera de la app.', 'To ask for a refund, email Marcos: each case is reviewed one by one, outside the app.'),
    t('El dinero lo devuelve la tienda donde pagaste. En iPhone solo tú puedes pedírselo a Apple, y Apple decide: Marcos te dice cómo.', 'The money is returned by the store where you paid. On iPhone only you can ask Apple for it, and Apple decides: Marcos tells you how.'),
    t('Esto no limita los derechos que te dan las leyes de tu país.', 'This does not limit the rights the laws of your country give you.'),
  ];

  function disclosure(title, body) {
    return `<details class="details-row"><summary><span>${e(title)}</span>${ui.icon('plus')}</summary><div class="stack">${body}</div></details>`;
  }
  const refundDisclosure = kind => disclosure(
    t('Devoluciones', 'Refunds'),
    ui.list(kind === 'guide' ? guideRefunds() : planRefunds()) +
      `<a class="source-link" href="mailto:${contact}">${e(t('Correo para devoluciones', 'Email for refunds'))}: ${contact}</a>`,
  );
  const selectedWeeks = () => {
    const requested = Number(CF.memory.planWeeks ?? CF.params.get('weeks'));
    return weekValues.includes(requested) ? requested : 8;
  };
  const selectedGoal = () => (CF.memory.guideGoal ?? CF.params.get('goal')) === 'bulk' ? 'bulk' : 'cut';

  function weekSelector() {
    const selected = selectedWeeks();
    return `<div class="segmented" role="group" aria-label="${t('Duración del plan', 'Plan length')}">${weekValues.map(weeks =>
      ui.button(`${weeks} ${t('semanas', 'weeks')}`, `plan-week-${weeks}`, 'secondary', `data-weeks="${weeks}" aria-pressed="${selected === weeks}"`),
    ).join('')}</div>`;
  }
  function goalSelector() {
    return `<div class="segmented" role="group" aria-label="${t('Objetivo del reto', 'Challenge goal')}">${[
      ['cut', t('Secado', 'Cut')], ['bulk', t('Aumento', 'Bulk')],
    ].map(([goal, label]) => ui.button(label, `guide-goal-${goal}`, 'secondary', `data-goal="${goal}" aria-pressed="${selectedGoal() === goal}"`)).join('')}</div>`;
  }
  function bindSelectors() {
    document.querySelectorAll('[data-weeks]').forEach(button => button.addEventListener('click', () => {
      CF.memory.planWeeks = Number(button.dataset.weeks);
      CF.refresh();
      CF.announce(t(`Duración: ${CF.memory.planWeeks} semanas.`, `Length: ${CF.memory.planWeeks} weeks.`));
    }));
    document.querySelectorAll('[data-goal]').forEach(button => button.addEventListener('click', () => {
      CF.memory.guideGoal = button.dataset.goal;
      CF.refresh();
      CF.announce(t('Objetivo actualizado.', 'Goal updated.'));
    }));
  }

  CF.register('coach', {
    render() {
      const alternate = alternativeState('coach');
      if (alternate) return alternate;
      return `<div class="flow">${ui.head(t('Coach', 'Coach'), t('Acompañamiento a tu ritmo.', 'Support at your own pace.'))}
        ${ui.photo('../aprobados/24-coach-hero-consulta.png', t('Dos personas ficticias revisan una tableta en una escena de acompañamiento.', 'Two fictional people review a tablet in a coaching scene.'), t('Escena ilustrativa', 'Illustrative scene'), 'coach-photo')}
        ${identity()}
        <div>${serviceRow({title: t('Planes', 'Plans'), text: t('Entrenamiento según tu acceso.', 'Training based on your access.'), icon: 'plan', reference: true})}
        ${serviceRow({title: t('Retos', 'Challenges'), text: t('Comida y entrenamiento.', 'Food and training.'), icon: 'challenge', unavailable: true})}
        ${serviceRow({title: t('Mensajes', 'Messages'), text: t('Conversación con tu coach.', 'Conversation with your coach.'), icon: 'chat', unavailable: true})}</div>
        ${ui.link(t('Ver servicios', 'Explore services'), 'servicios')}
        ${roleNote()}
        ${coachMore()}</div>`;
    },
  });

  CF.register('servicios', {
    render() {
      const alternate = alternativeState('servicios');
      if (alternate) return alternate;
      return `<div class="flow">${ui.head(t('Retos y planes', 'Challenges and plans'), t('Comida y entrenamiento, guiados por Marcos.', 'Food and training, guided by Marcos.'), 'COACH')}
        ${preview()}
        <div>${serviceRow({title: t('Reto de 21 días', '21-day challenge'), text: t('Tu guía alimenticia y rutina, día\u00a0por\u00a0día.', 'Your meal guide and workout, day\u00a0by\u00a0day.'), icon: 'challenge', page: 'reto'})}
        ${serviceRow({title: t('Plan personalizado', 'Personal plan'), text: t('4, 8, 12 o 16 semanas, hecho por Marcos para ti.', '4, 8, 12 or 16 weeks, made for you by Marcos.'), icon: 'plan', page: 'plan'})}
        ${serviceRow({title: t('Plan aumento de glúteos', 'Glute-building plan'), text: t('Dieta y rutina enfocada en\u00a0glúteos.', 'A diet and a workout focused on\u00a0the\u00a0glutes.'), icon: 'plan', unavailable: true, status: t('No disponible', 'Not available')})}</div>
        ${roleNote()}
        ${serviceResources()}</div>`;
    },
  });

  CF.register('reto', {
    render() {
      const alternate = alternativeState('reto');
      if (alternate) return alternate;
      const goal = selectedGoal();
      return `<div class="flow">${ui.head(t('Reto de 21 días', '21-day challenge'), t('Tu guía alimenticia y rutina, día por día.', 'Your meal guide and workout, day\u00a0by\u00a0day.'), t('RETOS Y PLANES', 'CHALLENGES AND PLANS'))}
        ${preview()}
        ${ui.section(t('Objetivo', 'Goal'), goalSelector())}
        ${ui.section(t('Qué incluye', 'What’s included'), ui.list(guideIncludes()))}
        ${ui.section(t('Qué no incluye', 'What’s not included'), ui.list(guideExcludes()))}
        ${disclosure(t('Qué necesitas', 'What you need'), ui.list(requirements()))}
        ${refundDisclosure('guide')}
        <section class="stack"><p class="meta">${t('Precio previsto', 'Expected price')}</p><p class="price">30 USD</p><p class="helper">${t('Verás el precio en la tienda antes de pagar.', 'You’ll see the price in the store before paying.')}</p>
          ${ui.link(t('Comprobar los requisitos', 'Check the requirements'), 'elegibilidad', 'accent', {kind: 'guide', goal, product: `guide_${goal}`})}
        </section>${roleNote()}</div>`;
    },
    bind: bindSelectors,
  });

  CF.register('plan', {
    render() {
      const alternate = alternativeState('plan');
      if (alternate) return alternate;
      const weeks = selectedWeeks();
      return `<div class="flow">${ui.head(t('Plan personalizado', 'Personal plan'), t('Hecho por Marcos para ti.', 'Made for you by Marcos.'), t('RETOS Y PLANES', 'CHALLENGES AND PLANS'))}
        ${preview()}
        ${ui.section(t('Duración', 'Length'), weekSelector())}
        ${ui.section(t('Qué incluye', 'What’s included'), ui.list(planIncludes()))}
        ${ui.section(t('Qué no incluye', 'What’s not included'), ui.list(planExcludes()))}
        ${disclosure(t('Qué necesitas', 'What you need'), ui.list(requirements()))}
        ${refundDisclosure('plan')}
        <section class="stack"><p class="meta">${e(t(`Precio previsto · ${weeks} semanas`, `Expected price · ${weeks} weeks`))}</p><p class="price" id="plan-price">${priceByWeeks[weeks]} USD</p><p class="helper">${t('Verás el precio en la tienda antes de pagar.', 'You’ll see the price in the store before paying.')}</p>
          ${ui.link(t('Comprobar los requisitos', 'Check the requirements'), 'elegibilidad', 'accent', {kind: 'plan', weeks: String(weeks), product: `plan_${weeks}`})}
        </section>${roleNote()}</div>`;
    },
    bind: bindSelectors,
  });

  const progressViews = () => ({
    form_pending: {
      title: t('Llena tu formulario', 'Fill in your form'),
      text: t('Necesitamos unas respuestas para preparar tu plan.', 'We need a few answers to prepare your plan.'),
      step: 0, action: ui.link(t('Llenar formulario', 'Fill in the form'), 'formulario'),
    },
    in_review: {
      title: t('Plan en preparación', 'Plan in preparation'),
      text: t('El formulario de muestra está en revisión.', 'The sample form is under review.'),
      step: 1, action: ui.link(t('Corregir formulario', 'Correct the form'), 'formulario', 'secondary', {stage: 'review'}),
    },
    delivered: {
      title: t('Plan de ejemplo listo', 'Sample plan ready'),
      text: t('Estado de entrega de muestra; no hay un plan personal cargado.', 'Sample delivery state; no personal plan is loaded.'), step: 2, action: '',
    },
    not_viable: {
      title: t('Plan no viable', 'Plan cannot proceed'),
      text: t('El estado de muestra indica que el plan no puede continuar.', 'The sample status indicates that the plan cannot proceed.'),
      icon: 'chat', action: '',
    },
    refunded: {
      title: t('Reembolso de ejemplo', 'Sample refund'),
      text: t('Este estado de muestra no representa un cobro ni una devolución reales.', 'This sample state does not represent a real charge or refund.'), icon: 'check', action: '',
    },
  });
  function timeline(step) {
    const labels = [t('Formulario', 'Form'), t('Preparación', 'Preparation'), t('Entrega', 'Delivery')];
    return `<ol class="timeline" aria-label="${t('Etapas del plan', 'Plan stages')}">${labels.map((label, index) => {
      const done = index < step || step === 2;
      const current = index === step;
      return `<li class="step ${done ? 'done' : ''} ${current ? 'current' : ''}"${current ? ' aria-current="step"' : ''}><span class="step-marker" aria-hidden="true">${done ? ui.icon('check') : index + 1}</span><span>${e(label)}</span></li>`;
    }).join('')}</ol>`;
  }
  CF.register('seguimiento', {
    render() {
      const alternate = alternativeState('seguimiento');
      if (alternate) return alternate;
      let state = CF.state === 'ready' ? 'in_review' : CF.state;
      if (['active', 'paused'].includes(state)) state = 'delivered';
      const data = progressViews()[state] || progressViews().in_review;
      const chatViewOn = CF.params.get('chat') === 'on';
      const deliveredAction = state === 'delivered'
        ? (chatViewOn ? ui.button(t('Ver mi plan', 'See my plan'), 'open-plan-preview') : ui.notice(t('Mi plan', 'My plan'), t('Esta función todavía no está disponible.', 'This feature is not available yet.')))
        : '';
      const message = CF.memory.progressMessage ? ui.notice(t('Mi plan', 'My plan'), CF.memory.progressMessage) : '';
      return `<div class="flow">${ui.head(t('Seguimiento', 'Plan progress'), t('Plan personalizado', 'Personal plan'))}
        ${progressBadge()}
        <section class="stack"><h2>${e(data.title)}</h2><p>${e(data.text)}</p>
        ${typeof data.step === 'number' ? timeline(data.step) : ''}
        ${data.action}${deliveredAction}${message}</section>
        ${roleNote()}</div>`;
    },
    bind() {
      document.getElementById('open-plan-preview')?.addEventListener('click', () => {
        CF.memory.progressMessage = t('Vista de revisión: no se ha cargado ningún plan personal ni se ha consultado una cuenta.', 'Review view: no personal plan has been loaded and no account has been accessed.');
        CF.refresh();
        CF.announce(CF.memory.progressMessage);
      });
    },
  });
})();
