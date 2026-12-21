"""Dallar arası yineleme taraması: python docs/research-1020/crosscheck.py [klasör]
Aynı DOI'yi kaynak gösteren veya aynı yılda ortak katkıcısı olan farklı dallardaki kayıtları listeler."""
import json, glob, os, sys, re
from collections import defaultdict
from itertools import combinations

base = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
src = {}
for f in glob.glob(os.path.join(base, "sources*.jsonl")):
    for line in open(f, encoding="utf-8"):
        if line.strip():
            s = json.loads(line); src[s["id"]] = s
recs = []
for f in glob.glob(os.path.join(base, "[A-Z][A-Z][A-Z].jsonl")):
    recs += [json.loads(l) for l in open(f, encoding="utf-8") if l.strip()]

def surname(name: str) -> str:
    return re.sub(r"[^a-zçğıöşü]", "", name.split()[-1].lower()) if name.strip() else ""

by_doi = defaultdict(set)
for r in recs:
    for sid in r["sources"]:
        d = (src.get(sid, {}).get("doi") or "").lower()
        if d:
            by_doi[d].add(r["id"])
print("== Aynı DOI'yi kullanan farklı dallardaki kayıtlar")
for d, ids in sorted(by_doi.items()):
    if len({i[:3] for i in ids}) > 1:
        print(f"  {d}: {sorted(ids)}")
print("== Aynı yıl ± 1 ve ortak katkıcı (farklı dallar)")
for a, b in combinations(recs, 2):
    if a["field"] == b["field"] or abs(a["year"] - b["year"]) > 1:
        continue
    common = {surname(x) for x in a["contributors"]} & {surname(x) for x in b["contributors"]} - {""}
    if common:
        print(f"  {a['id']} ({a['year']}, {a['title_tr']}) <> {b['id']} ({b['year']}, {b['title_tr']}) ortak: {sorted(common)}")
