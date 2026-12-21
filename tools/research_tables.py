"""Normalize compact design tables before the general research importer."""
def design_table(table, score_fields):
    headers = table["headers"]
    if len(headers) < 2 or headers[0].lower() != "id":
        return table
    second = headers[1].lower()
    rows = table["rows"]
    if second in ("haber satırı (şablon)", "haber şablonu"):
        return dict(table, headers=["ID","Tetikleyici","Görünürlük","Kanal","Başlık","Mesaj"],
                    rows=[[key,"","","","",message] for key,message in rows])
    if second == "puanlar (14 sabit sıra)":
        packed = rows
    elif second == "scientific_importance":
        if headers[1:15] != score_fields or len(headers) != 16:
            raise ValueError("Unexpected score column order")
        packed = [[row[0], ",".join(row[1:15]), row[15]] for row in rows]
    else:
        return table
    for key, vector, decision in packed:
        values = [int(s) for s in vector.split(",")]
        if len(values) != 14 or not all(1 <= n <= 10 for n in values):
            raise ValueError(f"Invalid compact score for {key}")
    return dict(table, headers=["ID","14 puan","Gerekçe","Engel","Açılan araştırma","Karar"],
                rows=[[key,vector,"","","",decision] for key,vector,decision in packed], scale=10)

import re
SOURCE_CODE_RE = re.compile(r"\bS\d{2,3}[a-z]?\b")

def bibliography(lines):
    """Expose list bibliographies to the same importer as table bibliographies."""
    rows = []
    for line in lines:
        m = re.match(r"^- (S\d{2,3}[a-z]?)\s*[:|—–-]\s*(.+)$", line.strip())
        if not m:
            continue
        code, text = m.groups()
        match = re.search(r"https?://[^\s<>|\]]+", text)
        url = match.group().rstrip(".,;") if match else ""
        while url.endswith(")") and url.count(")") > url.count("("):
            url = url[:-1]
        rights = re.search(r"lisans:\s*([^)|]+)", text, re.I)
        rows.append([code, text, "", "", "", url, rights[1].strip().rstrip(".") if rights else "unknown"])
    return {"headers":["Kod","Eser","Yazar","Yıl","Konum","URL","Lisans"],"heading":"Kaynakça","rows":rows}

def link_source(source):
    """Keep related references distinct from the URL of an original publication."""
    match = LINK_INDEX.get(source["key"])
    if not match or source["url"].startswith(("https://", "http://")):
        return
    source["archive_url"] = source["url"]
    if match["kind"] == "reference":
        source["url"] = match["url"]
    else:
        source["related_url"] = match["url"]

import json
from pathlib import Path
LINK_INDEX = json.loads(Path(__file__).with_name("source_links.json").read_text(encoding="utf8"))
