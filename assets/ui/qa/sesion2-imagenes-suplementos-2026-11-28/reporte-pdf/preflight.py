"""Return four complete readings before the one authorized 80-resource PDF export."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib
import json

HERE = Path(__file__).resolve().parent
ROOT = next(p for p in HERE.parents if (p / ".git").exists())
FILES = [
    ROOT / ".agents/skills/come-feliz-editorial/SKILL.md",
    HERE / "PROMPT-POR-PIEZA.md",
    ROOT / "assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md",
    ROOT / "assets/ui/PROMPT_EDITORIAL_MAESTRO.md",
]


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    texts = [(p, p.read_text()) for p in FILES]
    plan = HERE / "plan.json"
    authorization = HERE / "autorizacion-exportacion.json"
    assert authorization.exists(), "Wait for root confirmation of plan, names and prior reviews."
    record = {
        "id": "Revision-80-recursos-suplementos-pdf",
        "time": datetime.now(timezone.utc).isoformat(),
        "specificBrief": "Una exportación A4 digital con 80 WebP originales, una imagen completa por página y ocho grupos de diez. Encabezado Sin aprobación, RGB nativo sin remuestreo ni Interpolate true, etiquetas vectoriales externas. Nombres literales, fuente e2832b5. No fotografías nuevas ni prueba de imprenta.",
        "readBeforeProduction": [{"file": str(p.relative_to(ROOT)), "sha256": sha(p), "characters": len(text)} for p, text in texts],
        "planSha256": sha(plan), "scriptSha256": sha(HERE / "render-80.py"),
        "guionSha256": sha(HERE / "GUION.md"), "authorizationSha256": sha(authorization),
        "method": "Cuatro textos completos devueltos al diseñador en llamada separada antes de exportar; el registro no sustituye leer la salida completa.",
    }
    folder = HERE / "preflight"
    folder.mkdir(exist_ok=True)
    file = folder / (record["time"].replace(":", "-") + ".json")
    file.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    (folder / "latest.json").write_text(json.dumps({"file": str(file.relative_to(HERE)), "sha256": sha(file)}, indent=2) + "\n")
    for path, text in texts:
        print(f"LECTURA COMPLETA: {path.relative_to(ROOT)}\n{text}\n")
    print("FICHA ESPECÍFICA:", record["specificBrief"])
    print("REGISTRO:", json.dumps({"file": str(file), "sha256": sha(file)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
