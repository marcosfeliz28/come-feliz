from __future__ import annotations

import hashlib
import json
import shutil
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parents[4]
OUT = Path(__file__).resolve().parent
PHOTO = ROOT / "assets/ui/revision-editorial-2026-11-26/aprobados/06-caminata.png"
LOGO_SOURCE_EXTERNAL = Path(
    r"C:\Users\marco\cf-paquete-unico\assets\ui\paquete-unico-2026-11-30"
    r"\A-C\B-logo-C-contraste\logo-C-exacto-1024.png"
)
LOGO_SOURCE = (
    LOGO_SOURCE_EXTERNAL
    if LOGO_SOURCE_EXTERNAL.exists()
    else OUT / "B1-logo-C-transparente-exacto-1024.png"
)

LIGHT = "#F7F5F1"
DARK = "#10201B"
FOREST = "#183E33"
CREAM = "#F7F5F1"
TERRACOTTA = "#B74426"


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for block in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest().upper()


def rounded_mask(size: tuple[int, int], radius: int) -> Image.Image:
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius, fill=255)
    return mask


def contain(img: Image.Image, box: tuple[int, int]) -> Image.Image:
    work = img.copy()
    work.thumbnail(box, Image.Resampling.LANCZOS)
    return work


def make_d1(width: int, height: int, theme: str) -> Path:
    is_dark = theme == "dark"
    bg = DARK if is_dark else LIGHT
    canvas = Image.new("RGB", (width, height), bg)
    draw = ImageDraw.Draw(canvas, "RGBA")

    # A quiet editorial arch fills the lateral space reserved for UI copy.
    scale = width / 704
    arch_box = (
        int(-115 * scale),
        int(38 * height / 568),
        int(355 * scale),
        int(522 * height / 568),
    )
    arch_fill = (247, 245, 241, 12) if is_dark else (183, 68, 38, 12)
    arch_line = (247, 245, 241, 32) if is_dark else (24, 62, 51, 30)
    draw.ellipse(arch_box, fill=arch_fill, outline=arch_line, width=max(1, round(2 * scale)))

    margin_y = max(8, round(height * 0.028))
    margin_right = max(9, round(width * 0.026))
    photo_h = height - 2 * margin_y
    photo = contain(Image.open(PHOTO).convert("RGB"), (width, photo_h))
    photo_w, photo_h = photo.size
    x = width - margin_right - photo_w
    y = (height - photo_h) // 2
    radius = max(10, round(min(width, height) * 0.038))

    shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    shadow_offset = max(3, round(min(width, height) * 0.012))
    shadow_draw.rounded_rectangle(
        (x + shadow_offset, y + shadow_offset, x + photo_w + shadow_offset, y + photo_h + shadow_offset),
        radius,
        fill=(0, 0, 0, 76 if is_dark else 48),
    )
    shadow = shadow.filter(ImageFilter.GaussianBlur(max(3, round(min(width, height) * 0.018))))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), shadow)

    card = Image.new("RGBA", photo.size, (0, 0, 0, 0))
    card.paste(photo, (0, 0), rounded_mask(photo.size, radius))
    canvas.alpha_composite(card, (x, y))

    # A restrained terracotta contact line connects the photo with the empty UI field.
    draw = ImageDraw.Draw(canvas, "RGBA")
    line_y = height - max(14, round(height * 0.045))
    line_end = max(24, x - max(16, round(width * 0.035)))
    draw.rounded_rectangle(
        (max(14, round(width * 0.038)), line_y, line_end, line_y + max(2, round(height * 0.006))),
        radius=max(1, round(height * 0.004)),
        fill=(183, 68, 38, 190 if is_dark else 170),
    )

    name = f"D1-caminata-completa-{theme}-{width}x{height}.png"
    out = OUT / name
    canvas.convert("RGB").save(out, format="PNG", optimize=True)
    return out


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        Path(r"C:\Windows\Fonts\IBMPlexSans-SemiBold.ttf" if bold else r"C:\Windows\Fonts\IBMPlexSans-Regular.ttf"),
        Path(r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf"),
    ]
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size)
    return ImageFont.load_default()


