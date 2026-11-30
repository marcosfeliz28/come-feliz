from pathlib import Path
from PIL import Image

ROOT = Path(__file__).parent
source = Image.open(ROOT / "G2-plato-dominicano-master.png").convert("RGB")

# 3:2: preserve the full photographic composition and crop only excess height.
w, h = source.size
target_ratio = 3 / 2
if w / h > target_ratio:
    crop_w = round(h * target_ratio)
    box = ((w - crop_w) // 2, 0, (w + crop_w) // 2, h)
else:
    crop_h = round(w / target_ratio)
    box = (0, (h - crop_h) // 2, w, (h + crop_h) // 2)
landscape = source.crop(box).resize((1200, 800), Image.Resampling.LANCZOS)
landscape.save(ROOT / "G2-plato-dominicano-1200x800.png", optimize=True)

# Square crop keeps the full plate and the two material accents visible.
side = min(w, h)
left = (w - side) // 2
top = (h - side) // 2
square = source.crop((left, top, left + side, top + side)).resize((800, 800), Image.Resampling.LANCZOS)
square.save(ROOT / "G2-plato-dominicano-800x800.png", optimize=True)
