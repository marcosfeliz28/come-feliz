const {chromium}=require('/opt/node-tools/node_modules/playwright');
exports.open=async(w,h,scheme)=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:w,height:h},locale:'es-ES',colorScheme:scheme});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('PAGEERR',e.message));await p.goto('http://localhost:'+(process.env.PORT||8105)+'/');await p.waitForTimeout(4000);return {b,p,ctx};};
exports.onboard=async(p)=>{
if(await p.getByText('Quiero llevar mi nutrición al día').count()){await p.getByText('Quiero llevar mi nutrición al día').click();await p.waitForTimeout(500);}await p.getByText('Empezar',{exact:true}).click();await p.waitForTimeout(500);
await p.getByText('Mujer',{exact:true}).click();await p.getByLabel('Año de nacimiento').fill('1990');
await p.getByText('Kilos y cm',{exact:true}).click();await p.waitForTimeout(200);await p.getByText('Tengo 18 años o más').click();
await p.getByLabel('Estatura, cm').fill('165');await p.getByLabel('Peso actual, kg').fill('65');
for(let i=0;i<8;i++){const t=await p.evaluate(()=>document.body.innerText);if(/Hoy/.test(t)&&/Ajustes/.test(t)&&/Progreso/.test(t))break;
const fin=p.getByText(/^(Siguiente|¡Listo|Empezar|Terminar|Comenzar|Listo|Finalizar|Guardar|Empezar a usar)/).first();if(await fin.count()===0)break;await fin.click();await p.waitForTimeout(700);}
await p.waitForTimeout(2500);};
