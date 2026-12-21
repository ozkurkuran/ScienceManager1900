"""Compile dated, player-facing records. Keep the legacy edition pack stable."""
import json
from context import ROOT, build


def compile_records(source):
    rows = []
    for kind in "POL ECO ACC ETH SOC UNI COM JRN AWD EDU PAT".split():
        for r in source["areas"][kind]["records"]:
            p = r["params"][int(kind == "UNI"):]
            assert r["start"] and isinstance(p[0], (int, float))
            rows.append(dict(kind=kind, id=r["id"], label=r["label"],
                             start=r["start"], end=r["end"] or r["start"],
                             a=p[0], b=p[1] if isinstance(p[1], (float, int)) else 0, c=p[2] if isinstance(p[2], (float, int)) else 0,
                             access=p[3] if kind == "JRN" else ""))
    return rows


if __name__ == "__main__":
    rows = compile_records(build())
    (ROOT / "packages/content/historical.json").write_text(
        "[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n]\n",
        encoding="utf8", newline="\n")
