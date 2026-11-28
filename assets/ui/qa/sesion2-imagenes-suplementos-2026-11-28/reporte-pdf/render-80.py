"""Prepare, then export one explicitly authorized PDF of 80 existing WebP resources."""
from pathlib import Path
from datetime import datetime, timezone
import argparse
import hashlib
import json
import re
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
MATRIX = HERE.parent / "matriz-80.json"
NAMES = HERE.parent / "procedencia-80.json"
OUTPUT = Path("/workspace/entrega-visual-come-feliz/Revision-80-recursos-suplementos.pdf")
COMMIT = "e2832b5d855a60692af14e2f948c78b3bc53d36d"
WIDTH, HEIGHT = A4
MARGIN, IMAGE_SIZE = 36.0, 512.0
IMAGE_RECT = [(WIDTH - IMAGE_SIZE) / 2, HEIGHT - 158 - IMAGE_SIZE, IMAGE_SIZE, IMAGE_SIZE]
TITLE = "Revisión de 80 recursos existentes · Sin aprobación"
FONTS = {
    "Plex": ROOT / "assets/fonts/IBMPlexSans-Variable.ttf",
    "PlexItalic": ROOT / "assets/fonts/IBMPlexSans-Italic-Variable.ttf",
    "Serif": ROOT / "assets/fonts/SourceSerif4-Variable.ttf",
}
LATIN = ("Ginkgo biloba", "Rosmarinus officinalis", "Phaseolus vulgaris", "Hericium")
REFERENCES = [
    ROOT / "assets/ui/revision-editorial-2026-11-26/sesion-2-v2/art/proteinas-1024.webp",
    ROOT / "assets/ui/revision-editorial-2026-11-26/sesion-2-v2/art/plantas-1024.webp",
]
FOOTER = [
    "Original existente · RGB sin remuestreo · No es una fotografía nueva.",
    "El zoom no añade detalle nativo. Se conservan las muestras originales.",
    "Consulta digital · Sin aprobación · No es una prueba de imprenta.",
]


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def canonical_sha(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def now():
    return datetime.now(timezone.utc).isoformat()


def register_fonts():
    for name, file in FONTS.items():
        pdfmetrics.registerFont(TTFont(name, str(file)))


def name_runs(name):
    return [(s, "PlexItalic" if s in LATIN else "Plex") for s in re.split("(" + "|".join(map(re.escape, LATIN)) + ")", name) if s]


def inputs():
    matrix = json.loads(MATRIX.read_text())
    names = json.loads(NAMES.read_text())
    assert matrix["sourceCommit"] == names["sourceCommit"] == COMMIT
    assert len(matrix["images"]) == len(names["images"]) == 80
    assert [x["number"] for x in matrix["images"]] == list(range(1, 81))
    assert len({x["id"] for x in matrix["images"]}) == 80
    lookup = {x["id"]: x for x in names["images"]}
    rows = []
    for image in matrix["images"]:
        assert image["id"] != "spirulina"
        name = lookup[image["id"]]
        assert name["number"] == image["number"] and name["sha256"] == image["sha256"]
        assert isinstance(name["name"]["es"], str) and name["name"]["es"]
        assert image["dimensions"] == [1024, 1024] and image["mode"] == "RGB"
        assert image["group"] == (image["number"] - 1) // 10 + 1
        path = Path(image["localPath"])
        assert sha(path) == image["sha256"] and path.stat().st_size == image["bytes"]
        with Image.open(path) as resource:
            resource.load()
            assert resource.format == "WEBP" and resource.mode == "RGB" and resource.size == (1024, 1024)
            pixel_sha = hashlib.sha256(resource.tobytes()).hexdigest()
        rows.append({k: image[k] for k in ["number", "id", "group", "gitPath", "localPath", "sha256", "bytes", "gitBlob", "dimensions", "mode"]} | {
            "nameEs": name["name"]["es"], "catalogBatch": name["catalogBatch"],
            "rgbSha256": pixel_sha, "displayRectPoints": IMAGE_RECT,
        })
    source_projection = {"sourceCommit": COMMIT, "images": [{k: x[k] for k in ["number", "id", "group", "gitPath", "localPath", "sha256", "bytes", "gitBlob", "dimensions", "mode"]} for x in rows]}
    name_projection = {"sourceCommit": COMMIT, "images": [{k: x[k] for k in ["number", "id", "nameEs", "catalogBatch", "sha256"]} for x in rows]}
    return rows, source_projection, name_projection


def geometry_check(rows):
    register_fonts()
    available = WIDTH - 2 * MARGIN
    assert pdfmetrics.stringWidth(TITLE, "Serif", 17) <= available
    for line in FOOTER:
        assert pdfmetrics.stringWidth(line, "Plex", 12) <= available
    measured = []
    for row in rows:
        width = sum(pdfmetrics.stringWidth(text, font, 22) for text, font in name_runs(row["nameEs"]))
        assert width <= available, row["nameEs"]
        assert pdfmetrics.stringWidth("ID · " + row["id"], "Plex", 12) <= available
        measured.append({"id": row["id"], "nameWidthPoints": width, "availablePoints": available})
    return measured


def prepare():
    rows, source_projection, name_projection = inputs()
    measured = geometry_check(rows)
    plan = {
        "preparedAt": now(), "status": "prepared-no-export",
        "output": str(OUTPUT), "sourceCommit": COMMIT, "pages": 80, "imagePlacements": 80,
        "format": "A4 portrait, digital consultation only", "pageSizePoints": list(A4),
        "imageRectPoints": IMAGE_RECT, "nativeDimensions": [1024, 1024],
        "pdfEffectivePixelsPerInch": 144, "newNativeDetailClaimed": False,
        "caption": TITLE, "minimumVectorTextPoints": 12,
        "groups": [{"group": g, "first": (g - 1) * 10 + 1, "last": g * 10} for g in range(1, 9)],
        "bookmarks": {"groups": 8, "children": 80, "total": 88},
        "matrix": {"file": str(MATRIX.relative_to(ROOT)), "sha256AtPreparation": sha(MATRIX)},
        "names": {"file": str(NAMES.relative_to(ROOT)), "sha256AtPreparation": sha(NAMES)},
        "sourceProjectionSha256": canonical_sha(source_projection),
        "nameProjectionSha256": canonical_sha(name_projection),
        "fontSources": [{"file": str(p.relative_to(ROOT)), "sha256": sha(p)} for p in FONTS.values()],
        "comparisonReferencesNotInPdf": [{"file": str(p.relative_to(ROOT)), "sha256": sha(p), "role": "V2 category photographic standard, not an individual ingredient image"} for p in REFERENCES],
        "scriptSha256": sha(Path(__file__)), "guionSha256": sha(HERE / "GUION.md"),
        "nameGeometry": measured, "images": rows,
        "limits": "Existing resources, not new photographs or approved images. Digital review, no print proof, app integration or clinical validation.",
    }
    file = HERE / "plan.json"
    if file.exists():
        raise FileExistsError("Preserve the existing preparation plan before coordinating any change.")
    file.write_text(json.dumps(plan, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"file": str(file), "sha256": sha(file), "status": plan["status"], "imagesVerified": 80, "namesFit": 80, "groups": 8}, ensure_ascii=False))


