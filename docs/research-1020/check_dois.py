"""DOI denetimi: python docs/research-1020/check_dois.py <sources-DAL.jsonl>
Her DOI'yi Crossref'te açar; başlık benzerliği ve yıl farkını raporlar."""
import json, sys, time, urllib.request, urllib.parse, difflib, re

def norm(t: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (t or "").lower()).strip()

bad = 0
for line in open(sys.argv[1], encoding="utf-8"):
    s = json.loads(line)
    doi = s.get("doi")
    if not doi:
        continue
    url = "https://api.crossref.org/works/" + urllib.parse.quote(doi)
    m, err = None, None
    for attempt in range(6):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "research-check/1.0"})
            m = json.load(urllib.request.urlopen(req, timeout=30))["message"]
            break
        except urllib.error.HTTPError as e:
            err = e
            if e.code == 404:
                break
            time.sleep(2 ** attempt)
        except Exception as e:
            err = e
            time.sleep(2 ** attempt)
    if m is None:
        bad += 1
        print(f"NOTFOUND {s['id']} {doi} {err}")
        continue
    title = (m.get("title") or [""])[0]
    year = (m.get("issued", {}).get("date-parts") or [[None]])[0][0]
    a, b = norm(title), norm(s.get("title", ""))
    ratio = 1.0 if (a and b and (a.startswith(b) or b.startswith(a))) else difflib.SequenceMatcher(None, a, b).ratio()
    yd = abs((year or 0) - (s.get("year") or 0))
    if ratio < 0.6 or yd > 1:
        bad += 1
        print(f"MISMATCH {s['id']} {doi} ratio={ratio:.2f} year {s.get('year')} vs {year}\n   ours: {s.get('title','')[:90]}\n   cref: {title[:90]}")
    time.sleep(0.05)
print("problems", bad)
