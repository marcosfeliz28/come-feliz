const params=new URLSearchParams(location.search);
const lang=params.get('lang')==='en'?'en':'es',state=params.get('state')==='empty'?'empty':'data',hiddenNumbers=params.get('numbers')==='off';
document.documentElement.lang=lang;
document.body.classList.toggle('dark',params.get('theme')==='dark');
document.body.classList.toggle('compact',params.get('w')==='320');
document.body.classList.toggle('large',params.get('large')==='1');
const fixture={kcal:1120,goal:2000,meals:2,macros:[{key:'protein',value:62,goal:120},{key:'carbs',value:130,goal:250},{key:'fat',value:37,goal:70}]};
const copy={
  es:{title:'Tu día, de un vistazo',sample:'DATOS DE EJEMPLO',emptySample:'ESTADO VACÍO · EJEMPLO',goal:'Meta',remaining:'Te quedan',above:'Por encima de la meta',registered:'registradas',noEntries:'Aún no has registrado nada',noEntriesShort:'Sin registros',noNumbers:'2 comidas anotadas hoy',noNumbersEmpty:'Todavía no anotas nada hoy',noNumbersHint:'Proteína, vegetales y una grasa en tu plato. Sin cifras, a tu ritmo.',macro:['Proteína','Carbohidratos','Grasa'],ringHint:'Ver macros',kcalHint:'Ver calorías',goalHint:'Cambiar meta',demo:'Vista de diseño: la meta se edita en la app.'},
  en:{title:'Your day at a glance',sample:'SAMPLE DATA',emptySample:'EMPTY STATE · SAMPLE',goal:'Goal',remaining:'Left',above:'Above goal',registered:'logged',noEntries:'Nothing logged yet',noEntriesShort:'Nothing logged',noNumbers:'2 meals logged today',noNumbersEmpty:'Nothing logged today',noNumbersHint:'Protein, vegetables and a fat on your plate. No numbers, at your pace.',macro:['Protein','Carbohydrates','Fat'],ringHint:'View macros',kcalHint:'View calories',goalHint:'Change goal',demo:'Design preview: the goal is edited in the app.'}
}[lang];
const number=(n)=>new Intl.NumberFormat(lang==='es'?'en-US':'en-US').format(n);
const set=(id,value)=>document.getElementById(id).textContent=value;
set('moduleTitle',copy.title);set('fixture',state==='empty'?copy.emptySample:copy.sample);set('goalLabel',copy.goal);set('registered',copy.registered);set('remainingLabel',copy.remaining);set('emptyDetail',copy.noEntries);set('wordsTitle',state==='empty'?copy.noNumbersEmpty:copy.noNumbers);set('wordsDetail',copy.noNumbersHint);
set('ringNumber',number(fixture.kcal));set('ringUnit','kcal');set('goalValue',number(fixture.goal)+'\u00a0kcal');set('remainingLabel',fixture.kcal>fixture.goal?copy.above:copy.remaining);set('remainingValue',number(Math.abs(fixture.goal-fixture.kcal))+'\u00a0kcal');
document.getElementById('goalButton').setAttribute('aria-label',copy.goalHint);
const macroList=document.getElementById('macroList');
fixture.macros.forEach((m,i)=>{
  const row=document.createElement('div');row.className='macro-row';row.setAttribute('aria-label',lang==='es'?`${copy.macro[i]} ${m.value} de ${m.goal} gramos`:`${copy.macro[i]} ${m.value} of ${m.goal} grams`);
  const line=document.createElement('div');line.className='macro-line';const name=document.createElement('span');name.textContent=copy.macro[i];const value=document.createElement('strong');value.textContent=`${m.value} / ${m.goal}\u00a0g`;line.append(name,value);
  const bar=document.createElement('div');bar.className='bar';bar.setAttribute('aria-hidden','true');const fill=document.createElement('span');fill.style.setProperty('--pct',`${Math.min(100,100*m.value/m.goal)}%`);fill.style.setProperty('--bar-color',`var(--${m.key})`);bar.append(fill);row.append(line,bar);macroList.append(row);
});
const ring=document.querySelector('.ring-progress');ring.style.strokeDashoffset=String(370.71*(1-Math.min(1,fixture.kcal/fixture.goal)));
const ringButton=document.getElementById('ringButton');let ringView='kcal';
document.querySelectorAll('.macro-progress').forEach((circle,i)=>{const radius=[59,47,35][i],circumference=2*Math.PI*radius,m=fixture.macros[i];circle.style.strokeDasharray=String(circumference);circle.style.strokeDashoffset=String(circumference*(1-(state==='empty'?0:Math.min(1,m.value/m.goal))))});
['pctProtein','pctCarbs','pctFat'].forEach((id,i)=>set(id,`${(lang==='es'?['P','C','G']:['P','C','F'])[i]} ${state==='empty'?0:Math.round(100*fixture.macros[i].value/fixture.macros[i].goal)}%`));
ringButton.addEventListener('click',()=>{ringView=ringView==='kcal'?'macros':'kcal';ringButton.classList.toggle('macro-view',ringView==='macros');ringButton.setAttribute('aria-label',ringView==='kcal'?copy.ringHint:copy.kcalHint)});
ringButton.setAttribute('aria-label',copy.ringHint);
document.getElementById('goalButton').addEventListener('click',()=>set('demoStatus',copy.demo));
if(state==='empty'){set('ringNumber','');set('ringUnit',copy.noEntriesShort);ring.style.strokeDashoffset='370.71';document.getElementById('registered').hidden=true;document.getElementById('remainingLabel').hidden=true;document.getElementById('remainingValue').hidden=true;document.getElementById('emptyMessage').hidden=false;document.getElementById('macroSection').hidden=true;ringButton.setAttribute('aria-label',copy.ringHint)}
if(hiddenNumbers){document.getElementById('summary').hidden=true;document.getElementById('macroSection').hidden=true;document.getElementById('emptyMessage').hidden=true;const words=document.getElementById('wordsMessage');words.hidden=false;words.classList.toggle('empty',state==='empty');words.setAttribute('aria-label',`${state==='empty'?copy.noNumbersEmpty:copy.noNumbers}. ${copy.noNumbersHint}`)}
