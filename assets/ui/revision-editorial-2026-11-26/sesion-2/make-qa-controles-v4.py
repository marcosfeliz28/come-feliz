"""Write traceable A/B/C findings for every final V4 control image."""
from pathlib import Path

HERE = Path(__file__).resolve().parent
lines = (HERE / "SHA256SUMS-CONTROLES-V4.txt").read_text(encoding="utf-8").splitlines()
assert len(lines) == 60

head = """# Triple revisión · Controles editoriales V4 · 27 nov 2026

**Alcance:** 60 PNG finales del manifiesto SHA-256, no la app. A comprobó decodificación, dimensión 780 × 1688 o 640 × 1400 y hash de 60/60. B editorial abrió individualmente los 60 archivos; C producto abrió individualmente los 60 y cotejó preguntas y estados con el código de Claude. Los pases B/C describen maquetas, no aprobación de Marcos ni prueba en teléfono.

El pase B señaló inicialmente seis `390-bottom` como franjas, pero reabrió los seis con PIL (780 × 1688) y retiró el hallazgo: era un fallo del visor durante su revisión. Se registran cuatro recortes intermedios de resultado con título parcial bajo cabecera fija. El pase C observó esos cuatro, dos recortes intermedios de chat y dos finales de resultado; son posiciones de desplazamiento, con texto completo en los demás encuadres. No se usan estos ocho recortes como vistas principales de revisión.

| Archivo | SHA-256 | A | B editorial | C producto |
| --- | --- | --- | --- | --- |
"""
rows = []
for line in lines:
    sha, relative = line.split("  ", 1)
    name = Path(relative).name
    b = "Revisar recorte" if name.endswith("320-middle.png") and ("elegibilidad-eligible" in name or "elegibilidad-not_eligible" in name) else "PASS archivo"
    c = "Revisar recorte" if (
        name.endswith("320-middle.png") and any(token in name for token in ("chat-send_error", "elegibilidad-eligible", "elegibilidad-not_eligible"))
    ) or (name.endswith("320-bottom.png") and "elegibilidad-not_eligible" in name) else "PASS maqueta"
    rows.append(f"| `{name}` | `{sha}` | PASS | {b} | {c} |")

tail = """

La imagen de Coach es la fotografía aprobada ya existente. El HTML/CSS conserva texto y controles editables. En las vistas 05/06 el error es una hipótesis de interfaz expresamente marcada como no implementada; en 07–10 el resultado es un estado aislado del plan, forzado por URL. Ni el envío, ni la compra, ni la transición de elegibilidad se probaron. La guía con `kind=guide` no se exportó en estos 60 PNG.

**Pendiente:** revisión y aprobación de Marcos por las diez vistas principales; auditoría de Claude antes de cualquier integración; teléfono iOS/Android, teclado, texto ampliado, lector de pantalla y acciones reales.
"""
(HERE / "TRIPLE-QA-CONTROLES-V4-27.md").write_text(head + "\n".join(rows) + tail, encoding="utf-8")
print(f"Wrote {len(rows)} per-image QA rows")
