#!/usr/bin/env python3
"""
Imports a batch of food photos made for Come Feliz (one per built-in food, named by its id, e.g.
fr-manzana.png; see docs/FOTOS_PARA_CHATGPT_153.md) and lets in only high-quality ones.

Each photo must:
  - be named exactly like a food in src/data/foods-latam.ts (fr-manzana.png -> local:fr-manzana);
  - open as an image, be square (1 % margin) and at least 1024 x 1024 px (never enlarged here);
  - be sharp, and not an enlarged small image (see sharpness() and the limits below);
  - not repeat another photo of the batch (same SHA-256).

With --apply, the accepted ones are reduced (Lanczos) to WebP of 1024 px (assets/food-photos/webp)
and 384 px (assets/food-photos/thumbs); their origin goes to docs/fotos-comida/tandas.json, and
src/lib/foodPhotoIds.ts and src/components/foodPhotosByFood.ts are rewritten from the files present.
Without --apply it only reports. A contact sheet (--sheet) helps review every photo by eye, which
this script does not replace.

Usage:
  pip install pillow
  python3 scripts/import-food-photos.py <batch folder or .zip> [--apply] [--origin ChatGPT]
      [--batch "Tanda 1"] [--sheet review.jpg] [--root .]
"""
import argparse
import datetime
import hashlib
import io
import json
import os
import re
import sys
import zipfile

try:
    from PIL import Image, ImageDraw, ImageFilter, ImageStat
except ImportError:  # pragma: no cover
    sys.exit('Hace falta Pillow: pip install pillow')

MIN_SIDE = 1024
LARGE, SMALL = 1024, 384
# Measured on the 18 ChatGPT originals in the app (2 October 2026): detail 19.3 to 49.9 and fine/coarse
# 0.663 to 1.098. The same photos blurred (1 px) or enlarged from 512 px: fine/coarse 0.53 to 0.61.
MIN_DETAIL = 15.0
MIN_FINE_RATIO = 0.62
REVIEW_FINE_RATIO = 0.66
IMAGE_EXT = ('.png', '.jpg', '.jpeg', '.webp')
# The 21 photos by kind keep their own names; a batch never replaces them.
KIND_FILES = {'plato', 'arroz', 'habichuelas', 'pollo', 'huevos', 'pescado', 'carne', 'ensalada', 'viveres', 'tostones', 'avena',
              'fruta', 'sopa', 'pan', 'lacteos', 'bebida', 'cafe', 'dulce', 'huevo-frito', 'huevo-revuelto', 'aceite'}


def local_food_ids(root):
    text = open(os.path.join(root, 'src', 'data', 'foods-latam.ts'), encoding='utf8').read()
    return set(re.findall(r"\bid: '([a-z0-9-]+)'", text))


def read_batch(path):
    """(file name, bytes) of every image in a folder or a .zip, ignoring folders inside it."""
    if zipfile.is_zipfile(path):
        with zipfile.ZipFile(path) as z:
            bad = z.testzip()
            if bad:
                sys.exit(f'El ZIP está dañado (primer archivo malo: {bad}). Pide que lo manden otra vez.')
            for info in z.infolist():
                name = os.path.basename(info.filename)
                if name.lower().endswith(IMAGE_EXT) and not name.startswith('.'):
                    yield name, z.read(info)
    else:
        for name in sorted(os.listdir(path)):
            if name.lower().endswith(IMAGE_EXT) and not name.startswith('.'):
                with open(os.path.join(path, name), 'rb') as f:
                    yield name, f.read()


def edges(img, size):
    grey = img.convert('L').resize((size, size), Image.LANCZOS)
    return ImageStat.Stat(grey.filter(ImageFilter.FIND_EDGES)).stddev[0]


def sharpness(img):
    """(detail, fine/coarse): edge strength at 1024 px, and how much of it survives only at 1024 px
    compared with 512 px. A blurred or enlarged image has little fine detail: its ratio drops."""
    fine, coarse = edges(img, 1024), edges(img, 512)
    return fine, (fine / coarse if coarse else 0.0)


