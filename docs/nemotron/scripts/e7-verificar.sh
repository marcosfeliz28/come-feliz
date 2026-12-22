#!/usr/bin/env bash
# Encargo 7: V1 (ejecutar), V2 (repetir y comparar), V3 (contraprueba con fallo sembrado en una copia temporal)
# y V5 (conteo cruzado con git grep) para cada comprobación de e7-evidencia.mjs. Solo lee el repo.
# Uso: bash docs/nemotron/scripts/e7-verificar.sh  (desde la raíz del repo)
set -u
EV=docs/nemotron/scripts/e7-evidencia.mjs
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

seed() { # $1 = check, crea una copia mínima con un fallo que la comprobación debe ver
  local d="$TMP/$1"; mkdir -p "$d/src/lib" "$d/src/app" "$d/src/i18n" "$d/server/src" "$d/assets"
  echo '{"scripts":{}}' > "$d/package.json"
  printf 'export const es = {\n  a: {\n    b: %s,\n  },\n};\n' "'x'" > "$d/src/i18n/es.ts"
  printf 'export const en = {\n  a: {\n    b: %s,\n  },\n};\n' "'x'" > "$d/src/i18n/en.ts"
  case $1 in
    a03) echo 'db.prepare(`SELECT * FROM t WHERE id = ${id}`)' > "$d/server/src/x.ts";;
    a09) echo 'usePreventScreenCapture();' > "$d/src/app/x.tsx";;
    b01) echo 'export const x = 1;' > "$d/src/lib/sinPrueba.ts";;
    c05) printf 'png' > "$d/assets/huerfana.png";;
    c07) printf 'export const en = {\n  a: {\n  },\n};\n' > "$d/src/i18n/en.ts";;
    c08) echo 'console.log("x");' > "$d/src/lib/x.ts";;
    c09) for i in $(seq 1 700); do echo "// $i"; done > "$d/src/app/grande.tsx";;
    d01) echo "const t = 'Resultados garantizados';" > "$d/src/lib/x.ts";;
    d02) echo "const t = 'Coach personal de nutrición';" > "$d/src/lib/x.ts";;
    f06) echo 'setInterval(() => {}, 1000);' > "$d/src/lib/x.ts";;
    g07) echo 'const v = withTiming(1);' > "$d/src/lib/x.tsx";;
    j06) echo '{"scripts":{"a":"b"}}' > "$d/package.json";;
  esac
  echo "$d"
}
expect() { # patrón que la salida sobre la copia sembrada debe contener
  case $1 in
    a03) echo 'INTERPOLA server/src/x.ts:1';; a09) echo 'src/app/x.tsx';; b01) echo 'src/lib/sinPrueba.ts';;
    c05) echo 'assets/huerfana.png';; c07) echo 'solo en es: 1';; c08) echo 'src/lib/x.ts:1';;
    c09) echo 'src/app/grande.tsx';; d01) echo 'garantizados';; d02) echo 'Coach personal';;
    f06) echo 'setInterval 1 > clearInterval 0';; g07) echo 'src/lib/x.tsx';; j06) echo 'a = b';;
  esac
}
cruce() { # V5: conteo independiente con git grep
  case $1 in
    a03) echo "git grep '.prepare(' server/src: $(git grep -o -F '.prepare(' -- server/src | wc -l)";;
    a09) echo "git grep archivos: $(git grep -l -i -E 'PreventScreenCapture|FLAG_SECURE|secureScreen' -- src ':!*__tests__*' ':!*.test.*' | wc -l)";;
    c08) echo "git grep console.log( fuera de pruebas: $(git grep -n -F 'console.log(' -- src ':!*__tests__*' ':!*.test.*' | wc -l)";;
    c09) echo "wc -l >600: $(git ls-files 'src/*.tsx' | grep -v -E '__tests__|\.test\.' | xargs wc -l | awk '$2!="total" && $1>600' | wc -l)";;
    d01) echo "git grep -i -o (mismo patrón): $(git grep -i -o -P '\b(garantizad[oa]s?|curar|cura\b|tratamiento|m[eé]dic[oa]s?|nutricionista|diagn[oó]stico|resultados asegurados|guaranteed|cure|treatment|medical|nutritionist|diagnos[ie]s)\b' -- src coach-app/src server/src 'web/*.html' 'web/*.ts' 'web/*.tsx' 'web/*.js' ':!*__tests__*' ':!*.test.*' ':!server/test' | wc -l)";;
    j06) echo "node: $(node -e 'console.log(Object.keys(require("./package.json").scripts).length)')";;
    c07) echo "líneas es.ts/en.ts: $(wc -l < src/i18n/es.ts)/$(wc -l < src/i18n/en.ts)";;
    *) echo "sin cruce automático (ver V4/V5 en el bloque)";;
  esac
}

for c in a03 a09 b01 c05 c07 c08 c09 d01 d02 f06 g07 j06; do
  a=$(node "$EV" "$c" | sha256sum | cut -c1-12)
  b=$(node "$EV" "$c" | sha256sum | cut -c1-12)
  resumen=$(node "$EV" "$c" | sed -n '2,3p' | tr '\n' ' ')
  d=$(seed "$c")
  if node "$EV" "$c" --root "$d" | grep -q -F "$(expect "$c")"; then v3=PASA; else v3=FALLA; fi
  [ "$a" = "$b" ] && v2="PASA ($a)" || v2="FALLA ($a≠$b)"
  echo "$c | V1: $resumen| V2: $v2 | V3: $v3 | V5: $(cruce "$c")"
done
echo "git diff tras verificar: $(git diff --stat | wc -l) líneas"
