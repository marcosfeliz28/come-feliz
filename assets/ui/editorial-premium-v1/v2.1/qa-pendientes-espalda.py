"""Exportes de control móvil para las miniaturas pendientes de Espalda.

No altera los originales. Simula object-fit: contain sobre la superficie fija de foto.
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent
ITEMS = (
    (
        "apertura-posterior-en-maquina",
        ROOT / "candidata-apertura-maquina" / "maquina-v4-corregida.png",
    ),
    (
        "rodar-barra-desde-rodillas",
        ROOT / "candidata-rodar-barra" / "rodar-barra-v6-candidata.png",
    ),
)
EXPORT = ROOT / "qa-pendientes-espalda-final"
EXPORT.mkdir(exist_ok=True)


def contain(source: Image.Image, width: int, height: int, background: str) -> Image.Image:
    copy = source.copy()
    copy.thumbnail((width, height), Image.Resampling.LANCZOS)
    result = Image.new("RGB", (width, height), background)
    result.paste(copy, ((width - copy.width) // 2, (height - copy.height) // 2))
    return result


for item_id, path in ITEMS:
    source = Image.open(path).convert("RGB")
    for width, height in ((90, 90), (104, 100)):
        contain(source, width, height, "#C7AF9A").save(
            EXPORT / f"{item_id}-{width}x{height}.webp",
            "WEBP",
            quality=90,
            method=6,
        )

sheet = Image.new("RGB", (780, 420), "#F7F5F1")
draw = ImageDraw.Draw(sheet)
for theme_index, (theme_name, page, ink) in enumerate(
    (("CLARO", "#F7F5F1", "#183E33"), ("OSCURO", "#10201B", "#F7F5F1"))
):
    x0 = theme_index * 390
    draw.rectangle((x0, 0, x0 + 389, 419), fill=page)
    draw.text((x0 + 20, 16), f"ESPALDA / {theme_name}", fill=ink)
    for row, (item_id, path) in enumerate(ITEMS):
        y = 62 + row * 168
        source = Image.open(path).convert("RGB")
        draw.text((x0 + 20, y), item_id, fill=ink)
        for col, (width, height) in enumerate(((90, 90), (104, 100))):
            thumb = contain(source, width, height, "#C7AF9A")
            x = x0 + 20 + col * 160
            sheet.paste(thumb, (x, y + 28))
            draw.text((x, y + 132), f"{width} x {height}", fill=ink)

sheet.save(EXPORT / "revision-90-104-claro-oscuro.png")
