#!/bin/bash
# Paso 4: en Sobre ti elige un reparto (arg 1), pon la grasa (arg 2, vacío = borrar), guarda y lee proteína y nota.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
cd /c/Users/marco/cf-noche/e46
STYLE="$1"; FAT="$2"; NAME="$3"
mid() { echo "$1" | sed -E 's/.*\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\].*/\1 \2 \3 \4/' | awk '{print int(($1+$3)/2), int(($2+$4)/2)}'; }
find_to() { for k in $(seq 1 12); do snap s 0.4 >/dev/null; B=$(grep -o "<node[^>]*$1[^>]*>" s.xml | grep -o 'bounds="[^"]*"' | head -1); [ -n "$B" ] && echo "$B" && return; a shell input swipe 600 1300 600 700 600; sleep 1; done; }
a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///profile" >/dev/null; sleep 4
a shell input swipe 600 500 600 1400 300; a shell input swipe 600 500 600 1400 300; sleep 1
B=$(find_to 'content-desc="Grasa corporal (opcional), %"'); set -- $(mid "$B"); a shell input tap $1 $2; sleep 1
a shell input keyevent KEYCODE_MOVE_END; for i in 1 2 3 4; do a shell input keyevent KEYCODE_DEL; done
[ -n "$FAT" ] && a shell input text "$FAT"; sleep 0.5; a shell input keyevent 4; sleep 1
B=$(find_to "content-desc=\"$STYLE,"); set -- $(mid "$B"); a shell input tap $1 $2; sleep 1
B=$(find_to 'content-desc="Guardar"'); set -- $(mid "$B"); a shell input tap $1 $2; sleep 3
# Vuelve a Sobre ti y lee la proteína y las notas que muestra el perfil guardado.
a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///profile" >/dev/null; sleep 4
a shell input swipe 600 500 600 1400 300; a shell input swipe 600 500 600 1400 300; sleep 1
OUT=""
for k in $(seq 1 12); do snap s 0.4 >/dev/null; OUT="$OUT$(grep -o 'text="[^"]*"' s.xml)"$'\n'; a shell input swipe 600 1300 600 700 600; sleep 1; done
cp s.png "4-$NAME.png"
echo "== $NAME (reparto $STYLE, grasa '${FAT:-vacía}')"
echo "$OUT" | grep -o -E 'text="[^"]*(masa magra|grasa corporal que escribiste|Proteína|proteína)[^"]*"' | sort -u | cut -c1-220
echo "$OUT" | grep -o -E 'text="[0-9]+ g"' | head -4 | tr '\n' ' '; echo
echo "$OUT" | grep -o -E 'content-desc="Grasa corporal[^"]*"' | head -1
