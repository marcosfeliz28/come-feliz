"""Temporary static instances for PDF embedding; original OFL fonts stay intact."""
from pathlib import Path
import base64
import hashlib
import json

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

base = Path(__file__).resolve().parents[1]
font_dir = (base / "../../../fonts").resolve()
output = Path("/workspace/come-feliz-print-fonts")
output.mkdir(exist_ok=True)
specs = [("IBMPlexSans-Variable.ttf", "CFPrintSans", "normal", [400, 500, 550, 600, 700]),
         ("IBMPlexSans-Italic-Variable.ttf", "CFPrintSans", "italic", [400]),
         ("SourceSerif4-Variable.ttf", "CFPrintSerif", "normal", [400, 600, 650, 700])]
css = []
records = []
sha = lambda path: hashlib.sha256(path.read_bytes()).hexdigest()
for source, family, style, weights in specs:
    original = font_dir / source
    source_hash = sha(original)
    for weight in weights:
        filename = f"{family}-{style}-{weight}-{source_hash[:12]}.ttf"
        target = output / filename
        if not target.exists():
            font = TTFont(original, recalcTimestamp=False)
            coordinates = {axis.axisTag: axis.defaultValue for axis in font["fvar"].axes}
            coordinates["wght"] = weight
            instantiateVariableFont(font, coordinates, inplace=True, optimize=True)
            # Temporary names avoid distributing a derivative under reserved font names.
            label = f"{style.title()} W{weight}"
            names = {1: family, 16: family, 2: label, 17: label,
                     3: f"ComeFelizPrint;{source_hash};{style};{weight}",
                     4: f"{family} {label}", 6: f"{family}-{style}-W{weight}"}
            for name_id, value in names.items():
                font["name"].setName(value, name_id, 3, 1, 0x409)
                font["name"].setName(value, name_id, 1, 0, 0)
            font.save(target)
            font.close()
        data = base64.b64encode(target.read_bytes()).decode("ascii")
        css.append(f"@font-face{{font-family:{family};font-style:{style};font-weight:{weight};src:url(data:font/ttf;base64,{data}) format('truetype')}}")
        records.append({"source": "../../../fonts/" + source, "sourceSha256": source_hash,
                        "temporaryFile": str(target), "family": family, "style": style,
                        "weight": weight, "sha256": sha(target)})
(output / "print-fonts.css").write_text("\n".join(css) + "\n")
manifest = {"cssPath": str(output / "print-fonts.css"), "instances": records,
            "purpose": "Temporary static instances embedded only in PDF documents; UI and original fonts unchanged.",
            "licenses": ["../../../fonts/OFL-IBMPlexSans.txt", "../../../fonts/OFL-SourceSerif4.txt"]}
(output / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
print(json.dumps(manifest, ensure_ascii=False))
