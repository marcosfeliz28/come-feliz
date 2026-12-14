import ui,time,json,sys
def top():
    t=[n[0] for n in ui.nodes() if 100<n[3]<500 and not n[0].startswith(('Atrás','Inicio','COME','&#','Come Feliz')) and any(c.isalpha() for c in n[0])]
    return t[:3]
def run(uid,mode,back):
    rec={'id':uid,'arranque':mode,'atras':back,'pasos':[]}
    if mode=='frio':
        ui.sh('am','force-stop',ui.P); time.sleep(3)
    else:
        ui.sh('am','force-stop',ui.P); time.sleep(3)
        ui.sh('monkey','-p',ui.P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(14)
    ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://supplement?id='+uid,ui.P); time.sleep(10 if mode=='frio' else 6)
    rec['pasos'].append(('abre',top()))
    ui.cap('dl_%s_%s_%s_abre.png'%(uid,mode,back))
    for i in range(1,5):
        if back=='sistema': ui.sh('input','keyevent','4')
        else:
            a=[n for n in ui.nodes() if n[0].startswith('Atrás') and n[3]<300]
            if not a: rec['pasos'].append((i,'sin flecha Atras')); break
            ui.tap(a[0][2],a[0][3])
        time.sleep(3)
        pkg=ui.sh('dumpsys','activity','activities')
        foreground=ui.P in ui.sh('dumpsys','window').split('mCurrentFocus')[1][:200] if 'mCurrentFocus' in ui.sh('dumpsys','window') else True
        rec['pasos'].append((i,top() if foreground else 'FUERA DE LA APP'))
        if not foreground: break
    return rec
out=[]
for uid in ('creatine','zzz'):
    for mode in ('frio','caliente'):
        for back in ('sistema','flecha'):
            r=run(uid,mode,back); out.append(r); print(json.dumps(r,ensure_ascii=True)[:500],flush=True)
json.dump(out,open('e81/dl82.json','w'),ensure_ascii=True,indent=1)
