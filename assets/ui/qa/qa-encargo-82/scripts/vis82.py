import ui,time,io,sys
from PIL import Image
import subprocess
def shot():
    b=subprocess.run(ui.A+['exec-out','screencap','-p'],capture_output=True).stdout; return Image.open(io.BytesIO(b)).convert('RGB')
def screens(tag,personal_ok=False):
    imgs=[]
    for name,link in (('Suplementos','comefeliz-qa://supplements'),('Ficha','comefeliz-qa://supplement?id=creatine'),('MiPlan','comefeliz-qa://my-plan')):
        ui.sh('am','force-stop',ui.P); time.sleep(2.5)
        ui.sh('am','start','-a','android.intent.action.VIEW','-d',link,ui.P); time.sleep(11)
        a=shot()
        ui.sh('input','swipe','360','1250','360','500','500'); time.sleep(1.5); b=shot()
        imgs.append((name,a,b))
    ui.sh('am','force-stop',ui.P); time.sleep(2.5)
    ui.sh('monkey','-p',ui.P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(14)
    ui.tap(656,1519); time.sleep(3); a=shot(); imgs.append(('Mas',a,a))
    W=360;H=800
    m=Image.new('RGB',(W*4,H*2),'white')
    for i,(n,a,b) in enumerate(imgs):
        m.paste(a.resize((W,H)),(i*W,0)); m.paste(b.resize((W,H)),(i*W,H))
    m.save('e81/vis_%s.png'%tag)
    for i,(n,a,b) in enumerate(imgs):
        if n!='Mas': a.save('e81/vis_%s_%s_a.png'%(tag,n)); b.save('e81/vis_%s_%s_b.png'%(tag,n))
if __name__=='__main__': screens(sys.argv[1])
