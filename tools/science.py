"""Local research intake. Reports are untrusted candidate material, never auto-approved."""
from pathlib import Path
from collections import defaultdict, Counter
from hashlib import sha256
import json, re, sqlite3
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
RESULTS = ROOT/'docs/deep-research/Scientific-Legacy-Deep-Research/research/history'
OUT = ROOT/'scratch/science'
FIELDS = """scientific_importance tech_importance economic_potential social_impact theoretical_difficulty experimental_difficulty engineering_difficulty funding_need interdisciplinary_dep research_uncertainty serendipity_potential verification_difficulty commercialization_difficulty rival_intensity""".split()
COLUMNS = dict(
    history="id label kind description dates contributors publication",
    knowledge="id prerequisite alternative capability evidence impact refs",
    environment="kind label dates related description refs",
    balance="id scores rationale delay unlock decisions",
    news="id trigger visibility channel headline message",
    bibliography="code title author year locator link rights")
# Single-file reports cover the game's whole span with one ID series (18 records).
SPAN = '1900-2026'
PERIODS = '1800-1899 1900-1914 1915-1929 1930-1945 1946-1960 1961-1975 1976-1990 1991-2000 2001-2010 2011-2020 2021-2026'.split()
DOMAINS = 'PHY BIO CHE MED MAT AST CSE EEE GEO MEC MSE'.split()
ID = r'[A-Z]{3}-\d{4}-\d{4}-\d\d'
SCHEMA = """
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS report(digest TEXT PRIMARY KEY, scope TEXT, variant TEXT, status TEXT, issues TEXT);
CREATE TABLE IF NOT EXISTS file(path TEXT PRIMARY KEY, digest TEXT REFERENCES report);
CREATE TABLE IF NOT EXISTS entry(digest TEXT REFERENCES report, line INTEGER, kind TEXT, local_id TEXT, body TEXT CHECK(json_valid(body)), PRIMARY KEY(digest,line));
CREATE INDEX IF NOT EXISTS by_id ON entry(digest,local_id,kind);
CREATE TABLE IF NOT EXISTS citation(digest TEXT, line INTEGER, code TEXT, resolved INTEGER, FOREIGN KEY(digest,line) REFERENCES entry, PRIMARY KEY(digest,line,code));
CREATE VIEW IF NOT EXISTS current_entry AS SELECT e.*,r.scope,r.variant,r.status FROM entry e JOIN report r USING(digest) WHERE EXISTS(SELECT 1 FROM file f WHERE f.digest=e.digest);
CREATE VIEW IF NOT EXISTS proposals AS SELECT * FROM current_entry WHERE kind IN ('news','balance','simulation_parameters','news_templates');
CREATE VIEW IF NOT EXISTS candidates AS SELECT * FROM current_entry WHERE kind NOT IN ('news','balance','simulation_parameters','news_templates');
"""
def encode(x):
    return json.dumps(x,ensure_ascii=False,sort_keys=True,allow_nan=False)

def codes(text):
    text=re.sub(r'S(\d{1,3})\s*[-–]\s*S?(\d{1,3})',lambda m:' '.join('S%02d'%i for i in range(int(m[1]),int(m[2])+1)) if int(m[1])<=int(m[2]) else m[0],text)
    return sorted(set(re.findall(r'\bS\d{1,3}[a-z]?\b',text)))

def link(text):
    text=text.replace(r'\:',':')
    url=re.search(r'https?://[^\s<>\]]+',text)
    if url: return url[0].removesuffix(')') if '](' in text else url[0]
    doi=re.search(r'10\.\d{4,9}/\S+',text)
    if doi: return 'https://doi.org/'+doi[0]
    isbn=re.search(r'ISBN[:\s]*((?:97[89][-\s]?)?(?:\d[-\s]?){9}[\dX])',text)
    return 'https://openlibrary.org/isbn/'+re.sub(r'[-\s]','',isbn[1]) if isbn else ''

def table(header):
    head=header[0].strip('* ').lower()
    if head=='kod': return 'bibliography'
    if head=='tür': return 'environment'
    if head=='cihaz': return 'archive_device'
    if head=='id':
        if '14' in header[1]: return 'balance'
        if 'tetik' in header[1].lower() or 'haber' in header[1].lower(): return 'news'
        if len(header)==8: return 'archive_person'
        if len(header)==9: return 'archive_journal'
        if 'ön ko' in header[1].lower(): return 'knowledge'
        if 'türk' in header[1].lower(): return 'history'
    return 'other'

