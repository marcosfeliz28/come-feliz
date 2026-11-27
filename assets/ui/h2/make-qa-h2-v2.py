"""Record the three independent static passes for each Hoy V2 render."""
from pathlib import Path

HERE = Path(__file__).resolve().parent
entries = [line.split("  ", 1) for line in (HERE / "SHA256SUMS-H2-V2.txt").read_text(encoding="utf-8").splitlines()]
assert len(entries) == 24
head = """# Triple control · Hoy V2 · 27 nov 2026

**A técnico:** 24/24 archivos abiertos, SHA-256 y dimensiones (390 CSS → 780 × 1688, 320 CSS → 640 × 1400). También cotejó SHA-256 y blob Git de los dos originales aprobados reutilizados. **B editorial:** abrió individualmente 24/24 PNG y cotejó 24 hashes; PASS en nitidez, composición, texto, botones, escala y foto de agua ausente al mostrar cero. **C producto:** abrió individualmente 24/24 PNG y cotejó 24 hashes con el código de Claude; PASS **como candidatos**, con las condiciones abajo. Los tres pases se hicieron sobre el manifiesto final, tras corregir el CTA que envolvía su flecha a 320.

| Archivo | SHA-256 | A | B | C |
| --- | --- | --- | --- | --- |
"""
rows = [f"| `{Path(path).name}` | `{sha}` | PASS | PASS editorial | PASS candidato |" for sha, path in entries]
tail = """

**Límites concretos:** las capturas 320 superior/inferior no exhiben a la vez toda la tarjeta de Agua; el control «Quitar un vaso» se comprobó en HTML y en el render de 390, sin atribuirle prueba visual completa a 320. Algunos recortes inferiores empiezan con una fracción de la línea anterior al borde superior por su posición de scroll; no tapan controles. Carga con valores ocultos y «Sin meta» son propuestas. El error con «últimos datos cargados» solo corresponde al caso de lectura anterior correcta del mismo día. El prototipo no ejecuta `/add`, `/log` ni `/workout`.

**No probado:** app Expo, teléfono iOS/Android, interacción real, persistencia, texto ampliado, lector de pantalla, teclado ni resultado de accesibilidad instrumental. PASS aquí no equivale a aprobación de Marcos ni integración por Claude.
"""
(HERE / "TRIPLE-QA-H2-V2-27.md").write_text(head + "\n".join(rows) + tail, encoding="utf-8")
print("Wrote 24 per-file A/B/C rows")
