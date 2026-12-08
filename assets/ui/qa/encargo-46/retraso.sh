#!/bin/bash
# Cuánto tarda el índice en cambiar tras tocar un chip (sin deslizar antes). Capturas rápidas de pantalla, no uiautomator.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
cd /c/Users/marco/cf-noche/e46
# Deja los chips en pantalla: sube del todo y baja hasta ver «Índice de ingredientes».
a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///supplements" >/dev/null; sleep 3
for k in $(seq 1 12); do snap s 0.5 >/dev/null; grep -q 'content-desc="Evidencia moderada"[^>]*bounds="\[40,\(1[0-4]\|[5-9]\)' s.xml && break; a shell input swipe 600 1300 600 700 700; sleep 1.5; done
grep -o '<node[^>]*content-desc="\(Todos\|Evidencia fuerte\|Evidencia moderada\)"[^>]*>' s.xml | grep -o -E 'content-desc="[^"]*"|bounds="[^"]*"' | paste - -
F=$(grep -o '<node[^>]*content-desc="Evidencia fuerte"[^>]*>' s.xml | grep -o 'bounds="[^"]*"' | sed -E 's/.*\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\].*/\1 \2 \3 \4/')
set -- $F; X=$(( ($1+$3)/2 )); Y=$(( ($2+$4)/2 ))
echo "toco Fuerte en $X,$Y sin deslizar"
a shell input tap $X $Y
for i in 1 2 3 4 5 6 7 8; do a exec-out screencap -p > r-$i.png; done
echo listo
