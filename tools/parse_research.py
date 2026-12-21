#!/usr/bin/env python3
"""Parse Scientific Legacy Markdown research reports into normalized JSON packs.

Usage:
    python -B tools/parse_research.py

Reads from:
    docs/deep-research/Scientific-Legacy-Deep-Research/research/{history,scenarios,context}
Writes to:
    docs/deep-research/Scientific-Legacy-Deep-Research/compiled/
"""
from __future__ import annotations

import hashlib
import json
import pathlib
import re
from typing import Any
from research_tables import design_table, bibliography, SOURCE_CODE_RE, link_source

ROOT = pathlib.Path(__file__).resolve().parent.parent
RESEARCH_DIR = ROOT / "docs" / "deep-research" / "Scientific-Legacy-Deep-Research" / "research"
OUT_DIR = ROOT / "docs" / "deep-research" / "Scientific-Legacy-Deep-Research" / "compiled"

SCORE_FIELDS = [
    "scientific_importance",
    "tech_importance",
    "economic_potential",
    "social_impact",
    "theoretical_difficulty",
    "experimental_difficulty",
    "engineering_difficulty",
    "funding_need",
    "interdisciplinary_dep",
    "research_uncertainty",
    "serendipity_potential",
    "verification_difficulty",
    "commercialization_difficulty",
    "rival_intensity",
]

SEP_RE = re.compile(r"^\|[\s:\-|]+\|$")
HEADING_RE = re.compile(r"^(#{1,6})\s+(.*)$")
ID_TOKEN_RE = re.compile(r"`?([A-Z]{2,5}-(?:F\d{2}|\d{4}-\d{4}-\d{2}|\d{2}))`?")


def strip_md_cell(cell: str) -> str:
    return cell.strip().strip("`").strip()


def split_row(line: str) -> list[str]:
    line = line.strip()
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|"):
        line = line[:-1]
    return [c.strip() for c in line.split("|")]


def parse_tables(text: str) -> list[dict[str, Any]]:
    """Return every Markdown table with its nearest heading context."""
    lines = text.splitlines()
    heading_stack: list[tuple[int, str]] = []
    tables: list[dict[str, Any]] = []
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        hm = HEADING_RE.match(line)
        if hm:
            lvl = len(hm.group(1))
            title = hm.group(2).strip()
            while heading_stack and heading_stack[-1][0] >= lvl:
                heading_stack.pop()
            heading_stack.append((lvl, title))
            i += 1
            continue

        if (
            line.startswith("|")
            and i + 1 < len(lines)
            and SEP_RE.match(lines[i + 1].strip())
        ):
            headers = split_row(line)
            i += 2
            rows: list[list[str]] = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(split_row(lines[i]))
                i += 1
            tables.append(
                {
                    "heading": " > ".join(h[1] for h in heading_stack),
                    "headers": headers,
                    "rows": rows,
                }
            )
            continue
        i += 1
    return tables


def classify_table(headers: list[str], heading: str) -> str:
    h = " ".join(x.lower() for x in headers)
    hd = heading.lower()
    if "kod" in h and ("url" in h or "doi" in h or "lisans" in h):
        return "sources"
    if "14 puan" in h or ("puan" in h and "gerekçe" in h):
        return "scores"
    if "tetikleyici" in h and "mesaj" in h:
        return "news"
    if "ön koşul" in h or "bilgi ağı" in hd:
        return "knowledge_graph"
    if "dönem ortamı" in hd or ("tür" in h and "ilgili id" in h):
        return "environment"
    if "ufuk" in h and "varsayım" in h:
        return "scenarios"
    if "kurgusal oyun" in hd or "oyun parametre" in hd:
        return "context_game_params"
    if "oyuna etkisi" in h or "evrimi" in hd or "dinamik" in hd:
        return "dynamics"
    if headers and headers[0].strip().lower() == "id":
        return "records"
    return "other"


def extract_id(cell: str) -> str:
    m = ID_TOKEN_RE.search(cell)
    return m.group(1) if m else strip_md_cell(cell)


def parse_score_vector(cell: str) -> dict[str, int] | None:
    cleaned = strip_md_cell(cell)
    parts = [p.strip() for p in cleaned.split(",") if p.strip()]
    if len(parts) != 14:
        return None
    try:
        vals = [int(p) for p in parts]
    except ValueError:
        return None
    if not all(0 <= v <= 100 for v in vals):
        return None
    return dict(zip(SCORE_FIELDS, vals))


def namespaced_sources(filename: str, text: str, valid_local_codes: set[str]) -> list[str]:
    found = sorted(set(SOURCE_CODE_RE.findall(text)))
    return [f"{filename}::{c}" for c in found if c in valid_local_codes]


