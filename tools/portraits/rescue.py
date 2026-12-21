"""Looks for a freely licensed Commons photo of each held person and, if found, redraws the sketch from it.

    python -B tools/portraits/rescue.py <cache-dir>

The old sketch came from a source that cannot be credited (fair use, unknown website...). A new one is
only accepted when Commons itself states a public-domain / CC0 / CC BY / CC BY-SA licence for the file.
Writes apps/web/src/portraits/<slug>.svg, appends to credits.json and docs/PORTRAITS-RESCUE.md.
"""
from __future__ import annotations
import json, pathlib, re, sys, time, urllib.parse
import cv2, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from sketch import find_face, sketch_svg
from build import api, get, slug, PD  # noqa: E402  (build.main only runs under __main__)

ROOT = pathlib.Path(__file__).resolve().parents[2]
OK = re.compile(r"^(public domain|pd[ -]|cc0|no restrictions|cc by(-sa)? [0-9.]+|attribution)", re.I)
PUB = ROOT / "apps/web/src/portraits"


def safe_api(host: str, **q) -> dict:
    """api() with pacing; an API error body (rate limit) is retried instead of crashing on a missing key."""
    for i in range(4):
        time.sleep(1.0 + i * 4)
        try:
            j = api(host, **q)
        except Exception:
            continue
        if "error" not in j:
            return j
    return {}


def same_person(name: str, text: str) -> bool:
    """Given name and surname must sit together in the text; only single-letter initials may lie between."""
    toks = [t for t in slug(name).split("-") if t]
    first, sur = toks[0], toks[-1]
    w = slug(text).split("-")
    for i, x in enumerate(w):
        if x != first:
            continue
        j = i + 1
        while j < len(w) and len(w[j]) == 1:
            j += 1
        if j < len(w) and w[j] == sur:
            return True
    return False


def candidates(name: str) -> list[str]:
    out: list[str] = []
    j = safe_api("www.wikidata.org", action="wbsearchentities", search=name, language="en", limit=3, type="item")
    for hit in j.get("search", [])[:3]:
        if not same_person(name, hit.get("label", "")):
            continue
        e = safe_api("www.wikidata.org", action="wbgetentities", ids=hit["id"], props="claims")
        for c in e.get("entities", {}).get(hit["id"], {}).get("claims", {}).get("P18", []):
            out.append(c["mainsnak"]["datavalue"]["value"].replace(" ", "_"))
    s = safe_api("commons.wikimedia.org", action="query", list="search", srsearch=name + " portrait", srnamespace=6, srlimit=12)
    for r in s.get("query", {}).get("search", []):
        t = r["title"].removeprefix("File:").replace(" ", "_")
        if same_person(name, t) and re.search(r"\.(jpe?g|png|tiff?)$", t, re.I):
            out.append(t)
    return list(dict.fromkeys(out))


def info(fn: str):
    j = safe_api("commons.wikimedia.org", action="query", prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=900, titles="File:" + fn)
    pages = j.get("query", {}).get("pages", {})
    ii = (next(iter(pages.values()), {}).get("imageinfo") or [{}])[0]
    m = ii.get("extmetadata", {})
    v = lambda k: re.sub(r"<[^>]+>", "", m.get(k, {}).get("value", "")).strip()
    return ii.get("thumburl"), v("LicenseShortName"), v("Artist"), ii.get("descriptionurl", "")


def main(cache: pathlib.Path):
    cache.mkdir(parents=True, exist_ok=True)
    names = {}
    for l in (ROOT / "docs/PORTRAITS.md").read_text("utf-8").splitlines():
        if l.startswith("| ") and "](" in l:
            names[slug(l.split("|")[1].strip())] = l.split("|")[1].strip()
    credits = json.loads((PUB / "credits.json").read_text("utf-8"))
    found, failed = [], []
    for key, name in sorted(names.items()):
        svg = PUB / f"{key}.svg"
        if svg.exists():
            continue
        got = None
        try:
            for fn in candidates(name):
                url, lic, artist, page = info(fn)
                if not url or not OK.match(lic):
                    continue
                img = cv2.imdecode(np.frombuffer(get(url), np.uint8), cv2.IMREAD_COLOR)
                if img is None or find_face(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)) is None:
                    continue
                got = (fn, lic, artist, page, img)
                break
        except Exception as e:
            failed.append((name, f"hata: {e}"))
            continue
        if not got:
            failed.append((name, "Commons'ta serbest lisanslı uygun fotoğraf bulunamadı"))
            continue
        fn, lic, artist, page, img = got
        svg.write_text(sketch_svg(img), "utf-8")
        if not re.match(r"^(public domain|cc0|no restrictions|pd)", lic, re.I):
            credits.append({"name": name, "file": fn, "url": page, "license": lic, "author": artist})
        found.append((name, fn, lic, artist, page))
        print("ok", name, lic, fn)
    (PUB / "credits.json").write_text(json.dumps(credits, ensure_ascii=False, indent=1), "utf-8")
    rows = ["# Bekleyen eskizlerin kurtarılması", "", f"Bulunan: **{len(found)}** · bulunamayan: **{len(failed)}**", "",
            "| Kişi | Dosya | Lisans | Yazar |", "|---|---|---|---|"]
    rows += [f"| {n} | [{f}]({p}) | {l} | {a[:60].replace('|', '/')} |" for n, f, l, a, p in found]
    rows += ["", "## Bulunamayanlar", ""] + [f"- {n} — {w}" for n, w in failed]
    (ROOT / "docs/PORTRAITS-RESCUE.md").write_text("\n".join(rows) + "\n", "utf-8")
    print(len(found), "found,", len(failed), "failed")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]))
