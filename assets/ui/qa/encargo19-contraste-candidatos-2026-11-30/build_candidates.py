from __future__ import annotations

import hashlib
import json
import shutil
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont


HERE = Path(__file__).resolve().parent
SOURCES = HERE / "fuentes"
OUTPUT = HERE / "candidatos"

LOCAL_PACKAGE = Path(r"C:\Users\marco\cf-paquete-unico\assets\ui\paquete-unico-2026-11-30")
SOURCE_MAP = {
    "crear-alimento": LOCAL_PACKAGE / "F-objetos/62-crear-alimento.png",
    "crear-receta": LOCAL_PACKAGE / "F-objetos/63-crear-receta.png",
    "semaforo": LOCAL_PACKAGE / "A-C/A2-semaforo/master-transparent-dark-1024.png",
    "diagnostico": LOCAL_PACKAGE / "A-C/A3-diagnostico/master-transparent-dark-1024.png",
}

LIGHT = (247, 245, 241, 255)
DARK = (16, 32, 27, 255)
LIGHT_TILE = (255, 240, 231, 255)
DARK_TILE = (77, 39, 29, 255)
FOREST = (24, 62, 51, 255)
TERRACOTTA = (183, 68, 38, 255)


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for block in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest().upper()


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in (
        Path(r"C:\Windows\Fonts\IBMPlexSans-SemiBold.ttf" if bold else r"C:\Windows\Fonts\IBMPlexSans-Regular.ttf"),
        Path(r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf"),
    ):
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def prepare_sources() -> dict[str, Path]:
    SOURCES.mkdir(parents=True, exist_ok=True)
    prepared: dict[str, Path] = {}
    for key, external in SOURCE_MAP.items():
        dest = SOURCES / f"{key}-master-1024.png"
        if external.exists():
            shutil.copyfile(external, dest)
        if not dest.exists():
            raise FileNotFoundError(f"Missing verified source for {key}: {external}")
        prepared[key] = dest
    return prepared


def alpha_bbox(image: Image.Image) -> tuple[int, int, int, int]:
    bbox = image.getchannel("A").getbbox()
    if not bbox:
        raise ValueError("Source has no visible pixels")
    return bbox


def reframe(image: Image.Image, padding: int = 42) -> Image.Image:
    crop = image.crop(alpha_bbox(image))
    target = 1024 - 2 * padding
    crop.thumbnail((target, target), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    x = (1024 - crop.width) // 2
    y = (1024 - crop.height) // 2
    canvas.alpha_composite(crop, (x, y))
    return canvas


def lift_green_for_dark(image: Image.Image, amount: float) -> Image.Image:
    rgba = np.array(image.convert("RGBA"), dtype=np.float32)
    rgb = rgba[..., :3]
    alpha = rgba[..., 3] > 2
    original = rgb.copy()
    r, g, b = original[..., 0], original[..., 1], original[..., 2]
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    chroma = np.maximum.reduce([r, g, b]) - np.minimum.reduce([r, g, b])

    # A continuous mask avoids the hard selection edges that produced dark
    # patches around the traffic-light visors in the first proof.
    dominance = g - np.maximum(r, b)
    hue_weight = np.clip((dominance + 8.0) / 38.0, 0.0, 1.0)
    shadow_weight = np.clip((170.0 - lum) / 130.0, 0.0, 1.0)
    material_weight = 1.0 - np.clip((chroma - 58.0) / 92.0, 0.0, 1.0)
    weight = amount * hue_weight * shadow_weight * material_weight * alpha

    # Smooth gamma lift opens the forest material while keeping light texture,
    # lamp colors and the original silhouette intact.
    gamma_lift = 255.0 * np.power(np.clip(original / 255.0, 0.0, 1.0), 0.86)
    target = np.array([82.0, 111.0, 96.0], dtype=np.float32)
    lifted = gamma_lift * 0.72 + target * 0.28
    rgb[:] = original * (1.0 - weight[..., None]) + lifted * weight[..., None]
    rgba[..., :3] = np.clip(rgb, 0, 255)
    return Image.fromarray(rgba.astype(np.uint8), "RGBA")


def deepen_recipe_for_light(image: Image.Image) -> Image.Image:
    rgba = np.array(image.convert("RGBA"), dtype=np.float32)
    rgb = rgba[..., :3]
    alpha = rgba[..., 3] > 2
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    neutral = alpha & (lum > 145) & ((np.maximum.reduce([r, g, b]) - np.minimum.reduce([r, g, b])) < 58)
    target = np.array([205.0, 184.0, 151.0], dtype=np.float32)
    mix = np.clip((lum - 145.0) / 100.0, 0.16, 0.31)
    rgb[neutral] = rgb[neutral] * (1.0 - mix[neutral, None]) + target * mix[neutral, None]
    rgba[..., :3] = np.clip(rgb, 0, 255)
    adjusted = Image.fromarray(rgba.astype(np.uint8), "RGBA")

    # Remove only the sub-8 alpha residue inherited from the source matte.
    # The visible silhouette and all antialiasing at alpha >= 8 remain intact.
    cleaned = np.array(adjusted, dtype=np.uint8)
    residue = cleaned[..., 3] < 8
    cleaned[residue] = 0
    adjusted = Image.fromarray(cleaned, "RGBA")

    # A restrained local-contrast pass helps the embossed leaf remain present
    # after the required 36 px downsample without redrawing the motif.
    base_alpha = adjusted.getchannel("A")
    base_rgb = adjusted.convert("RGB")
    sharpened_rgb = base_rgb.filter(ImageFilter.UnsharpMask(radius=1.5, percent=62, threshold=3))
    final_rgb = Image.blend(base_rgb, sharpened_rgb, 0.42)
    final = final_rgb.convert("RGBA")
    final.putalpha(base_alpha)
    return final


def save_sizes(name: str, image: Image.Image, sizes: tuple[int, ...]) -> list[Path]:
    results: list[Path] = []
    master = OUTPUT / f"{name}-master-1024.png"
    image.save(master, "PNG", optimize=True)
    results.append(master)
    for size in sizes:
        small = image.resize((size, size), Image.Resampling.LANCZOS)
        path = OUTPUT / f"{name}-{size}px.png"
        small.save(path, "PNG", optimize=True)
        results.append(path)
    return results


def composite_icon(background: tuple[int, int, int, int], icon: Image.Image, size: int, box: int = 124) -> Image.Image:
    canvas = Image.new("RGBA", (box, box), background)
    sample = icon.resize((size, size), Image.Resampling.LANCZOS)
    canvas.alpha_composite(sample, ((box - size) // 2, (box - size) // 2))
    return canvas


def make_sheet(before: dict[str, Image.Image], after: dict[str, Image.Image]) -> Path:
    width, height = 1800, 1420
    sheet = Image.new("RGB", (width, height), LIGHT[:3])
    draw = ImageDraw.Draw(sheet)
    title = load_font(38, True)
    label = load_font(21, True)
    body = load_font(17)
    small = load_font(15)
    draw.text((60, 38), "Encargo 19 · Contraste de objetos a escala móvil", font=title, fill=FOREST[:3])
    draw.text((60, 92), "Antes y candidato reversible; geometría, identidad y transparencia conservadas.", font=body, fill=(62, 82, 74))

    rows = [
        ("crear-alimento", "Crear alimento · 36 dp real + control 44 dp", DARK_TILE, 36),
        ("crear-receta", "Crear receta · 36 dp real + control 44 dp", LIGHT_TILE, 36),
        ("semaforo", "Semáforo · 56 dp real + control estrecho 44 dp", DARK, 56),
        ("diagnostico", "Diagnóstico técnico · 56 dp real", DARK, 56),
    ]
    col_x = [60, 500, 940, 1380]
    headings = ["ANTES · 1×", "CANDIDATO · 1×", "ANTES · zoom ×4", "CANDIDATO · zoom ×4"]
    for x, heading in zip(col_x, headings):
        draw.text((x, 132), heading, font=label, fill=FOREST[:3])

    y = 190
    for key, row_title, bg, actual in rows:
        draw.rounded_rectangle((44, y - 12, width - 44, y + 260), 28, fill=(255, 255, 255), outline=(220, 211, 200), width=2)
        draw.text((64, y + 4), row_title, font=label, fill=FOREST[:3])
        draw.text((64, y + 36), "Sin halo · objeto completo · alfa real", font=small, fill=(88, 101, 95))
        old = before[key]
        new = after[key]
        samples = [
            composite_icon(bg, old, actual),
            composite_icon(bg, new, actual),
            composite_icon(bg, old, min(actual * 4, 112)),
            composite_icon(bg, new, min(actual * 4, 112)),
        ]
        for x, sample in zip(col_x, samples):
            sheet.paste(sample.convert("RGB"), (x, y + 74))
        if key in {"crear-alimento", "crear-receta", "semaforo"}:
            control_bg = DARK_TILE if key == "crear-alimento" else LIGHT_TILE if key == "crear-receta" else DARK
            control = composite_icon(control_bg, new, 44, box=92)
            sheet.paste(control.convert("RGB"), (width - 156, y + 94))
            draw.text((width - 156, y + 194), "44 dp", font=small, fill=FOREST[:3])
        y += 292

    draw.text((60, height - 72), "Candidato de archivo · no integrado · falta aprobación de Marcos y prueba nativa posterior.", font=body, fill=FOREST[:3])
    path = HERE / "LAMINA-ENCARGO19-CONTRASTE-ANTES-DESPUES.png"
    sheet.save(path, "PNG", optimize=True)
    return path


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    sources = prepare_sources()
    original = {key: reframe(Image.open(path).convert("RGBA")) for key, path in sources.items()}

    candidates = {
        "crear-alimento": lift_green_for_dark(original["crear-alimento"], 0.42),
        "crear-receta": deepen_recipe_for_light(original["crear-receta"]),
        "semaforo": lift_green_for_dark(original["semaforo"], 0.50),
        "diagnostico": lift_green_for_dark(original["diagnostico"], 0.48),
    }

    outputs: list[Path] = []
    outputs += save_sizes("crear-alimento-dark", candidates["crear-alimento"], (36, 44, 168))
    outputs += save_sizes("crear-receta-light", candidates["crear-receta"], (36, 44, 168))
    outputs += save_sizes("semaforo-dark", candidates["semaforo"], (44, 56, 168))
    outputs += save_sizes("diagnostico-dark", candidates["diagnostico"], (56, 168))
    sheet = make_sheet(original, candidates)
    outputs.append(sheet)

    manifest = {
        "date": "2026-11-30",
        "status": "candidato_no_integrado",
        "cost": "0 creditos externos; ajuste local reproducible",
        "code_sizes_dp": {
            "crear-alimento": 36,
            "crear-receta": 36,
            "semaforo": 56,
            "diagnostico": 56,
            "control_adicional": 44,
        },
        "sources": [],
        "outputs": [],
    }
    for key, path in sources.items():
        with Image.open(path) as img:
            manifest["sources"].append({"id": key, "path": str(path.relative_to(HERE)).replace("\\", "/"), "sha256": sha256(path), "dimensions": list(img.size), "mode": img.mode})
    for path in outputs:
        with Image.open(path) as img:
            manifest["outputs"].append({"path": str(path.relative_to(HERE)).replace("\\", "/"), "sha256": sha256(path), "dimensions": list(img.size), "mode": img.mode, "bytes": path.stat().st_size})

    (HERE / "MANIFEST.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (HERE / "SHA256SUMS.txt").write_text("".join(f"{item['sha256']}  {item['path']}\n" for item in manifest["outputs"]), encoding="utf-8")


if __name__ == "__main__":
    main()
