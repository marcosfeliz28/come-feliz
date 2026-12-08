#!/bin/bash
# Recorrido de docs/MEMORIA_ANDROID.md con comprobación de pantalla en cada paso. Arg1 = A/B, arg2 = pasada.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null; cd /c/Users/marco/cf-noche/e50/mem
L=$1; R=$2; P=com.marcosfeliz.comefeliz.qa
mem() { a shell dumpsys meminfo $P | grep -m1 'TOTAL PSS:' | awk '{print int($3/1024)";"int($6/1024)}'; }
d() { a shell cmd statusbar collapse; a shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; a shell cat /sdcard/u.xml > w.xml; }
has() { grep -q "$1" w.xml && echo ok || echo "FALTA:$1"; }
tapd() { d; B=$(grep -o "<node[^>]*\(content-desc\|text\)=\"[^\"]*$1[^\"]*\"[^>]*>" w.xml | grep -o 'bounds="[^"]*"' | head -1); [ -z "$B" ] && { echo "NO:$1" >&2; return 1; }
  set -- $(echo "$B" | sed -E 's/.*\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\].*/\1 \2 \3 \4/'); a shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )); }
link() { a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///$1" >/dev/null 2>&1; }
row() { echo "$L;$R;$1;$(date +%T);$(mem);$2" | tee -a walk2-$L.csv; }
a shell am force-stop $P; sleep 2; a shell monkey -p $P -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 15; d
row "1 Inicio 15 s" "$(has 'Qué quieres hacer')"
link today; sleep 3; link add; sleep 4; d
B=$(grep -o '<node[^>]*EditText[^>]*>' w.xml | grep -o 'bounds="[^"]*"' | head -1); Y=$(echo "$B" | sed -E 's/.*\[[0-9]+,([0-9]+)\]\[[0-9]+,([0-9]+)\].*/\1 \2/' | awk '{print int(($1+$2)/2)}')
a shell input tap 360 $Y; sleep 1; a shell input text arroz; sleep 4; a shell input keyevent 111; sleep 2
tapd "Arroz blanco hervido (sin aceite)"; sleep 15; d
row "2 ficha de alimento" "$(has 'REVISA LA PORCIÓN')"
for i in 1 2 3; do grep -q "RESUMEN NUTRICIONAL" w.xml && break; a shell input keyevent 4; sleep 2; d; done; sleep 13; d
row "3 de vuelta en Hoy" "$(has 'RESUMEN NUTRICIONAL')"
link workout-map; sleep 4; tapd "Espalda"; sleep 2
for i in 1 2 3; do tapd "Glúteos" 2>/dev/null && break; a shell input swipe 600 1300 600 800 400; sleep 1; done; sleep 3
for i in 1 2 3 4 5; do tapd "Puente de glúteos" 2>/dev/null && break; a shell input swipe 600 1300 600 800 400; sleep 1; done; sleep 3
for i in 1 2 3 4 5 6; do tapd "Añadir a una rutina" 2>/dev/null && break; a shell input swipe 600 1300 600 800 400; sleep 1; done; sleep 15; d
row "4 Mapa > Glúteos > ficha > Añadir a una rutina" "$(has 'Elige una rutina')"
a shell input keyevent 3; sleep 3
row "5 botón Inicio, 3 s" "-"
