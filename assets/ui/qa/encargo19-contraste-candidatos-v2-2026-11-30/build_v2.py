from __future__ import annotations

import hashlib
import json
import shutil
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont


HERE = Path(__file__).resolve().parent
V1 = HERE.parent / "encargo19-contraste-candidatos-2026-11-30"
SOURCES = HERE / "fuentes"
OUTPUT = HERE / "candidatos"

SOURCE_MAP = {
    "crear-alimento": V1 / "fuentes/crear-alimento-master-1024.png",
    "crear-receta": V1 / "fuentes/crear-receta-master-1024.png",
    "semaforo": V1 / "fuentes/semaforo-master-1024.png",
    "diagnostico": V1 / "fuentes/diagnostico-master-1024.png",
}

LIGHT = (247, 245, 241, 255)
DARK = (16, 32, 27, 255)
LIGHT_TILE = (255, 240, 231, 255)
DARK_TILE = (77, 39, 29, 255)
FOREST = (24, 62, 51, 255)


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for block in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest().upper()


def font(size: int, bold: bool = False):
    for path in (
        Path(r"C:\Windows\Fonts\IBMPlexSans-SemiBold.ttf" if bold else r"C:\Windows\Fonts\IBMPlexSans-Regular.ttf"),
        Path(r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf"),
    ):
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def prepare_sources() -> dict[str, Path]:
    SOURCES.mkdir(parents=True, exist_ok=True)
    prepared = {}
    for key, source in SOURCE_MAP.items():
        dest = SOURCES / f"{key}-master-1024.png"
        shutil.copyfile(source, dest)
        prepared[key] = dest
    return prepared


def cleaned_bbox(image: Image.Image, threshold: int = 8):
    mask = image.getchannel("A").point(lambda value: 255 if value >= threshold else 0)
    bbox = mask.getbbox()
    if not bbox:
        raise ValueError("No visible pixels")
    return bbox


def reframe(image: Image.Image, padding: int, alpha_threshold: int = 8) -> Image.Image:
    crop = image.crop(cleaned_bbox(image, alpha_threshold))
    arr = np.array(crop.convert("RGBA"), dtype=np.uint8)
    arr[arr[..., 3] < alpha_threshold] = 0
    crop = Image.fromarray(arr, "RGBA")
    target = 1024 - 2 * padding
    crop.thumbnail((target, target), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    canvas.alpha_composite(crop, ((1024 - crop.width) // 2, (1024 - crop.height) // 2))
    return canvas


def lift_material_planes(image: Image.Image, strength: float, target: tuple[int, int, int]) -> Image.Image:
    rgba = np.array(image.convert("RGBA"), dtype=np.float32)
    original = rgba[..., :3].copy()
    alpha = rgba[..., 3] >= 8
    r, g, b = original[..., 0], original[..., 1], original[..., 2]
    maxc = np.maximum.reduce([r, g, b])
    minc = np.minimum.reduce([r, g, b])
    chroma = maxc - minc
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    dominance = g - np.maximum(r, b)

    green_weight = np.clip((dominance + 12.0) / 40.0, 0.0, 1.0)
    material_weight = 1.0 - np.clip((chroma - 52.0) / 90.0, 0.0, 1.0)
    shadow_weight = np.clip((190.0 - lum) / 145.0, 0.18, 1.0)
    weight = strength * green_weight * material_weight * shadow_weight * alpha

    gamma = 255.0 * np.power(np.clip(original / 255.0, 0.0, 1.0), 0.76)
    target_arr = np.array(target, dtype=np.float32)
    lifted = gamma * 0.67 + target_arr * 0.33

    yy, xx = np.mgrid[0:1024, 0:1024]
    directional = np.clip(1.0 - (0.58 * xx + 0.42 * yy) / 1024.0, 0.0, 1.0)
    lifted += directional[..., None] * 7.0
    result = original * (1.0 - weight[..., None]) + lifted * weight[..., None]

    rgba[..., :3] = np.clip(result, 0, 255)
    adjusted = Image.fromarray(rgba.astype(np.uint8), "RGBA")
    base_alpha = adjusted.getchannel("A")
    rgb = adjusted.convert("RGB")
    sharp = rgb.filter(ImageFilter.UnsharpMask(radius=1.25, percent=48, threshold=4))
    final = Image.blend(rgb, sharp, 0.30).convert("RGBA")
    final.putalpha(base_alpha)
    return final


def warm_recipe_planes(image: Image.Image) -> Image.Image:
    rgba = np.array(image.convert("RGBA"), dtype=np.float32)
    original = rgba[..., :3].copy()
    alpha = rgba[..., 3] >= 8
    r, g, b = original[..., 0], original[..., 1], original[..., 2]
    maxc = np.maximum.reduce([r, g, b])
    minc = np.minimum.reduce([r, g, b])
    chroma = maxc - minc
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b

    warm_neutral = alpha * np.clip((lum - 118.0) / 90.0, 0.0, 1.0) * (1.0 - np.clip((chroma - 58.0) / 72.0, 0.0, 1.0))
    cover_target = np.array([184.0, 154.0, 115.0], dtype=np.float32)
    weight = 0.50 * warm_neutral
    result = original * (1.0 - weight[..., None]) + cover_target * weight[..., None]

    # Warm the visible page block without touching the forest spine or terracotta ribbon.
    page_weight = alpha * np.clip((r - b - 12.0) / 60.0, 0.0, 1.0) * np.clip((lum - 92.0) / 110.0, 0.0, 1.0)
    page_target = np.array([231.0, 196.0, 141.0], dtype=np.float32)
    pw = 0.22 * page_weight
    result = result * (1.0 - pw[..., None]) + page_target * pw[..., None]

    # Restore and amplify the source's genuine embossed detail after warming the
    # cover. This preserves the exact Q/leaf geometry rather than redrawing it.
    source_rgb = Image.fromarray(np.clip(original, 0, 255).astype(np.uint8), "RGB")
    blurred = np.array(source_rgb.filter(ImageFilter.GaussianBlur(radius=3.0)), dtype=np.float32)
    detail = original - blurred
    detail_weight = np.clip(warm_neutral * 1.32, 0.0, 1.0)
    result += detail * detail_weight[..., None] * 1.45

    rgba[..., :3] = np.clip(result, 0, 255)
    adjusted = Image.fromarray(rgba.astype(np.uint8), "RGBA")
    base_alpha = adjusted.getchannel("A")
    rgb = adjusted.convert("RGB")
    sharp = rgb.filter(ImageFilter.UnsharpMask(radius=1.5, percent=76, threshold=3))
    final = Image.blend(rgb, sharp, 0.46).convert("RGBA")
    final.putalpha(base_alpha)
    return final


def save_family(name: str, image: Image.Image, sizes: tuple[int, ...]) -> list[Path]:
    paths = []
    master = OUTPUT / f"{name}-master-1024.png"
    image.save(master, "PNG", optimize=True)
    paths.append(master)
    for size in sizes:
        p = OUTPUT / f"{name}-{size}px.png"
        image.resize((size, size), Image.Resampling.LANCZOS).save(p, "PNG", optimize=True)
        paths.append(p)
    return paths


def tile(icon: Image.Image, bg, size: int, box: int = 150) -> Image.Image:
    result = Image.new("RGBA", (box, box), bg)
    sample = icon.resize((size, size), Image.Resampling.LANCZOS)
    result.alpha_composite(sample, ((box - size) // 2, (box - size) // 2))
    return result


def make_sheet(before, after) -> Path:
    width, height = 1900, 1770
    sheet = Image.new("RGB", (width, height), LIGHT[:3])
    draw = ImageDraw.Draw(sheet)
    draw.text((60, 36), "Encargo 19 · V2 privada · separación visible a escala móvil", font=font(38, True), fill=FOREST[:3])
    draw.text((60, 90), "Mismo objeto y proporción; ajuste local reversible, sin halos ni fondos cuadrados.", font=font(18), fill=(62, 82, 74))

    columns = [60, 500, 940, 1380]
    for x, heading in zip(columns, ["ANTES · tamaño real", "V2 · tamaño real", "ANTES · zoom ×4", "V2 · zoom ×4"]):
        draw.text((x, 140), heading, font=font(21, True), fill=FOREST[:3])

    rows = [
        ("crear-alimento", "Crear alimento · fondo Android marrón · 44 dp", DARK_TILE, 44, None),
        ("crear-alimento", "Crear alimento · control bosque #10201B · 44 dp", DARK, 44, None),
        ("crear-receta", "Crear receta · control crema · 44 dp", LIGHT_TILE, 44, None),
        ("semaforo", "Semáforo · 56 dp real + comprobación estrecha 44 dp", DARK, 56, 44),
        ("diagnostico", "Diagnóstico técnico · 56 dp real", DARK, 56, None),
    ]
    y = 202
    for key, title, bg, size, extra in rows:
        draw.rounded_rectangle((44, y - 12, width - 44, y + 278), 28, fill=(255, 255, 255), outline=(220, 211, 200), width=2)
        draw.text((64, y + 4), title, font=font(21, True), fill=FOREST[:3])
        draw.text((64, y + 36), "Escala efectiva · objeto completo · alfa real · sin estimar AA por promedio", font=font(15), fill=(88, 101, 95))
        samples = [
            tile(before[key], bg, size),
            tile(after[key], bg, size),
            tile(before[key], bg, min(size * 4, 136)),
            tile(after[key], bg, min(size * 4, 136)),
        ]
        for x, sample in zip(columns, samples):
            sheet.paste(sample.convert("RGB"), (x, y + 76))
        if extra:
            control = tile(after[key], bg, extra, 108)
            sheet.paste(control.convert("RGB"), (width - 176, y + 96))
            draw.text((width - 176, y + 210), f"{extra} dp", font=font(15), fill=FOREST[:3])
        y += 310

    draw.text((60, height - 56), "Candidato privado · V1 preservada · no integrado · pendiente de aprobación y prueba nativa.", font=font(18), fill=FOREST[:3])
    path = HERE / "LAMINA-ENCARGO19-CONTRASTE-V2-ANTES-DESPUES.png"
    sheet.save(path, "PNG", optimize=True)
    return path


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    sources = prepare_sources()
    before = {
        "crear-alimento": reframe(Image.open(sources["crear-alimento"]).convert("RGBA"), 24),
        "crear-receta": reframe(Image.open(sources["crear-receta"]).convert("RGBA"), 24),
        "semaforo": reframe(Image.open(sources["semaforo"]).convert("RGBA"), 4),
        "diagnostico": reframe(Image.open(sources["diagnostico"]).convert("RGBA"), 22),
    }
    after = {
        "crear-alimento": lift_material_planes(before["crear-alimento"], 0.88, (119, 150, 132)),
        "crear-receta": warm_recipe_planes(before["crear-receta"]),
        "semaforo": lift_material_planes(before["semaforo"], 0.88, (116, 148, 129)),
        "diagnostico": lift_material_planes(before["diagnostico"], 0.90, (126, 156, 139)),
    }

    outputs = []
    outputs += save_family("crear-alimento-dark-v2", after["crear-alimento"], (44, 56, 168))
    outputs += save_family("crear-receta-light-v2", after["crear-receta"], (44, 56, 168))
    outputs += save_family("semaforo-dark-v2", after["semaforo"], (44, 56, 168))
    outputs += save_family("diagnostico-dark-v2", after["diagnostico"], (44, 56, 168))
    sheet = make_sheet(before, after)
    outputs.append(sheet)

    manifest = {
        "date": "2026-11-30",
        "status": "candidato_privado_no_integrado",
        "supersedes": None,
        "preserves": "encargo19-contraste-candidatos-2026-11-30 (V1)",
        "cost": "0 creditos externos; ajuste local reproducible",
        "sizes_dp": {"crear-alimento": 44, "crear-receta": 44, "semaforo": [56, 44], "diagnostico": 56},
        "sources": [],
        "outputs": [],
    }
    for key, path in sources.items():
        with Image.open(path) as im:
            manifest["sources"].append({"id": key, "path": path.relative_to(HERE).as_posix(), "sha256": sha256(path), "dimensions": list(im.size), "mode": im.mode})
    for path in outputs:
        with Image.open(path) as im:
            manifest["outputs"].append({"path": path.relative_to(HERE).as_posix(), "sha256": sha256(path), "dimensions": list(im.size), "mode": im.mode, "bytes": path.stat().st_size})
    (HERE / "MANIFEST.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (HERE / "SHA256SUMS.txt").write_text("".join(f"{x['sha256']}  {x['path']}\n" for x in manifest["outputs"]), encoding="utf-8")


if __name__ == "__main__":
    main()