def parse(text):
    rows=[]; issues=[]; references=[]; lines=text.splitlines()
    first=next((x for x in lines if x.strip()),'')
    scope=re.search(r'[A-Z]{3}-\d{4}-\d{4}',first)
    variant=next((x for x in ['GAME','TOPICS','ARCHIVE'] if '-'+x in first),'history')
    if 'discoveries.jsonl' in text: variant='legacy'
    scope=scope[0] if scope and first.startswith('# ') else 'PHY-1900-1914' if variant=='legacy' else 'unknown'
    block=None; section=None; header=[]; kind=None
    for n,raw in enumerate(lines,1):
        line=raw.strip().replace(r'\_','_')
        section_match=re.fullmatch(r'##\s+\**(\w+)\.jsonl\**',line)
        if section_match: section=section_match[1]
        if line.startswith(chr(96)*3):
            block=None if block else section or 'ignore'
            continue
        if block:
            if line and block!='ignore':
                try:
                    obj=json.loads(raw)
                    encode(obj)
                    key=next(iter(obj.values()))
                    if block=='simulation_parameters': obj['scores']=[obj.get(k) for k in FIELDS]
                    if block=='simulation_parameters' and not all(type(v)==int and 0<=v<=100 for v in obj['scores']):issues.append(f'{n}: invalid legacy scores')
                    if block=='news_templates': key=obj.get('trigger_discovery') or obj.get('trigger_event')
                    rows.append((n,block,str(key),obj))
                except (ValueError,AttributeError,StopIteration): issues.append(f'{n}: invalid JSONL')
            continue
        topic=re.match(r'### \**(PHY-EXT-\d+) ',line)
        if topic:
            body=[]
            for part in lines[n:]:
                if part.startswith('##'): break
                if part.strip():body.append(part)
            rows.append((n,'topic',topic[1],dict(label=line.split('|',1)[-1].strip(' *'),card='\n'.join(body))))
        source=re.match(r'^[-*]\s+\**(S\d+)\**\s*[:—–]\s*(.*)',line)
        if source:
            rows.append((n,'bibliography',source[1],dict(code=source[1],title=source[2],link=link(source[2]),rights='unknown',locator='')))
        if not line.startswith('|'):
            header=[]
            continue
        cells=[x.strip().replace(r'\|','|') for x in re.split(r'(?<!\\)\|',line.strip('|'))]
        if not header:
            header=cells
            kind=table(header) if len(header)>1 else 'other'
            continue
        if re.fullmatch('[-: ]+',cells[0]): continue
        names=COLUMNS[kind].split() if kind in COLUMNS else header
        # Short balance (ID, scores, role) and news (ID, message) tables, as in NEU.
        if kind=='balance' and len(header)==3: names=['id','scores','rationale']
        if kind=='news' and len(header)==2: names=['id','message']
        if len(cells)!=len(names):
            issues.append(f'{n}: {kind} columns {len(cells)}/{len(names)}')
            continue
        cells[0]=cells[0].strip('* '+chr(96))
        data=dict(zip(names,cells))
        if kind in ('news','history','balance','knowledge') and any(not value for value in cells):issues.append(f'{n}: empty field')
        if kind=='balance':
            tokens=cells[1].strip('*[] '+chr(96)).split(',')
            data['scores']=[int(x) for x in tokens if re.fullmatch(r'\s*[0-9]{1,3}\s*',x)]
            if len(tokens)!=14 or len(data['scores'])!=14 or max(data['scores'])>100:
                issues.append(f'{n}: invalid scores')
            # The short table scores on 1-10; bring it to the common 0-100 scale.
            if len(names)==3 and data['scores'] and max(data['scores'])<=10:
                data['scores']=[x*10 for x in data['scores']]; data['scale']=10
        rows.append((n,kind,cells[0],data))
    if block: issues.append('unclosed JSONL')
    groups=defaultdict(list)
    for n,k,i,d in rows: groups[k].append(i)
    if variant=='history':
        if scope=='unknown' and groups['history']:
            scope=groups['history'][0].rsplit('-',1)[0]
            issues.append('missing report heading')
        total=max(12,len(groups['history']))
        expected={f'{scope}-{j:02}' for j in range(1,total+1)}
        for k in ('history','knowledge','balance','news'):
            if Counter(groups[k])!=Counter(expected):issues.append(f'{k}: ID mismatch ({len(groups[k])}/{total})')
    if variant=='GAME':
        for k,total in [('balance',15),('news',20)]:
            if len(set(groups[k]))!=total or len(groups[k])!=total:issues.append(f'{k}: incomplete supplement')
    if variant=='TOPICS' and not all(Counter(groups[k])==Counter(groups['topic']) and len(groups[k])==6 for k in ('news','balance')):
        issues.append('topic mismatch')
    if variant=='legacy':
        for k in ['simulation_parameters','news_templates']:
            if set(groups[k])-set(groups['discoveries']+groups['failed_theories']+groups['historical_events']): issues.append(k+' orphan')
    sources={}
    for n,k,i,d in rows:
        if k=='bibliography':
            if i in sources: issues.append(f'{n}: repeated source {i}')
            sources[i]=link(d['link']) or link(d.get('locator',''))
            try:
                if not urlsplit(sources[i]).hostname: sources[i]=''
            except ValueError: sources[i]=''
            if not sources[i]: issues.append(f'{n}: no URL/DOI {i}')
    for n,k,i,d in rows:
        if k in ('history','knowledge','environment') or k.startswith('archive_'):
            refs=codes(list(d.values())[-1])
            if not refs: issues.append(f'{n}: missing source code')
            for code in refs:
                references.append((n,code,bool(sources.get(code))))
                if not sources.get(code): issues.append(f'{n}: unresolved {code}')
    if variant=='history' and not re.fullmatch(r'# [*]*[A-Z]{3}-[0-9]{4}-[0-9]{4}.*',first):
        if 'missing report heading' not in issues: issues.append('missing report heading')
    if not rows: issues.append('no data')
    return scope,variant,rows,references,issues

