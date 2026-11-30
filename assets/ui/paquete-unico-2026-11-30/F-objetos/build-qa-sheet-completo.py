from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
ITEMS = [
    (60, "Plato", "60-plato.png"), (61, "Copiar día", "61-copiar-dia.png"),
    (62, "Crear alimento", "62-crear-alimento.png"), (63, "Crear receta", "63-crear-receta.png"),
    (64, "Buscar", "64-buscar.png"), (67, "Rama", "67-rama-real.png"),
    (68, "Sin resultados", "68-sin-resultados.png"), (69, "Búsqueda vacía", "69-busqueda-vacia.png"),
    (70, "Perder peso", "70-bajar-peso.png"), (71, "Mantener peso", "71-mantener-peso.png"),
    (72, "Ganar músculo", "72-ganar-musculo.png"), (73, "Modo sencillo", "73-modo-sencillo.png"),
    (74, "Modo avanzado", "74-modo-avanzado.png"), (75, "Plan PDF", "75-plan-pdf.png"),
]

sheet = Image.new("RGB", (2048, 1680), "#F1EEE7")
draw = ImageDraw.Draw(sheet)
try:
    title_font = ImageFont.truetype("C:/Windows/Fonts/georgiab.ttf", 48)
    label_font = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 23)
    small_font = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 18)
except OSError:
    title_font = label_font = small_font = ImageFont.load_default()

draw.text((64, 38), "Come Feliz · F 60–75 · control claro / oscuro", fill="#183E33", font=title_font)
draw.text((66, 102), "Máster 1024 + lectura equivalente a 56 px. Candidatos, no integración.", fill="#5F6C66", font=small_font)

for idx, (num, name, filename) in enumerate(ITEMS):
    row, col = divmod(idx, 4)
    x, y = 58 + col * 480, 150 + row * 400
    draw.rounded_rectangle((x, y, x + 448, y + 370), radius=22, fill="#FFFFFF", outline="#D8D1C6", width=2)
    draw.text((x + 18, y + 14), f"{num:02d} · {name}", fill="#183E33", font=label_font)
    obj = Image.open(ROOT / filename).convert("RGBA")
    for panel_x, bg in ((x + 18, "#F7F5F1"), (x + 230, "#10201B")):
        panel = Image.new("RGBA", (200, 250), bg)
        large = obj.copy(); large.thumbnail((172, 172), Image.Resampling.LANCZOS)
        panel.alpha_composite(large, ((200 - large.width) // 2, 28 + (172 - large.height) // 2))
        tiny = obj.copy(); tiny.thumbnail((56, 56), Image.Resampling.LANCZOS)
        panel.alpha_composite(tiny, ((200 - tiny.width) // 2, 190 + (56 - tiny.height) // 2))
        sheet.paste(panel.convert("RGB"), (panel_x, y + 58))

sheet.save(ROOT / "QA-claro-oscuro-F-completo.png", optimize=True)