def parse_file(path: pathlib.Path, category: str) -> dict[str, Any]:
    raw = path.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    text = raw.decode("utf-8-sig")
    lines = text.splitlines()
    title = next((l.lstrip("#").strip() for l in lines if l.strip().startswith("#")), path.stem)

    rel = path.relative_to(RESEARCH_DIR).as_posix()
    code = path.parent.name
    period_match = re.search(r"(\d{4}-\d{4}(?:-SCENARIO)?)", path.stem)
    period = period_match.group(1) if period_match else "unknown"

    tables = parse_tables(text) + [bibliography(lines)]
    sources: list[dict[str, Any]] = []
    valid_local_codes: set[str] = set()
    warnings: list[str] = []

    # First pass: sources
    for t in tables:
        if classify_table(t["headers"], t["heading"]) != "sources":
            continue
        for row in t["rows"]:
            if len(row) < 6:
                warnings.append(f"{rel}: short source row ({len(row)} cols)")
                continue
            local_code = strip_md_cell(row[0])
            if not SOURCE_CODE_RE.fullmatch(local_code):
                continue
            valid_local_codes.add(local_code)
            sources.append(
                {
                    "key": f"{path.name}::{local_code}",
                    "file": rel,
                    "local_code": local_code,
                    "title": strip_md_cell(row[1]),
                    "author": strip_md_cell(row[2]) if len(row) > 2 else "",
                    "year": strip_md_cell(row[3]) if len(row) > 3 else "",
                    "locator": strip_md_cell(row[4]) if len(row) > 4 else "",
                    "url": strip_md_cell(row[5]) if len(row) > 5 else "",
                    "rights": strip_md_cell(row[6]) if len(row) > 6 else "unknown",
                }
            )

    records: list[dict[str, Any]] = []
    scenarios: list[dict[str, Any]] = []
    knowledge_graph: list[dict[str, Any]] = []
    environment: list[dict[str, Any]] = []
    dynamics: list[dict[str, Any]] = []
    scores: list[dict[str, Any]] = []
    news: list[dict[str, Any]] = []
    context_game_params: list[dict[str, Any]] = []

    for t in tables:
        t = design_table(t, SCORE_FIELDS)
        kind = classify_table(t["headers"], t["heading"])
        if kind == "sources":
            continue
        headers = t["headers"]
        for row in t["rows"]:
            if len(row) != len(headers):
                warnings.append(
                    f"{rel}: col mismatch in {kind} ({len(row)} vs {len(headers)})"
                )
            row_dict = {headers[idx]: row[idx] for idx in range(min(len(headers), len(row)))}
            src_keys = namespaced_sources(path.name, " ".join(row), valid_local_codes)
            base_meta = {
                "file": rel,
                "code": code,
                "period": period,
                "source_keys": src_keys,
            }

            if kind == "records":
                rid = extract_id(row[0])
                records.append({"id": rid, "fields": row_dict, **base_meta})
            elif kind == "scenarios":
                sid = extract_id(row[0])
                scenarios.append(
                    {
                        "id": sid,
                        "kind": "scenario",
                        "fictional": True,
                        "fields": row_dict,
                        **base_meta,
                    }
                )
            elif kind == "knowledge_graph":
                rid = extract_id(row[0])
                knowledge_graph.append({"id": rid, "fields": row_dict, **base_meta})
            elif kind == "environment":
                environment.append({"fields": row_dict, **base_meta})
            elif kind == "dynamics":
                dynamics.append({"fields": row_dict, **base_meta})
            elif kind == "scores":
                rid = extract_id(row[0])
                vec = parse_score_vector(row[1]) if len(row) > 1 else None
                if vec is None:
                    warnings.append(f"{rel}: invalid 14-score vector for {rid}")
                scores.append(
                    {
                        "id": rid,
                        "fictional": True,
                        "scores": vec,
                        **({"scale": t["scale"]} if "scale" in t else {}),
                        "rationale": row[2] if len(row) > 2 else "",
                        "blocker": row[3] if len(row) > 3 else "",
                        "unlocks": row[4] if len(row) > 4 else "",
                        "player_choices": row[5] if len(row) > 5 else "",
                        "file": rel,
                        "code": code,
                        "period": period,
                    }
                )
            elif kind == "news":
                rid = extract_id(row[0])
                news.append(
                    {
                        "id": rid,
                        "fictional": True,
                        "trigger": row[1] if len(row) > 1 else "",
                        "visibility": row[2] if len(row) > 2 else "",
                        "channel": row[3] if len(row) > 3 else "",
                        "headline": row[4] if len(row) > 4 else "",
                        "message": row[5] if len(row) > 5 else "",
                        "file": rel,
                        "code": code,
                        "period": period,
                    }
                )
            elif kind == "context_game_params":
                rid = extract_id(row[0])
                context_game_params.append(
                    {
                        "id": rid,
                        "fictional": True,
                        "fields": row_dict,
                        "file": rel,
                        "code": code,
                        "period": period,
                    }
                )

    return {
        "file": rel,
        "category": category,
        "code": code,
        "period": period,
        "title": title,
        "sha256": digest,
        "sources": sources,
        "records": records,
        "scenarios": scenarios,
        "knowledge_graph": knowledge_graph,
        "environment": environment,
        "dynamics": dynamics,
        "scores": scores,
        "news": news,
        "context_game_params": context_game_params,
        "warnings": warnings,
    }


