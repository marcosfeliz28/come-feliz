import ui,time,io,json,subprocess,sys,numpy as np
from PIL import Image
T=json.load(open('e85/titulos.json')); inv={v:k for k,v in T.items()}
MODE=sys.argv[1]  # k | re
if MODE=='k':
    PLAN={'K':['press-de-pecho-en-el-piso','press-de-pecho-en-maquina','press-plano-con-barra','press-plano-mancuernas','puente-con-mancuerna']}; OUT='e86/zte_faltantes.json'; REPS=1
else:
    PLAN={'A':['cf-sw15-banded-lateral-walk'],'B':['cf-sw15-step-ups','curl-con-mancuernas','curl-martillo','elevacion-de-rodillas-en-estacion'],'C':['extension-de-cadera-en-maquina'],'D':['plank','press-cerrado-con-barra'],'F':['toques-de-talon'],'G':['extension-de-triceps-con-mancuerna']}; OUT='e86/zte_rechequeo.json'; REPS=2
def shot():
    b=subprocess.run(ui.A+['exec-out','screencap','-p'],capture_output=True).stdout
    return b,np.asarray(Image.open(io.BytesIO(b)).convert('L'),dtype=np.int16)
def findtxt(pred,y0=100,y1=1530):
    for n in ui.nodes():
        if pred(n[0]) and n[1]=='true' and y0<n[3]<y1: return n
def scroll_find(pred,tries=6):
    for k in range(tries):
        n=findtxt(pred)
        if n: return n
        ui.sh('input','swipe','360','1250','360','600','400'); time.sleep(0.7)
def header():
    ns=ui.nodes(); k=[n[0] for n in ns]; h=[x for x in k if x.startswith('EJERCICIO')]
    return (h[0],k[k.index(h[0])+1]) if h else ('?','?')
def measure():
    fr=[];raw=[];t=time.time()
    while time.time()-t<5:
        b,f=shot(); fr.append(f[300:1500:5,40:680:5]); raw.append(b); time.sleep(0.25)
    df=[float(np.abs(fr[k+1]-fr[k]).mean()) for k in range(len(fr)-1)]
    d0=[float(np.abs(f-fr[0]).mean()) for f in fr]
    return fr,raw,df,d0
res=[]
for L,want in PLAN.items():
    name='QA86 '+L
    ui.sh('am','force-stop',ui.P); time.sleep(2)
    ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://routines',ui.P); time.sleep(7)
    m=findtxt(lambda s:s=='Mías'); ui.tap(m[2],m[3]); time.sleep(2)
    done=False
    for k in range(20):
        ns=ui.nodes(); nm=[n for n in ns if n[0]==name]
        if nm:
            e=[n for n in ns if n[0]=='Empezar' and n[1]=='true' and 0<n[3]-nm[0][3]<500]
            if e: ui.tap(e[0][2],e[0][3]); done=True; break
        ui.sh('input','swipe','360','1250','360','600','400'); time.sleep(0.8)
    if not done: print(L,'rutina no encontrada',flush=True); res.append({'rutina':L,'error':'rutina no encontrada'}); continue
    time.sleep(5)
    for k in range(70):
        ui.sh('input','swipe','360','500','360','1400','300'); time.sleep(0.5)
        if header()[0].startswith('EJERCICIO 1 '): break
        a=scroll_find(lambda s:s=='Anterior',4)
        if not a: break
        ui.tap(a[2],a[3]); time.sleep(2); ui.sh('input','swipe','360','500','360','1300','300'); time.sleep(0.4)
    for step in range(1,15):
        ui.sh('input','swipe','360','500','360','1400','300'); time.sleep(0.7)
        h,nom=header(); i=inv.get(nom)
        vs=None
        if i in want:
            r={'rutina':L,'cabecera':h,'nombre':nom,'id':i}
            vt=scroll_find(lambda s:s=='Ver técnica',4)
            if not vt: r['error']='sin ver tecnica'
            else:
                ui.tap(vt[2],vt[3]); time.sleep(2.5)
                if MODE=='re': cap_=lambda n:open('e86/'+n,'wb').write(shot()[0])
                texts=[]; 
                ui.sh('input','swipe','360','500','360','1400','300'); time.sleep(0.5)
                if MODE=='re': cap_('rc_%s_tecnica_top.png'%i)
                for sc in range(7):
                    for n in ui.nodes():
                        if n[0] not in texts: texts.append(n[0])
                    if sc==6: break
                    ui.sh('input','swipe','360','1250','360','600','400'); time.sleep(0.6)
                if MODE=='re': cap_('rc_%s_tecnica_bottom.png'%i)
                r['nodos_tecnica']=texts
                ui.sh('input','swipe','360','500','360','1400','300'); time.sleep(0.5)
                for k in range(3): ui.sh('input','swipe','360','500','360','1400','300'); time.sleep(0.3)
                d=scroll_find(lambda s:s.startswith('Ver la demostración:'),8)
                r['boton_demo']=bool(d); r['fallback_fotos']=('Final' in texts)
                if d:
                    ui.tap(d[2],d[3]); time.sleep(1.2); r['medidas']=[]
                    for rep in range(REPS):
                        fr,raw,df,d0=measure()
                        ns=[n[0] for n in ui.nodes()]
                        m_=dict(pausar='Pausar' in ns,negros=sum(1 for f in fr if f.mean()<8),mov=sum(1 for x in df if x>0.8),de=len(df),max=round(max(df),1),max_vs_primero=round(max(d0),1))
                        m_['pasa']=m_['pausar'] and m_['negros']==0 and m_['mov']>=2
                        ex=int(np.argmax(d0))
                        if MODE=='re':
                            open('e86/rc_%s_m%d_primero.png'%(i,rep+1),'wb').write(raw[0]); open('e86/rc_%s_m%d_extremo.png'%(i,rep+1),'wb').write(raw[ex])
                        elif not m_['pasa']: open('e86/zte_falta_%s.png'%i,'wb').write(raw[ex])
                        else: open('e86/zte_k_%s.png'%i,'wb').write(raw[ex])
                        r['medidas'].append(m_); time.sleep(1)
                    r['pasa']=all(m['pasa'] for m in r['medidas'])
            res.append(r); print(json.dumps({k:v for k,v in r.items() if k!='nodos_tecnica'},ensure_ascii=True),flush=True)
            json.dump(res,open(OUT,'w'),indent=1,ensure_ascii=True)
            if len([x for x in res if x.get('rutina')==L])>=len(want): break
            vs=scroll_find(lambda s:s=='Volver a la serie',4)
            if vs: ui.tap(vs[2],vs[3]); time.sleep(1.2)
        nx=scroll_find(lambda s:'iguiente' in s,6)
        if not nx: break
        ui.tap(nx[2],nx[3]); time.sleep(2.2)
