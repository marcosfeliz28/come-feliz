export MSYS_NO_PATHCONV=1; S=emulator-5556; cd /c/Users/marco/cf-noche/e52/B
export PYTHONIOENCODING=utf-8
a(){ adb -s $S "$@"; }
snap(){ sleep ${2:-1.5}; a shell uiautomator dump /data/local/tmp/u.xml >/dev/null 2>&1; a exec-out cat /data/local/tmp/u.xml > $1.xml; a exec-out screencap -p > $1.png; python -I - $1 <<'P'
import re,sys; sys.stdout.reconfigure(encoding="utf-8",errors="replace")
s=open(sys.argv[1]+'.xml',encoding='utf-8').read()
out=[]
for m in re.finditer(r'<node [^>]*?text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="(\[[^"]*)"',s):
    t,d,b=m.groups()
    if (t and ord(t[0])<0xe000) or d: out.append(f"{t or ''}{' {'+d+'}' if d else ''} {b}")
print('\n'.join(out))
P
}
tap(){ a shell input tap $1 $2; }
sw(){ a shell input swipe 360 ${1:-1050} 360 ${2:-400} 500; }
