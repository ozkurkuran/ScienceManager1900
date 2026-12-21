from science import ingest, parse, FIELDS
from select_claims import select
from pathlib import Path
import tempfile, sqlite3, json

def table(header,rows):
    return '| '+' | '.join(header)+' |\n| '+' | '.join(['---']*len(header))+' |\n'+''.join('| '+' | '.join(r)+' |\n' for r in rows)+'\n'

def fixture(scope):
    ids=[f'{scope}-{i:02}' for i in range(1,13)]
    return ('# '+scope+' | Test\n'+
        table(['ID','Türkçe ad','Tür','Açıklama','Tarih','Kişi','Kaynak'],[[i,'A','k','d','1900','x','S01'] for i in ids])+
        table(['ID','Ön koşul','Alt','Araç','Kanıt','Etki','Kaynak'],[[i,'a','b','c','d','e','S01'] for i in ids])+
        table(['ID','14 puan','G','E','A','S'],[[i,','.join(['42']*14),'a','b','c','d'] for i in ids])+
        table(['ID','Tetikleyici','G','K','B','M'],[[i,'a','b','c','d','e'] for i in ids])+
        table(['Kod','Eser','Yazar','Yıl','Kayıt','URL','Lisans'],[['S01','work','y','1900','p.1','https://example.org/'+scope,'unknown']]))

with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp); folder=root/'input';folder.mkdir()
    path=folder/'wrong-name.md'
    s=fixture('MAT-1900-1914')
    path.write_text(s,encoding='utf8')
    (folder/'duplicate.md').write_bytes(path.read_bytes())
    out=root/'out'
    r=ingest(folder,out)
    assert r['files']==2 and r['unique']==1 and r['periods']==1 and r['reports'][0]['status']=='pending',r
    h=r['reports'][0]['digest']
    assert r==ingest(folder,out)
    (folder/'other.md').write_text(fixture('PHY-1900-1914'),encoding='utf8')
    assert ingest(folder,out)['periods']==2
    db=sqlite3.connect(out/'research.db')
    chosen=dict(digest=h,line=4,source='S01',id='example.item',kind='concept',predicate='published',type='date',value='1900')
    claim=json.loads(select(db,[chosen]))
    assert claim['source'].endswith('MAT-1900-1914') and claim['rights']=='unknown'
    assert db.execute('select count(*) from proposals').fetchone()[0]==48
    assert not db.execute('pragma foreign_key_check').fetchall()
    db.close()
    path.write_text(s.replace('42,42','42,111').replace('S01','S99',1),encoding='utf8')
    r=ingest(folder,out)
    assert len(r['conflicts'])==1 and any(i['status']=='quarantine' for i in r['reports'])
    assert any('unresolved' in msg for msg in parse(path.read_text('utf8'))[-1])
    assert any('scores' in msg for msg in parse(path.read_text('utf8'))[-1])
    assert parse(s.replace('MAT-1900-1914-06','MAT-1900-1914-04'))[-1]
print('OK research sync, source scope, additions, revisions, selection, quarantine')
# Single-file 1900-2026 reports: 18 IDs, short NEU tables, dash source lists, ISBN locators.
span='NEU-1900-2026'
ids=[f'{span}-{i:02}' for i in range(1,19)]
single=('# '+span+' | Test\n'+
    table(['ID','Türkçe ad','Tür','Açıklama','Tarih','Kişi','Kaynak'],[[i,'A','k','d','1900','x','S01'] for i in ids])+
    table(['ID','Ön koşul','Alt','Araç','Kanıt','Etki','Kaynak'],[[i,'a','b','c','d','e','S02'] for i in ids])+
    table(['ID','Puanlar (14 sabit sıra)','Rol'],[[i,', '.join(['7']*14),'r'] for i in ids])+
    table(['ID','Haber satırı (şablon)'],[[i,'m'] for i in ids])+
    '- S01 — Kitap. DOI: https://doi.org/10.1000/x (lisans: unknown)\n\n'+
    table(['Kod','Eser','Yazar','Yıl','Kayıt','URL','Lisans'],[['S02','work','y','1900','ISBN 0-201-04358-0','belgelenemedi','unknown']]))
scope,variant,rows,refs,problems=parse(single)
assert scope==span and variant=='history' and not problems,problems
assert all(d['scores']==[70]*14 for _,k,_,d in rows if k=='balance')
assert sum(k=='news' for _,k,_,_ in rows)==18
assert parse(single.replace(span+'-18 | 7','XXX-0000-0000-01 | 7'))[-1]
with tempfile.TemporaryDirectory() as tmp:
    folder=Path(tmp)/'input';folder.mkdir()
    (folder/'NEU.md').write_text(single,encoding='utf8')
    r=ingest(folder,Path(tmp)/'out')
    assert r['reports'][0]['status']=='pending' and r['periods']==10,r['periods']
    assert 'NEU-1800-1899' in r['missing'] and 'NEU-2021-2026' not in r['missing']
print('OK single-file reports')
from timeline import unlock, first_year
assert first_year('Gözlem: 1919-05-29; yayın: 1920-01-01', 1915, 1929) == 1919
assert unlock('ilk deney 1916', 1915, 1929, 1920) == 1915  # never before the period
assert unlock('yalnız 1890 kaydı', 1915, 1929, 1921) == 1921  # undated: positional year
print('OK timeline years')
from context import parse as parse_context, value
assert value('0,85') == 0.85 and value('Orta-Yüksek') == 62 and value('-40') == -40
sample = """## 2. Kayıtlar
| ID | Ad | Yıl | Not |
| --- | --- | --- | --- |
| FUN-01 | Vakıf | 1902 / 1911 | x |
## 4. Kurgusal oyun parametreleri
| ID | Bütçe (0-100) | Not |
| --- | --- | --- |
| FUN-01 | 55 | metin |
"""
cols, rows = parse_context(sample, 'FUN')
assert cols == ['Bütçe (0-100)', 'Not'] and rows[0]['start'] == 1902 and rows[0]['end'] == 1911 and rows[0]['params'] == [55, 'metin']
print('OK context tables')
import hashlib, json as _json
from pathlib import Path as _Path
_fields = _json.loads((_Path(__file__).resolve().parent.parent/'packages/content/fields.json').read_text('utf8'))
_body = {k: _fields[k] for k in ('offset', 'entries', 'people')}
_facilities = _json.loads((_Path(__file__).resolve().parent.parent/'packages/content/facilities.json').read_text('utf8'))
assert hashlib.sha256(_json.dumps([_body, _facilities], sort_keys=True).encode()).hexdigest() == _fields['digest']
_reports = {e['report'] for e in _fields['entries']}
assert all(e['question'].count('|') == 1 and e['topic'].count('|') == 1 for e in _fields['entries'])
assert all(p['report'] in _reports and p['start'] <= p['end'] for p in _fields['people']['profiles'])
print('OK expansion fields')
