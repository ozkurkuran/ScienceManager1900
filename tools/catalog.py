import sqlite3, json, hashlib, sys
from pathlib import Path
from urllib.parse import urlsplit
from stage import check

def encode(x):
    return json.dumps(x, ensure_ascii=False, sort_keys=True, separators=(',',':'))

def connect(db):
    c=sqlite3.connect(db)
    c.execute('PRAGMA foreign_keys=ON')
    if c.execute('pragma user_version').fetchone()[0]==0:
        c.executescript(Path(__file__).with_name('001.sql').read_text('utf8'))
    return c

def issues(rows):
    errors=[]
    values={}
    deps={}
    for r in rows:
        key=r['id'],r['predicate']
        values.setdefault(key,set()).add(encode([r['value'],r.get('unit'),r.get('conditions')]))
        deps.setdefault(r['id'],set())
        if key[1]=='requires': deps[key[0]].add(r['value'])
        u=urlsplit(r['source'])
        if not r['source'].startswith('urn:demo:') and (not u.hostname or u.scheme not in ('http','https')):
            errors.append('unresolved source '+key[0])
    for key,v in values.items():
        if len(v)>1: errors.append('conflict '+' '.join(key))
    known=set()
    while True:
        more={k for k,v in deps.items() if v<=known}-known
        if not more: break
        known.update(more)
    errors.extend('unreachable '+k for k in sorted(deps.keys()-known))
    return errors

def review(c):
    rows=[]
    for batch,line,body,status,reason in c.execute('select * from raw order by batch_id,line'):
        if reason:
            print(batch,line,reason)
            continue
        r=json.loads(body)
        match=c.execute('select entity_id from alias where namespace=? and external_id=?',(r['predicate'],str(r['value']).lower())).fetchone()
        print(batch,line,status,r['id'],match or '-',r['rights'],r['source'])
        rows.append(r)
    print(*issues(rows),sep='\n')

def approve(c,m):
    if not all(m[k] for k in ('version','selected','reviewer','reason')): raise ValueError('decision')
    rows=[]
    with c:
        c.execute('insert into decision values(?,?)',(m['version'],encode(m)))
        for n in sorted(m['selected']):
            raw=c.execute("select body from raw where batch_id=? and line=? and status='pending'",(m['batch'],n)).fetchone()
            if not raw: raise ValueError('pending claim required')
            r=json.loads(raw[0])
            check(r)
            url=r['source']
            if m['sources'].get(url)!=r['rights'] or r['rights'].lower() in ('unknown','restricted'): raise ValueError('unreviewed rights')
            if url.startswith('urn:demo:') != (r['rights']=='synthetic'): raise ValueError('mixed source')
            title=r.get('source_title') or ('Demo' if r['rights']=='synthetic' else None)
            if not title: raise ValueError('source title')
            sid=hashlib.sha256(url.encode()).hexdigest()
            c.execute('insert or ignore into source values(?,?,?,?)',(sid,url,title,r['rights']))
            if c.execute('select rights from source where id=?',(sid,)).fetchone()[0]!=r['rights']: raise ValueError('conflicting rights')
            aliases=dict(m.get('aliases',{}).get(r['id'],{}))
            if r['predicate'] in ('doi','wikidata','orcid','openalex'): aliases[r['predicate']]=r['value']
            matches={a for ns,v in aliases.items() for a, in c.execute('select entity_id from alias where namespace=? and external_id=?',(ns,v.lower()))}
            if len(matches)>1: raise ValueError('ambiguous identity')
            key=next(iter(matches),r['id'])
            c.execute("insert or ignore into entity values(?,?,?,'{}')",(key,r['kind'],r['label']))
            for ns,v in aliases.items(): c.execute('insert or ignore into alias values(?,?,?)',(ns,v.lower(),key))
            r['id']=key
            rows.append(r)
            val={k:r[k] for k in ('type','value','unit','conditions') if k in r}
            c.execute('insert into claim values(?,?,?,?,?,?,?,?,?)',(m['version']+'/'+str(n),key,r['predicate'],encode(val),sid,r['locator'],m['batch'],n,m['reviewer']))
            c.execute("update raw set status='approved' where batch_id=? and line=?",(m['batch'],n))
        if issues(rows): raise ValueError(issues(rows))

def compile_pack(c,version,target):
    manifest=c.execute('select manifest from decision where version=?',(version,)).fetchone()
    if not manifest: raise ValueError('missing decision')
    m=json.loads(manifest[0])
    claims=[]
    for n in m['selected']:
        row=c.execute("""select e.id,e.kind,e.label,a.predicate,a.value_json,s.url,s.title,s.rights,a.locator
        from claim a join source s on a.source_id=s.id join entity e on e.id=a.subject
        join raw r on a.batch_id=r.batch_id and r.line=a.line where a.id=? and r.status='approved'""",(version+'/'+str(n),)).fetchone()
        if not row or row[7]!=m['sources'].get(row[5]) or (row[7]=='synthetic')!=(target=='demo'): raise ValueError('source/target')
        claims.append(dict(zip('id kind label predicate data source source_title rights locator'.split(),row))|json.loads(row[4]))
        del claims[-1]['data']
    claims.sort(key=lambda r:(r['id'],r['predicate'],r['source'],r['locator']))
    if issues(claims): raise ValueError(issues(claims))
    data=encode(claims).encode()
    if len(data)>5*1024**2: raise ValueError('pack size')
    return encode(dict(schemaVersion=1,engineRange='1.x',balanceVersion=json.loads((Path(__file__).parent.parent/'packages/content/balance.json').read_text('utf8'))['version'],packVersion=version,
        sources={r['source']:r['rights'] for r in claims},sha256=hashlib.sha256(data).hexdigest(),claims=claims)).encode()

if __name__=='__main__':
    action,db,*args=sys.argv[1:]
    c=connect(db)
    if action=='review': review(c)
    elif action=='approve': approve(c,json.loads(Path(args[0]).read_text('utf-8-sig')))
    elif action=='compile': Path(args[2]).write_bytes(compile_pack(c,*args[:2]))
    else: raise ValueError(action)
