/* Come Feliz · editorial v2. Local demonstration only: no network, storage, microphone or permissions. */
(function () {
  'use strict';
  const C = window.CF;
  const U = C.ui;
  const T = (es, en) => C.t(es, en);
  const E = (value) => U.escape(String(value == null ? '' : value));
  const stateName = () => String(C.state || 'ready');
  const badge = (es, en) => '<p class="badge">' + E(T(es, en)) + '</p>';
  const alertBox = (title, text) => '<div class="validation-summary field-error" role="alert"><strong>' + E(title) + '</strong><p>' + E(text) + '</p></div>';
  const scrollToStart = () => {
    const content = document.getElementById('content');
    if (content) content.scrollTop = 0;
  };
  const refreshAtStart = (message) => {
    C.refresh();
    scrollToStart();
    const target = document.getElementById('question-title') || document.getElementById('review-title') || document.querySelector('#eligibility-form .question-title') || document.getElementById('content');
    if (target) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    if (message) C.announce(message);
  };
  const bindClick = (id, action) => {
    const node = document.getElementById(id);
    if (node) node.addEventListener('click', action);
  };
  const actionPair = (back, next) => '<div class="split form-actions">' + back + next + '</div>';
  const previewResult = (text) => '<div class="notice demo-result" role="status"><strong>' + E(T('Demostración', 'Demonstration')) + '</strong><p>' + E(text) + '</p></div>';

  // Exact Spanish questions and option strings: src/lib/intakeForm.ts PROVISIONAL_QUESTIONS (b30103f7).
  // English is a faithful design translation, not a reviewed clinical questionnaire.
  const intakeQuestions = [
    { id: 'objetivo', type: 'one', required: true, text: ['¿Cuál es tu objetivo principal?', 'What is your main goal?'], options: [['Bajar grasa', 'Lose body fat'], ['Ganar músculo', 'Build muscle'], ['Mantenerme y sentirme mejor', 'Maintain and feel better']] },
    { id: 'experiencia', type: 'one', required: true, text: ['¿Cuánta experiencia tienes entrenando?', 'How much training experience do you have?'], options: [['Ninguna', 'None'], ['Algo (menos de 6 meses)', 'Some (less than 6 months)'], ['Bastante (más de 6 meses)', 'A lot (more than 6 months)']] },
    { id: 'dias', type: 'one', required: true, text: ['¿Cuántos días a la semana puedes entrenar?', 'How many days a week can you train?'], options: [['2', '2'], ['3', '3'], ['4', '4'], ['5 o más', '5 or more']] },
    { id: 'lugar', type: 'one', required: true, text: ['¿Dónde vas a entrenar?', 'Where will you train?'], options: [['En casa sin equipo', 'At home without equipment'], ['En casa con algo de equipo', 'At home with some equipment'], ['En el gimnasio', 'At the gym']] },
    { id: 'comidas', type: 'one', required: true, text: ['¿Cuántas comidas haces al día?', 'How many meals do you eat a day?'], options: [['3', '3'], ['4', '4'], ['5', '5']] },
    { id: 'no_come', type: 'text', required: false, text: ['¿Qué alimentos no comes o no te gustan?', 'Which foods do you avoid or dislike?'] },
    { id: 'alergias', type: 'boolean', required: true, text: ['¿Tienes alguna alergia a alimentos?', 'Do you have any food allergies?'], help: ['Si dices que sí, cuéntaselo a Marcos en la siguiente pregunta.', 'If you answer yes, tell Marcos in the next question.'] },
    { id: 'limitaciones', type: 'text', required: false, text: ['¿Algún dolor o lesión que limite el ejercicio? ¿Algo más que Marcos deba saber?', 'Any pain or injury that limits exercise? Anything else Marcos should know?'] }
  ];
  const intakeConsent = () => T(
    'Entiendo que Marcos es coach de entrenamiento, no médico ni nutricionista, y que si tengo una condición de salud debo consultar con mi médico antes de empezar.',
    'I understand that Marcos is a training coach, not a doctor or a nutritionist, and that if I have a health condition I must consult my doctor before starting.'
  );
  const sampleAnswers = () => ({ objetivo: 'Mantenerme y sentirme mejor', experiencia: 'Ninguna', dias: '3', lugar: 'En casa sin equipo', comidas: '3', no_come: '', alergias: false, limitaciones: '' });
  function getIntake() {
    if (!C.memory.intake) {
      const seedReview = C.params.get('stage') === 'review' || ['send_error', 'error', 'sent'].includes(stateName());
      const requestedStep = Number(C.params.get('step'));
      const startStep = Number.isFinite(requestedStep) ? Math.max(0, Math.min(intakeQuestions.length - 1, Math.floor(requestedStep))) : 0;
      C.memory.intake = {
        answers: seedReview ? sampleAnswers() : {},
        step: seedReview ? intakeQuestions.length : startStep,
        confirmed: stateName() === 'sent',
        problem: ['send_error', 'error'].includes(stateName()) ? 'send' : null,
        result: stateName() === 'sent' ? 'demonstration' : null,
        requestClear: false,
        returnToReview: false,
        demoNotice: ''
      };
    }
    return C.memory.intake;
  }
  function answerValid(q, value) {
    if (q.type === 'one') return q.options.some((option) => option[0] === value);
    if (q.type === 'boolean') return typeof value === 'boolean';
    return !q.required || (typeof value === 'string' && value.trim() !== '');
  }
  const allIntakeValid = (m) => intakeQuestions.every((q) => answerValid(q, m.answers[q.id]));
  function localizedAnswer(q, value) {
    if (q.type === 'boolean') return typeof value !== 'boolean' ? T('Sin responder', 'Not answered') : value ? T('Sí', 'Yes') : T('No', 'No');
    if (q.type === 'one') {
      const option = q.options.find((item) => item[0] === value);
      return option ? T(option[0], option[1]) : T('Sin responder', 'Not answered');
    }
    return typeof value === 'string' && value.trim() ? value.trim() : T('Sin respuesta · opcional', 'No answer · optional');
  }
  const reviewQuestion = (q) => T(q.id === 'experiencia' ? q.text[0].replace('tienes entrenando?', 'tienes\u00a0entrenando?') : q.text[0], q.text[1]);
  function questionInput(q, value) {
    if (q.type === 'text') {
      return '<label class="field" for="intake-answer">' + E(T('Tu respuesta', 'Your answer')) +
        '<textarea id="intake-answer" rows="4" maxlength="1000" aria-describedby="intake-optional">' + E(value || '') + '</textarea></label>' +
        '<p class="helper muted" id="intake-optional">' + E(T('Puedes dejar esta respuesta en blanco.', 'You can leave this answer blank.')) + '</p>';
    }
    const choices = q.type === 'boolean' ? [[true, T('Sí', 'Yes')], [false, T('No', 'No')]] : q.options.map((option) => [option[0], T(option[0], option[1])]);
    return '<div class="choices" role="radiogroup" aria-labelledby="question-title">' + choices.map(([key, label], index) =>
      '<label class="choice" for="intake-choice-' + index + '"><input type="radio" id="intake-choice-' + index + '" name="intake-answer" value="' + E(key) + '"' +
      (value === key ? ' checked' : '') + '><span>' + E(label) + '</span></label>'
    ).join('') + '</div>';
  }
  function renderIntake() {
    const status = stateName();
    const m = getIntake();
    const title = U.head(T('Tu formulario', 'Your questionnaire'), T('Preguntas para preparar un plan de entrenamiento.', 'Questions to help prepare a training plan.'));
    const context = badge('Cuestionario de muestra', 'Sample questionnaire');
    if (status === 'loading') return title + U.state({ title: T('Cargando formulario', 'Loading questionnaire'), text: T('Espera un momento.', 'Please wait a moment.'), icon: 'clock' });
    if (status === 'empty' || status === 'closed') return title + U.state({ title: T('No hay un formulario abierto', 'No open questionnaire'), text: T('El formulario estará disponible cuando corresponda a tu plan.', 'The questionnaire will be available when it is needed for your plan.'), icon: 'plan', action: U.link(T('Volver a servicios', 'Back to services'), 'servicios', 'secondary') });
    if (status === 'no_account') return title + U.state({ title: T('Vincula tu cuenta', 'Link your account'), text: T('Inicia sesión con Apple o Google en Ajustes para continuar.', 'Sign in with Apple or Google in Settings to continue.'), icon: 'lock', action: U.button(T('Ir a Ajustes', 'Go to Settings'), 'intake-settings', 'secondary') }) + (m.demoNotice ? previewResult(m.demoNotice) : '');
    if (status === 'off') return title + U.state({ title: T('Formulario no disponible', 'Questionnaire unavailable'), text: T('Este servicio todavía no está disponible en la app.', 'This service is not available in the app yet.'), icon: 'plan', action: U.link(T('Ver servicios', 'View services'), 'servicios', 'secondary') });
    if (m.result) return U.head(T('Revisión completada', 'Review completed')) + context + previewResult(T('No se enviaron datos. Puedes volver a revisar las respuestas de esta muestra.', 'No data was sent. You can review the answers in this sample again.')) +
      '<div class="stack">' + U.button(T('Volver a revisar', 'Review again'), 'intake-review-again', 'secondary') + U.link(T('Volver a Coach', 'Back to Coach'), 'coach', 'quiet') + '</div>';
    if (m.step === intakeQuestions.length) {
      return U.head(T('Revisa tus respuestas', 'Review your answers'), T('Puedes corregirlas antes de confirmar.', 'You can edit them before confirming.')) + context +
        '<section class="stack" aria-labelledby="review-title"><h2 id="review-title" tabindex="-1">' + E(T('Tu resumen', 'Your summary')) + '</h2>' +
        intakeQuestions.map((q, index) => '<div class="review-row"><div class="grow"><p class="muted">' + E(reviewQuestion(q)) + '</p><p class="answer-value">' + E(localizedAnswer(q, m.answers[q.id])) + '</p></div>' +
          U.button(T('Editar', 'Edit'), 'intake-edit-' + index, 'quiet', 'aria-label="' + E(T('Editar respuesta: ', 'Edit answer: ') + T(q.text[0], q.text[1])) + '"') + '</div>').join('') + '</section>' +
        '<section class="flow"><h2>' + E(T('Antes de enviar', 'Before sending')) + '</h2><label class="choice"><input type="checkbox" id="intake-confirm"' + (m.confirmed ? ' checked' : '') + '><span>' + E(intakeConsent()) + '</span></label>' +
        (m.problem ? alertBox(T('No se pudo enviar · Ejemplo', 'Could not send · Example'), T('Tus respuestas siguen aquí. Revisa la conexión y vuelve a intentarlo.', 'Your answers are still here. Check your connection and try again.')) : '') +
        (!allIntakeValid(m) ? alertBox(T('Revisa las respuestas', 'Review the answers'), T('Falta al menos una respuesta obligatoria.', 'At least one required answer is missing.')) : '') +
        U.button(m.problem ? T('Reintentar · Ejemplo', 'Retry · Example') : T('Enviar a Marcos', 'Send to Marcos'), 'intake-send', 'primary', (!m.confirmed || !allIntakeValid(m) ? 'disabled' : '')) +
        '<p class="helper muted">' + E(T('La confirmación es necesaria para continuar.', 'Confirmation is required to continue.')) + '</p></section>' +
        '<div class="flow">' + U.button(T('Volver a las preguntas', 'Back to questions'), 'intake-return', 'quiet') + U.button(T('Borrar respuestas', 'Clear answers'), 'intake-clear', 'quiet') +
        (m.requestClear ? U.notice(T('¿Borrar tus respuestas?', 'Clear your answers?'), T('Esta acción vacía el cuestionario de la muestra.', 'This clears the demonstration questionnaire.')) + U.button(T('Sí, borrar respuestas', 'Yes, clear answers'), 'intake-clear-confirm', 'secondary') : '') + '</div>';
    }
    const q = intakeQuestions[m.step];
    const count = m.step + 1;
    const isValid = answerValid(q, m.answers[q.id]);
    const progress = '<div class="form-progress"><span class="meta">' + E(T('Pregunta ', 'Question ') + count + T(' de ', ' of ') + intakeQuestions.length) + '</span><span class="muted">' + E(q.required ? T('Obligatoria', 'Required') : T('Opcional', 'Optional')) + '</span></div>';
    return title + context + progress + '<section class="flow"><h2 class="question-title" id="question-title" tabindex="-1">' + E(T(q.text[0], q.text[1])) + '</h2>' +
      (q.help ? '<p class="helper muted">' + E(T(q.help[0], q.help[1])) + '</p>' : '') +
      '<form id="intake-form" novalidate>' + questionInput(q, m.answers[q.id]) + '<div class="flow">' + actionPair(
        U.button(T('Anterior', 'Previous'), 'intake-previous', 'secondary', m.step === 0 ? 'disabled' : ''),
        U.button(m.returnToReview ? T('Guardar cambio', 'Save change') : count === intakeQuestions.length ? T('Revisar respuestas', 'Review answers') : T('Siguiente', 'Next'), 'intake-next', 'primary', 'type="submit"' + (!isValid ? ' disabled' : ''))
      ) + '</div></form></section>' + '<p class="helper muted">' + E(T('Puedes volver atrás y cambiar cualquier respuesta.', 'You can go back and change any answer.')) + '</p>';
  }
  function bindIntake() {
    const m = getIntake();
    bindClick('intake-settings', () => { m.demoNotice = T('En la app, esta acción abre Ajustes. La muestra no inicia sesión ni abre cuentas.', 'In the app, this opens Settings. The demonstration does not sign in or open accounts.'); C.refresh(); C.announce(m.demoNotice); });
    bindClick('intake-review-again', () => { m.result = null; m.step = intakeQuestions.length; refreshAtStart(); });
    bindClick('intake-return', () => { m.step = 0; refreshAtStart(); });
    bindClick('intake-clear', () => { m.requestClear = !m.requestClear; C.refresh(); });
    bindClick('intake-clear-confirm', () => { C.memory.intake = null; C.params.delete('stage'); C.params.delete('step'); C.state = 'ready'; refreshAtStart(T('Respuestas borradas.', 'Answers cleared.')); });
    intakeQuestions.forEach((q, index) => bindClick('intake-edit-' + index, () => { m.step = index; m.returnToReview = true; m.problem = null; refreshAtStart(T('Editar respuesta.', 'Edit answer.')); }));
    const confirmation = document.getElementById('intake-confirm');
    if (confirmation) confirmation.addEventListener('change', () => {
      m.confirmed = confirmation.checked;
      const send = document.getElementById('intake-send');
      if (send) send.disabled = !m.confirmed || !allIntakeValid(m);
    });
    bindClick('intake-send', () => {
      if (!m.confirmed || !allIntakeValid(m)) return;
      // A local demonstration ends in an explicit demonstration result, never a server receipt.
      m.result = 'demonstration';
      m.problem = null;
      refreshAtStart(T('Demostración: no se enviaron datos.', 'Demonstration: no data was sent.'));
    });
    if (m.step >= intakeQuestions.length) return;
    const q = intakeQuestions[m.step];
    const updateNext = () => {
      const next = document.getElementById('intake-next');
      if (next) next.disabled = !answerValid(q, m.answers[q.id]);
    };
    const text = document.getElementById('intake-answer');
    if (text) text.addEventListener('input', () => { m.answers[q.id] = text.value.slice(0, 1000); m.problem = null; updateNext(); });
    document.querySelectorAll('input[name="intake-answer"]').forEach((input) => input.addEventListener('change', () => {
      m.answers[q.id] = q.type === 'boolean' ? input.value === 'true' : input.value;
      m.problem = null;
      updateNext();
    }));
    bindClick('intake-previous', () => { if (m.step > 0) { m.step -= 1; refreshAtStart(); } });
    const form = document.getElementById('intake-form');
    if (form) form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!answerValid(q, m.answers[q.id])) return;
      m.step = m.returnToReview ? intakeQuestions.length : m.step + 1;
      m.returnToReview = false;
      refreshAtStart(m.step === intakeQuestions.length ? T('Revisa tus respuestas.', 'Review your answers.') : T('Pregunta ', 'Question ') + (m.step + 1) + T(' de 8.', ' of 8.'));
    });
  }

  const healthQuestions = [
    { id: 'pregnancy', femaleOnly: true, text: ['¿Estás embarazada o dando el pecho?', 'Are you pregnant or breastfeeding?'] },
    { id: 'eatingDisorder', text: ['¿Tienes o has tenido un trastorno de la alimentación, como anorexia, bulimia o\u00a0atracones?', 'Do you have, or have you had, an eating disorder such as anorexia, bulimia or binge eating?'] },
    { id: 'kidney', text: ['¿Tienes una enfermedad de los riñones?', 'Do you have kidney disease?'] },
    { id: 'glucoseMeds', text: ['¿Usas insulina u otro medicamento para bajar el azúcar en la sangre?', 'Do you use insulin or another medicine to lower blood sugar?'] },
    { id: 'heart', text: ['¿Tienes una enfermedad del corazón, o te han dicho que no hagas ejercicio?', 'Do you have heart disease, or have you been told not to exercise?'] }
  ];
  const currentHealthQuestions = () => healthQuestions.filter((q) => !q.femaleOnly || C.params.get('sex') !== 'male');
  const eligibilityConsent = () => C.params.get('kind') === 'guide' ? T('Entiendo que la guía es orientativa y no sustituye a mi médico ni a un nutricionista.', 'I understand that the guide is general guidance and does not replace my doctor or a nutritionist.') : T('Entiendo que el plan lo prepara un coach, no un médico, y que no sustituye la atención médica.', 'I understand that a coach, not a doctor, prepares the plan, and that it does not replace medical care.');
  function getEligibility() {
    if (!C.memory.eligibility) {
      const fixtures = ['eligible', 'not_eligible'].includes(stateName());
      const answers = {};
      if (fixtures) currentHealthQuestions().forEach((q) => { answers[q.id] = stateName() === 'not_eligible' && q.id === 'kidney'; });
      C.memory.eligibility = { answers, consent: fixtures, showResult: fixtures, attempted: false, problem: null };
    }
    return C.memory.eligibility;
  }
  function eligibilityResult(m) {
    if (!m.consent || currentHealthQuestions().some((q) => typeof m.answers[q.id] !== 'boolean')) return 'incomplete';
    return currentHealthQuestions().some((q) => m.answers[q.id] === true) ? 'not_eligible' : 'eligible';
  }
  function renderEligibility() {
    const title = U.head(T('Antes de comprar', 'Before buying'), T('Responde antes de continuar.', 'Answer before continuing.'));
    const context = badge('Requisitos de ejemplo', 'Sample requirements');
    if (stateName() === 'loading') return title + U.state({ title: T('Cargando requisitos', 'Loading requirements'), text: T('Espera un momento.', 'Please wait a moment.'), icon: 'clock' });
    if (stateName() === 'error') return title + U.state({ title: T('No se pudieron cargar los requisitos', 'Could not load the requirements'), text: T('Inténtalo otra vez. No se ha realizado ninguna compra.', 'Please try again. No purchase has been made.'), icon: 'error', action: U.button(T('Reintentar', 'Retry'), 'eligibility-retry', 'secondary') });
    if (stateName() === 'empty') return title + U.state({ title: T('Selecciona un servicio', 'Choose a service'), text: T('Los requisitos dependen del reto o del plan que elijas.', 'The requirements depend on the challenge or plan you choose.'), icon: 'plan', action: U.link(T('Ver servicios', 'View services'), 'servicios', 'secondary') });
    const m = getEligibility();
    const result = eligibilityResult(m);
    const questions = currentHealthQuestions();
    const rows = questions.map((q, index) => '<section class="stack eligibility-question" aria-labelledby="eligibility-label-' + q.id + '"><h2 class="question-title" id="eligibility-label-' + q.id + '" tabindex="-1">' + E(T(q.text[0], q.text[1])) + '</h2>' +
      '<div class="segmented" role="radiogroup" aria-labelledby="eligibility-label-' + q.id + '">' + [[true, T('Sí', 'Yes')], [false, T('No', 'No')]].map(([value, label]) =>
        '<label class="choice" for="health-' + q.id + '-' + value + '"><input id="health-' + q.id + '-' + value + '" type="radio" name="health-' + q.id + '" value="' + value + '" data-question="' + q.id + '"' +
        (m.answers[q.id] === value ? ' checked' : '') + '><span>' + E(label) + '</span></label>'
      ).join('') + '</div><p class="sr-only">' + E(T('Pregunta ', 'Question ') + (index + 1) + T(' de ', ' of ') + questions.length) + '</p></section>').join('');
    let resultMarkup = '';
    if (m.showResult && result === 'not_eligible') resultMarkup = '<section class="flow" id="eligibility-result" tabindex="-1">' + U.state({ title: T('Revisión de salud necesaria', 'Health review needed'), text: T('Tus respuestas activaron una restricción de esta vista previa. Consulta con tu médico antes de contratar el servicio. El contador de calorías sigue disponible.', 'Your answers triggered a restriction in this preview. Consult your doctor before purchasing the service. The calorie counter remains available.'), icon: 'error', tone: 'warning', action: U.link(T('Volver a servicios', 'Back to services'), 'servicios', 'secondary') }) + '</section>';
    if (m.showResult && result === 'eligible') resultMarkup = '<section class="flow" id="eligibility-result" tabindex="-1">' + U.state({ title: T('Respuestas completas', 'Answers complete'), text: T('Has completado las preguntas de esta vista previa. La compra todavía no está disponible.', 'You have completed the questions in this preview. Purchasing is not available yet.'), icon: 'check', action: U.button(T('Comprar · Próximamente', 'Buy · Coming soon'), 'buy-disabled', 'primary', 'disabled') }) +
      (C.params.get('kind') === 'guide' ? '<p class="helper muted">' + E(T('En la app podrás consultar la guía de ejemplo mientras no esté disponible la compra.', 'In the app, you can explore the sample guide while purchasing is unavailable.')) + '</p>' : '') + '</section>';
    if (m.showResult && result !== 'incomplete') return title + context + resultMarkup + U.button(T('Revisar respuestas', 'Review answers'), 'eligibility-edit', 'quiet');
    return title + context + '<form id="eligibility-form" class="flow" novalidate>' + rows +
      '<div class="flow"><label class="choice"><input id="eligibility-consent" type="checkbox"' + (m.consent ? ' checked' : '') + '><span>' + E(eligibilityConsent()) + '</span></label>' +
      (m.attempted && result === 'incomplete' ? alertBox(T('Faltan respuestas', 'Some answers are missing'), T('Responde todas las preguntas y confirma que has leído la información.', 'Answer every question and confirm that you have read the information.')) : '') +
      U.button(T('Comprobar requisitos', 'Check requirements'), 'eligibility-submit', 'primary', 'type="submit"' + (result === 'incomplete' ? ' disabled' : '')) +
      '<p class="helper muted">' + E(T('Esto no sustituye una consulta médica.', 'This does not replace a medical consultation.')) + '</p></div></form>' + resultMarkup;
  }
  function bindEligibility() {
    bindClick('eligibility-retry', () => { C.state = 'ready'; refreshAtStart(); });
    const m = getEligibility();
    bindClick('eligibility-edit', () => { m.showResult = false; refreshAtStart(); });
    const update = () => {
      m.showResult = false;
      const submit = document.getElementById('eligibility-submit');
      if (submit) submit.disabled = eligibilityResult(m) === 'incomplete';
      const result = document.getElementById('eligibility-result');
      if (result) result.remove();
    };
    document.querySelectorAll('input[data-question]').forEach((input) => input.addEventListener('change', () => { m.answers[input.dataset.question] = input.value === 'true'; update(); }));
    const consent = document.getElementById('eligibility-consent');
    if (consent) consent.addEventListener('change', () => { m.consent = consent.checked; update(); });
    const form = document.getElementById('eligibility-form');
    if (form) form.addEventListener('submit', (event) => {
      event.preventDefault();
      m.attempted = true;
      m.showResult = eligibilityResult(m) !== 'incomplete';
      C.refresh();
      const result = document.getElementById('eligibility-result');
      if (result) { result.focus({ preventScroll: true }); result.scrollIntoView({ block: 'start', behavior: 'auto' }); }
      C.announce(eligibilityResult(m) === 'not_eligible' ? T('Revisión de salud necesaria. Tus respuestas activaron una restricción de esta vista previa. Consulta con tu médico antes de contratar el servicio. El contador de calorías sigue disponible.', 'Health review needed. Your answers triggered a restriction in this preview. Consult your doctor before purchasing the service. The calorie counter remains available.') : eligibilityResult(m) === 'eligible' ? T('Requisitos de ejemplo completados. La compra no está disponible.', 'Sample requirements completed. Purchasing is unavailable.') : T('Faltan respuestas.', 'Some answers are missing.'));
    });
  }

  function getChat() {
    if (!C.memory.chat) C.memory.chat = {
      text: stateName() === 'send_error' ? T('¿Dónde puedo ver mi plan?', 'Where can I see my plan?') : '',
      notice: '',
      sendError: stateName() === 'send_error',
      push: false,
      audioNotice: '',
      privacyOpen: false,
      pushNotice: '',
      localState: null
    };
    return C.memory.chat;
  }
  const chatCurrentState = () => getChat().localState || stateName();
  const chatContext = () => badge('Conversación de ejemplo', 'Sample conversation');
  const chatHead = () => U.head(T('Mensajes', 'Messages'), T('Marcos Feliz · Coach de entrenamiento', 'Marcos Feliz · Training coach'));
  function chatPrivacy() {
    const m = getChat();
    return '<details class="details-row chat-options"' + (m.privacyOpen ? ' open' : '') + '><summary>' + U.icon('lock') + '<span>' + E(T('Privacidad y avisos', 'Privacy and notifications')) + '</span></summary><div class="stack"><p class="muted">' + E(T('Chat de ejemplo. Estos controles no activan avisos ni envío de mensajes.', 'Sample chat. These controls do not enable notifications or send messages.')) + '</p><label class="choice"><input type="checkbox" id="chat-notifications"' + (m.push ? ' checked' : '') + '><span>' + E(T('Avisarme cuando Marcos responda', 'Notify me when Marcos replies')) + '</span></label>' + (m.pushNotice ? '<p class="helper muted" role="status">' + E(m.pushNotice) + '</p>' : '') + '</div></details>';
  }
  function chatComposer(status) {
    const m = getChat();
    const sending = status === 'sending';
    return '<form id="chat-composer" class="composer flow" novalidate><label class="field" for="chat-message">' + E(T('Tu mensaje', 'Your message')) + '<textarea id="chat-message" rows="3" maxlength="4000" placeholder="' + E(T('Escribe tu mensaje', 'Write your message')) + '"' + (sending ? ' disabled' : '') + (m.sendError ? ' aria-invalid="true" aria-describedby="chat-send-error"' : '') + '>' + E(m.text) + '</textarea></label>' +
      (m.sendError ? '<div id="chat-send-error" class="field-error" role="alert"><p>' + E(T('No se pudo enviar. Tu borrador sigue aquí. Revisa la conexión e inténtalo otra vez.', 'Could not send. Your draft is still here. Check your connection and try again.')) + '</p></div>' : '') +
      '<div class="chat-controls split">' + U.button(sending ? T('Enviando…', 'Sending…') : m.sendError ? T('Reintentar', 'Retry') : T('Enviar', 'Send'), 'chat-send', 'primary', 'type="submit"' + (sending || !m.text.trim() ? ' disabled' : '') + (sending ? ' aria-busy="true"' : '')) + U.button(T('Audio', 'Audio'), 'chat-audio', 'secondary', sending ? 'disabled' : '') + '</div>' +
      (status === 'mic_blocked' ? U.notice(T('Micrófono desactivado', 'Microphone disabled'), T('Estado de ejemplo: acceso al micrófono desactivado. La muestra no graba ni cambia permisos.', 'Sample state: microphone access disabled. The demonstration does not record or change permissions.'), 'warning') + U.button(T('Abrir ajustes del teléfono', 'Open phone settings'), 'chat-open-settings', 'secondary') : '') +
      (m.audioNotice ? U.notice(T('Audio en el teléfono', 'Audio on your phone'), m.audioNotice) : '') +
      (m.notice ? previewResult(m.notice) : '') + '</form>';
  }
  function renderChat() {
    const m = getChat();
    const status = chatCurrentState();
    const head = chatHead();
    if (status === 'off') return head + badge('Vista de ejemplo', 'Sample view') + U.state({ title: T('Próximamente', 'Coming soon'), text: T('El chat todavía no está disponible. Mientras tanto, puedes escribir por WhatsApp.', 'Chat is not available yet. In the meantime, you can write on WhatsApp.'), icon: 'chat', action: U.button(T('Escribir por WhatsApp', 'Write on WhatsApp'), 'chat-whatsapp', 'secondary') }) + (m.notice ? previewResult(m.notice) : '');
    if (status === 'no_account') return head + U.state({ title: T('Vincula tu cuenta', 'Link your account'), text: T('Para escribirle al coach, inicia sesión con Apple o Google en Ajustes.', 'To write to your coach, sign in with Apple or Google in Settings.'), icon: 'lock', action: U.button(T('Ir a Ajustes', 'Go to Settings'), 'chat-account-settings', 'primary') }) + (m.notice ? previewResult(m.notice) : '');
    if (status === 'loading') return head + chatContext() + '<section class="stack" aria-busy="true" aria-label="' + E(T('Cargando mensajes', 'Loading messages')) + '"><p class="muted" role="status">' + E(T('Cargando mensajes…', 'Loading messages…')) + '</p><div class="message"><div class="skeleton"></div><div class="skeleton short"></div></div><div class="message mine"><div class="skeleton"></div></div></section>';
    if (status === 'error' || status === 'load_error') return head + chatContext() + U.state({ title: T('No se pudo cargar el chat', 'Could not load chat'), text: T('Revisa tu conexión y vuelve a intentarlo.', 'Check your connection and try again.'), icon: 'error', action: U.button(T('Reintentar', 'Retry'), 'chat-load-retry', 'primary') });
    const log = status === 'empty' ? '<div class="empty-state"><p>' + E(T('Todavía no hay mensajes.', 'No messages yet.')) + '</p></div>' : '<div class="message mine"><p>' + E(status === 'send_error' ? T('Gracias por revisar mi formulario.', 'Thank you for reviewing my questionnaire.') : T('¿Dónde puedo ver mi plan?', 'Where can I see my plan?')) + '</p><p class="meta muted">' + E(T('Tú · 10:24', 'You · 10:24')) + '</p></div>';
    const audioError = status === 'audio_error' ? U.notice(T('No se pudo grabar el audio', 'Could not record audio'), T('Estado de audio de ejemplo. La muestra no graba ni reproduce notas de voz.', 'Sample audio state. The demonstration does not record or play voice notes.'), 'warning') : '';
    return head + chatContext() + chatPrivacy() + '<section class="chat-log" aria-label="' + E(T('Mensajes de ejemplo', 'Sample messages')) + '">' + log + '</section>' + audioError + chatComposer(status) +
      '<div class="flow">' + U.button(T('Prefiero escribir por WhatsApp', 'I prefer to write on WhatsApp'), 'chat-whatsapp', 'quiet') + '</div>';
  }
  function bindChat() {
    const m = getChat();
    const status = chatCurrentState();
    bindClick('chat-load-retry', () => { m.localState = 'ready'; refreshAtStart(T('Se muestra la conversación de ejemplo. No se consultó un servidor.', 'The sample conversation is shown. No server was contacted.')); });
    bindClick('chat-whatsapp', () => { m.notice = T('En la app, esta acción abre WhatsApp. La muestra no abre la aplicación ni envía mensajes.', 'In the app, this opens WhatsApp. The demonstration does not open the app or send messages.'); C.refresh(); C.announce(m.notice); });
    ['chat-account-settings', 'chat-open-settings'].forEach((id) => bindClick(id, () => { m.notice = T('La apertura de Ajustes es una acción prevista para la app. La muestra no abre ajustes ni cambia permisos o cuentas.', 'Opening Settings is a planned action for the app. The demonstration does not open settings or change permissions or accounts.'); C.refresh(); C.announce(m.notice); }));
    const details = document.querySelector('.chat-options');
    if (details) details.addEventListener('toggle', () => { m.privacyOpen = details.open; });
    const push = document.getElementById('chat-notifications');
    if (push) push.addEventListener('change', () => {
      m.push = push.checked;
      m.pushNotice = T('Preferencia de ejemplo actualizada. No se activaron avisos en el teléfono.', 'Sample preference updated. No phone notifications were activated.');
      C.refresh();
      C.announce(m.pushNotice);
    });
    const message = document.getElementById('chat-message');
    if (message) message.addEventListener('input', () => {
      m.text = message.value.slice(0, 4000);
      const send = document.getElementById('chat-send');
      if (send) send.disabled = !m.text.trim() || status === 'sending';
    });
    bindClick('chat-audio', () => {
      m.audioNotice = T('Esta muestra no graba ni solicita acceso al micrófono. La grabación de notas de voz es un diseño previsto para la app.', 'This demonstration does not record or request microphone access. Voice-note recording is a planned design for the app.');
      C.refresh();
      C.announce(m.audioNotice);
    });
    const form = document.getElementById('chat-composer');
    if (form) form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!m.text.trim() || status === 'sending') return;
      m.notice = T('No se envió ningún mensaje. Tu borrador se conserva en esta muestra.', 'No message was sent. Your draft is kept in this demonstration.');
      // Keep draft and previous error intact; never append a fake successful receipt.
      C.refresh();
      C.announce(m.notice);
    });
  }

  C.register('elegibilidad', { render: renderEligibility, bind: bindEligibility });
  C.register('formulario', { render: renderIntake, bind: bindIntake });
  C.register('chat', { render: renderChat, bind: bindChat });
})();
