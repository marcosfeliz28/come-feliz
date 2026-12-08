#!/bin/bash
# Paso 1: abre la ficha (arg 1), pulsa Registrar, toca el campo (arg 2: Repeticiones/Peso/Segundos...) y mide si el campo y «Anotar serie» quedan sobre el teclado.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
cd /c/Users/marco/cf-noche/e49
ID="$1"; FIELD="$2"; NAME="$3"
mid() { echo "$1" | sed -E 's/.*\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\].*/\1 \2 \3 \4/'; }
seek() { for k in $(seq 1 14); do snap s 0.4 >/dev/null; B=$(grep -o "<node[^>]*$1[^>]*>" s.xml | grep -o 'bounds="[^"]*"' | head -1); [ -n "$B" ] && echo "$B" && return; a shell input swipe 600 1300 600 700 500; sleep 1; done; }
if [ -n "$ID" ]; then
  a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///workout-exercise?id=$ID" >/dev/null 2>&1; sleep 4
  for u in 1 2 3 4; do a shell input swipe 600 400 600 1500 150; done; sleep 1
  B=$(seek "content-desc=\"[^\"]*${LOGL:-Registrar}[^\"]*\""); set -- $(mid "$B"); a shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )); sleep 2
fi
B=$(seek "\(hint\|text\|content-desc\)=\"$FIELD[^\"]*\"[^>]*class=\"android.widget.EditText\"\|class=\"android.widget.EditText\"[^>]*\(hint\|text\|content-desc\)=\"$FIELD")
[ -z "$B" ] && B=$(seek "class=\"android.widget.EditText\"[^>]*$FIELD")
set -- $(mid "$B"); a shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )); sleep 2
snap "$NAME" 0.3 >/dev/null
KB=$(a shell dumpsys window InputMethod | grep -m1 -o "mFrame=\[[0-9]*,[0-9]*\]" | sed -E 's/.*,([0-9]+)\]/\1/')
VIS=$(a shell dumpsys input_method | grep -m1 -o "mInputShown=[a-z]*")
F=$(grep -o '<node[^>]*focused="true"[^>]*>' "$NAME.xml" | grep -o 'bounds="[^"]*"' | head -1)
BT=$(grep -o "<node[^>]*content-desc=\"${BTNL:-Anotar serie}[^\"]*\"[^>]*>" "$NAME.xml" | grep -o 'bounds="[^"]*"' | head -1)
[ -z "$BT" ] && BT=$(grep -o "<node[^>]*text=\"${BTNL:-Anotar serie}\"[^>]*>" "$NAME.xml" | grep -o 'bounds="[^"]*"' | head -1)
echo "== $NAME: teclado $VIS arriba_y=$KB | campo enfocado $F | botón Anotar serie ${BT:-NO VISIBLE}"
