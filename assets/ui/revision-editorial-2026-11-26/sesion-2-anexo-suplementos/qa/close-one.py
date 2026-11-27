"""Close one already reopened annex PNG after exact editorial/product PASS tokens."""
from pathlib import Path
from datetime import datetime, timezone
import argparse
import hashlib
import json
import re

BASE = Path(__file__).resolve().parents[1]
QA = BASE / "qa"
QUEUE = json.loads((QA / "cola-exportacion.json").read_text())
AUTHOR = "ChatGPT · Sesión 2 · diseñador/exportador"
REVIEWERS = {
    "independent": "/root/auditoria_paridad",
    "product": "/root/auditoria_imagenes_b",
}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def utc_now():
    return datetime.now(timezone.utc).isoformat()


def review(id_, suffix, sha256, render_time):
    path = QA / f"{id_}-{suffix}.md"
    text = path.read_text()
    tokens = re.findall(r"<!--\s*ANNEX_REVIEW\s+(\{.*?\})\s*-->", text, re.S)
    if len(tokens) != 1:
        raise ValueError(f"{path.name}: expected exactly one ANNEX_REVIEW JSON token")
    token = json.loads(tokens[0])
    expected = {"id": id_, "sha256": sha256, "verdict": "PASS", "reviewer": REVIEWERS[suffix]}
    for field, value in expected.items():
        if token.get(field) != value:
            raise ValueError(f"{path.name}: wrong {field}")
    if not token.get("scope") or not token.get("time"):
        raise ValueError(f"{path.name}: scope and time required")
    reviewed = datetime.fromisoformat(token["time"].replace("Z", "+00:00"))
    rendered = datetime.fromisoformat(render_time.replace("Z", "+00:00"))
    if reviewed.tzinfo is None or reviewed < rendered:
        raise ValueError(f"{path.name}: ratify this actual render and metadata")
    return {
        "verdict": "PASS editorial candidato" if suffix == "independent" else "PASS producto candidato",
        "reviewer": token["reviewer"], "time": token["time"], "scope": token["scope"],
        "report": str(path.relative_to(BASE)), "reportSha256": digest(path), "sha256": sha256,
    }


def current_state(spec):
    path = QA / f"{spec['id']}-render.json"
    row = {"id": spec["id"], "spec": spec, "status": "pending"}
    if not path.exists():
        return row
    record = json.loads(path.read_text())
    image = BASE / record["file"]
    actual = digest(image) if image.exists() else None
    row.update({
        "file": record["file"], "sha256": actual, "renderReport": str(path.relative_to(BASE)),
        "renderReportSha256": digest(path), "sourceHashes": record["sourceHashes"],
        "status": "awaiting-reviews",
    })
    if actual != record["sha256"]:
        row["status"] = "invalid-hash"
        return row
    verdicts = {}
    for suffix in REVIEWERS:
        report = QA / f"{spec['id']}-{suffix}.md"
        if report.exists():
            tokens = re.findall(r"<!--\s*ANNEX_REVIEW\s+(\{.*?\})\s*-->", report.read_text(), re.S)
            if len(tokens) == 1:
                token = json.loads(tokens[0])
                if token.get("sha256") == actual and token.get("id") == spec["id"]:
                    verdicts[suffix] = token.get("verdict")
    row["reviewVerdicts"] = verdicts
    if any(verdict in {"REVISAR", "RECHAZAR"} for verdict in verdicts.values()):
        row["status"] = "requires-revision"
        return row
    complete = True
    for key in ["designerPass", "independentPass", "independentProductPass", "finalReverification"]:
        value = record.get(key)
        if not isinstance(value, dict) or not value.get("verdict", "").startswith("PASS") or value.get("sha256") != actual:
            complete = False
    for key in ["independentPass", "independentProductPass"]:
        value = record.get(key)
        if isinstance(value, dict):
            report = BASE / value["report"]
            if not report.exists() or digest(report) != value.get("reportSha256"):
                complete = False
    if complete and record["status"] == "candidate":
        row["status"] = "closed-candidate"
        row["closedAt"] = record["finalReverification"]["time"]
    return row


def refresh_index():
    if len(QUEUE) != 20 or len({row["id"] for row in QUEUE}) != 20:
        raise ValueError("Expected 20 unique queued IDs")
    rows = [current_state(spec) for spec in QUEUE]
    counts = {name: sum(row["status"] == name for row in rows) for name in [
        "pending", "awaiting-reviews", "requires-revision", "invalid-hash", "closed-candidate"
    ]}
    record = {
        "time": utc_now(), "status": "candidates-awaiting-Marcos", "expected": 20,
        "counts": counts, "queueSha256": digest(QA / "cola-exportacion.json"),
        "files": rows,
        "limits": "Web PNG candidates. No clinical validation, app integration, physical device, print certification or owner approval claimed.",
    }
    freeze = QA / "fuentes-congeladas.json"
    if freeze.exists():
        record["frozenSources"] = {"file": str(freeze.relative_to(BASE)), "sha256": digest(freeze)}
    target = QA / "indice-exportacion.json"
    target.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"index": str(target), "expected": 20, "counts": counts}, ensure_ascii=False))
    return record


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("id", nargs="?")
    parser.add_argument("--refresh-index", action="store_true")
    parser.add_argument("--reopened-sha")
    parser.add_argument("--designer-evidence")
    parser.add_argument("--reverification-evidence")
    args = parser.parse_args()
    if args.refresh_index:
        refresh_index()
        return
    if not args.id or args.id not in {row["id"] for row in QUEUE}:
        parser.error("Provide one exact queued ID")
    if not args.reopened_sha or not args.designer_evidence or not args.reverification_evidence:
        parser.error("Reopened SHA and both evidence statements are required")
    path = QA / f"{args.id}-render.json"
    record = json.loads(path.read_text())
    actual = digest(BASE / record["file"])
    if actual != record["sha256"] or actual != args.reopened_sha:
        raise ValueError("PNG, render report and reopened SHA must be identical")
    if record["technical"]["verdict"] != "PASS web render":
        raise ValueError("No technical PASS")
    for file, sha256 in record["sourceHashes"].items():
        if digest((BASE / file).resolve()) != sha256:
            raise ValueError("Sources changed after render: " + file)
    if digest(BASE / record["frozenSources"]["file"]) != record["frozenSources"]["sha256"]:
        raise ValueError("Frozen-source record changed")
    if digest(BASE / record["preflight"]["file"]) != record["preflight"]["sha256"]:
        raise ValueError("Preflight record changed")
    editorial = review(args.id, "independent", actual, record["time"])
    product = review(args.id, "product", actual, record["time"])
    now = utc_now()
    if isinstance(record.get("finalReverification"), dict):
        folder = QA / "historial" / (args.id + "-closure-" + now.replace(":", "-"))
        folder.mkdir(parents=True, exist_ok=False)
        (folder / path.name).write_bytes(path.read_bytes())
    record["designerPass"] = {
        "by": AUTHOR, "verdict": "PASS editorial candidato", "sha256": actual,
        "time": now, "evidence": args.designer_evidence, "scope": "archivo + web",
    }
    record["independentPass"] = editorial
    record["independentProductPass"] = product
    record["finalReverification"] = {
        "by": AUTHOR, "verdict": "PASS editorial candidato", "sha256": actual,
        "time": now, "evidence": args.reverification_evidence, "scope": "archivo",
    }
    record["status"] = "candidate"
    path.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    refresh_index()
    print(json.dumps({"closed": args.id, "sha256": actual, "status": "candidate"}, ensure_ascii=False))


if __name__ == "__main__":
    main()
