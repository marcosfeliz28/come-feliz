source /c/Users/marco/cf-noche/e53/o.sh
q=$1; a shell input tap 600 276; sleep 1; a shell input tap 340 276; sleep 1; a shell input text "$q"; sleep 1; a shell input keyevent 66; sleep 4; a shell input keyevent 111; sleep 1
a shell screencap -p > 4-$q-1.png
: > 4-$q.txt
for i in 1 2 3 4 5 6; do d; grep -o 'content-desc="[^"]*kcal[^"]*"' w.xml | sed 's/content-desc="//;s/"$//' >> 4-$q.txt; a shell input swipe 360 1400 360 700 500; sleep 1; done
awk '!s[$0]++' 4-$q.txt > t && mv t 4-$q.txt; echo "== $q"; cat 4-$q.txt
