import ui,time,json,re,sys
T=json.load(open('e85/titulos.json')); ids=list(T)
groups=[['press-de-pecho-en-el-piso','press-de-pecho-en-maquina','press-plano-con-barra','press-plano-mancuernas','puente-con-mancuerna']]
def nodes(): return ui.nodes()
def find(pred,y0=120,y1=1500,scrolls=0,dy=0):
    for k in range(scrolls+1):
        for n in nodes():
            if n[1]=='true' and pred(n[0]) and y0<n[3]<y1: return n
        if k<scrolls: ui.sh('input','swipe','360','1100' if dy>=0 else '500','360','500' if dy>=0 else '1100','350'); time.sleep(0.6)
def q_of(title):
    w=[x for x in re.split(r'\s+',title) if x.isascii() and len(x)>=3][:3]
    return '%s'.join(w) if w else 'a'
log=[]
for gi,g in enumerate(groups):
    ui.sh('am','force-stop',ui.P); time.sleep(2)
    ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://routine-edit?add='+g[0],ui.P); time.sleep(8)
    f=find(lambda s:s.startswith('Ej.: Piernas'))
    ui.tap(f[2],f[3]); time.sleep(0.8); ui.sh('input','text','QA86%s'+'K'); time.sleep(0.5); ui.sh('input','keyevent','4'); time.sleep(1)
    last=None
    for i in g[1:]:
        title=T[i]; q=q_of(title)
        box=None
        for k in range(12):
            for n in nodes():
                if n[1]=='true' and (n[0].startswith('Busca:') or (last and n[0]==last)) and 150<n[3]<1450: box=n
            if box: break
            ui.sh('input','swipe','360','1100','360','500','300'); time.sleep(0.5)
        if not box: log.append({'id':i,'add':'sin caja'}); print(i,'sin caja',flush=True); continue
        ui.tap(box[2],box[3]); time.sleep(0.6); ui.sh('input','keyevent','123')
        for _ in range(len(last or 'xxxxxxxxxxxxxxxxxx')+4): ui.sh('input','keyevent','67')
        ui.sh('input','text',q); time.sleep(1.4); ui.sh('input','keyevent','4'); time.sleep(0.8); last=q.replace('%s',' ')
        r=None
        for k in range(6):
            for n in nodes():
                if n[1]=='true' and n[0].lower().startswith(title.lower()+',') and 150<n[3]<1450: r=n
            if r: break
            ui.sh('input','swipe','360','1000','360','600','300'); time.sleep(0.6)
        if r: ui.tap(r[2],r[3]); time.sleep(1.2)
        log.append({'id':i,'titulo':title,'q':q,'add':bool(r)}); print(gi,i,bool(r),flush=True)
    sv=None
    for k in range(80):
        sv=find(lambda s:'Guardar rutina' in s)
        if sv: break
        ui.sh('input','swipe','360','1450','360','150','120'); time.sleep(0.3)
    ui.tap(sv[2],sv[3]); time.sleep(3); print('guardada',gi,flush=True)
json.dump(log,open('e86/build86k.json','w'),ensure_ascii=True,indent=1)
