"""Build compact read-only career dossiers and fictional scenario identifiers from local packs."""
from pathlib import Path
from collections import Counter,defaultdict
import json,re
from timeline import periods
ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'packages/content'
ARCHIVE=ROOT/'docs/deep-research/Scientific-Legacy-Deep-Research'
PACK=ARCHIVE/'compiled'
def read(p):
    return json.loads(p.read_text(encoding='utf8'))
def clean(text):
    return re.sub(r'\s+', ' ',re.sub(r'</?(?:br|em|strong|sub|sup)\s*/?>|[*`]','',text)).strip()
def by_id(rows):
    result={x['id']:x for x in rows}
    assert len(result)==len(rows)
    return result

def physics(design):
    directory=ARCHIVE/'research/supplements/PHY'
    db=next(directory.glob('*Veritaban*'))
    records=[json.loads(line) for line in db.read_text(encoding='utf8').splitlines() if line.startswith('{"')]
    titles={x['discovery_id']:x for x in records if 'name_tr' in x}
    vectors={x['discovery_id']:[x[k] for k in design['score_fields']] for x in records if 'is_simulation_estimate' in x}
    reports={x['trigger_discovery']:[x['headline_tr'],x['body_tr']] for x in records if 'trigger_discovery' in x}
    for line in (directory/'phy_1900_1914_game.md').read_text(encoding='utf8').splitlines():
        if not line.startswith('| PHY_DISC_'):continue
        key,second,*rest=[x.strip() for x in line.strip('|').split('|')]
        if second[0].isdigit():
            assert key not in vectors
            vectors[key]=[int(x.strip())for x in second.split(',')]
        else:
            assert key not in reports
            reports[key]=rest[-2:]
    assert len(titles)==24 and titles.keys()==reports.keys()==vectors.keys()
    assert all(len(v)==14 and all(0<=x<=100 for x in v) for v in vectors.values())
    # Only direct historical equivalents get links to the original pilot topics.
    match={'1900_001':'PHY01','1912_001':'PHY07','1913_001':'PHY08'}
    return [dict(id=k,topic=match.get(k[-8:],''),title=x['name_tr']+'|'+x['name_en'],scores=vectors[k],
                 headline=clean(reports[k][0]),body=clean(reports[k][1])) for k,x in titles.items()]

def build():
    history=read(PACK/'history.json')
    facts=by_id(history['records'])
    graph=by_id(history['knowledge_graph'])
    src=read(PACK/'sources.json')
    design=read(PACK/'game_design.json')
    future=by_id(read(PACK/'scenarios.json'))
    scores=by_id(design['scores'])
    assert scores.keys()==by_id(design['news']).keys()==facts.keys()|future.keys()
    assert all(x['source_keys'] and set(x['source_keys'])<=src.keys() for x in [*facts.values(),*future.values(),*read(PACK/'context.json')['records']])
    def score(key,field):
        row=scores[key]
        return row['scores'][field]*(10 if row.get('scale')==10 else 1)
    topics=read(DATA/'program.json')['entries']
    links=[(t['key'],t['key'][:3]+'-1900-1914-'+t['key'][3:])for t in topics]
    links.extend((t['key'],rid) for t,(rid,_,_) in zip(read(DATA/'eras.json')['entries'],periods(),strict=True) if not t['fallback'])
    links.extend((t['key'],t['report'])for t in read(DATA/'fields.json')['entries'])
    additions=read(ROOT/'tools/source_links.json')
    dossiers={}
    for key,rid in links:
        if rid not in facts:continue
        row=facts[rid]
        values=list(row['fields'].values())
        extra=[additions[k] for k in row['source_keys'] if k in additions]
        urls=[src[k]['url'] for k in row['source_keys']]+[e['url'] for e in extra if e['kind']=='reference']
        related=next((e['url'] for e in extra if e['kind']=='related'),'')
        publication=next((e['correction'] for e in extra if 'correction' in e),values[-1])
        urls=[u.replace('<','%3C').replace('>','%3E') for u in urls]
        url=next((m.group(0) for u in urls if (m:=re.search(r'https?://[^\s<>"\[\],;]+',u))),'')
        dossiers[key]=dict(id=rid,contribution=clean(values[-2]),publication=clean(publication),url=url,relatedUrl=related if not url else "",
          parent=clean(graph[rid]['fields'].get('Ön koşul','')),
          impact=[score(rid,f) for f in ('scientific_importance','economic_potential','social_impact')])
    scenarios=[]
    for key,row in future.items():
        start,end=map(int,re.findall(r'20\d\d|2100',row['fields']['Ufuk'])[:2])
        scenarios.append(dict(id=key,start=start,end=end,budget=score(key,'funding_need'),risk=score(key,'research_uncertainty'),
          review=score(key,'verification_difficulty'),links=score(key,'interdisciplinary_dep')))
    assert len(scenarios)==132 and len(dossiers)==len(links),(len(dossiers),len(links))
    references=[]
    for key,entry in additions.items():
        source=src[key]
        assert entry['url'].startswith(('https://','http://'))
        references.append(dict(id=key,title=clean(entry.get('correction',source['title'])),url=entry['url'],related=entry['kind']=='related'))
    data=dict(dossiers=dossiers,physics=physics(design),scenarios=scenarios,references=references)
    (DATA/'dossiers.json').write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf8')
    print(len(dossiers),len(data['physics']),len(scenarios),sum(not x['url'] for x in dossiers.values()))
if __name__=='__main__':build()
