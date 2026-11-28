"""Exportes y cotejo a escala real; no modifica el maestro V7."""
from pathlib import Path
from PIL import Image, ImageDraw
import hashlib
import sys

HERE = Path(__file__).resolve().parent
VOZ = HERE.parent
V6B = Path(sys.argv[1])
master = Image.open(HERE / "voz-v7.png").convert("RGBA")
alpha = master.getchannel("A")
box = alpha.point(lambda value: 255 if value >= 128 else 0).getbbox()
borders = [
    max(alpha.crop(region).get_flattened_data())
    for region in ((0, 0, 1024, 1), (0, 1023, 1024, 1024),
                   (0, 0, 1, 1024), (1023, 0, 1024, 1024))
]
print("V7", master.size, hashlib.sha256((HERE / "voz-v7.png").read_bytes()).hexdigest())
print("alpha128", box, "width56", (box[2] - box[0]) * 56 / master.width, "edges", borders)

for size in (48, 56, 112, 168):
    master.resize((size, size), Image.Resampling.LANCZOS).save(HERE / f"voz-v7-{size}.png")

models = [
    ("V4", {size: Image.open(VOZ / f"registrar-voz-vector-v4-{size}.png").convert("RGBA") for size in (48, 56)}),
    ("V6b", {48: Image.open(V6B / "voz-v6b.png").convert("RGBA").resize((48, 48), Image.Resampling.LANCZOS),
             56: Image.open(V6B / "voz-v6b-56.png").convert("RGBA")}),
    ("V7", {size: Image.open(HERE / f"voz-v7-{size}.png").convert("RGBA") for size in (48, 56)}),
]
sheet = Image.new("RGB", (448, 430), "white")
draw = ImageDraw.Draw(sheet)
for theme, background in enumerate(("#FBECE3", "#3B231A")):
    draw.rectangle((theme * 224, 0, theme * 224 + 223, 429), fill=background)
    color = "#23382f" if theme == 0 else "#FBECE3"
    for row, (label, icons) in enumerate(models):
        y = 18 + row * 132
        draw.text((theme * 224 + 20, y), f"{label}  48 / 56 px", fill=color)
        for col, size in enumerate((48, 56)):
            icon = icons[size]
            sheet.paste(icon, (theme * 224 + 22 + col * 92, y + 30), icon)
sheet.save(HERE / "qa-v4-v6b-v7-48-56.png")
