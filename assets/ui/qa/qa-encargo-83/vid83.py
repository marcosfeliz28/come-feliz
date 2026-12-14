import ui,time,io,json,subprocess
import numpy as np
from PIL import Image
IDS=['press-de-pecho-en-el-piso','cf-sw15-front-squat','cf-sw15-hack-squat','buenos-dias-barra-libre','remo-sentado-polea-baja','cf-sw15-one-arm-lat-pulldown','fondos-paralelas-no-asistidos','curl-predicador-barra']
def shot():
    b=subprocess.run(ui.A+['exec-out','screencap','-p'],capture_output=True).stdout
    return b,Image.open(io.BytesIO(b)).convert('RGB')
res=[]
for i in IDS:
    ui.sh('am','force-stop',ui.P); time.sleep(2.5)
    ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://exercise?id='+i,ui.P); time.sleep(9)
    fr=[];png=[]
    for k in range(10):
        b,im=shot(); png.append(b); fr.append(np.asarray(im.convert('L').resize((72,160)),dtype=np.int16)); time.sleep(0.5)
    # region: top 60% under header, where the demo sits
    reg=[f[25:110,:] for f in fr]
    means=[float(r.mean()) for r in reg]
    diffs=[float(np.abs(reg[k+1]-reg[k]).mean()) for k in range(len(reg)-1)]
    black=sum(1 for m in means if m<15)
    nodes=[n[0][:40] for n in ui.nodes() if 100<n[3]<700][:5]
    r={'id':i,'min_brillo':round(min(means),1),'frames_negros':black,'cambio_medio':round(float(np.mean(diffs)),2),'cambio_max':round(max(diffs),2),'textos':nodes}
    res.append(r); print(json.dumps(r,ensure_ascii=True),flush=True)
    open('e83/%s_f3.png'%i,'wb').write(png[3]); open('e83/%s_f8.png'%i,'wb').write(png[8])
json.dump(res,open('e83/vid83.json','w'),ensure_ascii=True,indent=1)
