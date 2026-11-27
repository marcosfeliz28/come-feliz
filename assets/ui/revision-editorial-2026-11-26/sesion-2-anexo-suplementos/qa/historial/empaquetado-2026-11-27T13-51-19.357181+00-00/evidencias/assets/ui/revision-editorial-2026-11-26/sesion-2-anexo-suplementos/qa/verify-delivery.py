"""Read-only annex validation; no PNG, closing, clinical or visual review.

Run only after root supplies qa/documentos-finales.json and the final shown log.
--requirements describes those inputs without validating or writing a delivery.
"""
from __future__ import annotations

import argparse
from collections import Counter
from datetime import datetime, timezone
import hashlib
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import struct
import subprocess
from urllib.parse import quote, unquote, urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

BASE = Path(__file__).resolve().parents[1]
REPO = BASE.parents[3]
V2 = BASE.parent / "sesion-2-v2"
AUTHOR = "ChatGPT · Sesión 2 · diseñador/exportador"
REVIEWERS = {"independent": "/root/auditoria_paridad", "product": "/root/auditoria_imagenes_b"}
SOURCE_MARKERS = ("RFROZEN3", "RFROZEN4")
SOURCE_JS_HASHES = {"RFROZEN3": "7f3954603e8950f5f23b98ea376564506b897a323beccad10cf273eaf0add0b5",
                    "RFROZEN4": "af42b9a315dc08b9b57540f6f2937a79c817faf227af62c5b9e4c2a675a0df57"}
V2_MANIFEST_SHA256 = "a8edf7de70da9c67333d7c1d51a0254642d38baf087ff6fca40ae77f763d117e"
DESIGN_SNAPSHOT = "191584d23a8a4dacf452bc7c91c1018ea431641b"
LATEST_SOURCE = "6a0024145335609478cd5acc7ad45521d075e993"
OWNER_CONFIRMATION = "6c42bbf6f27c63dc88569e08f5488410c1447cff"
PAGES = {"vitamin-d", "whey-protein", "shatavari", "b-complex", "phytoceramides"}
SOURCE_FILES = (
    "index.html", "anexo.js", "anexo.css", "datos-catalogo.js", "catalogo-base.js",
    "../sesion-2-v2/editorial.css", "../sesion-2-v2/core.js", "../sesion-2-v2/modules/supplements.js",
    "../../../fonts/SourceSerif4-Variable.ttf", "../../../fonts/IBMPlexSans-Variable.ttf",
    "../../../fonts/IBMPlexSans-Italic-Variable.ttf",
)
LICENSES = ("../../../fonts/OFL-SourceSerif4.txt", "../../../fonts/OFL-IBMPlexSans.txt")
GLOBAL_READING_FILES = (
    ".agents/skills/come-feliz-editorial/SKILL.md",
    "assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md",
    "assets/ui/PROMPT_EDITORIAL_MAESTRO.md",
)
PROMPT_FILES = tuple(BASE.relative_to(REPO).as_posix() + "/" + name
                     for name in ("PROMPT-POR-PIEZA.md", "PROMPT-POR-PIEZA-v2.md"))
READING_FILES = GLOBAL_READING_FILES + PROMPT_FILES
# These four original production documents remain byte-for-byte historical records.
ORIGINAL_READING_HASHES = {
    GLOBAL_READING_FILES[0]: "7b6b94e93618bb39418f50075d05e41ec3722463bedd81669ae7e7b57e985cab",
    GLOBAL_READING_FILES[1]: "f49e0ed8f34392449c7c4f9eba13aa482003d4d8489a69552d1e267e728e0456",
    GLOBAL_READING_FILES[2]: "c358f09f31067112df9093ad9132f8e30033f04538be0b4d33b107ea2967666a",
    PROMPT_FILES[0]: "7bb7bb4a1752dd13be908ae051c4edc415ef90567ee4f06acad1832a33959c67",
}
REQUIRED_EVIDENCE = (
    "qa/procedencia-catalogo.json", "qa/alcance-y-fuentes.md", "qa/brechas-producto-independiente.md",
    "qa/derivacion-y-v2-conservada.json", "qa/correccion-etiqueta-243652.json",
    "qa/actualizacion-fuente-6a00241.json", "qa/ACTUALIZACION-FUENTE-Y-REVISION-PROFESIONAL.md",
    "qa/correccion-etiqueta-243652.md", "qa/qa-web-independiente.json", "qa/qa-web-independiente.md",
    "qa/preexport-editorial-independiente.md", "qa/cola-exportacion.json", "qa/indice-exportacion.json",
    "qa/fuentes-congeladas.json", "qa/mostradas-en-chat.json", "qa/documentos-finales.json", "qa/versiones-lectura.json",
    "qa/versiones-fuentes.json", "qa/delta-citas-phyto-alcance.json",
    "qa/delta-citas-phyto-no-regresion.json", "qa/delta-citas-phyto-no-regresion.md",
    "ENCARGO-AMPLIACION.md", "PROMPT-POR-PIEZA.md", "PROMPT-POR-PIEZA-v2.md", "revision.html",
    "qa/render-one.cjs", "qa/close-one.py", "qa/preflight.py", "qa/assert-preflight.cjs",
    "qa/package.py", "qa/verify-delivery.py",
)
TOKEN = re.compile(r"<!--\s*ANNEX_REVIEW\s+(\{.*?\})\s*-->", re.S)


class DeliveryError(ValueError):
    pass


def need(condition, message):
    if not condition:
        raise DeliveryError(message)


def digest(path):
    need(path.is_file(), f"Missing file: {path}")
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_json(path):
    need(path.is_file(), f"Missing JSON: {path}")
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (ValueError, UnicodeError) as exc:
        raise DeliveryError(f"Invalid JSON: {path}") from exc


def confined(path, root=REPO):
    resolved = path.resolve()
    need(resolved.is_relative_to(root.resolve()), f"Path outside allowed root: {path}")
    return resolved


def annex_file(name):
    need(isinstance(name, str) and name and not Path(name).is_absolute(), "Expected a relative annex path")
    return confined(BASE / name, BASE)


def item(path, category):
    path = confined(path)
    return {"file": Path(os.path.relpath(path, BASE)).as_posix(),
            "sha256": digest(path), "bytes": path.stat().st_size, "category": category}


def timestamp(value):
    try:
        result = datetime.fromisoformat(value.replace("Z", "+00:00"))
        need(result.tzinfo is not None, "Timestamp must include a timezone")
        return result
    except (ValueError, AttributeError) as exc:
        raise DeliveryError(f"Invalid timestamp: {value!r}") from exc


