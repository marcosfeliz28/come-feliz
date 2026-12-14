import subprocess,time,re,io,json
import numpy as np
from PIL import Image
A=['adb','-s','LZ0A56CODE3003563']; P='com.marcosfeliz.comefeliz.qa'
def sh(*a): return subprocess.run(A+['shell']+list(a),capture_output=True,text=True,encoding='utf-8',errors='replace').stdout
def dump(): return subprocess.run(A+['exec-out','uiautomator','dump','--compressed','/dev/tty'],capture_output=True,text=True,encoding='utf-8',errors='replace').stdout
def qa(d):
    m=re.search(r'text="(qa t0=[^"]*)"',d); return m.group(1) if m else None
def shot():
    t=time.time(); b=subprocess.run(A+['exec-out','screencap','-p'],capture_output=True).stdout
    return (t+time.time())/2,np.asarray(Image.open(io.BytesIO(b)).convert('L').resize((90,200)),dtype=np.int16),b
sh('am','force-stop',P); time.sleep(3)
sh('monkey','-p',P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(14)
sh('input','tap','526','1245'); time.sleep(4)
sh('input','swipe','360','1000','360','300','500'); time.sleep(1.5)
sh('input','swipe','360','1000','360','300','500'); time.sleep(2)
t0=time.time(); sh('input','tap','360','903')
time.sleep(1.5); _,a,_=shot()
ts=time.time(); sh('input','swipe','360','1100','360','500','300')   # scroll attempt
res=[]
while time.time()-ts<14:
    t,f,b=shot(); res.append((round(t-ts,2),float(np.abs(f-a).mean())))
print('scroll diff vs antes:',[r for r in res][:30])
d=dump(); print('qa final:',qa(d))