def check(name, data, ids, seen):
    """(food id or None, problems, details)."""
    stem, _ = os.path.splitext(name)
    problems, details = [], {}
    if stem in KIND_FILES:
        problems.append('es una de las 21 fotos por tipo; esta tanda no la reemplaza')
    elif stem not in ids:
        problems.append('el nombre no es el de ningún alimento de la app')
    digest = hashlib.sha256(data).hexdigest()
    details['sha256'] = digest
    if digest in seen:
        problems.append(f'es idéntica a {seen[digest]}')
    seen.setdefault(digest, name)
    try:
        img = Image.open(io.BytesIO(data))
        img.load()
    except Exception as error:  # noqa: BLE001
        problems.append(f'no se puede abrir ({error.__class__.__name__})')
        return None, problems, details
    w, h = img.size
    details.update(width=w, height=h, format=img.format)
    if abs(w - h) > 0.01 * max(w, h):
        problems.append(f'no es cuadrada ({w} × {h})')
    if min(w, h) < MIN_SIDE:
        problems.append(f'resolución baja ({w} × {h}; mínimo {MIN_SIDE} × {MIN_SIDE})')
    detail, ratio = sharpness(img.convert('RGB'))
    details['sharpness'] = round(detail, 1)
    details['fineRatio'] = round(ratio, 3)
    if detail < MIN_DETAIL:
        problems.append(f'poco nítida (detalle {detail:.1f}; mínimo {MIN_DETAIL})')
    if ratio < MIN_FINE_RATIO:
        problems.append(f'borrosa o ampliada desde una imagen pequeña (detalle fino {ratio:.2f}; mínimo {MIN_FINE_RATIO})')
    elif ratio < REVIEW_FINE_RATIO:
        details['review'] = 'detalle fino justo: revisar a ojo'
    return (stem if not problems else None), problems, details


def save_variants(root, food_id, data):
    img = Image.open(io.BytesIO(data)).convert('RGB')
    side = min(img.size)
    left, top = (img.width - side) // 2, (img.height - side) // 2
    img = img.crop((left, top, left + side, top + side))  # only the 1 % margin a square may have
    out = {}
    for folder, size, quality in (('webp', LARGE, 90), ('thumbs', SMALL, 85)):
        path = os.path.join(root, 'assets', 'food-photos', folder, f'{food_id}.webp')
        img.resize((size, size), Image.LANCZOS).save(path, 'WEBP', quality=quality, method=6)
        out[folder] = {
            'path': os.path.relpath(path, root),
            'bytes': os.path.getsize(path),
            'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(),
        }
    return out


def write_registry(root, ids):
    webp = os.path.join(root, 'assets', 'food-photos', 'webp')
    thumbs = os.path.join(root, 'assets', 'food-photos', 'thumbs')
    own = sorted(
        stem
        for stem in (os.path.splitext(n)[0] for n in os.listdir(webp) if n.endswith('.webp'))
        if stem in ids and stem not in KIND_FILES and os.path.exists(os.path.join(thumbs, f'{stem}.webp'))
    )
    with open(os.path.join(root, 'src', 'lib', 'foodPhotoIds.ts'), 'w', encoding='utf8') as f:
        f.write('// Generated by scripts/import-food-photos.py: do not edit by hand.\n')
        f.write('/** Built-in foods (ids in src/data/foods-latam.ts) with a photo of their own in assets/food-photos. */\n')
        items = ''.join(f"\n  '{i}'," for i in own)
        f.write(f'export const FOODS_WITH_OWN_PHOTO: ReadonlySet<string> = new Set<string>([{items}{chr(10) if own else ""}]);\n')
    with open(os.path.join(root, 'src', 'components', 'foodPhotosByFood.ts'), 'w', encoding='utf8') as f:
        f.write('// Generated by scripts/import-food-photos.py: do not edit by hand.\n')
        f.write("import type { FoodPhotoFiles } from './foodPhotos';\n\n")
        f.write('/** Each built-in food\'s own photo (same ids as src/lib/foodPhotoIds.ts): 384 px and 1024 px WebP. */\n')
        f.write('export const FOOD_PHOTOS_BY_FOOD: Record<string, FoodPhotoFiles> = {')
        for i in own:
            f.write(f"\n  '{i}': {{\n    small: require('../../assets/food-photos/thumbs/{i}.webp'),\n"
                    f"    large: require('../../assets/food-photos/webp/{i}.webp'),\n  }},")
        f.write('\n};\n' if own else '};\n')
    return own