def authorization_guard(plan):
    file = HERE / "autorizacion-exportacion.json"
    assert file.exists(), "No PDF: wait for root plan, names and prior 80-original verdicts confirmation."
    authorization = json.loads(file.read_text())
    assert authorization["allowExport"] is True and authorization["authority"] == "/root"
    assert authorization["planSha256"] == sha(HERE / "plan.json")
    assert authorization["confirmedNameProjectionSha256"] == plan["nameProjectionSha256"]
    assert authorization["guionSha256"] == plan["guionSha256"]
    reviews = authorization["originalReviewReports"]
    assert len(reviews) == 2 and {r["role"] for r in reviews} == {"editorial", "product"}
    for report in reviews:
        assert report["originalsReviewed"] == 80
        assert sha(ROOT / report["file"]) == report["sha256"]
    pointer = json.loads((HERE / "preflight/latest.json").read_text())
    path = HERE / pointer["file"]
    assert sha(path) == pointer["sha256"]
    preflight = json.loads(path.read_text())
    assert len(preflight["readBeforeProduction"]) == 4
    for item in preflight["readBeforeProduction"]:
        assert sha(ROOT / item["file"]) == item["sha256"]
    assert preflight["planSha256"] == sha(HERE / "plan.json")
    assert preflight["scriptSha256"] == sha(Path(__file__)) == plan["scriptSha256"]
    assert preflight["guionSha256"] == sha(HERE / "GUION.md") == plan["guionSha256"]
    assert preflight["authorizationSha256"] == sha(file)
    return authorization, {"file": str(path.relative_to(ROOT)), "sha256": sha(path), "record": preflight}


