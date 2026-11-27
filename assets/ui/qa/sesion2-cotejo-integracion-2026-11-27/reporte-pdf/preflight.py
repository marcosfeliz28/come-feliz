"""Return all four complete readings before the single comparative PDF export."""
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
    record = {
        "id": "cotejo-integracion-suplementos-pdf-29",
        "time": datetime.now(timezone.utc).isoformat(),
        "specificBrief": "Una exportación PDF A4 de 29 pares y 58 originales; escala común de 0,65 pt/px CSS, DPR 2×/1× declarado, sin recorte ni PNG nuevo. Sin dictámenes y sin prueba de imprenta o teléfono. Guion autorizado por root; no modificar aprobados ni app.",
        "readBeforeProduction": [
            {"file": str(p.relative_to(ROOT)), "sha256": sha(p), "characters": len(text)}
            for p, text in texts
        ],
        "planSha256": sha(plan),
        "scriptSha256": sha(HERE / "render-cotejo.py"),
        "guionSha256": sha(HERE / "GUION.md"),
        "method": "Los cuatro textos completos se devuelven al diseñador en llamada separada antes de producir el PDF único; no se atribuye lectura al mero registro.",
    }
    folder = HERE / "preflight"
    folder.mkdir(exist_ok=True)
    name = record["time"].replace(":", "-") + ".json"
    target = folder / name
    target.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    (folder / "latest.json").write_text(json.dumps({"file": str(target.relative_to(HERE)), "sha256": sha(target)}, indent=2) + "\n")
    for path, text in texts:
        print(f"LECTURA COMPLETA: {path.relative_to(ROOT)}\n{text}\n")
    print("FICHA ESPECÍFICA:", record["specificBrief"])
    print("REGISTRO:", json.dumps({"file": str(target), "sha256": sha(target)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