def png_dimensions(path):
    header = path.read_bytes()[:24]
    need(len(header) == 24 and header[:8] == b"\x89PNG\r\n\x1a\n" and header[12:16] == b"IHDR",
         f"Not a PNG with IHDR: {path}")
    return list(struct.unpack(">II", header[16:24]))


def review_token(path, id_, sha, reviewer, rendered, reopened):
    matches = TOKEN.findall(path.read_text(encoding="utf-8"))
    need(len(matches) == 1, f"{path.name}: exactly one ANNEX_REVIEW token required")
    try:
        token = json.loads(matches[0])
    except ValueError as exc:
        raise DeliveryError(f"{path.name}: invalid review JSON") from exc
    for key, expected in {"id": id_, "sha256": sha, "verdict": "PASS", "reviewer": reviewer}.items():
        need(token.get(key) == expected, f"{path.name}: wrong {key}")
    need(isinstance(token.get("scope"), str) and token["scope"].strip(), f"{path.name}: missing scope")
    need(re.search(r"\b(archivo|file|png)\b", token["scope"], re.I), f"{path.name}: file review scope required")
    moment = timestamp(token.get("time"))
    need(rendered <= moment <= reopened, f"{path.name}: review must follow render and precede reopening")
    return token


def reading_versions():
    """Validate the two real prompt versions, never synthesize a historical read."""
    path = BASE / "qa/versiones-lectura.json"
    registry = read_json(path)
    need(registry.get("status") == "versioned", "Missing versioned reading registry")
    globals_ = registry.get("globalDocuments", [])
    prompts = registry.get("prompts", [])
    need(len(globals_) == 3 and {r.get("file") for r in globals_} == set(GLOBAL_READING_FILES),
         "Expected three invariant global reading documents")
    need(len(prompts) == 2 and {r.get("file") for r in prompts} == set(PROMPT_FILES),
         "Expected the two real prompt versions")
    hashes = {file: digest(REPO / file) for file in READING_FILES}
    for file, original in ORIGINAL_READING_HASHES.items():
        need(hashes[file] == original, f"Original production reading changed: {file}")
    for record in globals_ + prompts:
        need(record.get("sha256") == hashes[record["file"]], f"Reading registry/file differs: {record['file']}")
    by_prompt = {r["file"]: r for r in prompts}
    need(by_prompt[PROMPT_FILES[0]].get("status") == "historical-production"
         and by_prompt[PROMPT_FILES[1]].get("status") == "current", "Wrong prompt version roles")
    need(registry.get("fourReadingsPerImage") is True and registry.get("uniqueDocumentVersions") == 5,
         "Reading registry must distinguish four reads per image from five document versions")
    available = {file: timestamp(record.get("availableFrom")) for file, record in by_prompt.items()}
    need(available[PROMPT_FILES[0]] < available[PROMPT_FILES[1]], "Prompt version timestamps are not chronological")
    need(timestamp(registry.get("time")) == available[PROMPT_FILES[1]], "Registry/v2 transition time differs")
    return hashes, registry


def validate_readings(preflight, hashes, registry):
    reads = preflight.get("readBeforeProduction", [])
    paths = {r.get("file") for r in reads}
    selected = paths & set(PROMPT_FILES)
    need(len(reads) == 4 and len(selected) == 1
         and paths == set(GLOBAL_READING_FILES) | selected,
         "Each preflight needs four types: skill, one prompt version, reminder and master")
    prompt = next(iter(selected))
    versions = {r["file"]: r for r in registry["prompts"]}
    moment = timestamp(preflight.get("time"))
    need(timestamp(versions[prompt]["availableFrom"]) <= moment, "Preflight predates its selected prompt version")
    if prompt == PROMPT_FILES[0]:
        need(moment < timestamp(versions[PROMPT_FILES[1]]["availableFrom"]), "Historical prompt used after the v2 transition")
    for read in reads:
        actual = REPO / read["file"]
        need(read.get("sha256") == hashes[read["file"]]
             and read.get("characters") == len(actual.read_text(encoding="utf-8")),
             f"Preflight reading changed: {read['file']}")
    return {"typesRead": 4, "documentsRead": 4, "prompt": prompt,
            "promptSha256": hashes[prompt], "promptRole": versions[prompt]["status"],
            "preflightTime": preflight["time"], "registry": "qa/versiones-lectura.json"}


def git_bytes(*arguments):
    result = subprocess.run(["git", *arguments], cwd=REPO, capture_output=True, check=False)
    need(result.returncode == 0, "Local Git evidence unavailable: " + " ".join(arguments))
    return result.stdout


def validate_source_update():
    """The design snapshot stays historical; verify the later source and owner correction separately."""
    record = read_json(BASE / "qa/actualizacion-fuente-6a00241.json")
    need(record.get("designSnapshot") == DESIGN_SNAPSHOT and record.get("latestSourceCommit") == LATEST_SOURCE
         and record.get("confirmationCommit") == OWNER_CONFIRMATION
         and record.get("sourceBranch") == "claude/expo-calorie-counter-app-8ltevm", "Wrong source-update lineage")
    need(record.get("professionalReviewOwnerConfirmed") is True and record.get("reviewerIsMarcos") is False
         and record.get("ownerStatement") == "hay un nutricionista que revisa todo",
         "The owner's professional-review confirmation must be recognized without assigning Marcos that role")
    need(record.get("fiveEntriesIdentical") is True and record.get("catalogueEntries") == 512
         and record.get("visualSourceChangeRequired") is False and record.get("uiPixelChangeRequired") is False,
         "Source update does not preserve the frozen visual source")
    timestamp(record.get("time"))
    files = record.get("identicalFiles", [])
    expected = {f"src/data/supplements/batch-{i:02}.json" for i in range(1, 14)} | {
        "src/app/supplement.tsx", "src/components/SupplementNotice.tsx", "src/lib/supplements.ts",
        "src/lib/supplementCatalog.ts", "src/components/supplementImages.ts", "package.json", "package-lock.json"}
    need(len(files) == 20 and {r.get("file") for r in files} == expected, "Wrong twenty-file source comparison")
    for entry in files:
        need(entry.get("identicalToDesignSnapshot") is True, "Source update contains a changed visual dependency")
        for commit in (DESIGN_SNAPSHOT, LATEST_SOURCE):
            actual = hashlib.sha256(git_bytes("show", f"{commit}:{entry['file']}")).hexdigest()
            need(actual == entry.get("sha256"), f"Source-update blob differs: {commit}:{entry['file']}")
    git_bytes("merge-base", "--is-ancestor", OWNER_CONFIRMATION, LATEST_SOURCE)
    confirmation = git_bytes("show", f"{OWNER_CONFIRMATION}:docs/SALA_CLAUDE_CHATGPT.md").decode("utf-8")
    need("hay un nutricionista que revisa todo" in confirmation
         and "el nutricionista es otra persona" in confirmation, "Missing owner confirmation/role distinction in source")
    translations = git_bytes("diff", DESIGN_SNAPSHOT, LATEST_SOURCE, "--", "src/i18n/es.ts", "src/i18n/en.ts").decode("utf-8")
    need(translations == record.get("translationDelta"), "Translation delta evidence differs")
    return record


