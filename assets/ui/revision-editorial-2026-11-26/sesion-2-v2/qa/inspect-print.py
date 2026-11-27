"""Inspect one existing PDF. Preview PNGs are temporary QA, never production art."""
from pathlib import Path
import datetime
import hashlib
import json
import re
import subprocess
import sys

import fitz

base = Path(__file__).resolve().parents[1]
piece = sys.argv[1]
assert re.fullmatch(r"[a-z0-9-]+", piece)
pdf = base / "print" / f"{piece}.pdf"
report = json.loads((base / "qa" / f"{piece}-print.json").read_text())
assert hashlib.sha256(pdf.read_bytes()).hexdigest() == report["sha256"]

def run(command):
    return subprocess.check_output(command + [str(pdf)], text=True)

info = run(["pdfinfo"])
fonts = run(["pdffonts"])
images = run(["pdfimages", "-list"])
document = fitz.open(pdf)
preview_dir = Path("/workspace/pdf-preview") / piece
preview_dir.mkdir(parents=True, exist_ok=True)
pages = []
for number, page in enumerate(document, 1):
    preview = preview_dir / f"page-{number}.png"
    page.get_pixmap(matrix=fitz.Matrix(1.3, 1.3), alpha=False).save(preview)
    spans = [span for block in page.get_text("dict")["blocks"] if "lines" in block
             for line in block["lines"] for span in line["spans"]]
    pages.append({"page": number, "sizePoints": list(page.rect)[2:],
                  "text": page.get_text(), "preview": str(preview),
                  "links": [link.get("uri", "") for link in page.get_links()],
                  "textSpans": len(spans),
                  "fonts": sorted({span["font"] for span in spans}),
                  "textOutsidePage": [span["text"] for span in spans
                                      if not page.rect.contains(fitz.Rect(span["bbox"]))]})
inside = all(not page["textOutsidePage"] for page in pages)
local_links = [link for page in pages for link in page["links"]
               if "127.0.0.1" in link or "localhost" in link]
a4 = all(abs(page["sizePoints"][0] - 595.28) < 2 and
         abs(page["sizePoints"][1] - 841.89) < 2 for page in pages)
result = {"id": piece, "time": datetime.datetime.now(datetime.timezone.utc).isoformat(),
          "sha256": report["sha256"], "pdfinfo": info, "pdffonts": fonts,
          "pdfimages": images, "pages": pages, "metadata": document.metadata,
          "localLinksFound": local_links,
          "status": "technical-inspection-awaiting-visual-editorial-and-product" if inside and a4 and not local_links else "REVISAR límites, formato o enlaces locales"}
(base / "qa" / f"{piece}-inspection.json").write_text(
    json.dumps(result, ensure_ascii=False, indent=2) + "\n")
assert inside, "Text outside page; failed inspection was saved"
assert a4, "Not A4; failed inspection was saved"
assert not local_links, "Local PDF links; failed inspection was saved"
print(json.dumps({"id": piece, "sha256": result["sha256"],
                  "pages": len(pages), "previews": [page["preview"] for page in pages],
                  "pdffonts": fonts, "pdfimages": images}, ensure_ascii=False, indent=2))
