import subprocess,re,time,json,hashlib,cv2,numpy as np
import os; A=['adb','-s',os.environ['ADB_SERIAL']]; P='com.marcosfeliz.comefeliz.qa'
OUT='e86b/oukitel/'
def sh(*a): return subprocess.run(A+['shell']+list(a),capture_output=True,text=True,encoding='utf-8',errors='replace').stdout.strip()
def nodes():
    d=subprocess.run(A+['exec-out','uiautomator','dump','--compressed','/dev/tty'],capture_output=True,text=True,encoding='utf-8',errors='replace').stdout
    o=[]
    for m in re.finditer(r'<node[^>]*?text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?clickable="(\w+)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',d):
        t=(m.group(1) or m.group(2)).strip()
        if t: o.append((t,m.group(3)=='true',int(m.group(4)),int(m.group(5)),int(m.group(6)),int(m.group(7))))
    return o
def find(t,clk=None):
    r=[n for n in nodes() if n[0]==t and (clk is None or n[1]==clk)]
    return r[0] if r else None
def tap(n): sh('input','tap',str((n[2]+n[4])//2),str(min((n[3]+n[5])//2,n[3]+45)))
def swipe(up=True):
    a,b=(900,550) if up else (550,900)
    sh('input','swipe','288',str(a),'288',str(b),'900'); time.sleep(0.8)
def scroll_to(t,up=True,tries=14,clk=None):
    for _ in range(tries):
        n=find(t,clk)
        if n and n[3]>150 and n[3]<1000: return n
        swipe(up)
    return None
def go_home():
    for _ in range(8):
        ns=nodes()
        if any(n[0]=='¿Qué quieres hacer?' for n in ns): return
        n=[x for x in ns if x[0]=='Inicio' and x[1]]
        if n: tap(n[0]); time.sleep(2); continue
        if 'com.marcosfeliz.comefeliz.qa' not in sh('dumpsys','window','|','grep','mCurrentFocus'):
            sh('monkey','-p',P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(4); continue
        sh('input','keyevent','4'); time.sleep(1.2)
def set_app_size(label):
    go_home(); n=scroll_to('Ajustes',True,clk=True); tap(n); time.sleep(2)
    n=scroll_to('Preferencias',True,clk=True); tap(n); time.sleep(2)
    n=scroll_to(label,True,clk=True); assert n,label
    tap(n); time.sleep(2)
    n=scroll_to(label,True,clk=True); return n
def capture(tag,skip=False):
    if not skip: go_home(); n=scroll_to('Progreso',True,clk=True); tap(n); time.sleep(2.5)
    h=scroll_to('Diferencia',True,tries=40)
    assert h,'no Diferencia'
    # situar la cabecera a media pantalla
    for _ in range(3):
        h=find('Diferencia')
        if 500<h[3]<800: break
        sh('input','swipe','288','900' if h[3]>800 else '500','288','700','350'); time.sleep(0.8)
    time.sleep(0.8)
    ns=nodes(); h=[n for n in ns if n[0]=='Diferencia'][0]
    hdr=[n for n in ns if n[0] in('Diferencia','7 anteriores') or n[0].startswith('Últimos')]
    png=subprocess.run(A+['exec-out','screencap','-p'],capture_output=True).stdout
    img=cv2.imdecode(np.frombuffer(png,np.uint8),1)
    y0=max(0,min(n[3] for n in hdr)-12); y1=min(img.shape[0],max(n[5] for n in hdr)+12)
    crop=img[y0:y1,:]; fn=OUT+'diferencia_oukitel_%s.png'%tag; cv2.imwrite(fn,crop)
    g=cv2.cvtColor(img[h[3]:h[5],h[2]:h[4]],cv2.COLOR_BGR2GRAY)
    ink=(g<g.max()-60) if g.size else g
    rows=np.where(ink.any(axis=1))[0]; cols=np.where(ink.any(axis=0))[0]
    bands=int(((np.diff(rows)>1).sum()+1)) if len(rows) else 0
    return dict(tag=tag,sha=hashlib.sha256(open(fn,'rb').read()).hexdigest(),
      font_scale=sh('settings','get','system','font_scale'),
      nodo_Diferencia_bounds=[h[2],h[3],h[4],h[5]],nodo_ancho=h[4]-h[2],nodo_alto=h[5]-h[3],
      tinta_ancho=int(cols[-1]-cols[0]+1) if len(cols) else 0,tinta_alto=int(rows[-1]-rows[0]+1) if len(rows) else 0,
      lineas_tinta=bands,texto_nodo=h[0],otros_encabezado=[(n[0],n[4]-n[2],n[5]-n[3]) for n in hdr if n[0]!='Diferencia'],crop=[0,y0,img.shape[1],y1])
if __name__=='__main__':
    import sys
    tag,fs,app=sys.argv[1:4]
    sh('settings','put','system','font_scale',fs); time.sleep(3)
    set_app_size(app)
    r=capture(tag); r['app_tamano']=app; r['font_scale_pedido']=fs
    print(json.dumps(r,ensure_ascii=True)); open(OUT+'res_%s.json'%tag,'w').write(json.dumps(r,ensure_ascii=True,indent=1))
