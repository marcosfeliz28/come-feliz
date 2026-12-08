#!/bin/bash
# Paso 3 (L1-03): 30 min de vueltas Hoy → Mapa → ficha → Suplementos → Macros → PDF; PSS de la QA en cada vuelta y am_kill.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
cd /c/Users/marco/cf-noche/e49
P=com.marcosfeliz.comefeliz.qa
MIN=${1:-30}
go() { a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///$1" >/dev/null 2>&1; sleep 3; a shell input swipe 600 1300 600 600 400; sleep 1; a shell input swipe 600 600 600 1300 400; sleep 1; }
pss() { a shell dumpsys meminfo $P | grep -m1 "TOTAL PSS:" | awk '{print int($3/1024)}'; }
a logcat -b events -c
echo "vuelta;hora;pid;PSS_MB;MemAvailable_MB;pdf;am_kill_QA" > mem49.csv
END=$(( $(date +%s) + MIN*60 )); n=0
while [ $(date +%s) -lt $END ]; do
  n=$((n+1))
  go today; go workout-map; go "workout-exercise?id=sentadilla-al-aire"; go supplements; go macros
  a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///diagnostics" >/dev/null 2>&1; sleep 3
  PDF=no
  for k in 1 2 3 4 5 6 7 8; do
    a shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; a shell cat /sdcard/u.xml > u.xml
    B=$(grep -o '<node[^>]*Abrir PDF de prueba[^>]*>' u.xml | grep -o 'bounds="[^"]*"' | head -1)
    if [ -n "$B" ]; then
      Y=$(echo "$B" | sed -E 's/.*\[[0-9]+,([0-9]+)\]\[[0-9]+,([0-9]+)\].*/\1 \2/' | awk '{print int(($1+$2)/2)}')
      a shell input tap 360 $Y; sleep 6
      a shell dumpsys activity activities | grep -m1 "mResumedActivity\|topResumedActivity" | grep -q "apps.docs\|drive\|pdf" && PDF=si
      a shell input keyevent 4; sleep 3; break
    fi
    a shell input swipe 600 1300 600 600 400; sleep 1
  done
  PID=$(a shell pidof $P | tr -d '\r'); M=$(pss); AV=$(a shell cat /proc/meminfo | grep MemAvailable | awk '{print int($2/1024)}')
  K=$(a logcat -b events -d | grep am_kill | grep -c "$P")
  echo "$n;$(date +%H:%M:%S);$PID;$M;$AV;$PDF;$K" | tee -a mem49.csv
done
a exec-out screencap -p > 3-final.png
a logcat -b events -d | grep -E "am_kill|am_low_memory" | grep -v "^$" > amkill49.txt; wc -l < amkill49.txt
