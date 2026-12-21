"""Standalone tests, including in release worktrees without the private archive."""
from research_tables import bibliography, design_table, SOURCE_CODE_RE, link_source, LINK_INDEX
from urllib.parse import urlparse

fields = ["scientific_importance"] + [str(i) for i in range(1,14)]
scores = [str(i%10+1) for i in range(14)]
for table in [
    dict(headers=["ID","Puanlar (14 sabit sıra)","Oyun kararı"],rows=[["NEU-01",", ".join(scores),"A"]]),
    dict(headers=["ID",*fields,"Karar"],rows=[["NAN-F01",*scores,"A"]])
]:
    result = design_table(table,fields)
    assert result["scale"] == 10
    assert list(map(int,result["rows"][0][1].split(","))) == list(map(int,scores))
    assert result["rows"][0][-1] == "A"
for label in ["Haber satırı (şablon)", "Haber Şablonu"]:
    result=design_table(dict(headers=["ID",label],rows=[["NAN-F01","Duyuru"]]),fields)
    assert result["rows"] == [["NAN-F01","","","","","Duyuru"]]
assert SOURCE_CODE_RE.findall("S01, S22a, S22b") == ["S01","S22a","S22b"]
assert len(bibliography(["- S01: A","- S02 — B","- S03 | C"])["rows"])==3
for k,v in LINK_INDEX.items():
    source=dict(key=k,url="belgelenemedi")
    link_source(source)
    assert source["archive_url"]=="belgelenemedi"
    url=source["url"] if v["kind"]=="reference" else source["related_url"]
    assert urlparse(url).scheme in ("https","http") and urlparse(url).netloc
print("OK compact score tables, news, bibliography, source link types")
