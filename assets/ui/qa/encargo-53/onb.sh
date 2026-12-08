source /c/Users/marco/cf-noche/e53/o.sh
P=com.marcosfeliz.comefeliz.qa
a shell pm clear $P >/dev/null; a shell pm revoke $P android.permission.POST_NOTIFICATIONS 2>/dev/null
a shell monkey -p $P -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 7
t "Registrar comida"; sleep 3; t Empezar; sleep 3; t Hombre; t "Tengo 18 años o más"; sleep 1
typ(){ a shell input tap $1 $2; sleep 1; a shell input text $3; sleep 1; a shell input keyevent 111; sleep 1; }
typ 360 777 1992; typ 160 1282 5; typ 480 1286 10; typ 340 1464 175
for i in 1 2; do a shell input swipe 360 1300 360 600 400; sleep 1; done
t Siguiente; sleep 3; t Media; t Siguiente; sleep 3; t "Mantener mi peso"; t Siguiente; sleep 3
for i in 1 2 3 4; do a shell input swipe 360 1300 360 500 400; sleep 1; done; t Siguiente; sleep 3; d
grep -q "Paso 5 de 5" w.xml && echo LISTO-PASO5 || echo NO-PASO5
