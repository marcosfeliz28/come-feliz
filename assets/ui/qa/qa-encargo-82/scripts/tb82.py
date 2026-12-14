import ui,time,io,json,re,sys
import numpy as np
from PIL import Image
def ring(png):
    im=np.asarray(Image.open(io.BytesIO(png)).convert('RGB')).astype(int)
    m=(abs(im[:,:,0]-110)<40)&(im[:,:,1]>170)&(abs(im[:,:,2]-60)<60)&(im[:,:,1]-im[:,:,0]>60)
    ys,xs=np.nonzero(m)
    if len(xs)<300: return None
    return (xs.min(),ys.min(),xs.max(),ys.max())
def allnodes():
    d=ui.dump(); out=[]
    for m in re.finditer(r'<node[^>]*?text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',d):
        t=(m.group(1) or m.group(2)).strip()
        if t: out.append((t,tuple(int(m.group(i)) for i in (3,4,5,6))))
    return out
def match(bb,nodes):
    best=None;bs=1e9
    for t,b in nodes:
        s=abs(b[0]-bb[0])+abs(b[1]-bb[1])+abs(b[2]-bb[2])+abs(b[3]-bb[3])
        if s<bs: bs=s;best=t
    return best,bs
def walk(n,label):
    seq=[]
    for i in range(n):
        ui.sh('input','swipe','200','800','600','800','150'); time.sleep(1.4)
        png=__import__('subprocess').run(ui.A+['exec-out','screencap','-p'],capture_output=True).stdout
        bb=ring(png); nodes=allnodes()
        if bb is None: seq.append((i+1,'(sin anillo)')); continue
        t,s=match(bb,nodes); seq.append((i+1,t[:90],int(s)))
        if i in (0,): open('e81/tb_%s_1.png'%label,'wb').write(png)
    return seq
if __name__=='__main__':
    label=sys.argv[1]; n=int(sys.argv[2])
    s=walk(n,label); print(json.dumps(s,ensure_ascii=True)); json.dump(s,open('e81/tb_%s.json'%label,'w'),ensure_ascii=True)
    for x in s: print(x)