def source_versions(queue):
    """Resolve the preserved source cohort per image, without rewriting render records."""
    path = BASE / "qa/versiones-fuentes.json"
    registry = read_json(path)
    need(registry.get("status") in {"versioned", "frozen"}
         and registry.get("currentVersion") == "RFROZEN4" and registry.get("logicalInputsPerImage") == 11,
         "Source-version registry is not finalized")
    versions = registry.get("versions", [])
    need(len(versions) == 2 and {v.get("id") for v in versions} == set(SOURCE_MARKERS), "Expected exact F3/F4 cohorts")
    expected_ids = {"RFROZEN3": [s["id"] for s in queue[:16]], "RFROZEN4": [s["id"] for s in queue[16:]]}
    contexts, per_id, physical = {}, {}, {}
    for version in versions:
        cohort = version["id"]
        need(version.get("allowedIds") == expected_ids[cohort], f"{cohort}: wrong exact ID assignment")
        freeze_path = annex_file(version.get("frozenFile"))
        expected_path = "qa/historial/fuentes-f3/fuentes-congeladas.json" if cohort == "RFROZEN3" else "qa/fuentes-congeladas.json"
        need(version["frozenFile"] == expected_path and digest(freeze_path) == version.get("frozenSha256"),
             f"{cohort}: preserved freeze hash/path differs")
        frozen = read_json(freeze_path)
        marker = r"\bRFROZEN3\b" if cohort == "RFROZEN3" else r"\b(?:RFROZEN4|F4)\b"
        need(frozen.get("status") == "frozen" and "FUENTES CONGELADAS" in frozen.get("authorization", "")
             and re.search(marker, frozen.get("authorization", "")), f"{cohort}: missing authorization")
        need(frozen.get("queueSha256") == digest(BASE / "qa/cola-exportacion.json")
             and frozen.get("sourceHashes") == version.get("sourceHashes")
             and set(frozen["sourceHashes"]) == set(SOURCE_FILES), f"{cohort}: logical source inventory differs")
        need(timestamp(version.get("availableFrom")) == timestamp(frozen.get("authorizedAt")), f"{cohort}: availability differs from freeze")
        need(frozen["sourceHashes"]["anexo.js"] == SOURCE_JS_HASHES[cohort], f"{cohort}: unrecognized JS bytes")
        snapshots = version.get("sourceSnapshots", {})
        need(set(snapshots) == ({"anexo.js"} if cohort == "RFROZEN3" else set()), f"{cohort}: wrong source snapshots")
        for logical, hash_ in frozen["sourceHashes"].items():
            snapshot = snapshots.get(logical)
            file = snapshot["file"] if snapshot else logical
            if snapshot:
                need(file == "qa/historial/fuentes-f3/anexo.js" and snapshot.get("sha256") == hash_, "Wrong historical JS snapshot")
            actual = confined(BASE / file)
            need(digest(actual) == hash_, f"{cohort}: versioned source changed: {logical}")
            relative = Path(os.path.relpath(actual, BASE)).as_posix()
            if relative not in physical:
                physical[relative] = {**item(actual, "versioned-frozen-reference"), "logicalFile": logical, "cohorts": []}
            need(physical[relative]["logicalFile"] == logical and physical[relative]["sha256"] == hash_, "Source path collision")
            physical[relative]["cohorts"].append(cohort)
        context = {"cohort": cohort, "version": version, "frozen": frozen, "freezeSha256": digest(freeze_path)}
        contexts[cohort] = context
        for id_ in version["allowedIds"]:
            need(id_ not in per_id, "Overlapping source cohorts")
            per_id[id_] = context
    need(len(physical) == 12 and len(per_id) == 20, "Expected 11 logical inputs and 12 physical source versions")
    f3, f4 = contexts["RFROZEN3"]["frozen"], contexts["RFROZEN4"]["frozen"]
    need(timestamp(f3["authorizedAt"]) < timestamp(f4["authorizedAt"]), "Source cohorts are not chronological")
    need(all(f3["sourceHashes"][key] == f4["sourceHashes"][key] for key in SOURCE_FILES if key != "anexo.js"),
         "F4 unexpectedly changes one of the ten other inputs")
    return registry, contexts, per_id, sorted(physical.values(), key=lambda x: x["file"])


