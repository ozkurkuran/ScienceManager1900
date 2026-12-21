"""Builds sketch portraits for the historical profiles from public-domain pictures.

    python -B tools/portraits/build.py <cache-dir>

Only pictures whose Commons licence is public domain or CC0 are used; everyone else
keeps the generic portrait. Writes apps/web/src/portraits/*.svg and docs/PORTRAITS.md.
"""
from __future__ import annotations
import json, pathlib, re, sys, time, unicodedata, urllib.parse, urllib.request
import cv2, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from sketch import crop_portrait, find_face, sketch_svg

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "apps/web/src/portraits"
UA = {"User-Agent": "ScienceManagerPortraits/1.0 (educational game art; public-domain sources only)"}
# Sources whose crop came out too faint or too tight to read as a face; they keep the generic portrait.
REJECTED = {"ignaz-semmelweis", "kitasato-shibasaburo"}
PD = re.compile(r"^(public domain|pd[ -]|pd$|cc0|no restrictions)", re.I)


def slug(name: str) -> str:
    s = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def get(url: str, tries=4) -> bytes:
    for i in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except Exception:
            time.sleep(6 + 8 * i)
    raise RuntimeError(url)


def api(host: str, **q) -> dict:
    return json.loads(get(f"https://{host}/w/api.php?format=json&" + urllib.parse.urlencode(q)))


def lead_file(name: str):
    j = api("en.wikipedia.org", action="query", prop="pageimages", piprop="name", redirects=1, titles=name)
    page = next(iter(j["query"]["pages"].values()))
    if "pageimage" in page:
        return page["pageimage"]
    j = api("en.wikipedia.org", action="query", generator="search", gsrsearch=name, gsrlimit=1, prop="pageimages", piprop="name")
    for page in j.get("query", {}).get("pages", {}).values():
        return page.get("pageimage")


def file_info(fn: str):
    j = api("commons.wikimedia.org", action="query", prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=900, titles="File:" + fn)
    ii = next(iter(j["query"]["pages"].values())).get("imageinfo", [{}])[0]
    meta = ii.get("extmetadata", {})
    val = lambda k: re.sub(r"<[^>]+>", "", meta.get(k, {}).get("value", "")).strip()
    return ii.get("thumburl"), val("LicenseShortName"), val("Artist"), ii.get("descriptionurl", "")


def main(cache: pathlib.Path):
    cache.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    names = sorted({p["name"] for p in json.loads((ROOT / "packages/content/scientists.json").read_text("utf-8"))})
    names += json.loads((ROOT / "tools/portraits/extra-names.json").read_text("utf-8")) if (ROOT / "tools/portraits/extra-names.json").exists() else []
    rows, skipped = [], []
    for name in sorted(set(names)):
        key = slug(name)
        meta_f = cache / (key + ".json")
        try:
            if meta_f.exists():
                info = json.loads(meta_f.read_text("utf-8"))
            else:
                fn = lead_file(name)
                info = {"file": fn}
                if fn:
                    url, lic, artist, page = file_info(fn)
                    info.update(url=url, license=lic, artist=artist, page=page)
                    if url and PD.match(lic):
                        (cache / (key + ".img")).write_bytes(get(url))
                meta_f.write_text(json.dumps(info), "utf-8")
                time.sleep(1.2)
            if key in REJECTED:
                skipped.append((name, "eskiz okunaklı değil"))
                continue
            if not info.get("url") or not PD.match(info.get("license", "")):
                skipped.append((name, "lisans: " + (info.get("license") or "yok")))
                continue
            img = cv2.imdecode(np.frombuffer((cache / (key + ".img")).read_bytes(), np.uint8), cv2.IMREAD_COLOR)
            if img is None or find_face(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)) is None:
                skipped.append((name, "yüz bulunamadı"))
                continue
            (OUT / (key + ".svg")).write_text(sketch_svg(img), "utf-8")
            rows.append((name, key, info))
            print("ok", name)
        except Exception as e:  # keep going; the failure is listed below
            skipped.append((name, f"hata: {e}"))
    lines = ["# Portre eskizleri", "",
             "Tarihi karakterlerin portreleri, Wikimedia Commons'ta kamu malı (public domain) veya CC0 olarak işaretli",
             "görsellerden `tools/portraits/build.py` ile çizgi eskize çevrilir. Lisansı uygun olmayan veya yüzü",
             "bulunamayan kişiler genel portresini korur.", "", f"Eskiz çizilen: **{len(rows)}** · çizilmeyen: **{len(skipped)}**", "",
             "## Kaynaklar", "", "| Kişi | Dosya | Lisans | Sanatçı/Fotoğrafçı |", "|---|---|---|---|"]
    for name, key, i in rows:
        lines.append(f"| {name} | [{i['file']}]({i['page']}) | {i['license']} | {i['artist'][:60].replace('|', '/')} |")
    lines += ["", "## Çizilmeyenler", ""] + [f"- {n} — {why}" for n, why in skipped]
    (ROOT / "docs/PORTRAITS.md").write_text("\n".join(lines) + "\n", "utf-8")
    print(len(rows), "drawn,", len(skipped), "skipped")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]))
