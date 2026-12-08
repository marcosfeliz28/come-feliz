source /c/Users/marco/cf-noche/e42/h.sh >/dev/null; cd /c/Users/marco/cf-noche/e53
d(){ a shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; a shell cat /sdcard/u.xml > w.xml; }
ls_(){ grep -o '\(text\|content-desc\)="[^"]\{1,90\}"[^>]*bounds="[^"]*"' w.xml | sed 's/" .*bounds=/ /'; }
t(){ d; b=$(grep -o "\(text\|content-desc\)=\"$1\"[^>]*bounds=\"[^\"]*\"" w.xml | grep -o '\[[0-9,]*\]\[[0-9,]*\]' | head -1); [ -z "$b" ] && { echo "NO $1"; return 1; }; read x1 y1 x2 y2 < <(echo $b | tr '[],' '   '); a shell input tap $(( (x1+x2)/2 )) $(( (y1+y2)/2 )); echo "tap $1"; }
