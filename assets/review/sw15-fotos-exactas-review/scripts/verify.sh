#!/usr/bin/env bash
set -euo pipefail

package_dir=$(cd "$(dirname "$0")/.." && pwd)
cd "$package_dir"

sha256sum -c SHA256SUMS

count=$(find media -maxdepth 1 -type f -name '*.webp' | wc -l | tr -d ' ')
[[ "$count" = "8" ]] || { echo "esperados 8 WebP; encontrados $count" >&2; exit 1; }

if find media -maxdepth 1 -type f | grep -E '(remo-en-maquina-con-apoyo|levantarse-del-piso-sin-salto|zancada-hacia-atras|peso-muerto-rumano-en-smith|plancha-lateral-corta|toques-de-talon)'; then
  echo "se encontró un ID excluido" >&2
  exit 1
fi

bad_dimensions=$(identify -format '%f %wx%h\n' media/*.webp | awk '$2 != "1016x1360"')
[[ -z "$bad_dimensions" ]] || { printf '%s\n' "$bad_dimensions" >&2; exit 1; }

python3 - <<'PY'
import json
from pathlib import Path

root = Path('.')
manifest = json.loads((root / 'manifest.json').read_text())
assert manifest['status'] == 'CANDIDATE_REVIEW_ONLY'
assert manifest['base']['app_integration'] is False
assert len(manifest['pairs']) == 4
assert all(p['status'] == 'CANDIDATE_REVIEW_ONLY' for p in manifest['pairs'])
assert all((root / p['files'][phase]['path']).is_file() for p in manifest['pairs'] for phase in ('inicio', 'final'))
html = (root / 'preview.html').read_text()
assert all(p['files'][phase]['path'] in html for p in manifest['pairs'] for phase in ('inicio', 'final'))
print('manifest/preview: OK')
PY

echo "paquete: OK"

