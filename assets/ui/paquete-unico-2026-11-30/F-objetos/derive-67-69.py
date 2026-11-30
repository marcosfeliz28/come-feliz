from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent

for stem in ("67-rama-real", "68-sin-resultados", "69-busqueda-vacia"):
    path = ROOT / f"{stem}.png"
    source = Image.open(path).convert("RGBA")
    source.thumbnail((900, 900), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    canvas.alpha_composite(source, ((1024 - source.width) // 2, (1024 - source.height) // 2))
    canvas.save(path, optimize=True)
    for size in (168, 336):
        out = canvas.resize((size, size), Image.Resampling.LANCZOS)
        out.save(ROOT / f"{stem}-{size}.webp", "WEBP", quality=90, method=6, exact=True)

