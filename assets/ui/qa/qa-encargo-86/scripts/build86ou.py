import ui_ou as ui,time,json,re,sys
T=json.load(open('e85/titulos.json'))
name=sys.argv[1]; g=sys.argv[2].split(',')
def find(pred,y0=120,y1=1200):
    for n in ui.nodes():
        if n[1]=='true' and pred(n[0]) and y0<n[3]<y1: return n
def q_of(title):
    w=[x for x in re.split(r'\s+',title) if x.isascii() and len(x)>=3][:3]
    return '%s'.join(w) if w else 'a'
log=[]
ui.sh('am','force-stop',ui.P); time.sleep(2)
ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://routine-edit?add='+g[0],ui.P)
for k in range(20):
    time.sleep(3); f=find(lambda s:s.startswith('Ej.: Piernas'))
    if f: break
ui.tap(f[2],f[3]); time.sleep(0.8); ui.sh('input','text',name.replace(' ','%s')); time.sleep(0.5); ui.sh('input','keyevent','4'); time.sleep(1)
last=None
for i in g[1:]:
    title=T[i]; q=q_of(title); box=None
    for _ in range(8): ui.sh('input','swipe','288','300','288','1200','120')
    time.sleep(0.5)
    for k in range(14):
        for n in ui.nodes():
            if n[1]=='true' and (n[0].startswith('Busca:') or (last and n[0]==last)) and 150<n[3]<1150: box=n
        if box: break
        ui.sh('input','swipe','288','1000','288','450','300'); time.sleep(0.5)
    if not box: log.append({'id':i,'add':'sin caja'}); print(i,'sin caja',flush=True); continue
    ui.tap(box[2],box[3]); time.sleep(0.6); ui.sh('input','keyevent','123')
    for _ in range(len(last or 'xxxxxxxxxxxxxxxxxx')+4): ui.sh('input','keyevent','67')
    ui.sh('input','text',q); time.sleep(1.4); ui.sh('input','keyevent','4'); time.sleep(0.8); last=q.replace('%s',' ')
    r=None
    for k in range(8):
        for n in ui.nodes():
            if n[1]=='true' and n[0].lower().startswith(title.lower()+',') and 150<n[3]<1200: r=n
        if r: break
        ui.sh('input','swipe','288','900','288','550','300'); time.sleep(0.6)
    if r: ui.tap(r[2],r[3]); time.sleep(1.2)
    log.append({'id':i,'titulo':title,'q':q,'add':bool(r)}); print(i,bool(r),flush=True)
sv=None
for k in range(80):
    sv=find(lambda s:'Guardar rutina' in s)
    if sv: break
    ui.sh('input','swipe','288','1150','288','150','120'); time.sleep(0.3)
ui.tap(sv[2],sv[3]); time.sleep(3); print('guardada',flush=True)
json.dump(log,open('e86/build_'+name.replace(' ','_')+'.json','w'),ensure_ascii=True,indent=1)