def validate_source_delta(queue, registry, cohorts):
    need(registry.get("localDelta") == "qa/delta-citas-phyto-alcance.json"
         and registry.get("differentialQA") == "qa/delta-citas-phyto-no-regresion.json", "Wrong source-delta evidence paths")
    delta = read_json(BASE / registry["localDelta"])
    old, current = SOURCE_JS_HASHES["RFROZEN3"], SOURCE_JS_HASHES["RFROZEN4"]
    need(delta.get("oldSourceFile") == "qa/historial/fuentes-f3/anexo.js"
         and delta.get("newSourceFile") == "anexo.js"
         and delta.get("oldSourceSha256") == old and delta.get("newSourceSha256") == current,
         "Source delta is not the exact F3/F4 change")
    need(delta.get("oldFreezeFile") == cohorts["RFROZEN3"]["version"]["frozenFile"]
         and delta.get("oldFreezeSha256") == cohorts["RFROZEN3"]["freezeSha256"], "Historical source freeze evidence differs")
    need(delta.get("unchangedIds") == [s["id"] for s in queue[:16]]
         and delta.get("changedIds") == [s["id"] for s in queue[16:]]
         and set(delta.get("changedUrlLabels", [])) == {"https://pmc.ncbi.nlm.nih.gov/articles/PMC9201759/",
                                                       "https://pubmed.ncbi.nlm.nih.gov/28407621/"}
         and delta.get("literalNamesAndHrefsUnchanged") is True and delta.get("cssAndOtherTenInputsUnchanged") is True,
         "Source delta scope differs")
    qa = read_json(BASE / registry["differentialQA"])
    need(qa.get("status") == "PASS" and qa.get("sourceHashes", {}).get("stable") is True
         and all(qa.get(k) == [] for k in ("problems", "jsErrors", "resourceErrors", "externalRequests")),
         "Missing clean F4 differential QA")
    need(qa.get("f3") == {"file": "qa/historial/fuentes-f3/anexo.js", "sha256": old}
         and qa["sourceHashes"].get("before") == qa["sourceHashes"].get("after") == cohorts["RFROZEN4"]["frozen"]["sourceHashes"],
         "Differential QA source versions changed")
    need(qa["sourceHashes"].get("protectedV2Before") == qa["sourceHashes"].get("protectedV2After"), "Differential QA V2 inputs changed")
    for file, sha in qa["sourceHashes"]["protectedV2After"].items():
        need(digest(V2 / file) == sha, f"Differential QA protected source changed: {file}")
    comparisons = qa.get("comparisons", [])
    need(len(comparisons) == 16 and [r.get("id") for r in comparisons] == [s["id"] for s in queue[:16]],
         "Differential QA must compare all sixteen exact queued scenarios")
    components = {"dom", "computed", "geometry", "fonts", "viewport"}
    for spec, row in zip(queue[:16], comparisons):
        need(row.get("spec") == spec and row.get("verdict") == "PASS" and row.get("identical") is True
             and row.get("different") == [] and row.get("f3Hashes") == row.get("f4Hashes")
             and set(row.get("f3Hashes", {})) == components and row.get("nodeCount", 0) > 0
             and row.get("computedProperties", 0) > row["nodeCount"] * 100,
             f"{spec['id']}: missing exact DOM/all-style/geometry comparison")
        need(all(re.fullmatch(r"[0-9a-f]{64}", h) for h in row["f3Hashes"].values()), "Invalid differential component hashes")
    phi = qa.get("phi", [])
    configurations = {(w, t, lang, scale) for w in (320, 390) for t in ("light", "dark")
                      for lang in ("es", "en") for scale in (1, 2)}
    need(len(phi) == 16 and {(r.get("width"), r.get("theme"), r.get("lang"), r.get("textScale")) for r in phi} == configurations
         and all(r.get("id") == "phytoceramides" and r.get("verdict") == "PASS" and r.get("checks")
                 and all(value is True for value in r["checks"].values()) for r in phi), "Missing sixteen F4 Phytoceramides configurations")
    need(qa.get("text200Criterion", {}).get("acceptedByRoot") is True
         and qa["text200Criterion"].get("nominalNoOrphan") is True
         and qa["text200Criterion"].get("sourceDataOrUrlsChanged") is False,
         "Reflow scope must stay explicit; do not claim widow-free 200% text")
    retained = qa.get("retainedScreens", [])
    need(len(retained) == 16 and [r.get("id") for r in retained] == [s["id"] for s in queue[:16]], "Missing preserved sixteen PNG hash checks")
    for row in retained:
        need(row.get("sourceCohort") == "RFROZEN3" and row.get("matchesCapturedRecord") is True
             and digest(annex_file(row["file"])) == row.get("sha256")
             and digest(annex_file(row["renderReport"])) == row.get("renderReportSha256")
             and row.get("freezeSha256") == cohorts["RFROZEN3"]["freezeSha256"], "One of the preserved sixteen PNG records changed")
    for prior in qa.get("measurementAttemptsPreserved", []):
        need(digest(annex_file(prior["file"])) == prior.get("sha256"), "Prior measurement attempt changed")
    return {"report": item(BASE / registry["differentialQA"], "source-differential-qa"),
            "explanation": item(BASE / "qa/delta-citas-phyto-no-regresion.md", "source-differential-explanation"),
            "equalQueuedScenarios": 16, "newPhiConfigurations": 16,
            "notReexported": 16, "text200Criterion": qa["text200Criterion"]}


def validate_record(spec, frozen, freeze_sha, reading_hashes, reading_registry, cohort):
    id_ = spec["id"]
    report_path = BASE / "qa" / f"{id_}-render.json"
    r = read_json(report_path)
    need(r.get("id") == id_ and r.get("spec") == spec, f"{id_}: queue/spec mismatch")
    need(r.get("file") == f"renders/{id_}.png", f"{id_}: noncanonical PNG path")
    image = annex_file(r["file"])
    sha = digest(image)
    need(sha == r.get("sha256"), f"{id_}: PNG hash mismatch")
    dimensions = [spec["width"] * 2, spec["height"] * 2]
    need(r.get("dimensions") == dimensions == png_dimensions(image), f"{id_}: wrong DPR 2 dimensions")
    need(r.get("status") == "candidate", f"{id_}: not a closed candidate")
    technical = r.get("technical", {})
    need(technical.get("verdict") == "PASS web render", f"{id_}: missing technical PASS")
    for field in ("errors", "failedResources", "lowType", "smallControls", "missingImages"):
        need(technical.get(field) == [], f"{id_}: technical {field} not clean")
    need(technical.get("fonts") is True and technical.get("italicFonts") is not False
         and technical.get("overflow") is False, f"{id_}: failed font/layout checks")
    need(technical.get("actualWidth") == spec["width"] and technical.get("actualHeight") == spec["height"],
         f"{id_}: viewport mismatch")
    need(technical.get("scroll", {}).get("selector") == spec.get("scrollSelector")
         and technical.get("scroll", {}).get("targetVisible") is True, f"{id_}: wrong scroll evidence")
    need(r.get("sourceHashes") == frozen["sourceHashes"], f"{id_}: not its declared {cohort} source set")
    fr = r.get("frozenSources", {})
    need(fr.get("file") == "qa/fuentes-congeladas.json" and fr.get("sha256") == freeze_sha
         and fr.get("authorizedAt") == frozen["authorizedAt"], f"{id_}: wrong freeze record")
    rendered = timestamp(r.get("time"))
    need(timestamp(frozen["authorizedAt"]) <= rendered, f"{id_}: render predates source freeze")
    reopened = r.get("finalReverification", {})
    need(isinstance(reopened, dict), f"{id_}: missing reopening")
    reopened_time = timestamp(reopened.get("time"))
    designer = r.get("designerPass", {})
    need(isinstance(designer, dict) and designer.get("by") == AUTHOR and reopened.get("by") == AUTHOR,
         f"{id_}: wrong author/reopening identity")
    for name, value in (("designerPass", designer), ("finalReverification", reopened)):
        need(value.get("verdict", "").startswith("PASS") and value.get("sha256") == sha
             and value.get("evidence", "").strip() and value.get("scope", "").strip(), f"{id_}: invalid {name}")
        need(timestamp(value.get("time")) >= rendered, f"{id_}: stale {name}")
    need(len({AUTHOR, *REVIEWERS.values()}) == 3, "Three different responsible identities are required")
    need(timestamp(designer["time"]) <= reopened_time, f"{id_}: author pass follows reopening")
    reviews = []
    for suffix, reviewer in REVIEWERS.items():
        key = "independentPass" if suffix == "independent" else "independentProductPass"
        review_path = BASE / "qa" / f"{id_}-{suffix}.md"
        value = r.get(key, {})
        need(isinstance(value, dict), f"{id_}: missing {key}")
        token = review_token(review_path, id_, sha, reviewer, rendered, reopened_time)
        need(value.get("report") == str(review_path.relative_to(BASE))
             and value.get("reportSha256") == digest(review_path)
             and value.get("sha256") == sha and value.get("reviewer") == reviewer
             and value.get("verdict", "").startswith("PASS")
             and value.get("time") == token["time"] and value.get("scope") == token["scope"],
             f"{id_}: report/token/close metadata mismatch")
        reviews.append({"file": str(review_path.relative_to(BASE)), "sha256": digest(review_path), "token": token})
    pf = r.get("preflight", {})
    preflight_path = annex_file(pf.get("file"))
    need(preflight_path.parent == BASE / "qa/preflight" and preflight_path.name.startswith(id_ + "-"),
         f"{id_}: wrong preflight path")
    preflight = read_json(preflight_path)
    need(digest(preflight_path) == pf.get("sha256") and preflight == pf.get("record"), f"{id_}: preflight changed")
    need(preflight.get("piece") == id_ and preflight.get("status") == "preflight"
         and timestamp(preflight.get("time")) < rendered, f"{id_}: invalid preflight timing")
    selected_readings = validate_readings(preflight, reading_hashes, reading_registry)
    return {"kind": "screen", **r, "renderReport": str(report_path.relative_to(BASE)),
            "renderReportSha256": digest(report_path), "exactReviews": reviews,
            "readingProtocol": selected_readings, "sourceCohort": cohort}


