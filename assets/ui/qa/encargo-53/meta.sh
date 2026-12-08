source /c/Users/marco/cf-noche/e53/o.sh
a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///goals" >/dev/null 2>&1; sleep 4
a shell input tap 450 401; sleep 1; a shell input keyevent KEYCODE_MOVE_END; for i in 1 2 3 4 5; do a shell input keyevent 67; done; a shell input text $1; a shell input keyevent 111; sleep 1
t Guardar; sleep 3
a shell am force-stop com.marcosfeliz.comefeliz.qa; sleep 1; a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///progress" >/dev/null 2>&1; sleep 7
for i in $(seq 1 8); do d; grep -q "Resumen de la semana pasada" w.xml && break; a shell input swipe 360 1300 360 600 400; sleep 1; done; a shell input swipe 360 1000 360 700 300; sleep 1; d
ls_ | grep -A14 "Resumen de la semana pasada" | grep -o 'text="[^"]*"' | sed 's/text=//' | tr '\n' ' '; echo
