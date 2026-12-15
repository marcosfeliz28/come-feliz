import subprocess,re,sys,time
import os; A=['adb','-s',os.environ['ADB_SERIAL']]; P='com.marcosfeliz.comefeliz.qa'  # serial por variable de entorno ADB_SERIAL
def sh(*a): return subprocess.run(A+['shell']+list(a),capture_output=True,text=True,encoding='utf-8',errors='replace').stdout
def dump(): return subprocess.run(A+['exec-out','uiautomator','dump','--compressed','/dev/tty'],capture_output=True,text=True,encoding='utf-8',errors='replace').stdout
def nodes():
    d=dump(); out=[]
    for m in re.finditer(r'<node[^>]*?text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?clickable="(\w+)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',d):
        t=(m.group(1) or m.group(2)).strip()
        if t: out.append((t[:60],m.group(3),(int(m.group(4))+int(m.group(6)))//2,(int(m.group(5))+int(m.group(7)))//2))
    return out
def show(): 
    for n in nodes(): print(n)
def tap(x,y): sh('input','tap',str(x),str(y))
def cap(n):
    b=subprocess.run(A+['exec-out','screencap','-p'],capture_output=True).stdout; open('e86/'+n,'wb').write(b)
if __name__=='__main__': show()