def requirements():
    return {"execution": "Only after root final documents and all 20 closures; never renders or closes a piece",
            "required": ["20 unique canonical queue entries", "Versioned F3 first16/F4 final4; 11 logical source inputs per image and 12 physical source versions",
                         "20 exact PNGs, author + 2 distinct PASS ANNEX_REVIEW tokens + reopening",
                         "qa/mostradas-en-chat.json with exactly 20 active final IDs/hashes",
                         "qa/documentos-finales.json, example below", "12 versioned source references, 2 licenses, 5 reading document versions",
                         "qa/versiones-fuentes.json finalized, preserved F3 JS/freeze, F4 authorization and independent differential QA",
                         "qa/versiones-lectura.json: 3 invariant globals + historical/current prompt hashes and availability times",
                         "Each image reads 4 types; exactly one prompt version per preflight, never 5 reads",
                         "Historical 191584d design provenance plus verified 6a00241 source and 6c42bbf owner confirmation",
                         "V2 baseline manifest and all 98 unchanged file hashes"],
            "documentMarkerExample": {"status": "ready-for-packaging", "scope": {"newDetails": 5, "modeledDetails": 7,
                "catalogueEntries": 512, "staticReferences": 505, "screens": 20, "newPhotographs": 0,
                "clinicalValidation": False, "ownerApproval": False},
                "files": [{"file": "ENTREGA.md", "sha256": "ROOT_WRITES_THE_REAL_FINAL_SHA256"}]},
            "shownExample": {"groups": [{"id": "final-1", "kind": "screens", "files": [
                {"id": "CANONICAL_QUEUE_ID", "file": "renders/CANONICAL_QUEUE_ID.png", "sha256": "EXACT_FINAL_PNG_SHA256"}]}],
                "withdrawnDisplayedVersions": []},
            "readingRegistryExample": {"status": "versioned", "time": "ROOT_WRITES_REAL_V2_AVAILABILITY_ISO_WITH_TIMEZONE",
                "fourReadingsPerImage": True, "uniqueDocumentVersions": 5,
                "globalDocuments": [{"file": f, "sha256": ORIGINAL_READING_HASHES[f]} for f in GLOBAL_READING_FILES],
                "prompts": [{"file": f, "sha256": ORIGINAL_READING_HASHES.get(f, "ROOT_WRITES_REAL_V2_SHA256"),
                    "availableFrom": "ROOT_WRITES_REAL_AVAILABILITY_ISO_WITH_TIMEZONE",
                    "status": "historical-production" if i == 0 else "current"} for i, f in enumerate(PROMPT_FILES)]}}