def draw_page(canvas, row):
    number, group = row["number"], row["group"]
    canvas.setFillColor(HexColor("#183E33"))
    canvas.setFont("Plex", 12)
    canvas.drawString(MARGIN, HEIGHT - 32, "COME FELIZ · SUPLEMENTOS")
    canvas.drawRightString(WIDTH - MARGIN, HEIGHT - 32, f"{number:02d}/80 · Grupo {group}/8")
    canvas.setFont("Serif", 17)
    canvas.drawString(MARGIN, HEIGHT - 58, TITLE)
    x = MARGIN
    for text, font in name_runs(row["nameEs"]):
        canvas.setFont(font, 22)
        canvas.drawString(x, HEIGHT - 94, text)
        x += pdfmetrics.stringWidth(text, font, 22)
    canvas.setFont("Plex", 12)
    canvas.drawString(MARGIN, HEIGHT - 124, "ID · " + row["id"])
    canvas.drawString(MARGIN, HEIGHT - 142, "1024×1024 px · WebP existente · Fuente Git e2832b5")
    x, y, width, height = IMAGE_RECT
    with Image.open(row["localPath"]) as resource:
        canvas.drawImage(ImageReader(resource), x, y, width, height, preserveAspectRatio=True)
    canvas.drawString(MARGIN, y - 18, "SHA256 · " + row["sha256"][:20] + "…")
    canvas.setLineWidth(0.5)
    canvas.setStrokeColor(HexColor("#CFC5B7"))
    canvas.line(MARGIN, 119, WIDTH - MARGIN, 119)
    canvas.setFillColor(HexColor("#485B52"))
    for n, line in enumerate(FOOTER):
        canvas.drawString(MARGIN, 100 - n * 18, line)
    if (number - 1) % 10 == 0:
        key = f"group-{group}"
        canvas.bookmarkPage(key)
        canvas.addOutlineEntry(f"Grupo {group} · {number:02d}–{number + 9:02d}", key, level=0, closed=True)
    canvas.bookmarkPage(row["id"])
    canvas.addOutlineEntry(f"{number:02d} · {row['nameEs']} · {row['id']}", row["id"], level=1)
    canvas.showPage()


