"""Build the V4 editable candidate from the preserved V3 specimen."""
from pathlib import Path

HERE = Path(__file__).resolve().parent
html = (HERE / "controles-editoriales-v3.html").read_text(encoding="utf-8")
html = html.replace("control editorial V3", "control editorial V4")
html = html.replace("controles-editoriales-v3.css", "controles-editoriales-v4.css")
start = html.index("    if(reviewParams.get('page')==='chat'){")
end = html.index("    if(reviewParams.get('review')==='switch')", start)
overlay = r"""    if(reviewParams.get('page')==='coach'){
      const identity=document.querySelector('#content .identity p');
      if(identity)identity.textContent='Foto de Marcos pendiente. Marcos Feliz · Coach de entrenamiento.';
      const action=[...document.querySelectorAll('#content .btn')].find(el=>el.textContent.includes('Ver servicios'));
      if(identity&&action)identity.closest('.identity').after(action);
    }
    if(reviewParams.get('page')==='chat'){
      const cipher=[...document.querySelectorAll('#content p')].find(el=>el.textContent.includes('Cifrado de extremo a extremo'));
      if(cipher)cipher.remove();
      const audio=document.getElementById('audio');if(audio){audio.disabled=true;audio.textContent='Audio no disponible'}
      const noticeSwitch=document.querySelector('.switch');if(noticeSwitch){noticeSwitch.querySelector('span').textContent='Avisos al habilitar el chat';noticeSwitch.querySelector('input').disabled=true}
      const switchNote=document.querySelector('#content .switch + p');if(switchNote)switchNote.textContent='Los avisos están desactivados en esta muestra.';
      if(reviewParams.get('state')==='send_error'){
        const send=document.getElementById('send');if(send){send.disabled=true;send.textContent='Enviar no disponible'}
        const error=document.querySelector('.notice[role=alert]');if(error)error.textContent='Ejemplo de error de envío: este mensaje no se envió. El chat de la app sigue desactivado.';
        const note=document.querySelector('#content .note strong');if(note)note.textContent='Estado de ejemplo, aún no implementado';
      }
    }
    if(reviewParams.get('page')==='elegibilidad'){
      const lead=document.querySelector('#content .lede');if(lead)lead.textContent='Unas preguntas de salud antes de continuar. Esta revisión inicial permanece en tu teléfono.';
      const note=[...document.querySelectorAll('#content .note')].find(el=>el.textContent.includes('Preguntas de ejemplo'));
      if(note){const strong=note.querySelector('strong'),p=note.querySelector('p');if(strong)strong.textContent='Contenido revisado';if(p)p.textContent='Una nutricionista revisa el contenido. Marcos es coach de entrenamiento.'}
      const submit=document.querySelector('#eligibility button[type=submit]');if(submit){submit.textContent='Ver si es para mí';submit.disabled=true;}
      const consent=document.querySelector('input[name=consent] + span');
      if(consent)consent.textContent=reviewParams.get('kind')==='guide'?'Entiendo que la guía es orientativa y no sustituye a mi médico ni a un nutricionista.':'Entiendo que el plan lo arma un coach, no un médico, y que mis respuestas se usarán solo para prepararlo.';
      const form=document.getElementById('eligibility');
      const update=()=>{if(submit&&form)submit.disabled=![...form.querySelectorAll('fieldset')].every(f=>f.querySelector('input:checked'))||!form.querySelector('input[name=consent]').checked};
      if(form)form.addEventListener('change',update);
      const result=reviewParams.get('state');
      if(form&&(result==='eligible'||result==='not_eligible')){
        form.hidden=true;
        const card=document.createElement('section');card.className='card eligibility-result';card.setAttribute('role','status');
        card.innerHTML=result==='eligible'?'<p class="eyebrow">REQUISITOS · EJEMPLO</p><h2>Puedes seguir</h2><p>Según tus respuestas, esto es para ti. La compra todavía no está disponible.</p><button class="btn action" type="button" disabled>Comprar · Próximamente</button>':'<p class="eyebrow">REQUISITOS · EJEMPLO</p><h2>Ahora no es para ti</h2><p>Por lo que respondiste, esto no es seguro sin un profesional. Habla con tu médico. El contador de calorías sigue disponible.</p>';
        form.before(card);
      }
    }
    if(reviewParams.get('review')==='middle')window.addEventListener('load',()=>setTimeout(()=>{const el=document.getElementById('content');el.scrollTop=Math.round((el.scrollHeight-el.clientHeight)/2)},50));
"""
html = html[:start] + overlay + html[end:]
(HERE / "controles-editoriales-v4.html").write_text(html, encoding="utf-8")
css = (HERE / "controles-editoriales-v3.css").read_text(encoding="utf-8")
css += """
/* V4: matte physical controls, full-width labels, and an honest unavailable state. */
body{--button-rest:0 1px 0 #ffffff20 inset,0 2px 5px #10201b16}
body.dark{--button-rest:0 1px 0 #ffffff12 inset,0 2px 5px #00000026}
.btn:not(:disabled){background:var(--ink);box-shadow:var(--button-rest)}
.btn.action:not(:disabled){background:var(--action)}
.btn:disabled{background:var(--soft);color:var(--muted);border:1px solid var(--line);opacity:1}
.compact-review #nav .tab{font-size:16px;letter-spacing:-.07em;white-space:normal}
.compact-review #nav .tab>span{transform:none;max-width:100%;text-align:center;overflow-wrap:anywhere}
.compact-review #nav{padding-left:1px;padding-right:1px}
.eligibility-result{padding:20px}
.eligibility-result h2{margin:8px 0 12px}
.eligibility-result p{margin-top:10px}
"""
(HERE / "controles-editoriales-v4.css").write_text(css, encoding="utf-8")
print("Built editable V4 HTML and CSS")