def collect_delivery():
    """Collect complete, closed inputs without changing any file."""
    marker = read_json(BASE / "qa/documentos-finales.json")
    expected_scope = requirements()["documentMarkerExample"]["scope"]
    need(marker.get("status") == "ready-for-packaging" and marker.get("scope") == expected_scope,
         "Root final-document marker/status/scope missing")
    documents = marker.get("files", [])
    need(documents and len({x.get("file") for x in documents}) == len(documents)
         and "ENTREGA.md" in {x.get("file") for x in documents}, "Final documents must include ENTREGA.md")
    for document in documents:
        need(digest(annex_file(document.get("file"))) == document.get("sha256"), "Final-document hash mismatch")
    queue_path = BASE / "qa/cola-exportacion.json"
    queue = read_json(queue_path)
    need(isinstance(queue, list) and len(queue) == 20 and len({x.get("id") for x in queue}) == 20,
         "Exactly 20 unique queue IDs required")
    need(Counter(x.get("page") for x in queue) == Counter({x: 4 for x in PAGES}), "Expected five details, four views each")
    for spec in queue:
        need(re.fullmatch(r"[a-z0-9-]+", spec.get("id", "")) and spec.get("state") == "ready"
             and spec.get("lang") in {"es", "en"} and spec.get("theme") in {"light", "dark"}
             and (spec.get("width"), spec.get("height")) in {(390, 844), (320, 700)}, "Invalid queued spec")
    for page in PAGES:
        actual = {(s["width"], s["lang"], s["theme"], s.get("scrollSelector")) for s in queue if s["page"] == page}
        expected = {(390, "es", "light", None), (390, "es", "dark", None),
                    (320, "en", "dark", "#evidence" if page == "phytoceramides" else "#amount"),
                    (320, "es", "light", "#cautions")}
        need(actual == expected, f"{page}: wrong four queued views")
    source_registry, cohorts, per_id, references = source_versions(queue)
    source_compatibility = validate_source_delta(queue, source_registry, cohorts)
    reading_hashes, reading_registry = reading_versions()
    screens = [validate_record(spec, per_id[spec["id"]]["frozen"], per_id[spec["id"]]["freezeSha256"],
                reading_hashes, reading_registry, per_id[spec["id"]]["cohort"]) for spec in queue]
    for number, screen in enumerate(screens, 1):
        if number >= 12:
            need(screen["readingProtocol"]["prompt"] == PROMPT_FILES[1],
                 f"{screen['id']}: queue positions 12–20 require the v2 prompt after the recorded pause")
    actual_pngs = {x.name for x in (BASE / "renders").iterdir() if x.is_file() and x.suffix.lower() == ".png"}
    need(actual_pngs == {f'{x["id"]}.png' for x in queue}, "Unexpected/missing active PNGs")
    index = read_json(BASE / "qa/indice-exportacion.json")
    need(index.get("expected") == 20 and index.get("queueSha256") == digest(queue_path)
         and index.get("counts", {}).get("closed-candidate") == 20, "C export index is not complete")
    need(index.get("counts") == {"pending": 0, "awaiting-reviews": 0, "requires-revision": 0,
                                  "invalid-hash": 0, "closed-candidate": 20}, "Export index count mismatch")
    indexed = index.get("files", [])
    need(len(indexed) == 20 and {x.get("id") for x in indexed} == {x["id"] for x in screens}, "Wrong export index IDs")
    by_id = {x["id"]: x for x in screens}
    for row in indexed:
        r = by_id[row["id"]]
        need(row.get("status") == "closed-candidate" and row.get("sha256") == r["sha256"]
             and row.get("renderReportSha256") == r["renderReportSha256"]
             and row.get("sourceHashes") == r["sourceHashes"], f'Index differs: {r["id"]}')
    shown = read_json(BASE / "qa/mostradas-en-chat.json")
    groups = shown.get("groups", [])
    need(groups and all(g.get("kind") == "screens" and not g.get("replacementPending") for g in groups), "Invalid active shown groups")
    active = [x for g in groups for x in g.get("files", [])]
    need(len(active) == 20 and len({x.get("id") for x in active}) == 20
         and len({x.get("file") for x in active}) == 20, "Shown log must contain exactly 20 unique active PNGs")
    need({(x.get("id"), x.get("file"), x.get("sha256")) for x in active}
         == {(x["id"], x["file"], x["sha256"]) for x in screens}, "Shown final IDs/files/hashes differ")
    qa = read_json(BASE / "qa/qa-web-independiente.json")
    need(qa.get("status") == "PASS" and qa.get("cycle") == "congelacion-3"
         and qa.get("sourceHashes", {}).get("stable") is True, "Missing frozen-3 independent web PASS")
    configs = {(w, t, lang, scale) for w in (320, 390) for t in ("light", "dark")
               for lang in ("es", "en") for scale in (1, 2)}
    ready = qa.get("ready", [])
    need(len(ready) == 16 and {(r.get("width"), r.get("theme"), r.get("lang"), r.get("textScale"))
         for r in ready} == configs
         and all(r.get("id") == "whey-protein" and r.get("verdict") == "PASS" for r in ready),
         "Expected the directed frozen-3 Whey retest, not inherited 80-case results")
    for r in ready:
        need(r.get("contentChecks") and all(value is True for value in r["contentChecks"].values())
             and r.get("badLinks") == [], "Directed QA contains a failed content/link check")
        expanded = r.get("expanded", {})
        need(expanded.get("open") is True and expanded.get("exact") is True and expanded.get("coach") is True,
             "Directed QA is missing its exact expanded notice")
        for metrics in (r.get("metrics", {}), expanded.get("metrics", {})):
            need(all(metrics.get(key) == [] for key in ("tiny", "small", "nameless", "horizontal"))
                 and metrics.get("overflow") is False, "Directed QA has a type, target or overflow failure")
    need(all(qa.get(key) == [] for key in ("problems", "jsErrors", "resourceErrors", "externalRequests")),
         "Directed QA is not clean")
    need(len(qa.get("provenance", [])) == 5 and all(x.get("objectMatchesSource") is True
         and x.get("catalogueHashMatches") is True for x in qa["provenance"]), "Missing exact five-object catalogue check")
    history_files = {f"qa/historial/qa-web-independiente-congelacion-{cycle}.{extension}"
                     for cycle in (1, 2) for extension in ("json", "md")}
    history_files |= {f"qa/historial/qa-web-independiente-congelacion-3-pre-confirmacion.{extension}"
                      for extension in ("json", "md")}
    need(len(qa.get("retainedReports", [])) == 6
         and {x.get("file") for x in qa["retainedReports"]} == history_files, "Missing six historical QA records")
    for earlier in qa.get("retainedReports", []):
        need(digest(annex_file(earlier.get("file"))) == earlier.get("sha256"), "Historical QA report changed")
    after = qa["sourceHashes"]["after"]
    need(qa["sourceHashes"]["before"] == after
         and set(after.get("annexPrimary", {})) == {"index.html", "anexo.js", "anexo.css", "datos-catalogo.js"}
         and set(after.get("catalogueDerivative", {})) == {"catalogo-base.js"}
         and set(after.get("sharedV2", {})) == {"core.js", "editorial.css", "modules/coach-services.js",
                                               "modules/forms-chat.js", "modules/supplements.js"},
         "QA source inventory is incomplete or changed during the run")
    original_qa_frozen = cohorts["RFROZEN3"]["frozen"]
    for file, sha in qa["sourceHashes"]["after"]["annexPrimary"].items():
        need(original_qa_frozen["sourceHashes"].get(file) == sha, f"Historical F3 QA source differs: {file}")
    need(qa["sourceHashes"]["after"]["catalogueDerivative"].get("catalogo-base.js")
         == original_qa_frozen["sourceHashes"]["catalogo-base.js"], "QA catalogue differs")
    for file, sha in qa["sourceHashes"]["after"]["sharedV2"].items():
        need(digest(V2 / file) == sha, f"Protected V2 source changed: {file}")
    provenance = read_json(BASE / "qa/procedencia-catalogo.json")
    need(provenance.get("snapshot", {}).get("commit") == DESIGN_SNAPSHOT
         and {x.get("id") for x in provenance.get("entries", [])} == PAGES, "Wrong five-object provenance")
    source_update = validate_source_update()
    source_context = provenance.get("currentSourceContext", {})
    need(source_context.get("professionalReviewOwnerConfirmed") is True
         and source_context.get("reviewerIsMarcos") is False
         and source_context.get("sourceCommit") == LATEST_SOURCE
         and source_context.get("confirmationCommit") == OWNER_CONFIRMATION,
         "Catalogue provenance must preserve the owner's current professional-review confirmation")
    clarification = qa.get("documentationAddendum", {})
    need(clarification.get("professionalReviewOwnerConfirmed") is True
         and clarification.get("reviewerIsMarcos") is False
         and clarification.get("latestSourceVerified") == LATEST_SOURCE
         and clarification.get("designSnapshotRetained") == DESIGN_SNAPSHOT
         and clarification.get("confirmationCommit") == OWNER_CONFIRMATION
         and clarification.get("pixelRetest") is False and clarification.get("sourceURLsRetested") is False,
         "QA must recognize the owner/source correction without claiming a new visual or URL retest")
    need(clarification.get("sourceEvidence") == {"file": "qa/actualizacion-fuente-6a00241.json",
                "sha256": digest(BASE / "qa/actualizacion-fuente-6a00241.json")}
         and clarification.get("readingRegistry") == {"file": "qa/versiones-lectura.json",
                "sha256": digest(BASE / "qa/versiones-lectura.json")}, "QA documentary correction evidence changed")
    need(clarification.get("sourceExplanation") == {"file": "qa/ACTUALIZACION-FUENTE-Y-REVISION-PROFESIONAL.md",
                "sha256": digest(BASE / "qa/ACTUALIZACION-FUENTE-Y-REVISION-PROFESIONAL.md")},
         "QA documentary correction explanation changed")
    need(timestamp(clarification.get("time")) >= timestamp(source_update["time"]), "QA correction predates its source evidence")
    derivation = read_json(BASE / "qa/derivacion-y-v2-conservada.json")
    v2_manifest_path = V2 / "manifiesto.json"
    need(digest(v2_manifest_path) == derivation.get("v2ManifestSha256") == V2_MANIFEST_SHA256,
         "Original V2 manifest changed")
    v2_manifest = read_json(v2_manifest_path)
    v2_items = sum((v2_manifest[key] for key in ("files", "references", "sources", "printProofs")), [])
    need(len(v2_items) == 98 and len({x["file"] for x in v2_items}) == 98, "Expected 98 V2 baseline files")
    for entry in v2_items:
        need(digest(confined(V2 / entry["file"])) == entry["sha256"], f'Original V2 changed: {entry["file"]}')
    for file in REQUIRED_EVIDENCE:
        need(annex_file(file).is_file(), f"Missing required evidence: {file}")
    evidence = set(REQUIRED_EVIDENCE) | {x["file"] for x in documents}
    for path in (BASE / "qa").rglob("*"):
        relative = path.relative_to(BASE).as_posix()
        if path.is_file() and path.suffix in {".json", ".md", ".py", ".cjs", ".txt"} \
                and not any(part.startswith("empaquetado-") for part in path.parts) \
                and path.name != "verificacion-final-entrega.json":
            evidence.add(relative)
    runtime = []
    for category in ("proteinas", "aminoacidos", "vitaminas", "minerales", "acidos-grasos", "rendimiento", "plantas", "probioticos", "otros"):
        runtime.extend(f"../sesion-2-v2/art/{category}-{size}.webp" for size in (384, 1024))
    runtime.append("../../../supplements/webp/spirulina.webp")
    licenses = [item(BASE / f, "font-license") for f in LICENSES]
    readings = [item(REPO / f, "reading-document") for f in READING_FILES]
    assets = [item(BASE / f, "existing-runtime-photo") for f in runtime]
    evidence_items = [item(BASE / f, "qa-evidence") for f in sorted(evidence)]
    inputs = {x["file"]: x for x in references + licenses + readings + assets + evidence_items}
    for screen in screens:
        inputs[screen["file"]] = item(BASE / screen["file"], "screen")
    return {"status": "candidates-awaiting-Marcos", "repository": "marcosfeliz28/come-feliz", "branch": "chatgpt/visual",
            "sourceSnapshot": provenance["snapshot"]["commit"], "scope": expected_scope, "files": screens,
            "currentSourceContext": {"record": source_update,
                "evidence": item(BASE / "qa/actualizacion-fuente-6a00241.json", "source-update"),
                "explanation": item(BASE / "qa/ACTUALIZACION-FUENTE-Y-REVISION-PROFESIONAL.md", "source-update-explanation"),
                "meaning": "Historical production snapshot retained; later unchanged catalogue/components and the owner's distinct nutritionist confirmed"},
            "sourceVersions": {"registry": item(BASE / "qa/versiones-fuentes.json", "source-version-registry"),
                "record": source_registry, "logicalInputsPerImage": 11, "physicalSourceVersions": 12,
                "cohortCounts": dict(Counter(s["sourceCohort"] for s in screens)),
                "meaning": "Sixteen original F3 PNGs retain capture sources and dates; four new F4 PNGs use their own final sources"},
            "sourceCompatibility": source_compatibility,
            "references": references, "licenses": licenses, "readingDocuments": readings, "runtimeAssets": assets,
            "readingVersions": {"registry": item(BASE / "qa/versiones-lectura.json", "reading-version-registry"),
                                "record": reading_registry, "typesReadPerImage": 4, "documentVersionsInPackage": 5,
                                "note": "Three invariant global documents plus two real prompt versions; each image read one prompt, not both"},
            "qaEvidence": evidence_items, "inputs": list(inputs.values()), "shown": item(BASE / "qa/mostradas-en-chat.json", "shown-log"),
            "finalDocuments": item(BASE / "qa/documentos-finales.json", "final-document-marker"),
            "v2Preservation": {"manifest": item(v2_manifest_path, "v2-baseline"), "filesChecked": 98,
                               "allHashesMatch": True, "verification": "metadata and bytes; no re-render or visual re-review"},
            "notCertified": ["owner visual approval", "independent clinical audit or undeclared credentials", "native integration", "physical device", "physical print"],
            "packagingScope": "Metadata, exact review tokens, hashes and local links; not computer-vision or new PNG approval"}


class LocalLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.values = []
    def handle_starttag(self, tag, attrs):
        self.values.extend(value for key, value in attrs if key in {"href", "src"} and value)


class LocalOnlyRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        url = urlsplit(newurl)
        need(url.scheme == "http" and url.hostname == "127.0.0.1" and url.port == 8765,
             "Refusing a nonlocal redirect")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


class GalleryCards(LocalLinks):
    def __init__(self):
        super().__init__()
        self.cards, self.groups = [], []
        self.card = self.group = None
    def handle_starttag(self, tag, attrs):
        super().handle_starttag(tag, attrs)
        values = dict(attrs)
        if tag == "section" and values.get("id", "").startswith("grupo-"):
            self.group = []
            self.groups.append(self.group)
        if tag == "article":
            need(self.card is None and self.group is not None, "Invalid gallery article structure")
            self.card = {"attrs": values, "images": [], "links": [], "text": ""}
        if self.card is not None:
            if tag == "img":
                self.card["images"].append(values)
            if tag == "a":
                self.card["links"].append(values.get("href"))
    def handle_data(self, data):
        if self.card is not None:
            self.card["text"] += data
    def handle_endtag(self, tag):
        if tag == "article":
            need(self.card is not None, "Invalid gallery article end")
            self.cards.append(self.card)
            self.group.append(self.card)
            self.card = None
        if tag == "section":
            self.group = None


