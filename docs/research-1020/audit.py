"""Denetim: python docs/research-1020/audit.py [klasör] [DAL]
Kayıt şemasını, kaynak kimliklerini, cihaz yıllarını, bağlantıları ve yinelenen başlıkları denetler; dal/dönem/erişim/cihaz sayımlarını yazar."""
import json, sys, glob, os, re
from collections import Counter

base = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
only = sys.argv[2] if len(sys.argv) > 2 else None
FIELDS = "NAN ENE BME AGR ENV NEU PHA PSY AER INS".split()
REQ = ("id field year historical_event_tr contributors title_tr title_en question_tr question_en method_tr "
       "observable_tr uncertainty_tr access required_devices optional_devices alternatives prerequisites "
       "supporting related_fields sources confidence notes_tr").split()
DEV = "name function first_available_year source_id".split()

errs = []
src = {}
for f in sorted(glob.glob(os.path.join(base, "sources*.jsonl"))):
    for n, line in enumerate(open(f, encoding="utf-8"), 1):
        if not line.strip(): continue
        try: s = json.loads(line)
        except Exception as e: errs.append(f"{os.path.basename(f)}:{n} bad json {e}"); continue
        if s["id"] in src: errs.append(f"duplicate source id {s['id']}")
        src[s["id"]] = s
        if not (s.get("doi") or s.get("url")): errs.append(f"{s['id']}: no doi/url")
recs = {}
for fld in FIELDS:
    f = os.path.join(base, f"{fld}.jsonl")
    if not os.path.exists(f): continue
    for n, line in enumerate(open(f, encoding="utf-8"), 1):
        if not line.strip(): continue
        try: r = json.loads(line)
        except Exception as e: errs.append(f"{fld}.jsonl:{n} bad json {e}"); continue
        if r.get("id") in recs: errs.append(f"duplicate record id {r.get('id')}")
        recs[r["id"]] = r

def period(y):
    return "1900-29" if y < 1930 else "1930-60" if y <= 1960 else "1961-90" if y <= 1990 else "1991-2010" if y <= 2010 else "2011-26"

for i, r in recs.items():
    for k in REQ:
        if k not in r: errs.append(f"{i}: missing {k}")
    if not re.match(r"^[A-Z]{3}-X\d{3}$", i) or r.get("field") != i[:3]: errs.append(f"{i}: bad id/field")
    if not (1900 <= r.get("year", 0) <= 2026): errs.append(f"{i}: year out of range")
    acc = r.get("access")
    if acc not in ("theory", "shared", "single", "multi"): errs.append(f"{i}: bad access")
    req, opt = r.get("required_devices", []), r.get("optional_devices", [])
    if acc == "theory" and req: errs.append(f"{i}: theory with devices")
    if acc in ("shared", "single", "multi") and not req: errs.append(f"{i}: no required device")
    if acc == "multi" and len(req) < 2: errs.append(f"{i}: multi needs >=2 devices")
    if not r.get("sources"): errs.append(f"{i}: no sources")
    for s in r.get("sources", []):
        if s not in src: errs.append(f"{i}: unknown source {s}")
    for d in req + opt + r.get("alternatives", []):
        if not isinstance(d, dict): errs.append(f"{i}: device not object"); continue
        for k in DEV:
            if k not in d: errs.append(f"{i}: device missing {k}")
        if d.get("source_id") not in src: errs.append(f"{i}: device source {d.get('source_id')}")
        if isinstance(d.get("first_available_year"), int) and d["first_available_year"] > r["year"]:
            errs.append(f"{i}: device '{d.get('name')}' available after project year")
    for l in r.get("prerequisites", []) + r.get("supporting", []):
        if re.match(r"^[A-Z]{3}1900_\d\d$", l): continue
        if l == i: errs.append(f"{i}: self link"); continue
        if l not in recs: errs.append(f"{i}: broken link {l}"); continue
        if recs[l]["year"] > r["year"]: errs.append(f"{i}: forward link {l} ({recs[l]['year']})")

# cycles (same-year links can form cycles)
graph = {i: [l for l in r.get("prerequisites", []) + r.get("supporting", []) if l in recs] for i, r in recs.items()}
state = {}
def dfs(u, stack):
    state[u] = 1
    for v in graph[u]:
        if state.get(v) == 1: errs.append(f"cycle {' -> '.join(stack + [u, v])}")
        elif not state.get(v): dfs(v, stack + [u])
    state[u] = 2
for u in graph:
    if not state.get(u): dfs(u, [])

for key in ("title_tr", "title_en"):
    c = Counter(r[key].strip().lower() for r in recs.values() if key in r)
    errs += [f"duplicate {key}: {t}" for t, n in c.items() if n > 1]
dois = Counter((s.get("doi") or "").lower() for s in src.values() if s.get("doi"))
errs += [f"duplicate doi in sources: {d}" for d, n in dois.items() if n > 1]

sel = [r for r in recs.values() if not only or r["field"] == only]
print("records", len(sel), "/ sources", len(src))
for fld in FIELDS:
    rs = [r for r in recs.values() if r["field"] == fld]
    if not rs or (only and fld != only): continue
    ids = sorted(int(r["id"][5:]) for r in rs)
    missing = [n for n in range(1, 103) if n not in ids]
    print(f"\n{fld}: {len(rs)} kayıt; eksik {len(missing)}; sıradaki {fld}-X{missing[0]:03d}" if missing else f"\n{fld}: {len(rs)} kayıt; tamam")
    print("  dönem", dict(sorted(Counter(period(r["year"]) for r in rs).items())))
    print("  erişim", dict(Counter(r["access"] for r in rs)))
    print("  güven", dict(Counter(r["confidence"] for r in rs)))
    print("  cihaz", dict(Counter(d["name"] for r in rs for d in r["required_devices"]).most_common(12)))
used = {s for r in recs.values() for s in r.get("sources", [])} | {d.get("source_id") for r in recs.values() for d in r.get("required_devices", []) + r.get("optional_devices", []) + r.get("alternatives", []) if isinstance(d, dict)}
print("\nkullanılmayan kaynaklar", sorted(set(src) - used))
errs = [e for e in errs if not only or only in e or "source" in e]
print("HATALAR", len(errs))
for e in errs: print(" ", e)