def ingest(folder=RESULTS,out=OUT):
    if not folder.is_dir(): raise FileNotFoundError(folder)
    out.mkdir(parents=True,exist_ok=True)
    db=sqlite3.connect(out/'research.db')
    db.executescript(SCHEMA)
    reports={}; paths=defaultdict(list)
    for path in sorted(folder.rglob('*.md')):
        raw=path.read_bytes()
        h=sha256(raw).hexdigest()
        paths[h].append(path.relative_to(folder).as_posix())
        if h in reports:continue
        try: reports[h]=parse(raw.decode('utf-8-sig'))
        except UnicodeDecodeError: reports[h]=('unknown','invalid',[],[],['invalid UTF-8'])
    if not reports: raise ValueError('No reports, keeping prior inventory')
    inventory=[]; coverage=defaultdict(list)
    with db:
        db.execute('DELETE FROM file')
        for h,(scope,variant,rows,refs,issues) in reports.items():
            status='quarantine' if issues else 'pending'
            db.execute('INSERT INTO report VALUES(?,?,?,?,?) ON CONFLICT(digest) DO UPDATE SET scope=excluded.scope,variant=excluded.variant,status=excluded.status,issues=excluded.issues',(h,scope,variant,status,encode(issues)))
            db.execute('DELETE FROM citation WHERE digest=?',(h,))
            db.execute('DELETE FROM entry WHERE digest=?',(h,))
            db.executemany('INSERT INTO entry VALUES(?,?,?,?,?)',[(h,n,k,i,encode(d)) for n,k,i,d in rows])
            db.executemany('INSERT INTO citation VALUES(?,?,?,?)',[(h,*ref) for ref in refs])
            db.executemany('INSERT INTO file VALUES(?,?)',[(p,h) for p in paths[h]])
            counts=dict(Counter(k for _,k,_,_ in rows))
            if variant=='history' and re.fullmatch(ID,scope+'-01') and scope[4:] in PERIODS and counts.get('history'):coverage[scope].append(h)
            if variant=='history' and re.fullmatch(ID,scope+'-01') and scope[4:]==SPAN and counts.get('history'):
                for period in PERIODS[1:]: coverage[scope[:3]+'-'+period].append(h)
            inventory.append(dict(digest=h,scope=scope,variant=variant,status=status,files=paths[h],counts=counts,issues=issues))
    domains=sorted(set(DOMAINS)|{p.name for p in folder.iterdir() if p.is_dir() and re.fullmatch('[A-Z]{3}',p.name)}|{s[:3] for s in coverage})
    result=dict(expected=len(domains)*len(PERIODS),domains=domains,files=sum(map(len,paths.values())),unique=len(paths),periods=len(coverage),reports=inventory,
        missing=[f'{d}-{p}' for d in domains for p in PERIODS if f'{d}-{p}' not in coverage],
        conflicts={k:v for k,v in coverage.items() if len(v)>1})
    (out/'inventory.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
    references=defaultdict(list)
    for digest,n,code,source in db.execute("""SELECT c.digest,c.line,c.code,b.body FROM citation c
          LEFT JOIN current_entry b ON c.digest=b.digest AND c.code=b.local_id AND b.kind='bibliography'
          WHERE EXISTS (SELECT 1 FROM file f WHERE f.digest=c.digest) ORDER BY c.code"""):
        src=json.loads(source) if source else {}
        references[digest,n].append(code+' · '+src.get('title','?')+' · '+link(src.get('link','')))
    entries=[dict(digest=h,line=n,kind=k,id=i,body=json.loads(body),refs=references[h,n])
             for h,n,k,i,body in db.execute("SELECT digest,line,kind,local_id,body FROM current_entry ORDER BY scope,digest,line")]
    db.close()
    template=Path(__file__).with_name('research.html').read_text('utf8')
    data=encode(dict(result,entries=entries,fields=FIELDS)).replace('<',r'\u003c')
    (out/'index.html').write_text(template.replace('__DATA__',data),encoding='utf8')
    return result

if __name__=='__main__':
    import sys
    r=ingest(Path(sys.argv[1]) if len(sys.argv)>1 else RESULTS)
    print(f"{r['files']} files, {r['unique']} distinct files, {r['periods']}/{r['expected']} history periods")
    print(OUT/'index.html')
    for item in r['reports']:
        if item['issues']:print(item['scope'],item['variant'],len(item['issues']),item['issues'][:3])
