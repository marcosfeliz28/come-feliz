import ui_ou as ui,time,json,subprocess,cv2,numpy as np,os
ids=['cf-sw15-step-ups','extension-de-cadera-en-maquina','press-cerrado-con-barra','toques-de-talon','cf-sw15-banded-lateral-walk']
res={}
for i in ids:
    r={'id':i}
    ui.sh('input','keyevent','4') if False else None
    ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://exercise?id='+i,ui.P); time.sleep(4.5)
    d=None
    for k in range(6):
        ns=ui.nodes(); d=[n for n in ns if n[0].startswith('Ver la demostración:') and n[1]=='true']
        if d: break
        if any(n[0].startswith('Pausar la demostración') for n in ns): d='ya'; break
        ui.sh('input','swipe','288','1000','288','500','400'); time.sleep(0.8)
    r['titulo_boton']=d[0][0] if d and d!='ya' else d
    if not d: r['veredicto']='NO PROBADO (sin boton demo)'; res[i]=r; ui.cap('ou_ficha_%s.png'%i); continue
    if d!='ya': ui.tap(d[0][2],d[0][3])
    time.sleep(1.5)
    p=subprocess.Popen(ui.A+['shell','screenrecord','--time-limit','6','/sdcard/qa86o.mp4'])
    time.sleep(7.5); p.wait()
    ns=ui.nodes(); txt=[n[0] for n in ns]
    r['pausar']=any(t.startswith('Pausar') for t in txt); r['reproduciendo']='Reproduciendo' in txt
    pn=[n for n in ns if n[0]=='Pausar']; py=pn[0][3] if pn else 1039
    r['pausar_y']=py
    ui.cap('ou_ficha_%s.png'%i)
    fn='e86/ou_%s.mp4'%i
    subprocess.run(ui.A+['pull','/sdcard/qa86o.mp4',fn],capture_output=True)
    cap=cv2.VideoCapture(fn); fr=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        fr.append(f)
    cap.release(); r["fotogramas"]=len(fr)
    if fr:
        h,w=fr[0].shape[:2]; sx=w/576
        y0,y1=int((py-290)*sx),int((py-70)*sx); x0,x1=int(80*sx),int(500*sx)
        z=[cv2.cvtColor(f[y0:y1,x0:x1],cv2.COLOR_BGR2GRAY).astype(np.float32) for f in fr]
        means=[float(x.mean()) for x in z]
        r['negros']=sum(1 for x in z if x.mean()<2 and x.std()<1.5)
        idx=np.linspace(0,len(z)-1,min(40,len(z))).astype(int)
        diffs=[float(np.abs(z[idx[k+1]]-z[idx[k]]).mean()) for k in range(len(idx)-1)]
        r['dif_media']=round(float(np.mean(diffs)),2); r['pares_>0.8']=sum(1 for d_ in diffs if d_>0.8); r['pares']=len(diffs)
        r['lum_media']=round(float(np.mean(means)),1)
        cv2.imwrite('e86/ou_fr_%s.png'%i,fr[len(fr)//2])
    ok=r['pausar'] and r['reproduciendo'] and r.get('negros',1)==0 and r.get('pares_>0.8',0)>=2 and r.get('dif_media',0)>0.8
    r['veredicto']='PASA' if ok else 'NO PASA'
    res[i]=r; print(json.dumps(r,ensure_ascii=True),flush=True)
    os.remove(fn)
ui.sh('rm','/sdcard/qa86o.mp4')
json.dump(res,open('e86/ou_fichas5.json','w'),indent=1,ensure_ascii=True)