def verify_pdf(plan):
    results = []
    with fitz.open(OUTPUT) as doc:
        assert len(doc) == 80
        toc = doc.get_toc()
        assert len(toc) == 88 and sum(t[0] == 1 for t in toc) == 8 and sum(t[0] == 2 for t in toc) == 80
        for row, page in zip(plan["images"], doc):
            images = page.get_image_info(xrefs=True)
            assert len(images) == 1
            image = images[0]
            assert [image["width"], image["height"]] == [1024, 1024]
            pix = fitz.Pixmap(doc, image["xref"])
            assert pix.n == 3 and not pix.alpha
            assert hashlib.sha256(pix.samples).hexdigest() == row["rgbSha256"]
            interpolation = doc.xref_get_key(image["xref"], "Interpolate")
            assert interpolation in [("null", "null"), ("bool", "false")]
            x, y, width, height = IMAGE_RECT
            box = [x, HEIGHT - y - height, x + width, HEIGHT - y]
            assert max(abs(a - b) for a, b in zip(box, image["bbox"])) < 0.02
            text = page.get_text()
            assert TITLE in text and row["id"] in text and "e2832b5" in text
            for block in page.get_text("dict")["blocks"]:
                if block["type"] != 0:
                    continue
                for line in block["lines"]:
                    for span in line["spans"]:
                        rect = fitz.Rect(span["bbox"])
                        assert span["size"] >= 12 and page.rect.contains(rect)
                        assert (rect & fitz.Rect(image["bbox"])).get_area() < 0.01
            results.append({"number": row["number"], "id": row["id"], "xref": image["xref"], "rgbIdentical": True,
                            "nativeDimensions": [1024, 1024], "bboxPoints": list(image["bbox"]), "interpolate": list(interpolation)})
        used_fonts = sorted({span["font"] for page in doc for block in page.get_text("dict")["blocks"] if block["type"] == 0 for line in block["lines"] for span in line["spans"]})
    font_report = subprocess.run(["pdffonts", str(OUTPUT)], check=True, capture_output=True, text=True).stdout
    return {"status": "PASS technical packaging only", "pages": 80, "imagePlacements": 80, "nativeRgbVerified": 80,
            "bookmarks": 88, "groupBookmarks": 8, "resourceBookmarks": 80, "minimumVectorTextPoints": 12,
            "overprint": 0, "textOutsidePage": 0, "usedFonts": used_fonts, "fontReport": font_report, "images": results}


def render():
    plan = json.loads((HERE / "plan.json").read_text())
    rows, source_projection, name_projection = inputs()
    assert rows == plan["images"]
    assert canonical_sha(source_projection) == plan["sourceProjectionSha256"]
    assert canonical_sha(name_projection) == plan["nameProjectionSha256"]
    geometry_check(rows)
    for item in plan["fontSources"] + plan["comparisonReferencesNotInPdf"]:
        assert sha(ROOT / item["file"]) == item["sha256"]
    authorization, preflight = authorization_guard(plan)
    if OUTPUT.exists():
        raise FileExistsError("Single-export guard: never overwrite or silently regenerate this PDF.")
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    started = now()
    with OUTPUT.open("xb") as stream:
        canvas = Canvas(stream, pagesize=A4, pageCompression=1)
        canvas.setTitle(TITLE)
        canvas.setAuthor("ChatGPT · Sesión 2 · consulta documental")
        canvas.setSubject("80 recursos WebP existentes de e2832b5, no fotografías nuevas. Una imagen completa por página; RGB sin remuestreo. Sin aprobación, no prueba de imprenta.")
        for row in rows:
            draw_page(canvas, row)
        canvas.save()
    assert inputs()[0] == rows
    verification = verify_pdf(plan)
    record = {"startedAt": started, "completedAt": now(), "file": str(OUTPUT), "sha256": sha(OUTPUT),
              "bytes": OUTPUT.stat().st_size, "sourceCommit": COMMIT,
              "matrixSha256AtExport": sha(MATRIX), "namesSha256AtExport": sha(NAMES),
              "sourceProjectionSha256": plan["sourceProjectionSha256"], "nameProjectionSha256": plan["nameProjectionSha256"],
              "planSha256": sha(HERE / "plan.json"), "scriptSha256": sha(Path(__file__)), "guionSha256": sha(HERE / "GUION.md"),
              "fontSources": plan["fontSources"], "comparisonReferencesNotInPdf": plan["comparisonReferencesNotInPdf"],
              "authorization": authorization, "preflight": preflight, "images": rows, "verification": verification,
              "visualInspection": "pending-open-and-zoom", "editorialPackagingReview": "pending", "productPackagingReview": "pending",
              "limits": "Existing resources; no new photographs or approval. PDF is for digital consultation, not print proof, app or device validation, clinical validation or chemical identification. Zoom adds no native detail."}
    file = HERE / "metadata.json"
    file.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"file": str(OUTPUT), "sha256": record["sha256"], "bytes": record["bytes"], "pages": 80, "images": 80,
                      "metadata": str(file), "status": verification["status"]}, ensure_ascii=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prepare", action="store_true", help="Validate originals/names/geometry and write plan only; no PDF or image output")
    args = parser.parse_args()
    prepare() if args.prepare else render()
