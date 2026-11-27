"""Export five further Registrar state proposals from the same editable source."""
from __future__ import annotations
import hashlib
import importlib.util
from pathlib import Path

HERE = Path(__file__).resolve().parent
SPEC = importlib.util.spec_from_file_location("cf_registrar_renderer", HERE / "render-registrar-v2.py")
assert SPEC and SPEC.loader
renderer = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(renderer)
renderer.OUT = HERE / "renders-registrar-v2b"
VIEWS = ("read_error", "blocked", "scan_search", "scan_notfound", "voice_review")
THEMES = ("light", "dark")

def main() -> None:
    renderer.OUT.mkdir(exist_ok=True)
    for view in VIEWS:
        for theme in THEMES:
            renderer.render(view, theme, 390)
            renderer.render(view, theme, 320)
            renderer.render(view, theme, 320, True)
    files = sorted(renderer.OUT.glob("registrar-v2-*.png"))
    assert len(files) == 30, len(files)
    (HERE / "SHA256SUMS-REGISTRAR-V2B.txt").write_text(
        "".join(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  renders-registrar-v2b/{path.name}\n" for path in files),
        encoding="utf-8",
    )
    print("Rendered 30 Registrar V2b PNG")

if __name__ == "__main__":
    main()
