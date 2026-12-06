# Come Feliz validador de pares y fases SW 15

Instantánea saneada de la página de trabajo. Actualización de fuente: 2026-12-06T00:14:19.073450Z (UTC). Se omitieron enlaces privados y referencias internas de conversaciones. El texto histórico no autoriza nuevas tareas ni sustituye el estado del manifiesto actual.

Validador privado de preproducción para las 33 fichas SW 15. Impide que una entrega incompleta, un ID aproximado, una ruta incorrecta o un único composite usado como dos fases pueda considerarse aprobable. No modifica la app, el atlas ni los medios.
# Fuente autoritativa
| Elemento | Valor verificado |
|---|---|
| Commit base | `1216fe35c1020e7ec0309402dbb034b029e2bc79` |
| Catálogo | `src/data/own-exercises.json` |
| Blob del catálogo | `5e50c1645c7b031b7d4ee918d922b337a489895c` |
| Lista | 33 IDs exactos `cf-sw15-*` |
| Ruta de lista | `pathname: '/workout-exercise'`, `params: { id: e.id }` |
| Lector del detalle | `useLocalSearchParams<{ id?: string }>()` |
| Ruta canónica del validador | `/workout-exercise?id=<ID exacto>` |
| Inventario autorizado | `Come-Feliz-SW15-33-Fotos-Cruce-Exacto-2026-12-05.csv`, SHA-256 `1ff6f87dca502b4f14f877692d4a953730660be02c20cc368f8c7d7ad246737f` |
# Esquema del manifiesto
El archivo de entrada debe tener exactamente estas columnas:
```csv
id,route,start_path,end_path
cf-sw15-cable-curl,/workout-exercise?id=cf-sw15-cable-curl,cf-sw15-cable-curl-start.png,cf-sw15-cable-curl-end.png
```
Cada fase debe ser un archivo independiente. Un montaje de inicio y final dentro del mismo PNG conserva valor de revisión, pero no cumple el contrato de entrega de dos fases.
# Validador reproducible
```python
#!/usr/bin/env python3
from __future__ import annotations

import argparse
import csv
import hashlib
import json
from pathlib import Path
from urllib.parse import quote

from PIL import Image, UnidentifiedImageError

CATALOG_HEADER = [
    "id",
    "nombre",
    "equipo",
    "estado",
    "fotos_requeridas",
    "par_v2_exacto",
    "material_aprobado_exacto",
    "referencia_cercana_no_asignada",
    "motivo",
]
MANIFEST_HEADER = ["id", "route", "start_path", "end_path"]
SUPPORTED_FORMATS = {"PNG", "JPEG", "WEBP"}
FORMAT_BY_SUFFIX = {
    ".png": "PNG",
    ".jpg": "JPEG",
    ".jpeg": "JPEG",
    ".webp": "WEBP",
}


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def canonical_route(exercise_id: str) -> str:
    return f"/workout-exercise?id={quote(exercise_id, safe='')}"


def read_exact_csv(path: Path, expected_header: list[str]) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.reader(handle)
        try:
            header = next(reader)
        except StopIteration as exc:
            raise ValueError(f"EMPTY_CSV:{path}") from exc
        if header != expected_header:
            raise ValueError(
                "HEADER_MISMATCH:"
                + json.dumps(
                    {"path": str(path), "expected": expected_header, "observed": header},
                    ensure_ascii=False,
                )
            )
        rows: list[dict[str, str]] = []
        for line_number, values in enumerate(reader, start=2):
            if not values or all(not value.strip() for value in values):
                continue
            if len(values) != len(expected_header):
                raise ValueError(
                    f"COLUMN_COUNT_MISMATCH:{path}:{line_number}:"
                    f"expected={len(expected_header)}:observed={len(values)}"
                )
            rows.append(dict(zip(expected_header, values, strict=True)))
        return rows


def confined_path(media_root: Path, raw_path: str) -> tuple[Path | None, list[str]]:
    errors: list[str] = []
    candidate = Path(raw_path)
    if candidate.is_absolute():
        return None, ["ABSOLUTE_PATH_FORBIDDEN"]

    root = media_root.resolve()
    resolved = (root / candidate).resolve(strict=False)
    try:
        resolved.relative_to(root)
    except ValueError:
        errors.append("OUTSIDE_MEDIA_ROOT")
        return None, errors
    return resolved, errors


def inspect_image(path: Path, raw_path: str) -> tuple[dict[str, object], list[str]]:
    info: dict[str, object] = {"path": raw_path}
    errors: list[str] = []

    if not path.exists():
        return info, ["MISSING_FILE"]
    if not path.is_file():
        return info, ["NOT_A_FILE"]

    data = path.read_bytes()
    info["bytes"] = len(data)
    info["sha256"] = sha256_bytes(data)
    if not data:
        errors.append("EMPTY_IMAGE_BYTES")
        return info, errors

    try:
        with Image.open(path) as image:
            observed_format = image.format
            image.verify()
        with Image.open(path) as image:
            image.load()
            info.update(
                {
                    "format": observed_format,
                    "width": image.width,
                    "height": image.height,
                    "mode": image.mode,
                }
            )
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        info["decode_error"] = type(exc).__name__
        errors.append("IMAGE_DECODE_FAILED")
        return info, errors

    if observed_format not in SUPPORTED_FORMATS:
        errors.append("UNSUPPORTED_IMAGE_FORMAT")

    expected_format = FORMAT_BY_SUFFIX.get(path.suffix.lower())
    if expected_format is None:
        errors.append("UNSUPPORTED_IMAGE_EXTENSION")
    elif observed_format != expected_format:
        errors.append("EXTENSION_FORMAT_MISMATCH")

    return info, errors


def validate(catalog_path: Path, manifest_path: Path, media_root: Path) -> dict[str, object]:
    report: dict[str, object] = {
        "validator": "SW15_PAIR_VALIDATOR_V2",
        "status": "BLOCKED",
        "visual_approval": False,
        "global_errors": [],
        "rows": [],
    }

    try:
        catalog_rows = read_exact_csv(catalog_path, CATALOG_HEADER)
        manifest_rows = read_exact_csv(manifest_path, MANIFEST_HEADER)
    except (OSError, ValueError) as exc:
        report["global_errors"] = [str(exc)]
        return report

    expected_ids = [row["id"].strip() for row in catalog_rows]
    manifest_ids = [row["id"].strip() for row in manifest_rows]
    expected_set = set(expected_ids)
    manifest_set = set(manifest_ids)
    global_errors: list[str] = []

    if len(expected_ids) != 33:
        global_errors.append(f"CATALOG_COUNT_MISMATCH:{len(expected_ids)}")
    if len(expected_ids) != len(expected_set):
        global_errors.append("DUPLICATE_ID_IN_CATALOG")
    if len(manifest_ids) != len(manifest_set):
        global_errors.append("DUPLICATE_ID_IN_MANIFEST")

    missing = sorted(expected_set - manifest_set)
    extra = sorted(manifest_set - expected_set)
    if missing:
        global_errors.append("MISSING_IDS:" + ",".join(missing))
    if extra:
        global_errors.append("EXTRA_IDS:" + ",".join(extra))

    rows: list[dict[str, object]] = []
    hash_uses: dict[str, list[tuple[str, str]]] = {}

    for source in manifest_rows:
        exercise_id = source["id"].strip()
        row: dict[str, object] = {
            "id": exercise_id,
            "status": "BLOCKED",
            "route": source["route"].strip(),
            "errors": [],
            "start": {"path": source["start_path"].strip()},
            "end": {"path": source["end_path"].strip()},
        }
        errors: list[str] = row["errors"]  # type: ignore[assignment]

        if exercise_id not in expected_set:
            errors.append("UNKNOWN_ID")

        expected_route = canonical_route(exercise_id)
        if row["route"] != expected_route:
            errors.append("ROUTE_MISMATCH")

        phase_records: dict[str, dict[str, object]] = {}
        for phase, column in (("start", "start_path"), ("end", "end_path")):
            raw_path = source[column].strip()
            if not raw_path:
                phase_records[phase] = {"path": raw_path}
                errors.append(f"MISSING_{phase.upper()}_PATH")
                continue

            resolved, path_errors = confined_path(media_root, raw_path)
            errors.extend(f"{phase.upper()}_{error}" for error in path_errors)
            if resolved is None:
                phase_records[phase] = {"path": raw_path}
                continue

            image_info, image_errors = inspect_image(resolved, raw_path)
            phase_records[phase] = image_info
            errors.extend(f"{phase.upper()}_{error}" for error in image_errors)

            digest = image_info.get("sha256")
            if isinstance(digest, str):
                hash_uses.setdefault(digest, []).append((exercise_id, phase))

        row["start"] = phase_records.get("start", row["start"])
        row["end"] = phase_records.get("end", row["end"])

        start_path = source["start_path"].strip()
        end_path = source["end_path"].strip()
        if start_path and start_path == end_path:
            errors.append("PHASE_PATHS_EQUAL")

        start_sha = row["start"].get("sha256")  # type: ignore[union-attr]
        end_sha = row["end"].get("sha256")  # type: ignore[union-attr]
        if start_sha and end_sha and start_sha == end_sha:
            errors.append("PHASE_BYTES_EQUAL")

        rows.append(row)

    reused_by_distinct_ids = {
        digest: uses
        for digest, uses in hash_uses.items()
        if len({exercise_id for exercise_id, _ in uses}) > 1
    }
    for row in rows:
        row_hashes = {
            phase.get("sha256")
            for phase in (row["start"], row["end"])
            if isinstance(phase, dict) and phase.get("sha256")
        }
        if row_hashes.intersection(reused_by_distinct_ids):
            errors = row["errors"]
            if isinstance(errors, list):
                errors.append("CROSS_ID_SHA_REUSE")

    for row in rows:
        errors = row["errors"]
        if isinstance(errors, list):
            row["errors"] = sorted(set(errors))
            if not row["errors"]:
                row["status"] = "STRUCTURAL_QA_PASS"

    report["global_errors"] = sorted(set(global_errors))
    report["rows"] = rows
    report["summary"] = {
        "expected_ids": len(expected_set),
        "manifest_rows": len(manifest_rows),
        "structural_pass_rows": sum(
            row["status"] == "STRUCTURAL_QA_PASS" for row in rows
        ),
        "blocked_rows": sum(row["status"] == "BLOCKED" for row in rows),
        "visual_approval": False,
    }

    if not report["global_errors"] and len(rows) == 33 and all(
        row["status"] == "STRUCTURAL_QA_PASS" for row in rows
    ):
        report["status"] = "STRUCTURAL_QA_PASS"

    return report


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--catalog", required=True, type=Path)
    parser.add_argument("--manifest", required=True, type=Path)
    parser.add_argument("--media-root", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()

    report = validate(args.catalog, args.manifest, args.media_root)
    args.out.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return 0 if report["status"] == "STRUCTURAL_QA_PASS" else 2


if __name__ == "__main__":
    raise SystemExit(main())
```
# Comando
```bash
python3 sw15_validate_pairs.py \
  --catalog Come-Feliz-SW15-33-Fotos-Cruce-Exacto-2026-12-05.csv \
  --manifest SW15-DELIVERY-MANIFEST.csv \
  --media-root /ruta/al/lote \
  --out SW15-PAIR-QA-REPORT.json
```
Código de salida `0`: las 33 fichas pasan. Código `2`: entrega bloqueada.
# Antecedente V1 del ensayo con datos reales
| Medida | Resultado |
|---|---:|
| IDs esperados | 33 |
| Filas del manifiesto de ensayo | 33 |
| IDs faltantes o extra | 0 |
| Filas PASS | 0 |
| Filas BLOCKED | 33 |
| Pares sin fase inicial | 30 |
| Pares sin fase final | 30 |
| Pilotos con la misma ruta para ambas fases | 3 |
| Pilotos con SHA idéntico en ambas fases | 3 |
| Estado global | `BLOCKED` |
## Pilotos ejercitados
| ID | Bytes | SHA-256 | Resultado estructural |
|---|---:|---|---|
| `cf-sw15-cable-curl` | 8241378 | `21aa65eebe4cf480193883be523800c3d10b89838c1082c8ba65a8a24ae42549` | `BLOCKED`: composite único; no son dos archivos distintos |
| `cf-sw15-step-ups` | 5914330 | `1ba83ae011083298d788e20db47739fd4bd11bea004ad2d52b4f86b2dcd5d315` | `BLOCKED`: composite único; no son dos archivos distintos |
| `cf-sw15-banded-standing-hip-abduction` | 6265815 | `52021e7cc8bb694abaf3577a5cbc994d0a3a3ba46966d943273e9187cac3dca4` | `BLOCKED`: composite único; no son dos archivos distintos |
El bloqueo es estructural y no invalida la revisión visual previa. Curl continúa únicamente como candidato; banco y abducción conservan sus correcciones focales pendientes. Ninguno queda aprobado por el usuario.
# Antecedente V1 de pruebas de mutación
| Caso | Resultado esperado | Resultado observado |
|---|---|---|
| 33 IDs y rutas exactas | Sin error de identidad/ruta | PASS del guard de identidad/ruta |
| Ruta alterada | `ROUTE_MISMATCH` | Detectado |
| ID duplicado y otro ausente | `DUPLICATE_ID` y `MISSING_EXPECTED_ID` | Detectados |
| ID no autorizado | `NONEXACT_ID`, `EXTRA_ID` y `MISSING_EXPECTED_ID` | Detectados |
Suite de mutación ejecutada: `4/4 PASS`.
# Reglas de bloqueo
- Se exige el conjunto exacto de 33 IDs; no se aceptan extras, aproximaciones ni duplicados.
- Cada ID debe resolver a su ruta canónica.
- Inicio y final deben existir, tener bytes mayores que cero y producir SHA-256 distintos.
- Un archivo repetido, aunque muestre dos paneles, activa `PHASE_PATHS_EQUAL` y `PHASE_BYTES_EQUAL`.
- No se permite reutilizar imágenes de otro ejercicio para satisfacer el validador.
- La cobertura permanece protegida: un faltante bloquea el estado global.
- Este reporte es QA local reproducible; no demuestra integración, APK, teléfono ni aprobación de Marcos.
# Revisión V2 del validador
La V2 endurece únicamente el QA local. Requiere Python 3 y Pillow. Un resultado `STRUCTURAL_QA_PASS` acredita integridad estructural del paquete; **no es aprobación visual, técnica, clínica, del usuario, de la app ni del teléfono**.
## Controles añadidos
| Control | Regla de bloqueo |
|---|---|
| Ruta absoluta | `ABSOLUTE_PATH_FORBIDDEN` antes de leer bytes |
| Escape de la raíz, incluido `..` o enlace resuelto fuera | `OUTSIDE_MEDIA_ROOT` antes de leer bytes |
| Archivo que no decodifica como imagen real | `IMAGE_DECODE_FAILED` |
| Formato no permitido o extensión incoherente | `UNSUPPORTED_IMAGE_FORMAT` / `EXTENSION_FORMAT_MISMATCH` |
| Misma huella utilizada por IDs distintos | `CROSS_ID_SHA_REUSE` |
| Encabezado alterado, reordenado o incompleto | `HEADER_MISMATCH` |
| Resultado completo | `STRUCTURAL_QA_PASS`, siempre con `visual_approval: false` |
## Resultado V2 con el inventario real
| Medida | Resultado |
|---|---:|
| IDs esperados | 33 |
| Filas del manifiesto de ensayo | 33 |
| Filas `STRUCTURAL_QA_PASS` | 0 |
| Filas `BLOCKED` | 33 |
| `MISSING_START` | 30 |
| `MISSING_END` | 30 |
| `PHASE_PATHS_EQUAL` | 3 |
| `PHASE_BYTES_EQUAL` | 3 |
| Aprobación visual inferida | No |
El inventario se repitió contra `Come-Feliz-SW15-33-Fotos-Cruce-Exacto-2026-12-05.csv`, SHA-256 `1ff6f87dca502b4f14f877692d4a953730660be02c20cc368f8c7d7ad246737f`. El estado continúa bloqueado: los tres pilotos siguen siendo composites y las otras 30 fichas no tienen pares separados.
## Pruebas sintéticas V2
Las fixtures se generaron en memoria como PNG reales de 3 × 3 px con Pillow. No se guardaron imágenes ni se usaron medios de producción.
| Caso | Resultado | Guardia comprobada |
|---|---|---|
| Entrega completa 33 × 2, rutas confinadas, imágenes decodificables y huellas únicas | `STRUCTURAL_QA_PASS` | Camino válido completo; `visual_approval: false` |
| Ruta absoluta | `BLOCKED` | `ABSOLUTE_PATH_FORBIDDEN` |
| Ruta `../` fuera de `media-root` | `BLOCKED` | `OUTSIDE_MEDIA_ROOT` |
| Bytes inválidos con nombre `.png` | `BLOCKED` | `IMAGE_DECODE_FAILED` |
| Misma imagen reutilizada por dos IDs distintos | `BLOCKED` | `CROSS_ID_SHA_REUSE` |
| Encabezado del manifiesto reordenado | `BLOCKED` | `HEADER_MISMATCH` |
Suite sintética ejecutada: `6/6 PASS`.
## Límites y empaquetado
- El QA comprueba identidad, rutas, confinamiento, bytes, decodificación, formato, dimensiones y huellas.
- No juzga postura, anatomía, encuadre, iluminación, correspondencia técnica ni aprobación de Marcos.
- No se creó ZIP en esta revisión porque el espacio de trabajo de nube seleccionado está en modo de solo lectura. El validador, el comando, los controles y los resultados reproducibles quedan preservados en esta página privada.
# Cruce exacto de medios aprobados 6 de diciembre de 2026
El inventario autoritativo conserva 33 IDs y 66 fases requeridas. El cruce con los archivos guardados no encontró ningún par aprobado y separado que pueda reutilizarse exactamente. La búsqueda por nombre de archivo de los 33 IDs canónicos produjo 0 coincidencias. Las referencias cercanas del inventario cambian variante, equipo o trayectoria y no se asignan.
## Resultado del validador V2
| Medida | Resultado |
|---|---:|
| IDs cotejados | 33 |
| Fases requeridas | 66 |
| Fases exactas reutilizables aprobadas | 0 |
| Composites candidatos encontrados | 3 |
| Filas `STRUCTURAL_QA_PASS` | 0 |
| Filas `BLOCKED` | 33 |
| Generación o entrega exacta pendiente | 66 fases |
El resultado sigue siendo `BLOCKED`. No se recortó ningún composite para fabricar fases y no se reasignó una referencia parecida.
## Composites candidatos localizados
| ID | Archivo | SHA-256 | Dictamen |
|---|---|---|---|
| `cf-sw15-cable-curl` | `01-Curl-polea-muestra.png` | `21aa65eebe4cf480193883be523800c3d10b89838c1082c8ba65a8a24ae42549` | Composite candidato; no aprobado como par; una sola imagen no cumple inicio + final |
| `cf-sw15-step-ups` | `02-Subida-banco-revision.png` | `1ba83ae011083298d788e20db47739fd4bd11bea004ad2d52b4f86b2dcd5d315` | Composite en revisión; apoyo final pendiente; una sola imagen no cumple inicio + final |
| `cf-sw15-banded-standing-hip-abduction` | `03-Abduccion-banda-revision.png` | `52021e7cc8bb694abaf3577a5cbc994d0a3a3ba46966d943273e9187cac3dca4` | Composite en revisión; continuidad de banda pendiente; una sola imagen no cumple inicio + final |
## Lista accionable por ID
| ID | Ejercicio | Equipo | Medio disponible | Inicio | Final | Acción | Control de sustitución |
|---|---|---|---|---|---|---|---|
| `cf-sw15-cable-curl` | Curl de bíceps en polea baja | polea | Composite candidato; no aprobado como par | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto con polea baja. |
| `cf-sw15-concentration-curl` | Curl de concentración con mancuerna | mancuerna | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `curl-martillo`: Movimiento y apoyo no coinciden: concentración sentado/apoyado frente a martillo de pie. |
| `cf-sw15-cable-pallof-press` | Press Pallof en polea | polea | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto de antirotación en polea. |
| `cf-sw15-dumbbell-side-bend` | Flexión lateral con mancuerna | mancuerna | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto de flexión lateral con mancuerna. |
| `cf-sw15-reverse-nordic-curl` | Nórdico inverso | ninguno | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto del nórdico inverso. |
| `cf-sw15-step-ups` | Subida a banco sin carga | banco | Composite en revisión; apoyo final pendiente | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto de subida a banco sin carga. |
| `cf-sw15-front-squat` | Sentadilla frontal con barra | barra | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `sentadilla-con-barra`: La variante frontal y la posición de la barra no están acreditadas por la sentadilla genérica. |
| `cf-sw15-hack-squat` | Sentadilla en máquina hack | maquina | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto en máquina hack. |
| `cf-sw15-dumbbell-calf-raise` | Elevación de talones de pie con mancuernas | mancuerna | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `elevacion-de-talones-de-pie`: La referencia existente no acredita mancuernas; equipo distinto. |
| `cf-sw15-hack-squat-calf-raise` | Elevación de talones en máquina hack | maquina | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto en máquina hack. |
| `cf-sw15-seated-single-leg-dumbbell-calf-raise` | Elevación de talón sentado a una pierna con mancuerna | mancuerna | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `pantorrilla-en-maquina-sentado`: Unilateral con mancuerna no coincide con máquina sentada bilateral. |
| `cf-sw15-machine-calf-raise` | Elevación de talones en máquina de pie | maquina | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `pantorrilla-en-maquina-de-pie`: El ID cercano está HOLD histórico y no pertenece a los cuatro pares v2 ni al material aprobado. |
| `cf-sw15-cable-lateral-raise` | Elevación lateral a una mano en polea | polea | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `elevacion-lateral-con-mancuernas`: Equipo y ejecución unilateral no coinciden. |
| `cf-sw15-plate-loaded-lateral-raise` | Elevación lateral en máquina de discos | maquina | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto en máquina de discos. |
| `cf-sw15-seated-dumbbell-lateral-raise` | Elevación lateral sentado con mancuernas | mancuerna | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `elevacion-lateral-con-mancuernas`: La referencia existente no acredita la variante sentada. |
| `cf-sw15-side-lying-lateral-raise` | Elevación lateral con mancuerna acostado de lado | mancuerna | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `elevacion-lateral-con-mancuernas`: La referencia existente no acredita decúbito lateral. |
| `cf-sw15-band-pull-apart` | Apertura horizontal con banda | banda | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto con banda. |
| `cf-sw15-barbell-rear-delt-row` | Remo inclinado con barra y codos abiertos | barra | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `remo-con-barra`: La referencia cercana está HOLD y no acredita codos abiertos/deltoide posterior. |
| `cf-sw15-face-pull` | Tirón al rostro con cuerda en polea | polea | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto con cuerda a la cara. |
| `cf-sw15-cable-tricep-kickback` | Extensión de tríceps hacia atrás en polea | polea | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `extension-de-triceps-con-mancuerna`: Equipo, dirección y patrón no coinciden con extensión sobre la cabeza. |
| `cf-sw15-bench-dips` | Fondos con manos en banco | banco | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto de fondos en banco. |
| `cf-sw15-straight-arm-pulldown` | Jalón en polea con brazos casi rectos | polea | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `jalon-al-pecho-en-maquina`: Trayectoria, articulaciones y equipo no coinciden. |
| `cf-sw15-one-arm-lat-pulldown` | Jalón unilateral en polea alta | polea | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `jalon-al-pecho-en-maquina`: La referencia es bilateral y en máquina; no acredita polea unilateral. |
| `cf-sw15-banded-fire-hydrant` | Elevación lateral de rodilla en cuadrupedia con banda | banda | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `patada-de-gluteo-en-cuatro`: Dirección del movimiento y presencia de banda no coinciden. |
| `cf-sw15-banded-lateral-walk` | Pasos laterales con minibanda por encima de las rodillas | banda | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `paso-lateral-en-semisentadilla`: La referencia existente no acredita minibanda ni su colocación. |
| `cf-sw15-banded-standing-hip-abduction` | Abducción de cadera de pie con minibanda | banda | Composite en revisión; continuidad de banda pendiente | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto de pie con minibanda. |
| `cf-sw15-single-leg-calf-raise` | Elevación de talón de pie a una pierna | ninguno | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `elevacion-de-talones-de-pie`: La referencia existente no acredita ejecución unilateral. |
| `cf-sw15-smith-machine-calf-raise` | Elevación de talones de pie en máquina Smith | maquina | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `peso-muerto-rumano-en-smith`: Coincide la máquina, pero el movimiento y las fases son distintos. |
| `cf-sw15-reverse-crunches` | Crunch inverso en el suelo | ninguno | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto de retroversión/crunch inverso. |
| `cf-sw15-chest-supported-db-row` | Remo con dos mancuernas y pecho apoyado | mancuerna | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `remo-en-maquina-con-apoyo`: Equipo distinto; el par de máquina además está RETENER. |
| `cf-sw15-leg-curl` | Curl femoral tumbado boca abajo en máquina | maquina | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `curl-femoral-sentado`: La variante prona no coincide con la variante sentada. |
| `cf-sw15-banded-standing-curl` | Curl femoral de pie a una pierna con minibanda | banda | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No existe par propio exacto unilateral de pie con banda. |
| `cf-sw15-side-lying-hip-abduction` | Abducción de cadera acostado de lado | ninguno | Sin archivo exacto localizado | Faltante | Faltante | Generar dos fases exactas | No reutilizar `abduccion-en-maquina`: Postura y equipo no coinciden; la referencia de máquina tampoco está aprobada. |
## Orden de ejecución recomendado
1. Corregir y volver a entregar como dos archivos independientes los tres pilotos: curl en polea, subida a banco y abducción de pie con minibanda.
2. Producir las 30 fichas restantes en lotes pequeños, siempre con inicio y final separados, ID exacto y equipo visible.
3. Ejecutar el validador V2 después de cada lote. No pasar a revisión visual mientras exista `BLOCKED` estructural.
4. Ejecutar la revisión visual y técnica después del QA estructural; `STRUCTURAL_QA_PASS` no equivale a aprobación visual.
## Evidencia y límites
- Inventario: Come-Feliz-SW15-33-Fotos-Cruce-Exacto-2026-12-05.csv (enlace privado o externo omitido), 33 IDs.
- Se verificaron metadatos, nombres exactos, estados del inventario y huellas de los tres composites.
- La búsqueda exacta por nombre no acredita ausencia absoluta en repositorios externos o equipos desconectados; acredita que no existe un activo exacto localizable en los archivos guardados accesibles en esta sesión.
- No se generaron, recortaron, reemplazaron, integraron ni publicaron medios.
