"""Dala özel kaynak dosyalarını sources.jsonl içinde birleştirir: python docs/research-1020/merge_sources.py [klasör]
Kimlikler korunur. Aynı kimlik veya aynı DOI iki kez geçerse durur. Birleştirilen dal dosyaları silinir."""
import json, glob, os, sys

base = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
main = os.path.join(base, "sources.jsonl")
parts = sorted(glob.glob(os.path.join(base, "sources-*.jsonl")))
rows, ids, dois = [], set(), set()
for f in [main] + parts:
    for line in open(f, encoding="utf-8"):
        if not line.strip():
            continue
        s = json.loads(line)
        doi = (s.get("doi") or "").lower()
        if s["id"] in ids or (doi and doi in dois):
            sys.exit(f"çakışma: {s['id']} {doi} ({os.path.basename(f)})")
        ids.add(s["id"])
        if doi:
            dois.add(doi)
        rows.append(s)
with open(main, "w", encoding="utf-8", newline="\n") as out:
    out.write("".join(json.dumps(s, ensure_ascii=False) + "\n" for s in rows))
for f in parts:
    os.remove(f)
print(f"{len(rows)} kaynak birleştirildi; {len(parts)} dal dosyası kaldırıldı")
