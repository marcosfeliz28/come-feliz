import subprocess,time,re
A=['adb','-s','LZ0A56CODE3003563']; P='com.marcosfeliz.comefeliz.qa'
def sh(*a): return subprocess.run(A+['shell']+list(a),capture_output=True,text=True,encoding='utf-8',errors='replace').stdout
def dump(): return subprocess.run(A+['exec-out','uiautomator','dump','--compressed','/dev/tty'],capture_output=True,text=True,encoding='utf-8',errors='replace').stdout or ''
def title(d):
    t=[(m.group(1) or m.group(2)) for m in re.finditer(r'text="([^"]*)"[^>]*content-desc="([^"]*)"',d) if (m.group(1) or m.group(2)) and (m.group(1) or m.group(2)) not in('Atrás','Come Feliz','COME FELIZ') and 'qa t0' not in (m.group(1) or '')]
    t=[x for x in t if any(c.isalpha() for c in x)]
    return t[0][:50] if t else '?'
def find(d,label):
    m=re.search(r'(?:text|content-desc)="%s[^"]*"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"'%label,d)
    return ((int(m.group(1))+int(m.group(3)))//2,(int(m.group(2))+int(m.group(4)))//2,int(m.group(2))) if m else None
sh('am','force-stop',P); time.sleep(3); sh('monkey','-p',P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(14)
sh('input','tap','526','1245'); time.sleep(4)
sh('input','swipe','360','1000','360','300','500'); time.sleep(1.5); sh('input','swipe','360','1000','360','300','500'); time.sleep(2)
sh('input','tap','360','903'); time.sleep(5); print('1 lista:',title(dump()))
sh('input','tap','360','1215'); time.sleep(4); d=dump(); print('2 tras tocar primer item:',title(d))
sh('input','tap','360','1215'); time.sleep(4); d=dump(); print('3 ficha:',title(d))
for _ in range(8):
    d=dump(); f=find(d,'Explorar suplementos')
    if f and f[2]<1400: break
    sh('input','swipe','360','1100','360','400','400'); time.sleep(1.5)
print('boton Explorar:',f)
sh('input','tap',str(f[0]),str(f[1])); time.sleep(4); print('4 tras Explorar:',title(dump()))
for i in range(1,5):
    sh('input','keyevent','KEYCODE_BACK'); time.sleep(2.5); d=dump(); print('Atras',i,':',title(d))
    if 'Come Feliz' in d and 'Coach' in title(d): break
