"""Exporta el SVG editable sin interpolar un raster previamente generado."""
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "registrar-voz-vector-v5.svg"

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        headless=True,
        executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    )
    for size in (48, 56, 112, 168, 512):
        page = browser.new_page(viewport={"width": size, "height": size}, device_scale_factor=1)
        page.goto(SOURCE.as_uri())
        page.evaluate("(size) => { document.documentElement.style.width = size + 'px'; document.documentElement.style.height = size + 'px'; document.querySelector('svg').setAttribute('width', size); document.querySelector('svg').setAttribute('height', size); }", size)
        page.screenshot(path=str(ROOT / f"registrar-voz-vector-v5-{size}.png"), omit_background=True)
        page.close()
    browser.close()

sheet = Image.new("RGB", (448, 240), "white")
draw = ImageDraw.Draw(sheet)
draw.rectangle((0, 0, 223, 239), fill="#FBECE3")
draw.rectangle((224, 0, 447, 239), fill="#3B231A")
for column in range(2):
    for index, size in enumerate((48, 56)):
        icon = Image.open(ROOT / f"registrar-voz-vector-v5-{size}.png").convert("RGBA")
        sheet.paste(icon, (column * 224 + 22 + index * 92, 62), icon)
draw.text((22, 145), "48 px         56 px", fill="#23382f")
draw.text((246, 145), "48 px         56 px", fill="#FBECE3")
sheet.save(ROOT / "qa-vector-v5-48-56-claro-oscuro.png")
