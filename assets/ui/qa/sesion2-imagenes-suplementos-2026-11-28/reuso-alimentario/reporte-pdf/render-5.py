"""One digital PDF of five unchanged food-resource proposals after PDF80 closes."""
from pathlib import Path
from datetime import datetime, timezone
import argparse
import hashlib
import json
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
MATRIX = HERE.parent / "matriz-5.json"
OUTPUT = Path("/workspace/entrega-visual-come-feliz/Propuestas-reutilizacion-alimentaria.pdf")
COMMIT = "e2832b5d855a60692af14e2f948c78b3bc53d36d"
WIDTH, HEIGHT = A4
MARGIN = 36.0
IMAGE_RECT = [(WIDTH - 512) / 2, HEIGHT - 170 - 512, 512.0, 512.0]
TITLE = "Propuestas de reutilización · Sin aprobación"
COPY = {
    "honey": ("Miel", "Alimento"),
    "carrot": ("Zanahoria", "Materia prima: no representa el extracto de raíz"),
    "coconut-water": ("Agua de coco", "Revisar set y origen: no representa el coco joven"),
    "papaya": ("Lechosa/papaya madura", "Fruta madura, no extracto ni hoja"),
    "grape": ("Uvas", "Fruta, no extracto de semilla"),
}
FONTS = {"Plex": ROOT / "assets/fonts/IBMPlexSans-Variable.ttf", "Serif": ROOT / "assets/fonts/SourceSerif4-Variable.ttf"}
FOOTER = ["Recurso existente; imagen completa, RGB sin remuestreo.",
          "Consulta digital; el zoom no añade detalle. No es prueba de imprenta."]


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def canonical_sha(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def now():
    return datetime.now(timezone.utc).isoformat()


def inputs():
    matrix = json.loads(MATRIX.read_text())
    assert matrix["sourceCommit"] == COMMIT
    assert [x["supplementId"] for x in matrix["images"]] == list(COPY)
    rows = []
    for entry in matrix["images"]:
        asset = entry["asset"]
        file = Path(entry["localPath"])
        assert sha(file) == asset["sha256"] and file.stat().st_size == asset["bytes"]
        with Image.open(file) as image:
            image.load()
            assert image.format == "WEBP" and image.mode == "RGB" and image.size == (1024, 1024)
            rgb = hashlib.sha256(image.tobytes()).hexdigest()
            assert rgb == asset["decodedPixelSha256RGB"]
        title, note = COPY[entry["supplementId"]]
        documented = entry["photorealisticOriginDocumented"]
        assert documented is (entry["supplementId"] == "coconut-water")
        assert entry["originalMasterFileRecovered"] is False
        if documented:
            docs = entry["documentaryRecords"]
            assert len(docs) == 1 and docs[0]["record"]["variants"]["webp"]["sha256"] == asset["sha256"]
            assert docs[0]["document"] == "docs/fotos-comida/tanda-04-manifest.json"
        rows.append({"number": entry["number"], "foodId": entry["foodId"], "title": title, "note": note,
                     "localPath": str(file), "gitPath": asset["path"], "gitBlob": asset["gitBlob"],
                     "sha256": asset["sha256"], "bytes": asset["bytes"], "rgbSha256": rgb,
                     "dimensions": [1024, 1024], "displayRectPoints": IMAGE_RECT,
                     "originDocumented": documented, "masterRecovered": False,
                     "originLabel": "Origen registrado: generación; maestro no recuperado" if documented else "Origen de generación no verificado",
                     "documentaryRecords": entry["documentaryRecords"]})
    return rows


def geometry_check(rows):
    for name, path in FONTS.items():
        pdfmetrics.registerFont(TTFont(name, str(path)))
    available = WIDTH - 2 * MARGIN
    assert pdfmetrics.stringWidth(TITLE, "Serif", 17) <= available
    for row in rows:
        assert pdfmetrics.stringWidth(row["title"], "Plex", 22) <= available
        for line in [row["note"], row["originLabel"], "ID alimentario · " + row["foodId"] + " · Git e2832b5"] + FOOTER:
            assert pdfmetrics.stringWidth(line, "Plex", 12) <= available


def prepare():
    rows = inputs()
    geometry_check(rows)
    plan = {"preparedAt": now(), "status": "prepared-no-export", "output": str(OUTPUT), "sourceCommit": COMMIT,
            "pages": 5, "imagePlacements": 5, "pageSizePoints": list(A4), "imageRectPoints": IMAGE_RECT,
            "caption": TITLE, "minimumVectorTextPoints": 12, "pdfEffectivePixelsPerInch": 144,
            "matrixSha256AtPreparation": sha(MATRIX), "stableProjectionSha256": canonical_sha(rows),
            "fontSources": [{"file": str(p.relative_to(ROOT)), "sha256": sha(p)} for p in FONTS.values()],
            "scriptSha256": sha(Path(__file__)), "guionSha256": sha(HERE / "GUION.md"), "images": rows,
            "limits": "Existing food resources only, no new images, extract depiction, camera-origin claim, approval, app mapping change or print proof."}
    path = HERE / "plan.json"
    if path.exists():
        raise FileExistsError("Preserve the preparation plan before coordinating a change.")
    path.write_text(json.dumps(plan, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"plan": str(path), "sha256": sha(path), "status": plan["status"], "rgbVerified": 5}, ensure_ascii=False))


