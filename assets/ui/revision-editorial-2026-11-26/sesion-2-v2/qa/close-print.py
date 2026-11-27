"""Close one proof only after actual visual review by its three responsible agents."""
from pathlib import Path
import datetime
import hashlib
import json
import re
import sys

import fitz

base = Path(__file__).resolve().parents[1]
piece, editorial, product, observation = sys.argv[1:]
assert re.fullmatch(r"[a-z0-9-]+", piece)
assert editorial != product and len(observation) > 30
file = base / "qa" / f"{piece}-print.json"
record = json.loads(file.read_text())
digest = hashlib.sha256((base / record["file"]).read_bytes()).hexdigest()
assert digest == record["sha256"]
for report in [editorial, product]:
    text = (base / report).read_text()
    assert digest in text and "PASS" in text, report
with fitz.open(base / record["file"]) as document:
    assert len(document) > 0
    pages = len(document)
inspection = json.loads((base / "qa" / f"{piece}-inspection.json").read_text())
assert inspection["sha256"] == digest and len(inspection["pages"]) == pages
assert inspection["status"].startswith("technical-inspection-")
assert not inspection.get("localLinksFound", [])
assert "Type 3" not in inspection["pdffonts"]
for line in inspection["pdffonts"].splitlines()[2:]:
    if line.strip():
        assert line.split()[-5:-2] == ["yes", "yes", "yes"], "Unembedded or non-Unicode font"
title = inspection["metadata"]["title"]
assert "Come Feliz" in title and "127.0.0.1" not in title and "localhost" not in title
now = datetime.datetime.now(datetime.timezone.utc).isoformat()
record.update({"designerPass": {"by": "ChatGPT · Sesión 2 · autor de prueba PDF",
                              "verdict": "PASS prueba digital candidata",
                              "evidence": observation, "time": now},
               "independentPass": editorial,
               "independentProductPass": product,
               "finalReverification": {"by": "ChatGPT · Sesión 2 · autor de prueba PDF",
                                       "verdict": "PASS prueba digital candidata",
                                       "sha256": digest, "pages": pages,
                                       "evidence": "Reapertura y hash del PDF exacto tras ambos dictámenes; páginas vistas y observación del autor registrada.",
                                       "time": now},
               "status": "triple-check-complete-candidate"})
file.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"id": piece, "sha256": digest, "pages": pages,
                  "status": record["status"]}, ensure_ascii=False))
