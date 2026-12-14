import ui,time,io,json,subprocess,numpy as np
from PIL import Image
T=json.load(open('e85/titulos.json')); inv={v:k for k,v in T.items()}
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
res=[]
for L in 'ABCDEFGHIJ':
    name='QA86 '+L
    ui.sh('am','force-stop',ui.P); time.sleep(2)
    ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://routines',ui.P); time.sleep(7)
    m=findtxt(lambda s:s=='Mías'); ui.tap(m[2],m[3]); time.sleep(2)
    done=False
    for k in range(14):
        ns=ui.nodes(); nm=[n for n in ns if n[0]==name]
        if nm:
            e=[n for n in ns if n[0]=='Empezar' and n[1]=='true' and 0<n[3]-nm[0][3]<500]
            if e: ui.tap(e[0][2],e[0][3]); done=True; break
        ui.sh('input','swipe','360','1250','360','600','400'); time.sleep(0.8)
    if not done: print(L,'rutina no encontrada',flush=True); continue
    time.sleep(5)
    for k in range(70):
        a=scroll_find(lambda s:s=='Anterior',4)
        if not a or header()[0].startswith('EJERCICIO 1 '): break
        ui.tap(a[2],a[3]); time.sleep(2); ui.sh('input','swipe','360','500','360','1300','300'); time.sleep(0.4)
    for step in range(1,15):
        ui.sh('input','swipe','360','500','360','1400','300'); time.sleep(0.7)
        h,nom=header(); r={'rutina':L,'cabecera':h,'nombre':nom,'id':inv.get(nom)}
        vt=scroll_find(lambda s:s=='Ver técnica',4)
        if not vt: r['error']='sin ver tecnica'; res.append(r); print(json.dumps(r,ensure_ascii=True),flush=True); break
        ui.tap(vt[2],vt[3]); time.sleep(2.2)
        d=scroll_find(lambda s:s.startswith('Ver la demostración:'),4)
        r['boton_demo']=bool(d); r['fallback_fotos']=('Final' in [n[0] for n in ui.nodes()])
        if d:
            ui.tap(d[2],d[3]); time.sleep(1.2)
            fr=[];t=time.time()
            while time.time()-t<5:
                b,f=shot(); fr.append(f[300:1500:5,40:680:5]); time.sleep(0.25)
            df=[float(np.abs(fr[k+1]-fr[k]).mean()) for k in range(len(fr)-1)]
            ns=[n[0] for n in ui.nodes()]
            r.update(pausar='Pausar' in ns,negros=sum(1 for f in fr if f.mean()<8),mov=sum(1 for x in df if x>0.8),de=len(df),max=round(max(df),1))
            r['pasa']=r['pausar'] and r['negros']==0 and r['mov']>=2
            if not r['pasa']: open('e86/fallo_%s_%d.png'%(L,step),'wb').write(b)
        res.append(r); print(json.dumps(r,ensure_ascii=True),flush=True)
        json.dump(res,open('e86/todos_en_rutinas.json','w'),indent=1,ensure_ascii=True)
        vs=scroll_find(lambda s:s=='Volver a la serie',4)
        if vs: ui.tap(vs[2],vs[3]); time.sleep(1.2)
        nx=scroll_find(lambda s:'iguiente' in s,6)
        if not nx: break
        ui.tap(nx[2],nx[3]); time.sleep(2.2)
