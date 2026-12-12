#!/bin/bash
export MSYS_NO_PATHCONV=1
S=$1; L=$2; A="adb -s $S"; P=com.marcosfeliz.comefeliz.qa
go(){ $A shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///$1" $P >/dev/null 2>&1; sleep ${2:-8}; }
m(){ echo "$L,$S,$1,$($A shell dumpsys meminfo $P | grep -E '^ *TOTAL ' | head -1 | tr -s ' ' | cut -d' ' -f3,4,5,6,7,8,9)"; }
$A shell am force-stop $P; $A logcat -c
go "" 15; m 1_inicio
go today; go add; go workout-map; m 2_pila_4_niveles
$A shell input keyevent KEYCODE_BACK; sleep 2; $A shell input keyevent KEYCODE_BACK; sleep 3; m 3_atras
go workout-map 8; go exercises 8; go routines 8; m 4_mapa_ejercicios_rutinas
$A shell input keyevent KEYCODE_HOME; sleep 4; m 5_en_segundo_plano
$A logcat -d -s ReactNativeJS | grep -c "freezeOnBlur=1" | sed "s/^/freezeOnBlur_lineas: /"
