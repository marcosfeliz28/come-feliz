import subprocess,time
A=['adb','-s','LZ0A56CODE3003563']; P='com.marcosfeliz.comefeliz.qa'
def sh(*a): return subprocess.run(A+['shell']+list(a),capture_output=True,text=True).stdout
def cap(n):
    b=subprocess.run(A+['exec-out','screencap','-p'],capture_output=True).stdout; open('e81/'+n,'wb').write(b)
sh('am','force-stop',P); time.sleep(3)
sh('monkey','-p',P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(14)
sh('input','tap','526','1245'); time.sleep(4)
sh('input','swipe','360','1000','360','300','500'); time.sleep(1.5)
sh('input','swipe','360','1000','360','300','500'); time.sleep(2)
t0=time.time(); sh('input','tap','360','903'); time.sleep(1.2)
sh('input','swipe','360','1300','360','300','400'); sh('input','swipe','360','1300','360','300','400')
cap('probe_a_%.1fs.png'%(time.time()-t0))
while time.time()-t0<6.5: time.sleep(0.1)
cap('probe_b_%.1fs.png'%(time.time()-t0))
while time.time()-t0<11: time.sleep(0.1)
cap('probe_c_%.1fs.png'%(time.time()-t0))