def guard(plan):
    file = HERE / "autorizacion-exportacion.json"
    auth = json.loads(file.read_text())
    assert auth["authority"] == "/root" and auth["allowExport"] is True
    assert auth["planSha256"] == sha(HERE / "plan.json") and auth["guionSha256"] == plan["guionSha256"]
    dependency = auth["pdf80Prerequisite"]
    path = ROOT / dependency["file"]
    assert sha(path) == dependency["sha256"]
    closure = json.loads(path.read_text())
    assert closure["verdict"].startswith("PASS") and len(closure["independentReports"]) == 2
    assert all(r["verdict"] == "PASS" for r in closure["independentReports"])
    assert sha(Path(closure["pdf"]["file"])) == closure["pdf"]["sha256"]
    for report in auth["originalReviewReports"]:
        assert sha(ROOT / report["file"]) == report["sha256"] and report["originalsReviewed"] == 5
    pointer = json.loads((HERE / "preflight/latest.json").read_text())
    path = HERE / pointer["file"]
    assert sha(path) == pointer["sha256"]
    preflight = json.loads(path.read_text())
    assert len(preflight["readBeforeProduction"]) == 4
    for row in preflight["readBeforeProduction"]:
        assert sha(ROOT / row["file"]) == row["sha256"]
    assert preflight["planSha256"] == sha(HERE / "plan.json")
    assert preflight["scriptSha256"] == sha(Path(__file__)) == plan["scriptSha256"]
    assert preflight["guionSha256"] == sha(HERE / "GUION.md") == plan["guionSha256"]
    assert preflight["authorizationSha256"] == sha(file)
    return auth, {"file": str(path.relative_to(ROOT)), "sha256": sha(path), "record": preflight}


def draw_page(canvas, row):
    canvas.setFillColor(HexColor("#183E33"))
    canvas.setFont("Plex", 12)
    canvas.drawString(MARGIN, HEIGHT - 32, "COME FELIZ · OPCIONES ALIMENTARIAS")
    canvas.drawRightString(WIDTH - MARGIN, HEIGHT - 32, f"{row['number']:02d}/05")
    canvas.setFont("Serif", 17)
    canvas.drawString(MARGIN, HEIGHT - 58, TITLE)
    canvas.setFont("Plex", 22)
    canvas.drawString(MARGIN, HEIGHT - 94, row["title"])
    canvas.setFont("Plex", 12)
    canvas.drawString(MARGIN, HEIGHT - 116, row["note"])
    canvas.drawString(MARGIN, HEIGHT - 134, row["originLabel"])
    canvas.drawString(MARGIN, HEIGHT - 152, "ID alimentario · " + row["foodId"] + " · Git e2832b5")
    x, y, width, height = IMAGE_RECT
    with Image.open(row["localPath"]) as image:
        canvas.drawImage(ImageReader(image), x, y, width, height, preserveAspectRatio=True)
    canvas.drawString(MARGIN, y - 18, "SHA256 · " + row["sha256"][:20] + "…")
    canvas.setLineWidth(0.5)
    canvas.setStrokeColor(HexColor("#CFC5B7"))
    canvas.line(MARGIN, 119, WIDTH - MARGIN, 119)
    canvas.setFillColor(HexColor("#485B52"))
    for n, line in enumerate(FOOTER):
        canvas.drawString(MARGIN, 100 - 18 * n, line)
    canvas.bookmarkPage(row["foodId"])
    canvas.addOutlineEntry(f"{row['number']:02d} · {row['title']}", row["foodId"], level=0)
    canvas.showPage()


