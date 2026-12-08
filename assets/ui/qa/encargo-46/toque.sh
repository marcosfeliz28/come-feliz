#!/bin/bash
# Paso 3 del encargo 46: chip tocado justo al terminar de deslizar (sin inercia) o 2 s después.
# Señal: el número del «Índice de ingredientes» (508 con «Todos»); si cambia, el toque llegó.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
cd /c/Users/marco/cf-noche/e46
b() { snap s 0.3 >/dev/null; grep -o "<node[^>]*content-desc=\"$1\"[^>]*>" s.xml | grep -o 'bounds="[^"]*"'; }
cy() { echo "$1" | sed -E 's/.*\[[0-9]+,([0-9]+)\]\[[0-9]+,([0-9]+)\].*/\1 \2/' | awk '{print int(($1+$2)/2)}'; }
cx() { echo "$1" | sed -E 's/.*\[([0-9]+),[0-9]+\]\[([0-9]+),[0-9]+\].*/\1 \2/' | awk '{print int(($1+$2)/2)}'; }
count() { snap s 0.3 >/dev/null; python -I -c "
import re,sys
x=open('s.xml',encoding='utf-8').read()
m=re.search(r'text=\"Índice de ingredientes\"[^>]*bounds=\"\[\d+,(\d+)\]', x)
y=int(m.group(1)) if m else -1
for t,yy in re.findall(r'text=\"(\d+)\"[^>]*bounds=\"\[6\d\d,(\d+)\]', x):
    if abs(int(yy)-y)<20: print(t); break
else: print('?')"; }
top() { adb -s $S shell dumpsys activity activities | grep -m1 topResumedActivity | grep -c MainActivity; }
reset() {  # vuelve a «Todos» con espera y comprueba 508
  for k in 1 2 3; do T=$(b Todos); [ -n "$T" ] && break; a shell input swipe 600 1000 600 1150 700; sleep 2; done
  a shell input tap $(cx "$T") $(cy "$T"); sleep 2; echo "   reset: $(count)"; }
reset
for t in 1 2 3; do
  for mode in inmediato espera2s; do
    if [ $((t % 2)) = 1 ]; then target="Evidencia fuerte"; else target="Evidencia moderada"; fi
    C=$(b "$target"); Y=$(cy "$C"); X=$(cx "$C"); N0=$(count)
    if [ "$mode" = inmediato ]; then
      a shell "input swipe 600 1200 600 1080 700; input tap $X $((Y - 107))"
    else
      a shell "input swipe 600 1200 600 1080 700; sleep 2; input tap $X $((Y - 107))"
    fi
    sleep 2
    N1=$(count)
    if [ "$N1" = "?" ]; then echo "$t $mode [$target]: antes=$N0 despues=? (se abrió otra pantalla)"; a shell input keyevent 4; sleep 2; else echo "$t $mode [$target]: antes=$N0 despues=$N1"; fi
    reset
  done
done