def make_b1_comparison(logo_path: Path) -> Path:
    width, height = 1400, 780
    sheet = Image.new("RGB", (width, height), LIGHT)
    draw = ImageDraw.Draw(sheet)
    title = load_font(34, bold=True)
    label = load_font(22, bold=True)
    note = load_font(18)
    draw.text((64, 38), "B1 · Símbolo C transparente exacto", font=title, fill=FOREST)
    draw.text((64, 86), "Mismos bytes del máster aprobado; solo cambia el fondo de prueba.", font=note, fill="#40564E")

    panels = [
        (64, 138, 668, 716, LIGHT, FOREST, "CREMA #F7F5F1"),
        (732, 138, 1336, 716, DARK, CREAM, "BOSQUE OSCURO #10201B"),
    ]
    logo = Image.open(logo_path).convert("RGBA")
    large = contain(logo, (390, 390))
    small = contain(logo, (48, 48))
    for x0, y0, x1, y1, bg, fg, text in panels:
        draw.rounded_rectangle((x0, y0, x1, y1), 34, fill=bg, outline="#D9D0C5" if bg == LIGHT else "#355248", width=2)
        draw.text((x0 + 28, y0 + 24), text, font=label, fill=fg)
        lx = x0 + (x1 - x0 - large.width) // 2
        ly = y0 + 92
        sheet.paste(large, (lx, ly), large)
        sx, sy = x1 - 92, y1 - 84
        sheet.paste(small, (sx, sy), small)
        draw.text((x0 + 28, y1 - 68), "Prueba 48 px", font=note, fill=fg)

    out = OUT / "B1-comparacion-C-transparente-crema-bosque.png"
    sheet.save(out, format="PNG", optimize=True)
    return out


def make_d1_comparison(paths: list[Path]) -> Path:
    sheet = Image.new("RGB", (1600, 1080), LIGHT)
    draw = ImageDraw.Draw(sheet)
    title = load_font(34, bold=True)
    label = load_font(20, bold=True)
    note = load_font(17)
    draw.text((64, 36), "D1 · Caminata completa, sin recortar apoyos", font=title, fill=FOREST)
    draw.text(
        (64, 84),
        "La fotografía original permanece completa; el espacio lateral se integra al tema y queda libre de texto.",
        font=note,
        fill="#40564E",
    )

    slots = [
        (64, 144, "704 × 568 · CLARO"),
        (832, 144, "704 × 568 · OSCURO"),
        (64, 790, "292 × 200 · CLARO"),
        (832, 790, "292 × 200 · OSCURO"),
    ]
    for path, (x, y, text) in zip(paths, slots):
        img = Image.open(path).convert("RGB")
        display = contain(img, (704, 568) if img.width > 300 else (438, 300))
        sheet.paste(display, (x, y))
        label_y = y + display.height + 14
        draw.text((x, label_y), text, font=label, fill=FOREST)

    out = OUT / "D1-comparacion-foto-completa-claro-oscuro.png"
    sheet.save(out, format="PNG", optimize=True)
    return out


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    if not PHOTO.exists():
        raise FileNotFoundError(PHOTO)
    if not LOGO_SOURCE.exists():
        raise FileNotFoundError(LOGO_SOURCE)

    logo_out = OUT / "B1-logo-C-transparente-exacto-1024.png"
    if LOGO_SOURCE.resolve() != logo_out.resolve():
        shutil.copyfile(LOGO_SOURCE, logo_out)
    if sha256(logo_out) != sha256(LOGO_SOURCE):
        raise RuntimeError("The copied B1 logo is not byte-identical to the verified source")

    outputs = [logo_out, make_b1_comparison(logo_out)]
    d1_outputs: list[Path] = []
    for width, height in ((704, 568), (292, 200)):
        for theme in ("light", "dark"):
            d1_outputs.append(make_d1(width, height, theme))
    outputs.extend(d1_outputs)
    outputs.append(make_d1_comparison(d1_outputs))

    manifest = {
        "generated_at": "2026-11-30",
        "scope": "B1 transparent exact C comparison and D1 full-photo framed candidates",
        "source_photo": {
            "path": str(PHOTO.relative_to(ROOT)).replace("\\", "/"),
            "sha256": sha256(PHOTO),
            "dimensions": [1122, 1402],
        },
        "source_logo": {
            "path": str(LOGO_SOURCE),
            "sha256": sha256(LOGO_SOURCE),
            "copied_byte_identical": True,
        },
        "files": [],
    }
    for path in outputs:
        with Image.open(path) as img:
            manifest["files"].append(
                {
                    "path": path.name,
                    "sha256": sha256(path),
                    "dimensions": list(img.size),
                    "mode": img.mode,
                    "bytes": path.stat().st_size,
                }
            )
    (OUT / "MANIFEST.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    (OUT / "SHA256SUMS.txt").write_text(
        "".join(f"{item['sha256']}  {item['path']}\n" for item in manifest["files"]),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
