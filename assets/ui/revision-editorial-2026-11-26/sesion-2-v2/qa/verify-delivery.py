"""Verify the delivered inventory and local links; this is not editorial approval."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen
import datetime
import hashlib
import json

base = Path(__file__).resolve().parents[1]
manifest = json.loads((base / "manifiesto.json").read_text())
sha = lambda path: hashlib.sha256(path.read_bytes()).hexdigest()
items = manifest["files"] + manifest["references"] + manifest["sources"] + manifest["printProofs"]
for item in items:
    assert sha(base / item["file"]) == item["sha256"], item["file"]
screens = [item for item in manifest["files"] if item["kind"] == "screen"]
photos = [item for item in manifest["files"] if item["kind"] == "photo"]
assert len(screens) == 42 and len(photos) == 27 and len(manifest["printProofs"]) == 6

shown = json.loads((base / "qa/mostradas-en-chat.json").read_text())
active = [item for group in shown["groups"] for item in group["files"]]
assert len(active) == 51 and len({item["file"] for item in active}) == 51
shown_screens = [item for group in shown["groups"] if group["kind"] == "screens" for item in group["files"]]
assert {item["id"] for item in screens} == {item["id"] for item in shown_screens}
for item in active:
    assert sha(base / item["file"]) == item["sha256"], item["file"]
assert all(not group.get("replacementPending") for group in shown["groups"])

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.values = []
    def handle_starttag(self, tag, attributes):
        for key, value in attributes:
            if key in {"href", "src"} and value:
                self.values.append(value)

checked = set()
repo = base.parents[3]
for name in ["galeria.html", "revision.html", "index.html"]:
    parser = Links()
    parser.feed((base / name).read_text())
    for value in parser.values:
        parsed = urlsplit(value)
        if parsed.scheme or not parsed.path or parsed.path.startswith("#"):
            continue
        target = (base / unquote(parsed.path)).resolve()
        assert target.is_file(), (name, value)
        checked.add(target)
for target in sorted(checked):
    relative = target.relative_to(repo).as_posix()
    with urlopen(Request("http://127.0.0.1:8765/" + relative, method="HEAD"), timeout=15) as response:
        assert response.status == 200, relative

result = {"time": datetime.datetime.now(datetime.timezone.utc).isoformat(),
          "status": "PASS consistencia de entrega y enlaces locales",
          "hashedFiles": len(items), "screens": len(screens),
          "photoFiles": len(photos), "printProofs": 6,
          "shownFinalScreens": len(shown_screens), "shownOriginalPhotos": 9,
          "localLinkedFilesCheckedHTTP200": len(checked),
          "scope": "Inventario, SHA, archivos mostrados, sustituciones y enlaces de los tres HTML. No aprobación de Marcos, clínica, app, dispositivo o impresión física."}
(base / "qa/verificacion-final-entrega.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
print(json.dumps(result, ensure_ascii=False, indent=2))
