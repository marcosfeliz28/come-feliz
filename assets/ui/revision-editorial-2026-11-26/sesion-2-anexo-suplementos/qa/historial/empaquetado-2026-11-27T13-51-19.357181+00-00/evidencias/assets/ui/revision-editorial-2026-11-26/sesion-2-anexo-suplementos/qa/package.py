"""Package 20 closed PNGs with preserved F3/F4 source cohorts after root's final documents.

Does not render, close, approve, edit UI/V2, or contact external services.
Dependencies remain repository-relative; this is not a standalone site bundle.
"""
from datetime import datetime, timezone
import argparse
import hashlib
import html
import importlib.util
import json
import os
from pathlib import Path
import shutil

BASE = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("annex_delivery_checks", BASE / "qa/verify-delivery.py")
checks = importlib.util.module_from_spec(spec)
spec.loader.exec_module(checks)

NAMES = {
    "vitamin-d": ("Vitamina D", "Vitamin D"),
    "whey-protein": ("Proteína de suero de leche (whey)", "Whey protein"),
    "shatavari": ("Shatavari (raíz)", "Shatavari (root)"),
    "b-complex": ("Complejo B", "B-complex"),
    "phytoceramides": ("Fitoceramidas", "Phytoceramides"),
}


def label(record):
    s = record["spec"]
    en = s["lang"] == "en"
    position = {None: ("cabecera", "top"), "#amount": ("cantidad", "amount"),
                "#evidence": ("evidencia; sin bloque de cantidad", "evidence; no amount block"),
                "#cautions": ("precauciones", "cautions")}[s.get("scrollSelector")][en]
    theme = ("claro / light" if s["theme"] == "light" else "oscuro / dark")
    return f'{NAMES[s["page"]][en]} · {s["lang"].upper()} · {theme} · {s["width"]} × {s["height"]} CSS px · {position}'


def gallery(records, group_size):
    esc = html.escape
    groups = []
    for offset in range(0, len(records), group_size):
        cards = []
        for r in records[offset:offset + group_size]:
            text = label(r)
            a, b = r["independentPass"]["report"], r["independentProductPass"]["report"]
            cards.append(f'<article data-id="{esc(r["id"])}" data-lang="{r["spec"]["lang"]}" '
                         f'data-theme="{r["spec"]["theme"]}" data-width="{r["spec"]["width"]}" '
                         f'data-source-cohort="{r["sourceCohort"]}" '
                         f'data-scroll="{esc(r["spec"].get("scrollSelector") or "top")}"><a class="picture" href="{esc(r["file"])}">'
                         f'<img loading="lazy" src="{esc(r["file"])}" width="{r["dimensions"][0]}" '
                         f'height="{r["dimensions"][1]}" alt="{esc(text)}"></a><h3>{esc(text)}</h3>'
                         f'<p>{esc(r["id"])} · {esc(r["sourceCohort"])}</p><a href="{esc(r["file"])}">PNG original · HD</a> · '
                         f'<a href="{esc(a)}">A · Editorial</a> · <a href="{esc(b)}">B · Producto</a> · '
                         f'<a href="{esc(r["renderReport"])}">Metadatos</a>'
                         f'<details><summary>SHA-256</summary><code>{r["sha256"]}</code></details></article>')
        end = min(offset + group_size, len(records))
        groups.append(f'<section id="grupo-{offset // group_size + 1}"><h2>Grupo {offset // group_size + 1} · '
                      f'{offset + 1}–{end}</h2><div class="grid">' + "".join(cards) + '</div></section>')
    return '''<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Come Feliz · anexo candidato de Suplementos · 20 PNG</title><style>
@font-face{font-family:Plex;src:url('../../../fonts/IBMPlexSans-Variable.ttf')}
@font-face{font-family:Source;src:url('../../../fonts/SourceSerif4-Variable.ttf')}
*{box-sizing:border-box}body{margin:0;background:#f7f5f1;color:#183e33;font:16px/1.5 Plex,Arial,sans-serif}
main{max-width:1440px;margin:auto;padding:28px 20px}h1,h2,h3{font-family:Source,Georgia,serif;line-height:1.2}
h1{font-size:36px}h2{font-size:28px;margin-top:44px}h3{font-size:21px}a{color:inherit;min-height:48px;display:inline-flex;align-items:center;text-underline-offset:4px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:30px 22px}
article{min-width:0;border-top:1px solid #827564;padding-top:16px}.picture{display:block;max-width:390px;margin:auto}
img{display:block;width:100%;height:auto;border-radius:12px}code{font-size:16px;overflow-wrap:anywhere}
summary{min-height:48px;display:flex;align-items:center;cursor:pointer}a:focus-visible,summary:focus-visible{outline:3px solid #b74426;outline-offset:3px}
nav{display:flex;flex-wrap:wrap;gap:20px}.notice{padding-left:15px;border-left:3px solid #b74426;max-width:1000px}</style>
<main><h1>Suplementos · anexo candidato</h1><p class="notice">20 vistas para revisión de Marcos; cinco fichas nuevas y siete modeladas en un índice de 512 entradas. Las otras 505 son referencias estáticas. Las capturas desplazadas muestran un tramo del contenido, disponible completo por scroll. Marcos confirmó que un nutricionista revisa el contenido; ese profesional es distinto de Marcos, quien sigue siendo coach. Esta comprobación editorial no certifica credenciales no declaradas, validación clínica, activación de servicio, aprobación visual o prueba en teléfono. No se crearon fotos nuevas.</p>
<nav><a href="revision.html">Visor de revisión</a><a href="index.html">Catálogo editable</a><a href="ENTREGA.md">Entrega y límites</a><a href="manifiesto.json">Manifiesto</a><a href="SHA256SUMS.txt">SHA-256</a><a href="qa/qa-web-independiente.md">QA web</a><a href="qa/alcance-y-fuentes.md">Procedencia y fuentes</a></nav>
''' + "".join(groups) + '</main></html>\n'


