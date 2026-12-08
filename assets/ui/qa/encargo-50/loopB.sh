#!/bin/bash
# Paso 10: recorrido de docs/MEMORIA_ANDROID.md (2 pasadas, arranque en frío) + 30 min de vueltas del encargo 49. Arg 1 = A o B.
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null
L=$1; D=/c/Users/marco/cf-noche/e50/mem; cd $D
P=com.marcosfeliz.comefeliz.qa
mem() { a shell dumpsys meminfo $P | grep -m1 'TOTAL PSS:' | awk '{print int($3/1024)";"int($6/1024)}'; }
dumpu() { a shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; a shell cat /sdcard/u.xml > u$L.xml; }
# Toca el primer nodo cuyo text o content-desc empiece por $1, bajando hasta 15 veces.
tapf() { for k in $(seq 1 15); do a shell cmd statusbar collapse; dumpu; B=$(grep -o "<node[^>]*\(text\|content-desc\)=\"[^\"]*$1[^\"]*\"[^>]*>" u$L.xml | grep -o 'bounds="[^"]*"' | head -1)
  if [ -n "$B" ]; then set -- $(echo "$B" | sed -E 's/.*\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\].*/\1 \2 \3 \4/'); Y=$(( ($2+$4)/2 ))
    if [ $Y -gt 200 ] && [ $Y -lt ${TAPMAX:-1500} ]; then a shell input tap $(( ($1+$3)/2 )) $Y; return 0; fi; fi
  a shell input swipe 600 1300 600 700 400; sleep 0.7; done; echo "NO: $1" >&2; return 1; }
source /c/Users/marco/cf-noche/e50/where.sh
link() { a shell am start -a android.intent.action.VIEW -d "comefeliz-qa:///$1" >/dev/null 2>&1; }
# 30 min de vueltas (encargo 49).
go() { link "$1"; sleep 3; a shell input swipe 600 1300 600 600 400; sleep 1; a shell input swipe 600 600 600 1300 400; sleep 1; }
a logcat -b events -c
echo "vuelta;hora;pid;PSS_MB;RSS_MB;MemAvailable_MB;pdf;am_kill_QA" > loop-$L.csv
a shell monkey -p $P -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1; sleep 5
END=$(( $(date +%s) + 30*60 )); n=0
while [ $(date +%s) -lt $END ]; do
  n=$((n+1))
  go today; go workout-map; go "workout-exercise?id=sentadilla-al-aire"; go supplements; go macros
  link diagnostics; sleep 3; PDF=no
  for k in 1 2 3 4 5 6 7 8; do dumpu
    B=$(grep -o '<node[^>]*Abrir PDF de prueba[^>]*>' u$L.xml | grep -o 'bounds="[^"]*"' | head -1)
    if [ -n "$B" ]; then Y=$(echo "$B" | sed -E 's/.*\[[0-9]+,([0-9]+)\]\[[0-9]+,([0-9]+)\].*/\1 \2/' | awk '{print int(($1+$2)/2)}')
      a shell input tap 360 $Y; sleep 6
      a shell dumpsys activity activities | grep -m1 "mResumedActivity\|topResumedActivity" | grep -q "apps.docs\|drive\|pdf" && PDF=si
      a shell input keyevent 4; sleep 3; break; fi
    a shell input swipe 600 1300 600 600 400; sleep 1; done
  PID=$(a shell pidof $P | tr -d '\r'); AV=$(a shell cat /proc/meminfo | grep MemAvailable | awk '{print int($2/1024)}')
  K=$(a logcat -b events -d | grep am_kill | grep -c "$P")
  echo "$n;$(date +%H:%M:%S);$PID;$(mem);$AV;$PDF;$K" >> loop-$L.csv
done
a logcat -b events -d | grep -E "am_kill|am_low_memory" > amkill-$L.txt
echo FIN >> loop-$L.csv
