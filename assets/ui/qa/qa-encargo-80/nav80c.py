exec(open('nav80b.py',encoding='utf-8').read().split("sh('am','force-stop'")[0])
sh('am','force-stop',P); time.sleep(3); sh('monkey','-p',P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(14)
sh('input','tap','526','1245'); time.sleep(4)
sh('input','swipe','360','1000','360','300','500'); time.sleep(1.5); sh('input','swipe','360','1000','360','300','500'); time.sleep(2)
sh('input','tap','360','903'); time.sleep(5); print('1 lista:',title(dump()))
sh('input','tap','360','697'); time.sleep(4); d=dump(); print('2 Mis suplementos:',title(d))
f=find(d,'Ver suplementos'); print('boton Ver suplementos:',f)
if f:
    sh('input','tap',str(f[0]),str(f[1])); time.sleep(4); print('3 tras Ver suplementos:',title(dump()))
for i in range(1,5):
    sh('input','keyevent','KEYCODE_BACK'); time.sleep(2.5); d=dump(); print('Atras',i,':',title(d))
