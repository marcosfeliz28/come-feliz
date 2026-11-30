from pathlib import Path
import shutil
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent
master = Image.open(ROOT / "00-logo-C-exacto-1024.png").convert("RGBA")

# Partition original pixels without repainting. Grow the terracotta C face just
# enough to collect its brass bevel; the remainder belongs to F or the shadow.
c_seed = Image.new("L", master.size, 0)
shadow_mask = Image.new("L", master.size, 0)
src = master.load(); cpx = c_seed.load(); spx = shadow_mask.load()
for y in range(master.height):
    for x in range(master.width):
        r, g, b, a = src[x, y]
        if not a:
            continue
        is_shadow = y > 880 and (r + g + b) < 210
        is_terracotta = r > 90 and g < r * 0.58 and b < r * 0.55
        if is_shadow:
            spx[x, y] = a
        elif is_terracotta:
            cpx[x, y] = a

alpha = master.getchannel("A")
c_region = c_seed.filter(ImageFilter.MaxFilter(41)).point(lambda v: 255 if v else 0)
c_mask = ImageChops.multiply(c_region, alpha)
c_mask = ImageChops.subtract(c_mask, shadow_mask)
f_mask = ImageChops.subtract(alpha, ImageChops.lighter(c_mask, shadow_mask))
# Keep only the connected F component; return detached shared-brass fragments to C.
binary = f_mask.point(lambda v: 255 if v else 0)
ImageDraw.floodfill(binary, (600, 350), 128, thresh=0)
connected = binary.point(lambda v: 255 if v == 128 else 0)
ImageDraw.Draw(connected).rectangle((560, 650, 1024, 1024), fill=0)
f_connected = ImageChops.multiply(connected, alpha)
dropped = ImageChops.subtract(f_mask, f_connected)
c_mask = ImageChops.lighter(c_mask, dropped)
f_mask = f_connected
f_layer = master.copy(); f_layer.putalpha(f_mask)
c_layer = master.copy(); c_layer.putalpha(c_mask)
shadow_layer = master.copy(); shadow_layer.putalpha(shadow_mask)
c_layer.save(ROOT / "01-C-sola-1024.png", optimize=True)
f_layer.save(ROOT / "02-F-sola-1024.png", optimize=True)
shadow_layer.save(ROOT / "03-sombra-1024.png", optimize=True)
recomposed = Image.new("RGBA", master.size, (0, 0, 0, 0))
recomposed.alpha_composite(c_layer); recomposed.alpha_composite(f_layer); recomposed.alpha_composite(shadow_layer)
if ImageChops.difference(master, recomposed).getbbox() is not None:
    raise SystemExit("La recomposición ya no coincide con el máster")
shutil.copyfile(ROOT / "00-logo-C-exacto-1024.png", ROOT / "05-control-recompuesto-1024.png")
