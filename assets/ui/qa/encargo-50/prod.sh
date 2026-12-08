#!/bin/bash
# Abre una tarjeta de Planes por su content-desc y guarda todo el texto de la ficha (arg1 = desc, arg2 = nombre).
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null; cd /c/Users/marco/cf-noche/e50
a shell input swipe 360 1400 360 400 300; a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///plans" >/dev/null 2>&1; sleep 3
for i in 1 2 3 4 5; do a shell input swipe 600 600 600 1300 200; done
timeout 120 bash ft.sh "$1" >/dev/null; sleep 3
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null; cd /c/Users/marco/cf-noche/e50
snap "$2" 0.3 >/dev/null
for i in $(seq 1 12); do snap s 0.15 >/dev/null; grep -o '\(text\|content-desc\)="[^"]\{1,200\}"' s.xml; a shell input swipe 600 1350 600 650 300; sleep 0.4; done | awk '!seen[$0]++' > "$2.txt"