def verify(plan):
    results = []
    with fitz.open(OUTPUT) as doc:
        assert len(doc) == len(doc.get_toc()) == 5
        for row, page in zip(plan["images"], doc):
            images = page.get_image_info(xrefs=True)
            assert len(images) == 1
            image = images[0]
            assert [image["width"], image["height"]] == [1024, 1024]
            pix = fitz.Pixmap(doc, image["xref"])
            assert pix.n == 3 and hashlib.sha256(pix.samples).hexdigest() == row["rgbSha256"]
            assert doc.xref_get_key(image["xref"], "Interpolate") in [("null", "null"), ("bool", "false")]
            x, y, width, height = IMAGE_RECT
            assert max(abs(a - b) for a, b in zip(image["bbox"], [x, HEIGHT - y - height, x + width, HEIGHT - y])) < 0.02
            text = " ".join(page.get_text().split())
            assert all(t in text for t in [TITLE, row["title"], row["note"], row["originLabel"], row["foodId"]])
            for block in page.get_text("dict")["blocks"]:
                if block["type"] != 0:
                    continue
                for line in block["lines"]:
                    for span in line["spans"]:
                        rect = fitz.Rect(span["bbox"])
                        assert span["size"] >= 12 and page.rect.contains(rect)
                        assert (rect & fitz.Rect(image["bbox"])).get_area() < 0.01
            results.append({"number": row["number"], "foodId": row["foodId"], "xref": image["xref"],
                            "nativeRgbIdentical": True, "bboxPoints": list(image["bbox"]), "literalNotesVerified": True})
    fonts = subprocess.run(["pdffonts", str(OUTPUT)], check=True, capture_output=True, text=True).stdout
    return {"status": "PASS technical packaging only", "pages": 5, "imagePlacements": 5, "nativeRgbVerified": 5,
            "literalNamesNotesOrigins": 5, "minimumVectorTextPoints": 12, "overprint": 0, "textOutsidePage": 0,
            "fontReport": fonts, "images": results}


def render():
    plan = json.loads((HERE / "plan.json").read_text())
    rows = inputs()
    assert rows == plan["images"] and canonical_sha(rows) == plan["stableProjectionSha256"]
    geometry_check(rows)
    for row in plan["fontSources"]:
        assert sha(ROOT / row["file"]) == row["sha256"]
    auth, preflight = guard(plan)
    if OUTPUT.exists():
        raise FileExistsError("Single export only: refuse overwriting this PDF.")
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    started = now()
    with OUTPUT.open("xb") as stream:
        canvas = Canvas(stream, pagesize=A4, pageCompression=1)
        canvas.setTitle(TITLE)
        canvas.setAuthor("ChatGPT · Sesión 2 · propuestas de recursos existentes")
        canvas.setSubject("Cinco propuestas alimentarias existentes, con condiciones y procedencia individual. Sin aprobación para este uso; no extractos ni fotografías nuevas. Consulta digital, no prueba de imprenta.")
        for row in rows:
            draw_page(canvas, row)
        canvas.save()
    assert inputs() == rows
    report = verify(plan)
    record = {"startedAt": started, "completedAt": now(), "file": str(OUTPUT), "sha256": sha(OUTPUT), "bytes": OUTPUT.stat().st_size,
              "sourceCommit": COMMIT, "matrixSha256AtExport": sha(MATRIX), "stableProjectionSha256": plan["stableProjectionSha256"],
              "planSha256": sha(HERE / "plan.json"), "scriptSha256": sha(Path(__file__)), "guionSha256": sha(HERE / "GUION.md"),
              "fontSources": plan["fontSources"], "authorization": auth, "preflight": preflight, "images": rows, "verification": report,
              "visualInspection": "pending-open-and-zoom", "editorialPackagingReview": "pending", "productPackagingReview": "pending",
              "limits": "Food or raw-material proposals, no extract identity or new images, no approval for supplement use. Individual provenance differs; no camera-origin claim. Digital consultation, not print proof."}
    file = HERE / "metadata.json"
    file.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"file": str(OUTPUT), "sha256": record["sha256"], "bytes": record["bytes"], "pages": 5, "images": 5,
                      "metadata": str(file), "status": report["status"]}, ensure_ascii=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prepare", action="store_true", help="Prepare validated plan only, without PDF or image export")
    args = parser.parse_args()
    prepare() if args.prepare else render()
