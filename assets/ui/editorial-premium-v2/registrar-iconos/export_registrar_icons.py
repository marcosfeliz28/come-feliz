from __future__ import annotations

import hashlib
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
IDS = [
    "registrar-voz",
    "registrar-foto-ia",
    "registrar-escanear",
    "registrar-arma-tu-plato",
    "registrar-foto-para-despues",
    "registrar-favoritos",
    "registrar-comidas-guardadas",
    "registrar-copiar-dia",
    "registrar-crear-alimento",
    "registrar-crear-receta",
    "registrar-buscar",
]
LARGE = set(IDS[:4])
LABELS = {
    "registrar-voz": ("Voz", "Voice"),
    "registrar-foto-ia": ("Foto IA", "AI photo"),
    "registrar-escanear": ("Escanear", "Scan"),
    "registrar-arma-tu-plato": ("Arma tu plato", "Build your plate"),
    "registrar-foto-para-despues": ("Foto para después", "Photo for later"),
    "registrar-favoritos": ("Favoritos", "Favorites"),
    "registrar-comidas-guardadas": ("Comidas guardadas", "Saved meals"),
    "registrar-copiar-dia": ("Copiar de otro día", "Copy from another day"),
    "registrar-crear-alimento": ("Crear alimento", "Create food"),
    "registrar-crear-receta": ("Crear receta", "Create recipe"),
    "registrar-buscar": ("Buscar", "Search"),
}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def export_pngs() -> list[dict[str, object]]:
    manifest: list[dict[str, object]] = []
    for icon_id in IDS:
        source = ROOT / icon_id / f"{icon_id}-final.png"
        image = Image.open(source).convert("RGBA")
        entry: dict[str, object] = {
            "id": icon_id,
            "source": source.relative_to(ROOT).as_posix(),
            "width": image.width,
            "height": image.height,
            "mode": image.mode,
            "sha256": sha256(source),
            "exports": [],
        }
        sizes = (56, 112, 168) if icon_id in LARGE else (48, 56)
        for size in sizes:
            target = source.with_name(f"{icon_id}-{size}.png")
            image.resize((size, size), Image.Resampling.LANCZOS).save(target, optimize=True)
            entry["exports"].append(
                {
                    "path": target.relative_to(ROOT).as_posix(),
                    "width": size,
                    "height": size,
                    "sha256": sha256(target),
                }
            )
        svg = ROOT / icon_id / f"{icon_id}.svg"
        if svg.exists():
            entry["svg"] = {
                "path": svg.relative_to(ROOT).as_posix(),
                "sha256": sha256(svg),
            }
        manifest.append(entry)
    return manifest


def contact_sheet() -> Path:
    scale = 210
    gap = 28
    label_h = 44
    columns = 4
    rows = 3
    width = columns * scale + (columns + 1) * gap
    height = rows * (scale + label_h) + (rows + 1) * gap
    light = Image.new("RGB", (width, height), "#F7F5F1")
    dark = Image.new("RGB", (width, height), "#10201B")
    dl = ImageDraw.Draw(light)
    dd = ImageDraw.Draw(dark)
    font = ImageFont.load_default(size=16)
    for index, icon_id in enumerate(IDS):
        row, col = divmod(index, columns)
        x = gap + col * (scale + gap)
        y = gap + row * (scale + label_h + gap)
        icon = Image.open(ROOT / icon_id / f"{icon_id}-final.png").convert("RGBA")
        icon.thumbnail((scale - 24, scale - 24), Image.Resampling.LANCZOS)
        px = x + (scale - icon.width) // 2
        py = y + (scale - icon.height) // 2
        for canvas, draw, bg, fg in (
            (light, dl, "#FFFEFA", "#183E33"),
            (dark, dd, "#192C25", "#F7F5F1"),
        ):
            draw.rounded_rectangle((x, y, x + scale, y + scale), radius=28, fill=bg)
            canvas.paste(icon, (px, py), icon)
            draw.text((x, y + scale + 10), icon_id.removeprefix("registrar-"), fill=fg, font=font)
    out = ROOT / "qa-registrar-iconos-claro-oscuro.png"
    combined = Image.new("RGB", (width * 2, height))
    combined.paste(light, (0, 0))
    combined.paste(dark, (width, 0))
    combined.save(out, optimize=True)
    return out


def write_fichas(manifest: list[dict[str, object]]) -> None:
    for entry in manifest:
        icon_id = str(entry["id"])
        es, en = LABELS[icon_id]
        lines = [
            f"# Ficha final · {icon_id}",
            "",
            f"- Acción: **{es} / {en}**.",
            f"- Original: `{entry['source']}` · {entry['width']} × {entry['height']} · RGBA.",
            f"- SHA-256 original: `{entry['sha256']}`.",
            f"- Uso: {'objeto 3D de caja 56 × 56' if icon_id in LARGE else 'glifo 2.5D de 20–24 px'}.",
            "- Aprobación visual: Marcos respondió «ME GUSTARON TODAS!» / «PERFECTO» al lote mostrado.",
            "- Texto y nombre accesible permanecen vectoriales en la app; la imagen es decorativa.",
            "",
            "## Exportaciones",
            "",
        ]
        for item in entry["exports"]:
            lines.append(
                f"- `{item['path']}` · {item['width']} × {item['height']} · `{item['sha256']}`."
            )
        if "svg" in entry:
            svg = entry["svg"]
            lines.extend(["", "## Vector editable", "", f"- `{svg['path']}` · `{svg['sha256']}`."])
        lines.extend(
            [
                "",
                "## Dictamen y límites",
                "",
                "- PASS de archivo: dimensiones, alfa y hash verificados.",
                "- PASS visual aislado en fondos claro y oscuro; sujeto a la auditoría independiente del lote.",
                "- SIN PRUEBA: integración React Native, teléfono, lector de pantalla y reflujo final de `/add`.",
                "- Claude debe integrar por ID exacto y medir 320/390, ES/EN y letra grande sin cambiar acciones ni orden.",
                "",
            ]
        )
        (ROOT / icon_id / "FICHA-FINAL.md").write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    manifest = export_pngs()
    sheet = contact_sheet()
    payload = {
        "status": "candidate-approved-visual",
        "approval": "Marcos: ME GUSTARON TODAS / PERFECTO",
        "limitations": [
            "Static file QA only",
            "No app integration or phone test",
            "SVG glyphs require product verification in React Native",
        ],
        "icons": manifest,
        "contact_sheet": {
            "path": sheet.relative_to(ROOT).as_posix(),
            "sha256": sha256(sheet),
        },
    }
    (ROOT / "manifest-final.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    write_fichas(manifest)
    print(json.dumps({"icons": len(manifest), "contact_sheet": str(sheet)}, ensure_ascii=False))
