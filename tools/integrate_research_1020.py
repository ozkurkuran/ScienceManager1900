#!/usr/bin/env python3
"""
B4 Integration & Verification Pipeline for docs/research-1020/ (1,020 topics).

Reads docs/research-1020/*.jsonl strictly READ-ONLY (never modifies source research
files), validates schema, chronology, bilingual text, prerequisite DAG, source
coverage, and period distribution (1900-29, 1930-60, 1961-90, 1991-2010, 2011-26).

Usage:
  python -B tools/integrate_research_1020.py --report
  python -B tools/integrate_research_1020.py --check
"""
from __future__ import annotations
import argparse
import json
import pathlib
import sys
from collections import Counter, defaultdict

TARGET_FIELDS = ["NAN", "ENE", "BME", "AGR", "ENV", "NEU", "PHA", "PSY", "AER", "INS"]
TARGET_PER_FIELD = 102
PERIODS = [
    ("1900-1929", 1900, 1929),
    ("1930-1960", 1930, 1960),
    ("1961-1990", 1961, 1990),
    ("1991-2010", 1991, 2010),
    ("2011-2026", 2011, 2026),
]
REQUIRED_FIELDS = {"id", "field", "year", "title_tr", "title_en", "question_tr", "question_en", "access", "sources"}


def period_of(year: int) -> str:
    for label, lo, hi in PERIODS:
        if lo <= year <= hi:
            return label
    return "out-of-range"


def load_jsonl(path: pathlib.Path) -> list[dict]:
    if not path.exists():
        return []
    rows = []
    for lineno, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip()
        if not line:
            continue
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError as exc:
            raise ValueError(f"{path}:{lineno}: invalid JSON: {exc}") from exc
    return rows


def audit_all(base_dir: pathlib.Path) -> dict:
    sources_by_id: dict[str, dict] = {}
    for src_file in sorted(base_dir.glob("sources*.jsonl")):
        for row in load_jsonl(src_file):
            sid = row.get("id")
            if sid:
                sources_by_id[sid] = row

    all_records: dict[str, dict] = {}
    per_field: dict[str, dict] = {}
    errors: list[str] = []

    for code in TARGET_FIELDS:
        rec_file = base_dir / f"{code}.jsonl"
        rows = load_jsonl(rec_file)
        periods = Counter()
        access = Counter()
        confidence = Counter()
        seen_titles: set[str] = set()

        for row in rows:
            rid = row.get("id", "<missing>")
            missing = REQUIRED_FIELDS - set(row.keys())
            if missing:
                errors.append(f"{rid}: missing keys {sorted(missing)}")
            if rid in all_records:
                errors.append(f"{rid}: duplicate record ID")
            all_records[rid] = row

            year = row.get("year")
            if not isinstance(year, int) or year < 1900 or year > 2026:
                errors.append(f"{rid}: invalid year {year}")
            else:
                periods[period_of(year)] += 1

            t_en = (row.get("title_en") or "").strip().lower()
            if t_en:
                if t_en in seen_titles:
                    errors.append(f"{rid}: duplicate title_en '{t_en}'")
                seen_titles.add(t_en)

            access[row.get("access", "unknown")] += 1
            confidence[row.get("confidence", "unknown")] += 1

            for sid in row.get("sources") or []:
                if sid not in sources_by_id:
                    errors.append(f"{rid}: missing source {sid}")

        per_field[code] = {
            "count": len(rows),
            "missing": max(0, TARGET_PER_FIELD - len(rows)),
            "ready": len(rows) >= TARGET_PER_FIELD,
            "periods": {lbl: periods[lbl] for lbl, _, _ in PERIODS},
            "access": dict(access),
            "confidence": dict(confidence),
        }

    # Prerequisite DAG & chronology check across all loaded records
    for rid, row in all_records.items():
        year = row.get("year", 2026)
        for pre in row.get("prerequisites") or []:
            if pre in all_records:
                pre_year = all_records[pre].get("year", 1900)
                if pre_year > year:
                    errors.append(f"{rid} ({year}): forward prerequisite {pre} ({pre_year})")

    # Cycle detection (DFS)
    color: dict[str, int] = defaultdict(int)

    def dfs(node: str) -> bool:
        color[node] = 1
        for nxt in all_records.get(node, {}).get("prerequisites") or []:
            if nxt not in all_records:
                continue
            if color[nxt] == 1:
                errors.append(f"Cycle detected involving {node} -> {nxt}")
                return True
            if color[nxt] == 0 and dfs(nxt):
                return True
        color[node] = 2
        return False

    for rid in all_records:
        if color[rid] == 0:
            dfs(rid)

    total = sum(v["count"] for v in per_field.values())
    complete_fields = sum(1 for v in per_field.values() if v["ready"])
    return {
        "totalRecords": total,
        "targetTotal": TARGET_PER_FIELD * len(TARGET_FIELDS),
        "missingTotal": max(0, TARGET_PER_FIELD * len(TARGET_FIELDS) - total),
        "completeFields": complete_fields,
        "totalFields": len(TARGET_FIELDS),
        "sourcesIndexed": len(sources_by_id),
        "errors": errors,
        "perField": per_field,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="B4 1,020-topic audit & integration checker")
    parser.add_argument("--dir", default="docs/research-1020", help="Research directory")
    parser.add_argument("--report", action="store_true", help="Print markdown coverage table")
    parser.add_argument("--check", action="store_true", help="Fail if any schema/DAG errors exist")
    args = parser.parse_args()

    base_dir = pathlib.Path(args.dir)
    if not base_dir.exists():
        print(f"Research directory not found: {base_dir}", file=sys.stderr)
        return 1

    res = audit_all(base_dir)
    if args.report:
        print(f"B4 Research-1020 Readiness: {res['totalRecords']}/{res['targetTotal']} records "
              f"({res['completeFields']}/{res['totalFields']} fields complete, "
              f"{res['sourcesIndexed']} sources, {len(res['errors'])} errors)\n")
        print("| Dal | Kayıt | Eksik | 1900–29 | 1930–60 | 1961–90 | 1991–2010 | 2011–26 | Durum |")
        print("|---|---:|---:|---:|---:|---:|---:|---:|---|")
        for code in TARGET_FIELDS:
            f = res["perField"][code]
            p = f["periods"]
            status = "Hazır" if f["ready"] else f"Eksik ({f['missing']})"
            print(f"| {code} | {f['count']} | {f['missing']} | "
                  f"{p['1900-1929']} | {p['1930-1960']} | {p['1961-1990']} | "
                  f"{p['1991-2010']} | {p['2011-2026']} | {status} |")
    else:
        print(json.dumps(res, ensure_ascii=False, indent=2))

    if args.check and res["errors"]:
        print(f"Found {len(res['errors'])} validation error(s).", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