def contact_sheet(rows, data_by_name, path):
    tile, cols = 220, 6
    n = len(rows)
    sheet = Image.new('RGB', (cols * (tile + 8) + 8, ((n + cols - 1) // cols) * (tile + 34) + 8), (240, 236, 228))
    draw = ImageDraw.Draw(sheet)
    for i, (name, ok, problems, _) in enumerate(rows):
        x, y = 8 + (i % cols) * (tile + 8), 8 + (i // cols) * (tile + 34)
        try:
            img = Image.open(io.BytesIO(data_by_name[name])).convert('RGB')
            img.thumbnail((tile, tile))
            sheet.paste(img, (x, y))
        except Exception:  # noqa: BLE001
            pass
        draw.text((x + 2, y + tile + 4), name[:34], fill=(0, 0, 0))
        draw.text((x + 2, y + tile + 18), 'OK' if ok else 'RECHAZADA', fill=(30, 110, 60) if ok else (180, 40, 30))
    sheet.save(path, quality=85)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('batch')
    parser.add_argument('--apply', action='store_true')
    parser.add_argument('--origin', default='ChatGPT')
    parser.add_argument('--batch-name', dest='batch_name', default='')
    parser.add_argument('--sheet')
    parser.add_argument('--root', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    args = parser.parse_args()
    root = os.path.abspath(args.root)
    ids = local_food_ids(root)

    seen, rows, data_by_name, accepted = {}, [], {}, []
    for name, data in read_batch(args.batch):
        data_by_name[name] = data
        food_id, problems, details = check(name, data, ids, seen)
        rows.append((name, food_id is not None, problems, details))
        if food_id:
            accepted.append((food_id, name, data, details))

    for name, ok, problems, details in rows:
        size = f"{details.get('width', '?')}×{details.get('height', '?')}"
        note = '' if ok else '  -> ' + '; '.join(problems)
        if ok and details.get('review'):
            note = '  (' + details['review'] + ')'
        print(f"{'OK       ' if ok else 'RECHAZADA'} {name:40} {size:>11}  detalle {details.get('sharpness', '-')}"
              f" / fino {details.get('fineRatio', '-')}{note}")
    print(f'\n{len(accepted)} aceptadas, {len(rows) - len(accepted)} rechazadas, de {len(rows)}.')
    if args.sheet:
        contact_sheet(rows, data_by_name, args.sheet)
        print(f'Hoja de revisión: {args.sheet}')

    if not args.apply:
        print('Sin --apply: no se cambió nada.')
        return
    log_path = os.path.join(root, 'docs', 'fotos-comida', 'tandas.json')
    log = json.load(open(log_path, encoding='utf8')) if os.path.exists(log_path) else {'photos': []}
    today = datetime.date.today().isoformat()
    for food_id, name, data, details in accepted:
        variants = save_variants(root, food_id, data)
        log['photos'] = [p for p in log['photos'] if p['food'] != food_id]
        log['photos'].append({
            'food': food_id, 'file': name, 'origin': args.origin, 'batch': args.batch_name, 'received': today,
            'original': {'width': details['width'], 'height': details['height'], 'format': details['format'],
                         'sha256': details['sha256'], 'detail': details['sharpness'], 'fineRatio': details['fineRatio']},
            'variants': variants,
        })
    log['photos'].sort(key=lambda p: p['food'])
    with open(log_path, 'w', encoding='utf8') as f:
        json.dump(log, f, ensure_ascii=False, indent=1)
        f.write('\n')
    own = write_registry(root, ids)
    print(f'Aplicado: {len(accepted)} fotos nuevas; {len(own)} alimentos con foto propia en total.')


if __name__ == '__main__':
    main()
