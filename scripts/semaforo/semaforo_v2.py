#!/usr/bin/env python3
"""
Review workbook of the traffic light, version 2 (review of 3 October 2026). Three steps:

  python3 scripts/semaforo/semaforo_v2.py filas
      Reads the rows of the original workbook (docs/revision-nutricional/Come_Feliz_revision_semaforo.xlsx,
      never modified) and writes their IDs, in the same order, to docs/revision-nutricional/semaforo-v2/filas.json.

  SEMAFORO_EXPORT=1 npx jest src/lib/__tests__/semaforoExport.test.ts
      The app's own engine (src/lib/foodQuality.ts, evaluateFood) evaluates those rows and writes
      docs/revision-nutricional/semaforo-v2/motor.json. Without the variable the test checks that the
      committed file is what the engine gives today.

  python3 scripts/semaforo/semaforo_v2.py build
      Builds docs/revision-nutricional/Come_Feliz_revision_semaforo_v2.xlsx from motor.json and the
      original workbook (its «Color en la app» is kept as the previous snapshot).

      Then recalculate it with LibreOffice (the committed file is the recalculated one, so its values show
      in viewers that don't calculate), e.g. soffice --headless --convert-to xlsx, or the recalc script.

  python3 scripts/semaforo/semaforo_v2.py verify <recalculated.xlsx>
      After recalculating the workbook (LibreOffice), checks that its formulas give, with the current
      cut points, the same score and color as the engine for every row.

  python3 scripts/semaforo/semaforo_v2.py cambios
      Writes the «6. Cambios» table (ID, previous and new result, reason) to semaforo-v2/cambios.csv.

  python3 scripts/semaforo/semaforo_v2.py scenarios <dir>
      Writes one copy per proposal scenario of motor.json (column E filled in, plus one with text in E3).
      Recalculate them with LibreOffice, then:
  python3 scripts/semaforo/semaforo_v2.py verify-scenarios <dir>
      checks that each copy's «Color final simulado» is what the engine gives with those proposals.

Needs openpyxl.
"""
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DOCS = os.path.join(ROOT, 'docs', 'revision-nutricional')
ORIGINAL = os.path.join(DOCS, 'Come_Feliz_revision_semaforo.xlsx')
FILAS = os.path.join(DOCS, 'semaforo-v2', 'filas.json')
MOTOR = os.path.join(DOCS, 'semaforo-v2', 'motor.json')
OUT = os.path.join(DOCS, 'Come_Feliz_revision_semaforo_v2.xlsx')

APP_SHEET = '2. Alimentos de la app (187)'
GENERAL_SHEET = '4. Lista general (649 comunes)'


def read_original():
    """Rows of the original workbook: id → (row, name, color, rule), per list, in order."""
    from openpyxl import load_workbook

    wb = load_workbook(ORIGINAL, read_only=True)
    out = {}
    for key, sheet in (('app', APP_SHEET), ('general', GENERAL_SHEET)):
        rows = []
        for r, row in enumerate(wb[sheet].iter_rows(min_row=3, values_only=True), start=3):
            if not row[0]:
                continue
            rows.append({'row': r, 'id': row[0], 'name': row[1], 'group': row[3], 'color': row[8], 'rule': row[9]})
        out[key] = rows
    return out


def cmd_filas():
    original = read_original()
    data = {k: [r['id'] for r in v] for k, v in original.items()}
    for k, ids in data.items():
        assert len(ids) == len(set(ids)), f'repeated ids in {k}'
    data['_source'] = os.path.relpath(ORIGINAL, ROOT)
    with open(FILAS, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print({k: len(v) for k, v in data.items() if not k.startswith('_')}, '→', os.path.relpath(FILAS, ROOT))


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'filas':
        cmd_filas()
    elif cmd == 'build':
        from semaforo_v2_build import build  # noqa: E402

        build(read_original(), MOTOR, OUT)
    elif cmd == 'verify':
        from semaforo_v2_build import verify  # noqa: E402

        sys.exit(verify(sys.argv[2] if len(sys.argv) > 2 else OUT, MOTOR))
    elif cmd == 'cambios':
        from semaforo_v2_build import write_changes_csv  # noqa: E402

        write_changes_csv(read_original(), MOTOR, os.path.join(DOCS, 'semaforo-v2', 'cambios.csv'))
    elif cmd == 'scenarios':
        from semaforo_v2_build import write_scenarios  # noqa: E402

        write_scenarios(OUT, MOTOR, sys.argv[2])
    elif cmd == 'verify-scenarios':
        from semaforo_v2_build import verify_scenarios  # noqa: E402

        sys.exit(verify_scenarios(sys.argv[2], MOTOR))
    else:
        print(__doc__)
        sys.exit(1)
