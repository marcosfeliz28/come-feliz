#!/bin/bash
# Paso 4: pone la grasa (arg 1; vacío = borrar), guarda y lee Hoy y las notas del perfil.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
cd /c/Users/marco/cf-noche/e46
FAT="$1"; NAME="$2"
mid() { echo "$1" | sed -E 's/.*\[[0-9]+,([0-9]+)\]\[[0-9]+,([0-9]+)\].*/\1 \2/' | awk '{print int(($1+$2)/2)}'; }
seek() { for k in $(seq 1 12); do snap s 0.4 >/dev/null; B=$(grep -o "<node[^>]*$1[^>]*>" s.xml | grep -o 'bounds="[^"]*"' | head -1); [ -n "$B" ] && echo "$B" && return; a shell input swipe 600 1300 600 700 600; sleep 1; done; }
a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///profile" >/dev/null; sleep 4
B=$(seek 'content-desc="Grasa corporal (opcional), %"'); a shell input tap 339 $(mid "$B"); sleep 1
a shell input keyevent KEYCODE_MOVE_END; for i in 1 2 3 4; do a shell input keyevent KEYCODE_DEL; done
if [ -n "$FAT" ]; then a shell input text "$FAT"; fi
sleep 0.5; a shell input keyevent 4; sleep 1
NOTES=""
for k in $(seq 1 12); do snap s 0.4 >/dev/null; NOTES="$NOTES$(grep -o -E 'text="[^"]*(masa magra|grasa corporal que escribiste|estimada)[^"]*"' s.xml)"; grep -q 'content-desc="Guardar"' s.xml && break; a shell input swipe 600 1300 600 700 600; sleep 1; done
cp s.png "4-$NAME-perfil.png"
B=$(grep -o '<node[^>]*content-desc="Guardar"[^>]*>' s.xml | grep -o 'bounds="[^"]*"'); a shell input tap 360 $(mid "$B"); sleep 3
snap "4-$NAME-hoy" 0.3 >/dev/null
echo "== $NAME (grasa '${FAT:-vacía}')"
grep -o 'content-desc="\(Proteína\|Carbohidratos\|Grasa\): [^"]*"' "4-$NAME-hoy.xml"
echo "$NOTES" | grep -o 'text="[^"]*"' | sort -u | cut -c1-200
