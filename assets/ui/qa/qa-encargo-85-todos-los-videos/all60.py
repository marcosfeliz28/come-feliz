import ui,time,io,json,re,subprocess,numpy as np
from PIL import Image
ids=re.findall(r"'([a-z0-9-]+)',",open('../cand42/src/lib/exerciseVideoIndex.ts',encoding='utf-8').read().split('EXERCISE_IDS_WITH_VIDEO')[1].split('];')[0])
print(len(ids),flush=True)
out=[]
def shot():
    b=subprocess.run(ui.A+['exec-out','screencap','-p'],capture_output=True).stdout
    return np.asarray(Image.open(io.BytesIO(b)).convert('L'),dtype=np.int16)[1195:1495:4,82:638:4]
for i in ids:
    r={'id':i}
    try:
        ui.sh('am','force-stop',ui.P); time.sleep(2)
        ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://exercise?id='+i,ui.P); time.sleep(7)
        d=[n for n in ui.nodes() if n[0].startswith('Ver la demostración')]
        r['boton']=bool(d)
        if d:
            ui.tap(360,1350); time.sleep(1.5)
            r['pausar']=any(n[0]=='Pausar' for n in ui.nodes())
            fr=[]
            t=time.time()
            while time.time()-t<5: fr.append(shot()); time.sleep(0.2)
            df=[float(np.abs(fr[k+1]-fr[k]).mean()) for k in range(len(fr)-1)]
            r['negros']=sum(1 for f in fr if f.mean()<8); r['mov']=sum(1 for x in df if x>0.8); r['de']=len(df)
            r['pasa']=r['pausar'] and r['negros']==0 and r['mov']>=2
    except Exception as e: r['error']=str(e)[:80]
    out.append(r); print(json.dumps(r),flush=True)
    json.dump(out,open('e83/all60.json','w'),indent=1)
