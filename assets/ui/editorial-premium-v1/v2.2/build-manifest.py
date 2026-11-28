"""Record exact Pecho list media and catalog reference bytes."""
from pathlib import Path
from PIL import Image
import hashlib
import json

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
ROWS = [
    ("flexion-en-el-piso", "Flexión en el piso", "Push-up", "ninguno"),
    ("flexion-inclinada", "Flexión inclinada", "Incline push-up", "ninguno"),
    ("press-de-pecho-en-el-piso", "Press de pecho en el piso", "Dumbbell floor press", "mancuerna"),
    ("press-de-pecho-en-maquina", "Press de pecho en máquina", "Machine chest press", "maquina"),
    ("press-plano-con-barra", "Press plano con barra", "Barbell bench press", "barra"),
    ("apertura-en-maquina", "Apertura de pecho en máquina", "Machine chest fly", "maquina"),
]


def info(path: Path) -> dict:
    data = path.read_bytes()
    return {"path": path.relative_to(ROOT).as_posix(), "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}


items = []
for id_, es, en, gear in ROWS:
    png = HERE / "media" / f"{id_}.png"
    webp = HERE / "media" / f"{id_}.webp"
    ref = ROOT / "assets" / "own-exercises" / "thumbs" / f"{id_}-final.webp"
    assert png.is_file() and webp.is_file() and ref.is_file(), id_
    with Image.open(png) as image:
        size = list(image.size)
    item = {"id": id_, "name": {"es": es, "en": en}, "equipment": gear,
            "catalog": "src/data/own-exercises.json", "existing_exact_still_checked": info(ref),
            "hd_original": {**info(png), "pixels": size}, "mobile_webp": info(webp),
            "reuse_approved_photo": id_ == "flexion-en-el-piso"}
    if id_ == "flexion-en-el-piso":
        approved = ROOT / "assets/ui/revision-editorial-2026-11-26/aprobados/18-flexion-hero.png"
        assert info(approved)["sha256"] == item["hd_original"]["sha256"]
        item["approved_source_exact"] = info(approved)
    items.append(item)

manifest = {"version": "Entrenar V2.2", "scope": "Pectorales exercise list candidate only",
            "status": "candidate for Marcos review; no coach, app or phone proof",
            "generation": "Five new photos via built-in ChatGPT Image and one exact approved photo reused; textual prompts, existing schematic stills compared afterward",
            "items": items}
(HERE / "manifest-v2_2.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("records", len(items), "mobile bytes", sum(x["mobile_webp"]["bytes"] for x in items))
