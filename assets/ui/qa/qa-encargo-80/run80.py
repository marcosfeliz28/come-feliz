import subprocess,time,re,sys,json
A=['adb','-s','LZ0A56CODE3003563']; P='com.marcosfeliz.comefeliz.qa'
def sh(*a): return subprocess.run(A+['shell']+list(a),capture_output=True,text=True).stdout
def dump():
    r=subprocess.run(A+['exec-out','uiautomator','dump','--compressed','/dev/tty'],capture_output=True,text=True).stdout
    return r
def texts(s): return [m.group(1)+('|'+m.group(2) if m.group(2) else '') for m in re.finditer(r'text="([^"]*)"[^>]*content-desc="([^"]*)"',s) if m.group(1) or m.group(2)]
out=[]
for i in range(1,5):
    sh('am','force-stop',P); time.sleep(3)
    sh('monkey','-p',P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(14)
    sh('input','tap','526','1245'); time.sleep(4)
    sh('input','swipe','360','1000','360','300','500'); time.sleep(1.5)
    sh('input','swipe','360','1000','360','300','500'); time.sleep(2)
    d=dump(); assert 'Suplementos' in d, 'sin fila'
    t0=time.time(); sh('input','tap','360','903')
    rec={'run':i,'dumps':[]}
    qa=None
    while time.time()-t0<45:
        d=dump(); dt=round(time.time()-t0,1); tx=texts(d)
        q=[x for x in tx if 'qa t0=' in x]
        rec['dumps'].append((dt,len(tx),(tx[0] if tx else '')[:50],bool(q)))
        if q: qa=q[0]; break
    rec['qa']=qa; rec['elapsed_to_qa_dump']=round(time.time()-t0,1)
    sh('screencap','-p','/sdcard/qa80_%d.png'%i)
    subprocess.run(A+['pull','/sdcard/qa80_%d.png'%i,'e80/run%d.png'%i],capture_output=True); sh('rm','/sdcard/qa80_%d.png'%i)
    out.append(rec); print(json.dumps(rec,ensure_ascii=False),flush=True)
json.dump(out,open('e80/qa80_runs.json','w'),ensure_ascii=False,indent=1)
