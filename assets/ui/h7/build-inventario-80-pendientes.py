"""Verify the 80 unapproved supplement originals without changing app or media."""
from pathlib import Path
import hashlib
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parents[3]
REV = 'af38046'


def git(*args: str) -> bytes:
    return subprocess.check_output(['git', *args], cwd=ROOT)


manifest = json.loads(git('show', f'{REV}:docs/diseno/suplementos-manifest.json'))
ids = manifest['ingredients']
assert len(ids) == len(set(ids)) == 80
source = git('show', f'{REV}:src/components/supplementImages.ts').decode('utf-8')
approved = re.search(r'APPROVED_SUPPLEMENT_PHOTO_IDS: readonly string\[\] = \[([^\]]*)\]', source)
assert approved and approved.group(1).strip() == "'spirulina'"

tree = git('ls-tree', '-r', REV, 'assets/supplements/webp').decode('utf-8').splitlines()
blobs = {}
for line in tree:
    info, path = line.split('\t', 1)
    blobs[path] = info.split()[2]

rows = []
for item_id in ids:
    path = f'assets/supplements/webp/{item_id}.webp'
    entry = manifest['files'][path]
    data = git('show', f'{REV}:{path}')
    sha = hashlib.sha256(data).hexdigest()
    assert path in blobs and sha == entry['sha256'] and len(data) == entry['bytes'], item_id
    assert re.search(rf"'{re.escape(item_id)}':\s*\{{ small:", source), item_id
    rows.append((item_id, path, len(data), sha, blobs[path]))

output = ROOT / 'assets/ui/h7/INVENTARIO-80-FOTOS-PENDIENTES-27.md'
lines = [
    '# H7/B1 — inventario privado de 80 fotos individuales pendientes',
    '',
    '**Corte verificado:** `af38046` de la rama de Claude, 27 nov 2026. No es una galería ni una aprobación.',
    'La lista blanca de aplicación contiene únicamente `spirulina`. Estas 80 fotos permanecen ocultas en la ficha; el archivo aprobado de espirulina es adicional y no está en esta tabla.',
    'Para cada ID se verificó que el WebP existe en Git, coincide en SHA-256 y bytes con `docs/diseno/suplementos-manifest.json`, y está mapeado en `supplementImages.ts`. No se hizo auditoría óptica individual ni prueba móvil. No cambiar la lista blanca por este inventario.',
    '',
    '| ID | Archivo WebP | Bytes | SHA-256 | Blob Git |',
    '| --- | --- | ---: | --- | --- |',
]
lines.extend(f'| `{item_id}` | `{path}` | {size} | `{sha}` | `{blob}` |' for item_id, path, size, sha, blob in rows)
lines.extend(['', f'**Resultado:** {len(rows)}/80 originales cotejados por bytes y hash; 0 aprobaciones nuevas, 0 imágenes publicadas.', ''])
output.write_text('\n'.join(lines), encoding='utf-8')
print(f'{output}: {len(rows)} verified; sha256={hashlib.sha256(output.read_bytes()).hexdigest()}')
