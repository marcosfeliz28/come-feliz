#!/bin/bash
# Encargo 52 K: guion del encargo 49 (mem49.sh) adaptado a emulator-5556 (720x1280). 30 min de vueltas
# Hoy -> Mapa corporal -> ficha sentadilla-al-aire -> Suplementos -> Macros -> Diagnóstico «Abrir PDF de prueba (QA)» -> Atrás.
# En cada vuelta: primera línea «TOTAL PSS:» y «TOTAL RSS:» de dumpsys meminfo, MemAvailable y am_kill de la QA.
export MSYS_NO_PATHCONV=1
S=emulator-5556; a(){ adb -s $S "$@"; }
cd /c/Users/marco/cf-noche/e52/B
P=com.marcosfeliz.comefeliz.qa
MIN=${1:-30}
go() { a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///$1" >/dev/null 2>&1; sleep 3; a shell input swipe 360 1000 360 400 400; sleep 1; a shell input swipe 360 400 360 1000 400; sleep 1; }
a logcat -b events -c
echo "vuelta;hora;pid;PSS_MB;RSS_MB;MemAvailable_MB;pdf;am_kill_QA" > mem52.csv
END=$(( $(date +%s) + MIN*60 )); n=0
while [ $(date +%s) -lt $END ]; do
  n=$((n+1))
  go today; go workout-map; go "workout-exercise?id=sentadilla-al-aire"; go supplements; go macros
  a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///diagnostics" >/dev/null 2>&1; sleep 3
  PDF=no-boton
  for k in 1 2 3 4 5 6 7 8 9 10; do
    a shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; a shell cat /sdcard/u.xml > u.xml
    B=$(grep -o '<node[^>]*Abrir PDF de prueba[^>]*>' u.xml | grep -o 'bounds="[^"]*"' | head -1)
    if [ -n "$B" ]; then
      Y=$(echo "$B" | sed -E 's/.*\[[0-9]+,([0-9]+)\]\[[0-9]+,([0-9]+)\].*/\1 \2/' | awk '{print int(($1+$2)/2)}')
      a shell input tap 360 $Y; sleep 6
      TOP=$(a shell dumpsys activity activities | grep -m1 "mResumedActivity\|topResumedActivity")
      if echo "$TOP" | grep -q "comefeliz"; then PDF=sin-visor; else PDF=visor; fi
      a shell input keyevent 4; sleep 3; break
    fi
    a shell input swipe 360 1000 360 400 400; sleep 1
  done
  PID=$(a shell pidof $P | tr -d '\r'); MI=$(a shell dumpsys meminfo $P)
  # Android 10 no tiene «TOTAL PSS:» ni «TOTAL RSS:» en meminfo: el PSS es la PRIMERA «TOTAL:» del App Summary
  # (no «TOTAL SWAP PSS») y el RSS se lee de VmRSS en /proc/<pid>/status.
  M=$(echo "$MI" | grep -m1 -E "TOTAL PSS:|^ *TOTAL:" | sed -E 's/.*TOTAL( PSS)?: *([0-9]+).*/\2/' | awk '{print int($1/1024)}')
  R=$(a shell cat /proc/$PID/status | grep VmRSS | awk '{print int($2/1024)}')
  AV=$(a shell cat /proc/meminfo | grep MemAvailable | awk '{print int($2/1024)}')
  K=$(a logcat -b events -d | grep am_kill | grep -c "$P")
  echo "$n;$(date +%H:%M:%S);$PID;$M;$R;$AV;$PDF;$K" | tee -a mem52.csv
done
a exec-out screencap -p > k-final.png
a logcat -b events -d | grep -E "am_kill|am_low_memory" > amkill52.txt; wc -l < amkill52.txt
