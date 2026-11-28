"""Return all four complete readings for the authorized five-food consultation PDF."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib
import json

HERE = Path(__file__).resolve().parent
ROOT = next(p for p in HERE.parents if (p / ".git").exists())
FILES = [ROOT / ".agents/skills/come-feliz-editorial/SKILL.md", HERE / "PROMPT-POR-PIEZA.md",
         ROOT / "assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md", ROOT / "assets/ui/PROMPT_EDITORIAL_MAESTRO.md"]


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    authorization = HERE / "autorizacion-exportacion.json"
    assert authorization.exists(), "Wait for PDF80 closure and root authorization record."
    auth = json.loads(authorization.read_text())
    closure = ROOT / auth["pdf80Prerequisite"]["file"]
    assert sha(closure) == auth["pdf80Prerequisite"]["sha256"]
    texts = [(p, p.read_text()) for p in FILES]
    record = {"id": "Propuestas-reutilizacion-alimentaria-pdf-5", "time": datetime.now(timezone.utc).isoformat(),
              "specificBrief": "Cinco originales alimentarios existentes, no extractos ni fotos nuevas; títulos y notas exactas de root, procedencia individual sin falsa foto de cámara, Sin aprobación. RGB nativo y una exportación después del cierre PDF80.",
              "readBeforeProduction": [{"file": str(p.relative_to(ROOT)), "sha256": sha(p), "characters": len(text)} for p, text in texts],
              "planSha256": sha(HERE / "plan.json"), "guionSha256": sha(HERE / "GUION.md"),
              "scriptSha256": sha(HERE / "render-5.py"), "authorizationSha256": sha(authorization),
              "method": "Cuatro documentos completos devueltos al diseñador en llamada separada antes de exportar; el mero registro no acredita lectura."}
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
