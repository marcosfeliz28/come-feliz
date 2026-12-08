#!/bin/bash
# Corre los 9 flujos en emulator-5556; $1 = etiqueta (claro|oscuro)
export MSYS_NO_PATHCONV=1
T=$1; B=/c/Users/marco/cf-noche/e52/B; M=/c/Users/marco/Herramientas-open-source/maestro-dl/maestro/bin/maestro.bat
mkdir -p $B/runs/$T; : > $B/runs/$T/resumen.txt
for f in ${2:-$B/flows}/*.yaml; do
  n=$(basename $f .yaml)
  [ "${n%%-*}" = 8 ] && adb -s emulator-5556 push 'C:\Users\marco\cf-noche\cand19\.maestro\datos\respaldo-sintetico-maestro.json' /sdcard/Download/respaldo-sintetico-maestro.json >/dev/null
  cd $B/runs/$T
  $M --device emulator-5556 test --no-ansi --debug-output "$(cygpath -w $B/runs/$T/dbg-$n)" --flatten-debug-output "$(cygpath -w $f)" > $B/runs/$T/$n.log 2>&1
  rc=$?; echo "$n rc=$rc" | tee -a $B/runs/$T/resumen.txt
done
