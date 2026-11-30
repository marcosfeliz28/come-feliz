from collections import deque
from pathlib import Path
from statistics import median

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent
FOLDERS = ("A1-tu-mes", "A2-semaforo", "A3-diagnostico", "A4-fosforo-opcional")


def background_mask(im: Image.Image, threshold: float) -> tuple[Image.Image, tuple[int, int, int]]:
    rgb = im.convert("RGB")
    w, h = rgb.size
    edge = []
    for x in range(0, w, 8):
        edge.extend((rgb.getpixel((x, 0)), rgb.getpixel((x, h - 1))))
    for y in range(0, h, 8):
        edge.extend((rgb.getpixel((0, y)), rgb.getpixel((w - 1, y))))
    bg = tuple(int(median([p[i] for p in edge])) for i in range(3))
    px = rgb.load()
    seen = bytearray(w * h)
    q = deque()
    for x in range(w): q.extend(((x, 0), (x, h - 1)))
    for y in range(h): q.extend(((0, y), (w - 1, y)))
    while q:
        x, y = q.popleft(); idx = y * w + x
        if seen[idx]: continue
        r, g, b = px[x, y]
        dist = ((r - bg[0]) ** 2 + (g - bg[1]) ** 2 + (b - bg[2]) ** 2) ** 0.5
        is_border_line = r > 232 and g > 232 and b > 232
        if dist > threshold and not is_border_line:
            continue
        seen[idx] = 255
        if x: q.append((x - 1, y))
        if x + 1 < w: q.append((x + 1, y))
        if y: q.append((x, y - 1))
        if y + 1 < h: q.append((x, y + 1))
    mask = Image.frombytes("L", (w, h), bytes(seen)).filter(ImageFilter.GaussianBlur(1.1))
    return mask, bg


def unmatte(im: Image.Image, alpha: Image.Image, bg: tuple[int, int, int]) -> Image.Image:
    rgba = np.asarray(im.convert("RGBA"), dtype=np.float32)
    a = np.asarray(alpha, dtype=np.float32) / 255.0
    rgb = rgba[..., :3]
    bgv = np.array(bg, dtype=np.float32).reshape((1, 1, 3))
    safe = np.maximum(a[..., None], 1 / 255.0)
    rgba[..., :3] = np.clip((rgb - bgv * (1.0 - a[..., None])) / safe, 0, 255)
    rgba[..., 3] = np.asarray(alpha, dtype=np.float32)
    return Image.fromarray(rgba.astype(np.uint8), "RGBA")


for folder_name in FOLDERS:
    folder = ROOT / folder_name
    source = Image.open(folder / "approved-light-1024.png").convert("RGBA")
    bg_mask, bg_color = background_mask(source, 58)
    alpha = Image.eval(bg_mask, lambda v: 255 - v).filter(ImageFilter.MinFilter(3))
    source = unmatte(source, alpha, bg_color)
    bbox = source.getbbox()
    if not bbox:
        raise SystemExit(f"Sin contenido: {folder_name}")
    crop = source.crop(bbox)
    crop.thumbnail((900, 900), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    canvas.alpha_composite(crop, ((1024 - crop.width) // 2, (1024 - crop.height) // 2))
    for theme in ("light", "dark"):
        canvas.save(folder / f"master-transparent-{theme}-1024.png", optimize=True)
        for size in (48, 56, 112, 168, 336):
            canvas.resize((size, size), Image.Resampling.LANCZOS).save(
                folder / f"master-transparent-{theme}-{size}.webp", "WEBP", quality=90, method=6, exact=True
            )
        if theme == "light":
            canvas.save(folder / "master-transparent-1024.png", optimize=True)
            for size in (48, 56, 112, 168, 336):
                canvas.resize((size, size), Image.Resampling.LANCZOS).save(
                    folder / f"master-transparent-{size}.webp", "WEBP", quality=90, method=6, exact=True
                )