def atomic_write(path, contents):
    temporary = path.with_name(path.name + ".tmp")
    temporary.write_text(contents, encoding="utf-8")
    os.replace(temporary, path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--requirements", action="store_true", help="Describe root's required final inputs; no package writes")
    parser.add_argument("--group-size", type=int, choices=(5, 10), default=5)
    args = parser.parse_args()
    if args.requirements:
        print(json.dumps(checks.requirements(), ensure_ascii=False, indent=2))
        return
    # Every gate is checked before creating output or overwriting the draft gallery.
    manifest = checks.collect_delivery()
    stamp = datetime.now(timezone.utc).isoformat()
    temporary = BASE / (".evidencias-tmp-" + str(os.getpid()))
    checks.need(not temporary.exists(), f"Temporary output already exists: {temporary}")
    temporary.mkdir()
    try:
        snapshots = []
        origins = {x["file"]: x for x in manifest["qaEvidence"] + manifest["readingDocuments"]}
        for origin, entry in sorted(origins.items()):
            source = checks.confined(BASE / origin)
            # Repository-relative layout avoids collisions between reading documents.
            relative = source.relative_to(checks.REPO)
            target = temporary / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)
            checks.need(checks.digest(target) == entry["sha256"], f"Evidence copy differs: {origin}")
            snapshots.append({"file": "evidencias/" + relative.as_posix(), "origin": origin,
                              "sha256": entry["sha256"], "bytes": entry["bytes"]})
        for entry in manifest["inputs"]:
            checks.need(checks.digest(checks.confined(BASE / entry["file"])) == entry["sha256"],
                        f'Input changed during packaging: {entry["file"]}')
        page = gallery(manifest["files"], args.group_size)
        # Preserve drafts/prior packages automatically; no silent replacement.
        old = [BASE / name for name in ("galeria.html", "manifiesto.json", "SHA256SUMS.txt", "evidencias") if (BASE / name).exists()]
        if old:
            archive = BASE / "qa/historial" / ("empaquetado-" + stamp.replace(":", "-"))
            archive.mkdir(parents=True, exist_ok=False)
            for path in old:
                if path.is_dir():
                    shutil.copytree(path, archive / path.name)
                else:
                    shutil.copyfile(path, archive / path.name)
        existing = BASE / "evidencias"
        if existing.exists():
            shutil.rmtree(existing)
        os.replace(temporary, existing)
        atomic_write(BASE / "galeria.html", page)
        manifest.update({"time": stamp, "groupSize": args.group_size, "snapshots": snapshots,
                         "gallery": checks.item(BASE / "galeria.html", "gallery")})
        atomic_write(BASE / "manifiesto.json", json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
        entries = {x["file"]: x["sha256"] for x in manifest["inputs"] + snapshots + [manifest["gallery"]]}
        entries["manifiesto.json"] = checks.digest(BASE / "manifiesto.json")
        atomic_write(BASE / "SHA256SUMS.txt", "".join(f"{sha}  {file}\n" for file, sha in sorted(entries.items())))
        print(json.dumps({"status": "packaged candidates, not owner-approved", "screens": 20,
                          "groupSize": args.group_size, "references": 12, "logicalSourceInputsPerImage": 11,
                          "sourceCohorts": {"RFROZEN3": 16, "RFROZEN4": 4}, "licenses": 2,
                          "readingDocuments": 5, "readingTypesPerImage": 4, "promptVersions": 2,
                          "copiedEvidenceFiles": len(snapshots),
                          "manifestSha256": checks.digest(BASE / "manifiesto.json"),
                          "next": "python qa/verify-delivery.py (local HTTP 8765 must be running)"}, ensure_ascii=False, indent=2))
    finally:
        if temporary.exists():
            shutil.rmtree(temporary)


if __name__ == "__main__":
    main()
