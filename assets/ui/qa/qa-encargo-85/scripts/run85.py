import subprocess,time,re,sys,json,io
import numpy as np
from PIL import Image
A=['adb','-s','LZ0A56CODE3003563']; P='com.marcosfeliz.comefeliz.qa'
def sh(*a): return subprocess.run(A+['shell']+list(a),capture_output=True,text=True,encoding='utf-8',errors='replace').stdout
def dump():
    return subprocess.run(A+['exec-out','uiautomator','dump','--compressed','/dev/tty'],capture_output=True,text=True,encoding='utf-8',errors='replace').stdout
def texts(s): return [m.group(1)+('|'+m.group(2) if m.group(2) else '') for m in re.finditer(r'text="([^"]*)"[^>]*content-desc="([^"]*)"',s) if m.group(1) or m.group(2)]
def shot():
    t=time.time(); b=subprocess.run(A+['exec-out','screencap','-p'],capture_output=True).stdout; t2=time.time()
    im=Image.open(io.BytesIO(b)).convert('L').resize((90,200)); return (t+t2)/2,np.asarray(im,dtype=np.int16),b
out=[]
for i in range(1,5):
    sh('am','force-stop',P); time.sleep(3)
    sh('monkey','-p',P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(14)
    sh('input','tap','526','1245'); time.sleep(4)
    sh('input','swipe','360','1000','360','300','500'); time.sleep(1.5)
    sh('input','swipe','360','1000','360','300','500'); time.sleep(2)
    d=dump(); assert 'Suplementos' in d,'sin fila'
    _,pre,preb=shot()
    t0=time.time(); sh('input','tap','360','903'); ttap=time.time()
    frames=[]
    while time.time()-t0<9: frames.append(shot())
    final=frames[-1][1]
    diffpre=[float(np.abs(f[1]-pre).mean()) for f in frames]
    difffin=[float(np.abs(f[1]-final).mean()) for f in frames]
    first=next((k for k,v in enumerate(diffpre) if v>2),None)
    stable=next((k for k in range(len(frames)) if all(x<1 for x in difffin[k:])),None)
    rec={'run':i,'tap_to_first_change_s':None if first is None else round(frames[first][0]-ttap,2),
         'tap_to_stable_s':None if stable is None else round(frames[stable][0]-ttap,2),'n_frames':len(frames),
         'frame_dt_s':round((frames[-1][0]-frames[0][0])/max(1,len(frames)-1),2)}
    for name,k in (('first',first),('stable',stable)):
        if k is not None: open('e85/zte_run%d_%s.png'%(i,name),'wb').write(frames[k][2])
    dd=dump(); q=[x for x in texts(dd) if 'qa t0=' in x]; rec['qa']=q[0] if q else None
    a=[x[:30] for x in texts(dump())][:8]; t1=time.time(); sh('input','swipe','360','1100','360','500','250'); time.sleep(0.8); b2=[x[:30] for x in texts(dump())][:8]
    rec['responde_tras_cargar']=a!=b2
    out.append(rec); print(json.dumps(rec,ensure_ascii=False),flush=True)
json.dump(out,open('e85/qa85_runs.json','w'),ensure_ascii=False,indent=1)
