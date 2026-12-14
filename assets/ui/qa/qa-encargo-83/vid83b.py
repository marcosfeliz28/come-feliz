import ui,time,io,json,subprocess,sys
import numpy as np
from PIL import Image
IDS=['press-de-pecho-en-el-piso','cf-sw15-front-squat','cf-sw15-hack-squat','buenos-dias-barra-libre','remo-sentado-polea-baja','cf-sw15-one-arm-lat-pulldown','fondos-paralelas-no-asistidos','curl-predicador-barra']
def shot():
    b=subprocess.run(ui.A+['exec-out','screencap','-p'],capture_output=True).stdout
    return b,np.asarray(Image.open(io.BytesIO(b)).convert('L'),dtype=np.int16)
res=[]
for i in IDS:
    ui.sh('am','force-stop',ui.P); time.sleep(2.5)
    ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://exercise?id='+i,ui.P); time.sleep(8)
    b0,f0=shot()
    ui.tap(360,1350); t=time.time(); time.sleep(1.2)
    fr=[];pngs=[]
    while time.time()-t<12:
        b,f=shot(); fr.append((round(time.time()-t,1),f[1195:1505:4,82:638:4])); pngs.append(b)
    means=[float(x[1].mean()) for x in fr]; diffs=[float(np.abs(fr[k+1][1]-fr[k][1]).mean()) for k in range(len(fr)-1)]
    moving=sum(1 for d in diffs if d>1.0)
    r={'id':i,'n':len(fr),'brillo_min':round(min(means),1),'brillo_max':round(max(means),1),'frames_negros(<8)':sum(1 for m in means if m<8),'pares_con_movimiento':moving,'de':len(diffs),'cambio_max':round(max(diffs),1)}
    res.append(r); print(json.dumps(r),flush=True)
    open('e83/%s_play_a.png'%i,'wb').write(pngs[1]); open('e83/%s_play_b.png'%i,'wb').write(pngs[len(pngs)//2])
json.dump(res,open('e83/vid83b.json','w'),indent=1)
