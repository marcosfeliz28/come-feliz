import ui,time,io,json,subprocess,numpy as np,cv2
T=json.load(open('e85/titulos.json')); inv={v:k for k,v in T.items()}
TG={'curl-martillo':'B','elevacion-de-rodillas-en-estacion':'B','plank':'D','extension-de-triceps-con-mancuerna':'G'}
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
def measure(eid):
    p=subprocess.Popen(ui.A+['shell','screenrecord','--time-limit','6','/sdcard/qa86.mp4'])
    time.sleep(1); b=subprocess.run(ui.A+['exec-out','screencap','-p'],capture_output=True).stdout
    open('e86/mov_%s.png'%eid,'wb').write(b)
    p.wait(); time.sleep(1)
    subprocess.run(ui.A+['pull','/sdcard/qa86.mp4','e86/mov_%s.mp4'%eid],capture_output=True)
    ui.sh('rm','/sdcard/qa86.mp4')
    c=cv2.VideoCapture('e86/mov_%s.mp4'%eid); fr=[]
    while True:
        ok,f=c.read()
        if not ok: break
        g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY).astype(np.int16); H=g.shape[0]; s=H/1600
        fr.append(g[int(300*s):int(1500*s):3,::3])
    df=[float(np.abs(fr[k+1]-fr[k]).mean()) for k in range(len(fr)-1)]
    # peaks: local maxima above 0.5*max and >0.3
    mx=max(df) if df else 0
    pk=[k for k in range(1,len(df)-1) if df[k]>df[k-1] and df[k]>=df[k+1] and df[k]>max(0.3,0.5*mx)]
    return dict(frames=len(fr),shape=list(fr[0].shape) if fr else None,max=round(mx,2),mean=round(float(np.mean(df)),3) if df else 0,picos=len(pk),picos_idx=pk,df=[round(x,2) for x in df])
res={}
for eid,L in TG.items():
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
    if not done: res[eid]={'error':'rutina no encontrada'}; print(eid,res[eid],flush=True); continue
    time.sleep(5)
    ok=False
    for step in range(14):
        ui.sh('input','swipe','360','500','360','1400','300'); time.sleep(0.7)
        h,nom=header()
        if inv.get(nom)==eid: ok=True; break
        nx=scroll_find(lambda s:'iguiente' in s,6)
        if not nx: break
        ui.tap(nx[2],nx[3]); time.sleep(2.2)
    if not ok: res[eid]={'error':'ejercicio no hallado'}; print(eid,res[eid],flush=True); continue
    vt=scroll_find(lambda s:s=='Ver técnica',4); ui.tap(vt[2],vt[3]); time.sleep(2.2)
    d=scroll_find(lambda s:s.startswith('Ver la demostración:'),4)
    if not d: res[eid]={'error':'sin boton demo'}; print(eid,res[eid],flush=True); continue
    ui.tap(d[2],d[3]); time.sleep(1.2)
    pausar='Pausar' in [n[0] for n in ui.nodes()]
    r=measure(eid); r['pausar']=pausar; r['rutina']=L; res[eid]=r
    print(eid,{k:v for k,v in r.items() if k!='df'},flush=True)
    json.dump(res,open('e86/zte_movimiento_fino.json','w'),indent=1)