def write_json(path: pathlib.Path, data: Any) -> str:
    payload = json.dumps(data, ensure_ascii=False, indent=2)
    path.write_text(payload, encoding="utf-8")
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    history_data: dict[str, Any] = {
        "records": [],
        "knowledge_graph": [],
        "environment": [],
    }
    scenarios_data: list[dict[str, Any]] = []
    context_data: dict[str, Any] = {
        "records": [],
        "dynamics": [],
    }
    game_design_data: dict[str, Any] = {
        "fictional": True,
        "score_fields": SCORE_FIELDS,
        "scores": [],
        "news": [],
        "context_game_params": [],
    }
    sources_data: dict[str, dict[str, Any]] = {}
    files_manifest: list[dict[str, Any]] = []
    all_warnings: list[str] = []

    for category in ("history", "scenarios", "context"):
        cat_dir = RESEARCH_DIR / category
        if not cat_dir.exists():
            continue
        for md_path in sorted(cat_dir.rglob("*.md")):
            parsed = parse_file(md_path, category)
            all_warnings.extend(parsed["warnings"])

            for s in parsed["sources"]:
                link_source(s)
                sources_data[s["key"]] = s

            if category == "history":
                history_data["records"].extend(parsed["records"])
                history_data["knowledge_graph"].extend(parsed["knowledge_graph"])
                history_data["environment"].extend(parsed["environment"])
            elif category == "scenarios":
                scenarios_data.extend(parsed["scenarios"])
            elif category == "context":
                context_data["records"].extend(parsed["records"])
                context_data["dynamics"].extend(parsed["dynamics"])

            game_design_data["scores"].extend(parsed["scores"])
            game_design_data["news"].extend(parsed["news"])
            game_design_data["context_game_params"].extend(parsed["context_game_params"])

            files_manifest.append(
                {
                    "file": parsed["file"],
                    "category": category,
                    "code": parsed["code"],
                    "period": parsed["period"],
                    "sha256": parsed["sha256"],
                    "counts": {
                        "sources": len(parsed["sources"]),
                        "records": len(parsed["records"]),
                        "scenarios": len(parsed["scenarios"]),
                        "knowledge_graph": len(parsed["knowledge_graph"]),
                        "environment": len(parsed["environment"]),
                        "scores": len(parsed["scores"]),
                        "news": len(parsed["news"]),
                        "context_game_params": len(parsed["context_game_params"]),
                    },
                    "warnings": len(parsed["warnings"]),
                }
            )

    hashes = {
        "history.json": write_json(OUT_DIR / "history.json", history_data),
        "scenarios.json": write_json(OUT_DIR / "scenarios.json", scenarios_data),
        "context.json": write_json(OUT_DIR / "context.json", context_data),
        "game_design.json": write_json(OUT_DIR / "game_design.json", game_design_data),
        "sources.json": write_json(OUT_DIR / "sources.json", sources_data),
    }

    manifest = {
        "schema_version": "scientific-legacy-compiled-v1",
        "totals": {
            "files": len(files_manifest),
            "history_records": len(history_data["records"]),
            "history_knowledge_graph": len(history_data["knowledge_graph"]),
            "history_environment": len(history_data["environment"]),
            "scenarios": len(scenarios_data),
            "context_records": len(context_data["records"]),
            "context_dynamics": len(context_data["dynamics"]),
            "design_scores": len(game_design_data["scores"]),
            "design_news": len(game_design_data["news"]),
            "context_game_params": len(game_design_data["context_game_params"]),
            "sources": len(sources_data),
            "warnings": len(all_warnings),
        },
        "outputs_sha256": hashes,
        "warnings_sample": all_warnings[:50],
        "files": files_manifest,
    }
    write_json(OUT_DIR / "manifest.json", manifest)

    print("=== Scientific Legacy Compiled Research Summary ===")
    for k, v in manifest["totals"].items():
        print(f"  {k:26s}: {v}")
    if all_warnings:
        print(f"\nFirst {min(10, len(all_warnings))} warnings:")
        for w in all_warnings[:10]:
            print(f"  - {w}")


if __name__ == "__main__":
    main()
