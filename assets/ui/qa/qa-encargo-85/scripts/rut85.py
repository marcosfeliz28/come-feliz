import ui,time,io,json,subprocess,numpy as np
from PIL import Image
def shot():
    b=subprocess.run(ui.A+['exec-out','screencap','-p'],capture_output=True).stdout
    return b,np.asarray(Image.open(io.BytesIO(b)).convert('L'),dtype=np.int16)
def findtxt(pred,y0=100,y1=1530):
    for n in ui.nodes():
        if pred(n[0]) and n[1]=='true' and y0<n[3]<y1: return n
def scroll_find(pred):
    for k in range(6):
        n=findtxt(pred)
        if n: return n
        ui.sh('input','swipe','360','1250','360','600','400'); time.sleep(0.7)
def header():
    ns=ui.nodes(); h=[n[0] for n in ns if n[0].startswith('EJERCICIO')]
    return h[0] if h else '?', ns[[n[0] for n in ns].index(h[0])+1][0] if h else '?'
# ir al paso 1
for k in range(8):
    for _ in range(4):
        a=findtxt(lambda s:s=='Anterior')
        if a: break
        ui.sh('input','swipe','360','1250','360','500','400'); time.sleep(0.6)
    if not a: break
    h=header()[0]
    if h.startswith('EJERCICIO 1 '): break
    ui.tap(a[2],a[3]); time.sleep(2.5)
    # volver arriba
    ui.sh('input','swipe','360','500','360','1300','300'); time.sleep(0.6)
res=[]
for step in range(1,8):
    ui.sh('input','swipe','360','500','360','1400','300'); time.sleep(0.8)
    h,name=header(); r={'paso':step,'cabecera':h,'nombre':name}
    vt=scroll_find(lambda s:s=='Ver técnica')
    ui.tap(vt[2],vt[3]); time.sleep(2.5)
    d=scroll_find(lambda s:s.startswith('Ver la demostración:'))
    r['boton_demo']=bool(d); r['y_boton']=d[3] if d else None
    nodes=[n[0] for n in ui.nodes()]
    r['fallback_fotos']=('Final' in nodes)
    b0,_=shot(); open('e85/paso%d_inicio.png'%step,'wb').write(b0)
    if d:
        ui.tap(d[2],d[3]); time.sleep(1.2)
        fr=[];t=time.time();png=None
        while time.time()-t<6:
            b,f=shot(); fr.append(f[300:1500:5,40:680:5]); 
            if png is None and time.time()-t>0.8: png=b
            time.sleep(0.25)
        open('e85/paso%d_repro.png'%step,'wb').write(png or b)
        df=[float(np.abs(fr[k+1]-fr[k]).mean()) for k in range(len(fr)-1)]
        ns=[n[0] for n in ui.nodes()]
        r.update(pausar='Pausar' in ns,reproduciendo='Reproduciendo' in ns,negros=sum(1 for f in fr if f.mean()<8),mov=sum(1 for x in df if x>0.8),de=len(df),max=round(max(df),1))
        r['pasa']=r['pausar'] and r['negros']==0 and r['mov']>=2
        b2,_=shot(); open('e85/paso%d_repro2.png'%step,'wb').write(b2)
    res.append(r); print(json.dumps(r,ensure_ascii=True),flush=True)
    vs=scroll_find(lambda s:s=='Volver a la serie')
    if vs: ui.tap(vs[2],vs[3]); time.sleep(1.5)
    nx=scroll_find(lambda s:'iguiente' in s)
    if nx: ui.tap(nx[2],nx[3]); time.sleep(2.5)
json.dump(res,open('e85/rutina85.json','w'),indent=1,ensure_ascii=True)
