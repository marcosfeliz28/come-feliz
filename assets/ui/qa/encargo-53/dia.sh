source /c/Users/marco/cf-noche/e53/o.sh
a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///add?date=$1" >/dev/null 2>&1; sleep 4
a shell input tap 606 276; sleep 1; a shell input tap 340 276; sleep 1; a shell input text "arroz%scon%spollo"; a shell input keyevent 66; sleep 4; a shell input keyevent 111; sleep 1
t "Arroz con pollo" >/dev/null; sleep 4
for i in 1 2 3 4; do a shell input tap 632 1368; sleep 0.5; done; sleep 1
t "Agregar a Almuerzo"; sleep 3; d; grep -o 'text="[^"]*\(quedó\|Llevas\)[^"]*"' w.xml | head -3