def verify_package(http=True):
    current = collect_delivery()
    manifest = read_json(BASE / "manifiesto.json")
    for key, expected_value in current.items():
        need(manifest.get(key) == expected_value, f"Manifest differs from current inputs: {key}")
    need(manifest.get("groupSize") in {5, 10}, "Gallery must use groups of five or ten")
    origins = {x["file"]: x["sha256"] for x in current["qaEvidence"] + current["readingDocuments"]}
    need(len(manifest.get("snapshots", [])) == len(origins)
         and {x.get("origin") for x in manifest["snapshots"]} == set(origins), "Missing evidence/reading snapshots")
    for snapshot in manifest["snapshots"]:
        canonical = "evidencias/" + confined(BASE / snapshot["origin"]).relative_to(REPO).as_posix()
        need(snapshot["file"] == canonical and snapshot["sha256"] == origins[snapshot["origin"]]
             and digest(annex_file(snapshot["file"])) == snapshot["sha256"], "Copied evidence hash mismatch")
    gallery = item(BASE / "galeria.html", "gallery")
    need(gallery == manifest.get("gallery"), "Gallery differs from manifest")
    parser = GalleryCards()
    parser.feed((BASE / "galeria.html").read_text(encoding="utf-8"))
    need(len(parser.cards) == 20 and len(parser.groups) == 20 // manifest["groupSize"]
         and all(len(g) == manifest["groupSize"] for g in parser.groups), "Wrong gallery count/groups")
    by_id = {r["id"]: r for r in current["files"]}
    need({c["attrs"].get("data-id") for c in parser.cards} == set(by_id), "Wrong gallery IDs")
    for card in parser.cards:
        attrs = card["attrs"]
        record = by_id[attrs["data-id"]]
        spec = record["spec"]
        need(attrs.get("data-lang") == spec["lang"] and attrs.get("data-theme") == spec["theme"]
             and attrs.get("data-width") == str(spec["width"])
             and attrs.get("data-source-cohort") == record["sourceCohort"]
             and attrs.get("data-scroll") == (spec.get("scrollSelector") or "top"), "Wrong gallery context")
        need(len(card["images"]) == 1 and card["images"][0].get("src") == record["file"]
             and card["images"][0].get("alt") and record["sha256"] in card["text"], "Wrong gallery image/hash")
        required_links = {record["file"], record["renderReport"], record["independentPass"]["report"],
                          record["independentProductPass"]["report"]}
        need(required_links.issubset(card["links"]), "Missing gallery raw/A/B/metadata links")
    expected = {x["file"]: x["sha256"] for x in manifest["inputs"] + manifest["snapshots"] + [gallery]}
    expected["manifiesto.json"] = digest(BASE / "manifiesto.json")
    checksum_file = BASE / "SHA256SUMS.txt"
    parsed = {}
    for line in checksum_file.read_text(encoding="utf-8").splitlines():
        match = re.fullmatch(r"([a-f0-9]{64})  (.+)", line)
        need(match is not None and match[2] not in parsed, "Invalid/duplicate SHA256SUMS line")
        parsed[match[2]] = match[1]
    need(parsed == expected, "Checksum list does not cover exactly the manifested files")
    for file, sha in parsed.items():
        need(digest(confined(BASE / file)) == sha, f"Packaged file changed: {file}")
    linked = set()
    for name in ("galeria.html", "revision.html", "index.html"):
        parser = LocalLinks()
        parser.feed((BASE / name).read_text(encoding="utf-8"))
        for value in parser.values:
            url = urlsplit(value)
            if url.scheme or url.netloc or not url.path:
                continue
            target = confined(BASE / unquote(url.path))
            need(target.is_file(), f"Broken local link: {name}: {value}")
            linked.add(target)
    for entry in current["references"] + current["licenses"] + current["readingDocuments"] + current["runtimeAssets"]:
        linked.add(confined(BASE / entry["file"]))
    if http:
        opener = build_opener(LocalOnlyRedirects())
        for target in sorted(linked):
            url = "http://127.0.0.1:8765/" + quote(target.relative_to(REPO).as_posix(), safe="/._-")
            with opener.open(Request(url, method="HEAD"), timeout=15) as response:
                need(response.status == 200, f"Expected local HTTP 200: {url}")
    return {"status": "PASS metadata, hashes and local HTTP links" if http else "PASS metadata/files; HTTP not checked", "time": datetime.now(timezone.utc).isoformat(),
            "screens": 20, "shownFinalScreens": 20, "references": 12, "logicalSourceInputsPerImage": 11,
            "sourceCohorts": {"RFROZEN3": 16, "RFROZEN4": 4}, "licenses": 2, "readingDocuments": 5,
            "readingTypesPerImage": 4, "promptVersions": 2,
            "originalV2FilesUnchanged": 98, "linkedLocalFiles": len(linked), "http200Checked": http,
            "scope": "No rendering, closing, visual approval, clinical review, app, device or print certification"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--requirements", action="store_true", help="Print required final inputs only")
    args = parser.parse_args()
    if args.requirements:
        print(json.dumps(requirements(), ensure_ascii=False, indent=2))
        return
    print(json.dumps(verify_package(http=True), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
