import ui,time,json,re
TABS={'Plan':(419,1519),'Coach':(538,1519),'Entrenar':(182,1519)}
res={}
def find(txt):
    for n in ui.nodes():
        if n[0].startswith(txt) and n[2]>0 and n[1]=='true' and n[3]<1480: return n
    return None
for name,(x,y) in TABS.items():
    ui.sh('am','force-stop',ui.P); time.sleep(3)
    ui.sh('monkey','-p',ui.P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(14)
    ui.tap(x,y); time.sleep(4)
    node=None
    for k in range(7):
        node=find('Mi plan')
        if node: break
        ui.sh('input','swipe','360','1250','360','450','500'); time.sleep(1.5)
    rec={'tab':name,'found':bool(node)}
    if node:
        ui.cap('miplan_%s_antes.png'%name); ui.tap(node[2],node[3]); t=time.time(); time.sleep(4)
        tx=[n[0] for n in ui.nodes()]
        rec['abre']=any(t_.startswith('Mi plan') for t_ in tx); rec['textos']=tx[:12]
        ui.cap('miplan_%s_pantalla.png'%name)
        ui.sh('input','keyevent','4'); time.sleep(2)
        tx2=[n[0] for n in ui.nodes()]; rec['atras_vuelve']=not any(t_=='Mi plan' for t_ in tx2[:3])
    res[name]=rec; print(json.dumps(rec,ensure_ascii=False)[:600],flush=True)
json.dump(res,open('e81/miplan81.json','w'),ensure_ascii=False,indent=1)
