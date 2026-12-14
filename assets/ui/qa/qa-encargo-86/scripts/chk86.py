import ui,time,sys,json
L=sys.argv[1]; n=int(sys.argv[2])
ui.sh('am','force-stop',ui.P); time.sleep(2)
ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://routines',ui.P); time.sleep(7)
def f(p,y0=100,y1=1530):
    for x in ui.nodes():
        if p(x[0]) and x[1]=='true' and y0<x[3]<y1: return x
m=f(lambda s:s=='Mías'); ui.tap(m[2],m[3]); time.sleep(2)
for k in range(14):
    ns=ui.nodes(); nm=[x for x in ns if x[0]=='QA86 '+L]
    if nm:
        e=[x for x in ns if x[0]=='Empezar' and x[1]=='true' and 0<x[3]-nm[0][3]<500]
        if e: ui.tap(e[0][2],e[0][3]); break
    ui.sh('input','swipe','360','1250','360','600','400'); time.sleep(0.8)
time.sleep(5)
for i in range(n-1):
    for k in range(6):
        s=f(lambda s:'iguiente' in s)
        if s: break
        ui.sh('input','swipe','360','1250','360','600','400'); time.sleep(0.7)
    ui.tap(s[2],s[3]); time.sleep(2)
ui.sh('input','swipe','360','500','360','1400','300'); time.sleep(0.7)
for k in range(5):
    v=f(lambda s:s=='Ver técnica')
    if v: break
    ui.sh('input','swipe','360','1250','360','600','400'); time.sleep(0.7)
ui.tap(v[2],v[3]); time.sleep(2.5)
print([ (x[0][:40],x[3]) for x in ui.nodes() if x[0]])
ui.cap(sys.argv[3])
