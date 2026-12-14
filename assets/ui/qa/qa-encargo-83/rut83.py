import ui,time
ui.sh('am','force-stop',ui.P); time.sleep(2.5)
ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://routine-edit?add=cf-sw15-front-squat',ui.P); time.sleep(8)
f=[n for n in ui.nodes() if n[0].startswith('Ej.: Piernas')][0]
ui.tap(f[2],f[3]); time.sleep(1); ui.sh('input','text','QA83%svideos'); time.sleep(1); ui.sh('input','keyevent','4'); time.sleep(1)
def vis(sub):
    for n in ui.nodes():
        if n[0].lower().startswith(sub.lower()) and 150<n[3]<1450: return n
def addex(q,name):
    for k in range(4):
        b=[n for n in ui.nodes() if (n[0].startswith('Busca:') or n[0]==prev[0]) and 150<n[3]<1450] if False else None
    # localizar el cuadro de busqueda
    box=None
    for k in range(6):
        for n in ui.nodes():
            if n[1]=='true' and (n[0].startswith('Busca:') or n[0]==ADD['q']) and 150<n[3]<1450: box=n
        if box: break
        ui.sh('input','swipe','360','1100','360','600','400'); time.sleep(1)
    ui.tap(box[2],box[3]); time.sleep(0.8)
    ui.sh('input','keyevent','123'); 
    for _ in range(len(ADD['q'])+2): ui.sh('input','keyevent','67')
    ui.sh('input','text',q); time.sleep(1.5); ui.sh('input','keyevent','4'); time.sleep(1)
    ADD['q']=q.replace('%s',' ')
    r=None
    for k in range(5):
        for n in ui.nodes():
            if n[1]=='true' and n[0].lower().startswith(name.lower()+',') and 150<n[3]<1450: r=n
        if r: break
        ui.sh('input','swipe','360','1000','360','600','300'); time.sleep(1)
    print(q,'->',r[0] if r else None,flush=True)
    if r: ui.tap(r[2],r[3]); time.sleep(1.5)
ADD={'q':'zzzzzzzz'}
ADD['q']='sentadilla'
for q,name in (('hack','Sentadilla en máquina hack'),('piso','Press de pecho en el piso'),('buenos','Buenos días con barra'),('remo%ssentado','Remo sentado en polea baja'),('unilateral','Jalón unilateral en polea alta'),('fondos','Fondos en paralelas'),('predicador','Curl predicador con barra Z')):
    addex(q,name)
print([n[0][:45] for n in ui.nodes() if n[0][:2] in ('1.','2.','3.','4.','5.','6.','7.','8.')])
