"""Compose one authorized 29-page evidence PDF without exporting or resampling PNGs."""
from pathlib import Path
from datetime import datetime, timezone
from collections import Counter
import argparse
import hashlib
import json
import math
import subprocess

import fitz
from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

HERE = Path(__file__).resolve().parent
ROOT = next(p for p in HERE.parents if (p / ".git").exists())
MATRIX = HERE.parent / "matriz-suplementos.json"
OUTPUT = Path("/workspace/entrega-visual-come-feliz/cotejo-integracion-suplementos.pdf")
SCALE = 0.65  # Points per logical CSS pixel, identical on both sides and all pages.
MARGIN, GAP = 32.0, 24.0
WIDTH, HEIGHT = A4
COL = (WIDTH - 2 * MARGIN - GAP) / 2
IMAGE_TOP = HEIGHT - 154
EXPECTED_APPROVED_PAGES = list(range(1, 21)) + list(range(37, 43)) + [52, 54, 62]
FONTS = {
    "Plex": ROOT / "assets/fonts/IBMPlexSans-Variable.ttf",
    "Serif": ROOT / "assets/fonts/SourceSerif4-Variable.ttf",
}
NAMES = {
    "vitamin-d": "Vitamina D", "whey-protein": "Proteína de suero",
    "shatavari": "Shatavari", "b-complex": "Complejo B",
    "phytoceramides": "Fitoceramidas", "categorias": "Catálogo de suplementos",
    "spirulina": "Espirulina", "valeriana": "Valeriana",
}
FOOTER = [
    "Escala común: 0,65 pt/px CSS; imágenes completas. DPR de captura: 2× / 1×.",
    "El texto se reduce en la página; consultar con zoom no añade detalle nativo.",
    "Web almacenada en 9cc02a2, añadida en 91b03f0; no captura nueva de 9cc.",
    "Consulta sin dictámenes. No acredita teléfono ni prueba de imprenta.",
]


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def canonical_sha(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def now():
    return datetime.now(timezone.utc).isoformat()


def stable_projection(matrix):
    # Review verdicts and update timestamps intentionally never enter the PDF.
    return {
        "sourceSnapshot": matrix["sourceSnapshot"],
        "approvalManifest": matrix["approvalManifest"],
        "pairs": [{k: pair[k] for k in ["pdfPageApproved", "id", "approved", "integrated", "approvedSpec"]} for pair in matrix["pairs"]],
    }


def register_fonts():
    for name, file in FONTS.items():
        pdfmetrics.registerFont(TTFont(name, str(file)))


def reference_labels(pair):
    id_ = pair["id"]
    family = next(k for k in NAMES if id_.startswith(k + "-"))
    spec = pair["approvedSpec"]
    w, h = [x // 2 for x in pair["approved"]["dimensions"]]
    lang = spec.get("lang", "en" if "-en-" in id_ else "es")
    theme = spec.get("theme", "dark" if "-dark-" in id_ else "light")
    selector = spec.get("scrollSelector")
    section = {"#cautions": "Precauciones", "#evidence": "Evidencia; sin bloque de cantidad", "#amount": "Cantidad"}.get(selector, "Cabecera")
    if family == "b-complex" and selector == "#amount":
        section = "Sin cantidad en la fuente"
    return {"name": NAMES[family], "lang": lang, "theme": theme, "cssWidth": w, "cssHeight": h, "section": section,
            "variation": f"Referencia: {lang.upper()} · {'Oscuro' if theme == 'dark' else 'Claro'} · {w}×{h} CSS · {section}"}


def validate_sources(matrix):
    assert len(matrix["pairs"]) == 29
    assert [p["pdfPageApproved"] for p in matrix["pairs"]] == EXPECTED_APPROVED_PAGES
    assert len({p["id"] for p in matrix["pairs"]}) == 29
    assert sha(ROOT / matrix["approvalManifest"]["file"]) == matrix["approvalManifest"]["sha256"]
    sources = []
    for number, pair in enumerate(matrix["pairs"], 1):
        ref = reference_labels(pair)
        for side, dpr in [("approved", 2), ("integrated", 1)]:
            record = pair[side]
            file = ROOT / record["file"]
            assert sha(file) == record["sha256"], record["file"]
            with Image.open(file) as image:
                image.load()
                assert image.format == "PNG" and image.mode == "RGB"
                assert list(image.size) == record["dimensions"]
                assert image.width == ref["cssWidth"] * dpr and image.height == ref["cssHeight"] * dpr
                pixel_sha = hashlib.sha256(image.tobytes()).hexdigest()
            col_x = MARGIN + (COL + GAP if side == "integrated" else 0)
            display_w, display_h = ref["cssWidth"] * SCALE, ref["cssHeight"] * SCALE
            x, y = col_x + (COL - display_w) / 2, IMAGE_TOP - display_h
            assert x >= MARGIN and y >= 139 and display_w <= COL
            sources.append({"page": number, "id": pair["id"], "side": side, "file": record["file"],
                            "sha256": record["sha256"], "rgbSha256": pixel_sha, "dimensions": record["dimensions"],
                            "dpr": dpr, "cssDimensions": [ref["cssWidth"], ref["cssHeight"]],
                            "displayRectPoints": [x, y, display_w, display_h],
                            "effectivePixelsPerInch": dpr * 72 / SCALE})
    return sources


def validate_text_geometry(matrix):
    register_fonts()
    for line in FOOTER:
        assert pdfmetrics.stringWidth(line, "Plex", 12) < WIDTH - 2 * MARGIN
    for pair in matrix["pairs"]:
        ref = reference_labels(pair)
        assert pdfmetrics.stringWidth(ref["name"], "Serif", 19) < WIDTH - 2 * MARGIN
        for line in [ref["variation"], pair["id"]]:
            assert pdfmetrics.stringWidth(line, "Plex", 12) < WIDTH - 2 * MARGIN
    assert pdfmetrics.stringWidth("INTEGRACIÓN WEB", "Plex", 12) < COL


def prepare():
    matrix = json.loads(MATRIX.read_text())
    sources = validate_sources(matrix)
    validate_text_geometry(matrix)
    plan = {
        "preparedAt": now(), "status": "prepared-no-PDF-exported",
        "matrix": str(MATRIX.relative_to(ROOT)), "matrixSha256AtPreparation": sha(MATRIX),
        "stableProjectionSha256": canonical_sha(stable_projection(matrix)),
        "output": str(OUTPUT), "pages": 29, "imagePlacements": 58,
        "pageSizePoints": list(A4), "pageFormat": "A4 portrait, digital consultation",
        "pointsPerCssPixel": SCALE, "marginPoints": MARGIN, "gapPoints": GAP,
        "fontSources": [{"file": str(p.relative_to(ROOT)), "sha256": sha(p)} for p in FONTS.values()],
        "scriptSha256": sha(Path(__file__)), "guionSha256": sha(HERE / "GUION.md"),
        "projection": stable_projection(matrix), "sources": sources,
        "limits": "Comparison of stored web artifacts and approved source images. No new approval, new 9cc capture, native app or device test, or print proof.",
    }
    file = HERE / "plan.json"
    if file.exists():
        raise FileExistsError("Plan already exists; preserve it and coordinate any scope change.")
    file.write_text(json.dumps(plan, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"plan": str(file), "sha256": sha(file), "pages": 29, "sources": 58, "status": plan["status"]}))


def preflight_guard(plan):
    pointer = json.loads((HERE / "preflight/latest.json").read_text())
    path = HERE / pointer["file"]
    assert sha(path) == pointer["sha256"]
    record = json.loads(path.read_text())
    assert len(record["readBeforeProduction"]) == 4
    for entry in record["readBeforeProduction"]:
        assert sha(ROOT / entry["file"]) == entry["sha256"]
    assert record["planSha256"] == sha(HERE / "plan.json")
    assert record["scriptSha256"] == sha(Path(__file__)) == plan["scriptSha256"]
    assert record["guionSha256"] == sha(HERE / "GUION.md") == plan["guionSha256"]
    authorization = json.loads((HERE / "autorizacion-guion.json").read_text())
    assert "Guion autorizado" in authorization["rootMessage"]
    assert authorization["guionSha256"] == plan["guionSha256"]
    assert authorization["planSha256"] == sha(HERE / "plan.json")
    return {"file": str(path.relative_to(ROOT)), "sha256": sha(path), "record": record}, authorization


def write_page(canvas, number, pair, sources):
    ref = reference_labels(pair)
    canvas.setFillColor(HexColor("#183E33"))
    canvas.setFont("Plex", 12)
    canvas.drawString(MARGIN, HEIGHT - 32, "COME FELIZ · SUPLEMENTOS")
    canvas.drawRightString(WIDTH - MARGIN, HEIGHT - 32, f"Par {number:02d}/29 · Aprobado {pair['pdfPageApproved']:02d}/62")
    canvas.setFont("Serif", 19)
    canvas.drawString(MARGIN, HEIGHT - 60, ref["name"])
    canvas.setFont("Plex", 12)
    canvas.drawString(MARGIN, HEIGHT - 80, ref["variation"])
    canvas.drawString(MARGIN, HEIGHT - 98, pair["id"])
    for source in sources:
        side = source["side"]
        cx = MARGIN + (COL + GAP if side == "integrated" else 0)
        label = "APROBADO" if side == "approved" else "INTEGRACIÓN WEB"
        canvas.drawString(cx, HEIGHT - 123, label)
        w, h = source["dimensions"]
        canvas.drawString(cx, HEIGHT - 141, f"{w}×{h} px · DPR {source['dpr']}×")
        x, y, dw, dh = source["displayRectPoints"]
        canvas.drawImage(ImageReader(str(ROOT / source["file"])), x, y, dw, dh, preserveAspectRatio=True)
        canvas.drawString(cx, y - 18, "SHA256 · " + source["sha256"][:16] + "…")
    canvas.setStrokeColor(HexColor("#CFC5B7"))
    canvas.setLineWidth(0.5)
    canvas.line(MARGIN, 110, WIDTH - MARGIN, 110)
    canvas.setFillColor(HexColor("#485B52"))
    for n, line in enumerate(FOOTER):
        canvas.drawString(MARGIN, 94 - n * 17, line)
    canvas.bookmarkPage(pair["id"])
    canvas.addOutlineEntry(f"{number:02d} · {ref['name']} · aprobado {pair['pdfPageApproved']:02d}", pair["id"], level=0)
    canvas.showPage()


def verify_pdf(plan):
    records = []
    with fitz.open(OUTPUT) as doc:
        assert len(doc) == 29
        for n, page in enumerate(doc):
            pair = plan["projection"]["pairs"][n]
            expected = [x for x in plan["sources"] if x["page"] == n + 1]
            images = page.get_image_info(xrefs=True)
            assert len(images) == 2
            text = page.get_text()
            assert pair["id"] in text and "APROBADO" in text and "INTEGRACIÓN WEB" in text
            assert "prueba de imprenta" in text
            assert abs(page.rect.width - WIDTH) < 0.02 and abs(page.rect.height - HEIGHT) < 0.02
            for source, image in zip(expected, images):
                assert [image["width"], image["height"]] == source["dimensions"]
                pix = fitz.Pixmap(doc, image["xref"])
                assert pix.n == 3 and not pix.alpha
                assert hashlib.sha256(pix.samples).hexdigest() == source["rgbSha256"]
                x, y, w, h = source["displayRectPoints"]
                expected_box = [x, HEIGHT - (y + h), x + w, HEIGHT - y]
                assert max(abs(a - b) for a, b in zip(image["bbox"], expected_box)) < 0.02
                records.append({"page": n + 1, "side": source["side"], "xref": image["xref"], "nativeDimensions": source["dimensions"], "rgbIdentical": True, "bboxPointsTopOrigin": list(image["bbox"])})
        fonts = {entry[3] for page in doc for entry in page.get_fonts()}
        assert any("Plex" in f for f in fonts) and any("Serif" in f for f in fonts)
    font_report = subprocess.run(["pdffonts", str(OUTPUT)], check=True, capture_output=True, text=True).stdout
    return {"status": "PASS technical PDF", "pages": 29, "imagePlacements": len(records),
            "nativeRgbSamplesIdentical": len(records), "unclippedComparableCssScale": True,
            "fontReport": font_report, "images": records}


def render():
    plan = json.loads((HERE / "plan.json").read_text())
    matrix = json.loads(MATRIX.read_text())
    assert canonical_sha(stable_projection(matrix)) == plan["stableProjectionSha256"]
    assert validate_sources(matrix) == plan["sources"]
    validate_text_geometry(matrix)
    for entry in plan["fontSources"]:
        assert sha(ROOT / entry["file"]) == entry["sha256"]
    preflight, authorization = preflight_guard(plan)
    if OUTPUT.exists():
        raise FileExistsError("Single export guard: output already exists; never overwrite or silently regenerate.")
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    started = now()
    with OUTPUT.open("xb") as stream:
        canvas = Canvas(stream, pagesize=A4, pageCompression=1)
        canvas.setTitle("Come Feliz · Cotejo de integración de Suplementos · 29 pares")
        canvas.setAuthor("ChatGPT · Sesión 2 · Cotejo documental")
        canvas.setSubject("58 originales completos; aprobado 2× e integración web 1×, escala CSS comparable. Capturas almacenadas en 9cc02a2, añadidas en 91b03f0. Sin dictámenes ni prueba de teléfono o imprenta.")
        for n, pair in enumerate(plan["projection"]["pairs"], 1):
            write_page(canvas, n, pair, [x for x in plan["sources"] if x["page"] == n])
        canvas.save()
    assert canonical_sha(stable_projection(json.loads(MATRIX.read_text()))) == plan["stableProjectionSha256"]
    assert validate_sources(matrix) == plan["sources"]
    verification = verify_pdf(plan)
    record = {
        "startedAt": started, "completedAt": now(), "file": str(OUTPUT), "sha256": sha(OUTPUT),
        "byteSize": OUTPUT.stat().st_size, "matrixSha256AtExport": sha(MATRIX),
        "stableProjectionSha256": plan["stableProjectionSha256"],
        "planSha256": sha(HERE / "plan.json"), "scriptSha256": sha(Path(__file__)),
        "guionSha256": sha(HERE / "GUION.md"), "preflight": preflight,
        "rootAuthorization": authorization, "fontSources": plan["fontSources"],
        "sources": plan["sources"], "verification": verification,
        "visualInspection": "pending-open-and-zoom", "editorialPackagingReview": "pending-root-coordination",
        "productPackagingReview": "pending-root-coordination",
        "limits": "Digital consultation PDF. Screen text is reduced on the page; zoom cannot add native raster detail. No new approval, new 9cc capture, native app or device test, clinical validation, or print proof.",
    }
    target = HERE / "metadata.json"
    target.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"output": str(OUTPUT), "sha256": record["sha256"], "bytes": record["byteSize"], "metadata": str(target), "pages": 29, "images": 58, "verification": verification["status"]}, ensure_ascii=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prepare", action="store_true", help="Validate inputs and write plan only; no PDF or image export")
    args = parser.parse_args()
    prepare() if args.prepare else render()
