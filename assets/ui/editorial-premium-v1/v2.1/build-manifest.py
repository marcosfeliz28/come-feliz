"""Record exact catalog IDs and hashes for the V2.1 image candidates."""
from pathlib import Path
import hashlib
import json

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
ROWS = [
    ("superman", "Superman", "Superman", "ninguno", "assets/come-feliz/exercises/posters/06-superman-marcos.jpg", "src/data/exercises.json"),
    ("remo-a-una-mano", "Remo a una mano con mancuerna", "One-arm dumbbell row", "mancuerna", "assets/own-exercises/thumbs/remo-a-una-mano-final.webp", "src/data/own-exercises.json"),
    ("remo-inclinado-con-mancuernas", "Remo inclinado con mancuernas", "Bent-over dumbbell row", "mancuerna", "assets/own-exercises/thumbs/remo-inclinado-con-mancuernas-final.webp", "src/data/own-exercises.json"),
    ("levantamiento-en-w", "Levantamiento de brazos en W", "Prone W raise", "ninguno", "assets/own-exercises/thumbs/levantamiento-en-w-final.webp", "src/data/own-exercises.json"),
    ("jalon-al-pecho-en-maquina", "Jalón al pecho en máquina", "Machine lat pulldown", "maquina", "assets/own-exercises/thumbs/jalon-al-pecho-en-maquina-final.webp", "src/data/own-exercises.json"),
    ("remo-en-maquina-con-apoyo", "Remo en máquina con apoyo", "Chest-supported machine row", "maquina", "assets/own-exercises/thumbs/remo-en-maquina-con-apoyo-final.webp", "src/data/own-exercises.json"),
    ("remo-con-barra", "Remo con barra", "Barbell bent-over row", "barra", "assets/own-exercises/thumbs/remo-con-barra-final.webp", "src/data/own-exercises.json"),
    ("dominada-asistida", "Dominada asistida en máquina", "Machine-assisted pull-up", "maquina", "assets/own-exercises/thumbs/dominada-asistida-final.webp", "src/data/own-exercises.json"),
]


def info(path: Path) -> dict:
    data = path.read_bytes()
    return {"path": path.relative_to(ROOT).as_posix(), "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}


items = []
for id_, es, en, gear, reference, catalog in ROWS:
    png = HERE / "media" / f"{id_}.png"
    webp = HERE / "media" / f"{id_}.webp"
    ref = ROOT / reference
    assert png.is_file() and webp.is_file() and ref.is_file(), id_
    items.append({
        "id": id_, "name": {"es": es, "en": en}, "equipment": gear,
        "catalog": catalog,
        "existing_exact_reference_checked_after_generation": info(ref),
        "new_hd_original_candidate": info(png),
        "new_mobile_webp_candidate": info(webp),
    })

manifest = {
    "version": "Entrenar V2.1", "scope": "Espalda exercise list only",
    "status": "visual candidates; not a coach technique approval or native/app proof",
    "generation": "ChatGPT Image built-in, text prompts, 8 distinct images; exact references compared afterward, not passed to generator",
    "items": items,
}
(HERE / "manifest-v2_1.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("records", len(items), "mobile bytes", sum(x["new_mobile_webp_candidate"]["bytes"] for x in items))
