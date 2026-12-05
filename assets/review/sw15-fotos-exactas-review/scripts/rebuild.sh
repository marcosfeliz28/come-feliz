#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "uso: $0 /ruta/a/R2 /ruta/a/Smith-y-Movilidad" >&2
  exit 64
fi

r2_dir=$1
smith_dir=$2
package_dir=$(cd "$(dirname "$0")/.." && pwd)
media_dir="$package_dir/media"
proof_dir="$package_dir/proof"

command -v convert >/dev/null
command -v montage >/dev/null
mkdir -p "$media_dir"
mkdir -p "$proof_dir"

check_source() {
  local expected=$1
  local file=$2
  printf '%s  %s\n' "$expected" "$file" | sha256sum -c -
}

crop_pair() {
  local source=$1
  local id=$2
  convert "$source" -crop 1016x1360+0+0 +repage -define webp:lossless=true "$media_dir/$id-inicio.webp"
  convert "$source" -crop 1016x1360+1032+0 +repage -define webp:lossless=true "$media_dir/$id-final.webp"
}

check_source 2de49714300c0b440c9a09f01ff88e1a8c7145c8065edff3bc57f6b73d95c038 "$r2_dir/pantorrilla-en-maquina-sentado.webp"
check_source 8cad0eae03ef394c7aa25e82cb33b85ddfd92ed65a497c287dc695c75a5498fd "$r2_dir/curl-martillo.webp"
check_source 21d5cc75cf5b1d5afb05bb4070f51739ae1e49a159cdc22c1699ea786f0df5e3 "$r2_dir/extension-de-triceps-con-mancuerna.webp"
check_source bc21824dc389e606befca8f9a38f1e4eec66b43b74ef42d8813b7dfac37a6416 "$smith_dir/estiramiento-de-pecho-en-marco.webp"

crop_pair "$r2_dir/pantorrilla-en-maquina-sentado.webp" pantorrilla-en-maquina-sentado
crop_pair "$r2_dir/curl-martillo.webp" curl-martillo
crop_pair "$r2_dir/extension-de-triceps-con-mancuerna.webp" extension-de-triceps-con-mancuerna
crop_pair "$smith_dir/estiramiento-de-pecho-en-marco.webp" estiramiento-de-pecho-en-marco

montage \
  "$media_dir/pantorrilla-en-maquina-sentado-inicio.webp" \
  "$media_dir/pantorrilla-en-maquina-sentado-final.webp" \
  "$media_dir/curl-martillo-inicio.webp" \
  "$media_dir/curl-martillo-final.webp" \
  "$media_dir/extension-de-triceps-con-mancuerna-inicio.webp" \
  "$media_dir/extension-de-triceps-con-mancuerna-final.webp" \
  "$media_dir/estiramiento-de-pecho-en-marco-inicio.webp" \
  "$media_dir/estiramiento-de-pecho-en-marco-final.webp" \
  -thumbnail 320x428 -tile 2x4 -geometry +8+8 -background '#10201B' \
  "$proof_dir/contacto-320.png"

(cd "$package_dir" && sha256sum -c SHA256SUMS)

