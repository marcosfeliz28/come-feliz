import ui_ou as ui,time,io,json,subprocess,sys,numpy as np
from PIL import Image
L=sys.argv[1]; mode=sys.argv[2]  # mode: demo | sinboton
T=json.load(open('e85/titulos.json')); inv={v:k for k,v in T.items()}
def shot():
    b=subprocess.run(ui.A+['exec-out','screencap','-p'],capture_output=True).stdout
    return b,np.asarray(Image.open(io.BytesIO(b)).convert('L'),dtype=np.int16)
def findtxt(pred,y0=100,y1=1200):
    for n in ui.nodes():
        if pred(n[0]) and n[1]=='true' and y0<n[3]<y1: return n
def scroll_find(pred,tries=6):
    for k in range(tries):
        n=findtxt(pred)
        if n: return n
        ui.sh('input','swipe','288','1000','288','450','400'); time.sleep(0.7)
def header():
    ns=ui.nodes(); k=[n[0] for n in ns]; h=[x for x in k if x.startswith('EJERCICIO')]
    return (h[0],k[k.index(h[0])+1]) if h else ('?','?')
name='QA86 '+L; res=[]
ui.sh('am','force-stop',ui.P); time.sleep(2)
ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://routines',ui.P); m=None
for k in range(15):
    time.sleep(3); m=findtxt(lambda s:s=='Mías')
    if m: break
ui.tap(m[2],m[3]); time.sleep(2)
done=False
for k in range(14):
    ns=ui.nodes(); nm=[n for n in ns if n[0]==name]
    if nm:
        e=[n for n in ns if n[0]=='Empezar' and n[1]=='true' and 0<n[3]-nm[0][3]<500]
        if e: ui.tap(e[0][2],e[0][3]); done=True; break
    ui.sh('input','swipe','288','1000','288','450','400'); time.sleep(0.8)
if not done: print('rutina no encontrada'); sys.exit(1)
time.sleep(5)
for k in range(70):
    a=scroll_find(lambda s:s=='Anterior',4)
    if not a or header()[0].startswith('EJERCICIO 1 '): break
    ui.tap(a[2],a[3]); time.sleep(2); ui.sh('input','swipe','288','400','288','1100','300'); time.sleep(0.4)
for step in range(1,8):
    ui.sh('input','swipe','288','400','288','1100','300'); time.sleep(0.7)
    h,nom=header(); r={'rutina':L,'cabecera':h,'nombre':nom,'id':inv.get(nom)}
    vt=scroll_find(lambda s:s=='Ver técnica',5)
    if not vt: r['error']='sin ver tecnica'; res.append(r); print(json.dumps(r,ensure_ascii=True),flush=True); break
    ui.tap(vt[2],vt[3]); time.sleep(2.5)
    tag='%s_%d_%s'%(L,step,r['id'])
    if mode=='ficha':
        f=scroll_find(lambda s:s=='Ver ficha del ejercicio',5)
        ui.tap(f[2],f[3]); time.sleep(3.5)
        r['ficha_top']=[n[0] for n in ui.nodes()]; ui.cap('fi_%s_a.png'%tag)
        ui.sh('input','swipe','288','1000','288','450','400'); time.sleep(0.8); ui.cap('fi_%s_b.png'%tag)
        r['ficha_b']=[n[0] for n in ui.nodes()]
        ui.sh('input','keyevent','4'); time.sleep(2)
        res.append(r); print(json.dumps(r,ensure_ascii=True),flush=True)
        json.dump(res,open('e86/run_%s_%s.json'%(L,mode),'w'),indent=1,ensure_ascii=True)
        vs=scroll_find(lambda s:s=='Volver a la serie',5)
        if vs: ui.tap(vs[2],vs[3]); time.sleep(1.2)
        nx=scroll_find(lambda s:'iguiente' in s,6)
        if not nx: break
        ui.tap(nx[2],nx[3]); time.sleep(2.5); continue
    if mode=='sinboton':
        ui.sh('input','swipe','288','400','288','1100','300'); time.sleep(0.6)
        ui.cap('sb_%s_top.png'%tag); r['nodos_top']=[n[0] for n in ui.nodes()]
        d=None; allnodes=[]; shots=0
        for k in range(8):
            ns=ui.nodes(); allnodes+= [n[0] for n in ns if n[0] not in allnodes]
            d=[n for n in ns if n[0].startswith('Ver la demostración')]
            if d: break
            ui.sh('input','swipe','288','1000','288','450','400'); time.sleep(0.7)
            ui.cap('sb_%s_s%d.png'%(tag,k)); shots+=1
        r['nodos_todos']=allnodes; r['boton_demo']=bool(d)
        if d: ui.cap('sb_%s_boton.png'%tag)
    else:
        d=scroll_find(lambda s:s.startswith('Ver la demostración:'),5)
        r['boton_demo']=bool(d)
    r['fallback_fotos']=('Final' in [n[0] for n in ui.nodes()])
    if d:
        dd=d[0] if isinstance(d,list) else d
        if isinstance(d,list):
            n=[x for x in ui.nodes() if x[0].startswith('Ver la demostración') and x[1]=='true']
            dd=n[0] if n else None
        if dd:
            r['texto_boton']=dd[0]; ui.tap(dd[2],dd[3]); time.sleep(1.2)
            fr=[];t=time.time();first=None
            while time.time()-t<5:
                b,f=shot(); first=first or b; fr.append(f[240:1150:5,30:540:5]); time.sleep(0.25)
            df=[float(np.abs(fr[k+1]-fr[k]).mean()) for k in range(len(fr)-1)]
            ns=[n[0] for n in ui.nodes()]
            r.update(pausar='Pausar' in ns,negros=sum(1 for f in fr if f.mean()<8),mov=sum(1 for x in df if x>0.8),de=len(df),max=round(max(df),1))
            r['pasa']=bool(r['pausar'] and r['negros']==0 and r['mov']>=2)
            open('e86/%s_demo_%s.png'%('ou' if mode=='demo' else 'sb',tag),'wb').write(b)
    res.append(r); print(json.dumps(r,ensure_ascii=True),flush=True)
    json.dump(res,open('e86/run_%s_%s.json'%(L,mode),'w'),indent=1,ensure_ascii=True)
    vs=scroll_find(lambda s:s=='Volver a la serie',5)
    if vs: ui.tap(vs[2],vs[3]); time.sleep(1.2)
    nx=scroll_find(lambda s:'iguiente' in s,6)
    if not nx: break
    ui.tap(nx[2],nx[3]); time.sleep(2.5)
