from __future__ import annotations

import hashlib
import json
import re
import textwrap
import zipfile
from datetime import datetime, timezone
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageOps
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[2]
PDF_PATH = ROOT / "P-PAQUETE-UNICO.pdf"
MANIFEST_PATH = ROOT / "MANIFEST.json"
SUMS_PATH = ROOT / "SHA256SUMS.txt"
ZIP_PATH = ROOT / "P-PAQUETE-UNICO.zip"

FOREST = HexColor("#183E33")
DARK = HexColor("#10201B")
CREAM = HexColor("#F7F5F1")
TERRACOTTA = HexColor("#B74426")
MUTED = HexColor("#6D756F")


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest().upper()


def rel(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def is_temporary(path: Path) -> bool:
    name = path.name.lower()
    return (
        "__pycache__" in path.parts
        or path.suffix.lower() == ".pyc"
        or name.startswith("dark-check")
        or (
            "A4-fosforo-opcional" in path.parts
            and ("dark" in name)
        )
        or (
            "C-capas-animacion" in path.parts
            and any(token in name for token in ("preview", "check", "current"))
        )
    )


def register_fonts() -> None:
    pdfmetrics.registerFont(TTFont("Plex", str(REPO / "assets/fonts/IBMPlexSans-Variable.ttf")))
    pdfmetrics.registerFont(TTFont("Serif", str(REPO / "assets/fonts/SourceSerif4-Variable.ttf")))


def image_files() -> list[Path]:
    allowed = {".png", ".jpg", ".jpeg", ".webp"}
    derivative = re.compile(r"(?:-|_)(48|56|96|112|168|180|192|256|336|512)(?=\.)", re.I)
    return sorted(
        path
        for path in ROOT.rglob("*")
        if path.is_file()
        and path.suffix.lower() in allowed
        and "pdf-render" not in path.parts
        and not is_temporary(path)
        and not path.name.lower().startswith("thumbnail-")
        and not path.name.lower().startswith("approved-")
        and "approved-cell" not in path.name.lower()
        and path.name != "master-transparent-1024.png"
        and path.name != "QA-claro-oscuro-F.png"
        and not derivative.search(path.name)
    )


def composite_for_background(image: Image.Image, color: str) -> Image.Image:
    rgba = image.convert("RGBA")
    background = Image.new("RGBA", rgba.size, color)
    background.alpha_composite(rgba)
    return background.convert("RGB")


def reader_from_image(image: Image.Image) -> ImageReader:
    preview = image.convert("RGB")
    preview.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
    buffer = BytesIO()
    preview.save(buffer, format="JPEG", quality=92, subsampling=0, optimize=True)
    buffer.seek(0)
    return ImageReader(buffer)


def draw_fit(c: canvas.Canvas, image: Image.Image, x: float, y: float, w: float, h: float) -> None:
    iw, ih = image.size
    scale = min(w / iw, h / ih)
    dw, dh = iw * scale, ih * scale
    c.drawImage(reader_from_image(image), x + (w - dw) / 2, y + (h - dh) / 2, dw, dh, mask="auto")


def header(c: canvas.Canvas, title: str, subtitle: str, page_no: int) -> None:
    width, height = A4
    c.setFillColor(FOREST)
    c.rect(0, height - 78, width, 78, fill=1, stroke=0)
    c.setFillColor(CREAM)
    c.setFont("Serif", 23)
    c.drawString(36, height - 42, title)
    c.setFont("Plex", 8.5)
    c.drawString(37, height - 61, subtitle)
    c.setFont("Plex", 8)
    c.drawRightString(width - 32, 22, f"Come Feliz · P-PAQUETE-UNICO · {page_no}")


def build_pdf(files: list[Path]) -> None:
    register_fonts()
    width, height = A4
    c = canvas.Canvas(str(PDF_PATH), pagesize=A4, pageCompression=1)
    c.setTitle("Come Feliz - P-PAQUETE-UNICO A-H")
    c.setAuthor("ChatGPT - Diseño Come Feliz")

    c.setFillColor(DARK)
    c.rect(0, 0, width, height, fill=1, stroke=0)
    c.setFillColor(TERRACOTTA)
    c.circle(width - 92, height - 102, 34, fill=1, stroke=0)
    c.setFillColor(CREAM)
    c.setFont("Serif", 34)
    c.drawString(44, height - 160, "P-PAQUETE-UNICO")
    c.setFont("Plex", 15)
    c.drawString(46, height - 190, "Secciones A-H · revisión conjunta")
    c.setStrokeColor(HexColor("#6D8279"))
    c.line(46, height - 218, width - 46, height - 218)
    c.setFont("Plex", 11)
    y = height - 260
    for line in (
        "Identidad, bienvenida, tienda, objetos, anatomía, Hoy y auditoría.",
        "Fotografía editorial realista · bosque / crema / terracota.",
        "Estado: candidato para aprobación; no acredita integración ni teléfono.",
    ):
        c.drawString(46, y, line)
        y -= 24
    c.setFont("Plex", 9)
    c.setFillColor(HexColor("#C8D2CD"))
    c.drawString(46, 54, datetime.now(timezone.utc).strftime("Generado %Y-%m-%d %H:%M UTC"))
    c.showPage()

    page_no = 2
    current_section = None
    for path in files:
        section = rel(path).split("/", 1)[0]
        if section != current_section:
            current_section = section
            c.setFillColor(CREAM)
            c.rect(0, 0, width, height, fill=1, stroke=0)
            c.setFillColor(FOREST)
            c.setFont("Serif", 38)
            c.drawString(44, height - 150, f"Sección {section}")
            c.setFont("Plex", 12)
            c.setFillColor(MUTED)
            c.drawString(46, height - 180, "Piezas y archivos de producción incluidos en el manifiesto.")
            c.showPage()
            page_no += 1

        with Image.open(path) as source:
            source.load()
            image = ImageOps.exif_transpose(source).copy()
        header(
            c,
            path.stem,
            f"{rel(path)} · {image.width} x {image.height} px · SHA-256 {sha256(path)[:16]}",
            page_no,
        )
        alpha = image.mode in ("RGBA", "LA") or (image.mode == "P" and "transparency" in image.info)
        top = height - 104
        bottom = 58
        if alpha:
            gap = 14
            panel_w = (width - 72 - gap) / 2
            panel_h = top - bottom - 34
            a4_light_only = (
                "A4-fosforo-opcional" in path.parts
                and path.name.startswith("master-transparent-light-")
            )
            for idx, (label, background, x) in enumerate(
                (("CLARO", "#F7F5F1", 36), ("OSCURO", "#10201B", 36 + panel_w + gap))
            ):
                c.setFillColor(HexColor(background))
                c.roundRect(x, bottom + 20, panel_w, panel_h, 12, fill=1, stroke=0)
                if a4_light_only and idx == 1:
                    c.setFillColor(CREAM)
                    c.setFont("Serif", 18)
                    c.drawCentredString(x + panel_w / 2, bottom + panel_h / 2 + 28, "NO ENTREGADO")
                    c.setFont("Plex", 9)
                    c.drawCentredString(x + panel_w / 2, bottom + panel_h / 2 + 8, "A4 se aprobó solo en claro")
                else:
                    preview = composite_for_background(image, background)
                    draw_fit(c, preview, x + 12, bottom + 34, panel_w - 24, panel_h - 28)
                c.setFillColor(CREAM if idx else FOREST)
                c.setFont("Plex", 8)
                c.drawString(x + 12, bottom + 26, label)
        else:
            c.setFillColor(HexColor("#ECE8E0"))
            c.roundRect(36, bottom + 20, width - 72, top - bottom - 18, 12, fill=1, stroke=0)
            draw_fit(c, image.convert("RGB"), 50, bottom + 34, width - 100, top - bottom - 46)
        c.showPage()
        page_no += 1

    docs = sorted(
        path
        for path in ROOT.rglob("*")
        if path.is_file()
        and path.suffix.lower() in {".md", ".txt"}
        and path.name != "SHA256SUMS.txt"
        and not is_temporary(path)
    )
    for path in docs:
        raw = path.read_text(encoding="utf-8", errors="replace")
        lines: list[str] = []
        for source_line in raw.splitlines() or [""]:
            plain = source_line.replace("\t", "  ")
            lines.extend(textwrap.wrap(plain, width=92, replace_whitespace=False, drop_whitespace=False) or [""])
        for chunk_index in range(0, len(lines), 52):
            header(c, path.name, f"Apéndice técnico · {rel(path)}", page_no)
            c.setFillColor(FOREST)
            c.setFont("Plex", 8.3)
            y = height - 103
            for line in lines[chunk_index : chunk_index + 52]:
                c.drawString(36, y, line[:110])
                y -= 13.1
            c.showPage()
            page_no += 1
    c.save()


def build_manifest() -> dict:
    records = []
    excluded = {MANIFEST_PATH.name, SUMS_PATH.name, ZIP_PATH.name}
    for path in sorted(ROOT.rglob("*")):
        if (
            not path.is_file()
            or path.name in excluded
            or "pdf-render" in path.parts
            or is_temporary(path)
        ):
            continue
        record = {
            "path": rel(path),
            "bytes": path.stat().st_size,
            "sha256": sha256(path),
            "status": "candidato_pendiente_aprobacion",
            "verification": "archivo",
        }
        if path.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}:
            with Image.open(path) as image:
                record.update(width=image.width, height=image.height, mode=image.mode)
        records.append(record)
    manifest = {
        "package": "P-PAQUETE-UNICO",
        "branch": "chatgpt/paquete-unico-2026-11-30",
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "approval": "pendiente",
        "integration": "no_realizada",
        "phone_test": "no_realizada",
        "files": records,
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return manifest


def build_sums() -> None:
    files = [
        path
        for path in sorted(ROOT.rglob("*"))
        if path.is_file()
        and path != SUMS_PATH
        and path != ZIP_PATH
        and "pdf-render" not in path.parts
        and not is_temporary(path)
    ]
    SUMS_PATH.write_text(
        "\n".join(f"{sha256(path)}  {rel(path)}" for path in files) + "\n",
        encoding="utf-8",
    )


def build_zip() -> None:
    files = [
        path
        for path in sorted(ROOT.rglob("*"))
        if path.is_file()
        and path != ZIP_PATH
        and "pdf-render" not in path.parts
        and not is_temporary(path)
    ]
    with zipfile.ZipFile(ZIP_PATH, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in files:
            archive.write(path, arcname=f"P-PAQUETE-UNICO/{rel(path)}")


def main() -> None:
    files = image_files()
    if not files:
        raise SystemExit("No hay imágenes para compilar.")
    build_pdf(files)
    build_manifest()
    build_sums()
    build_zip()
    print(f"PDF: {PDF_PATH}")
    print(f"Imágenes: {len(files)}")
    print(f"SHA PDF: {sha256(PDF_PATH)}")
    print(f"ZIP: {ZIP_PATH}")
    print(f"SHA ZIP: {sha256(ZIP_PATH)}")


if __name__ == "__main__":
    main()
