"""python stage.py candidates.jsonl catalog.db   (Python 3.11+, UTF-8)"""
import sys, sqlite3, json, hashlib, re, datetime, pathlib, math

def valid_date(d):
    if not isinstance(d,str) or not re.fullmatch(r'[0-9]{4}(-[0-9]{2}(-[0-9]{2})?)?',d):
        raise ValueError("date precision")
    return datetime.date.fromisoformat(d+'-01'*(2-d.count('-')))

def check(obj):
    if not isinstance(obj,dict): raise ValueError("object required")
    for field in ('id','kind','label','predicate','source','locator','rights'):
        if not isinstance(obj.get(field),str) or not obj[field].strip(): raise ValueError(field)
    if not re.fullmatch('[a-z][a-z0-9_.-]{1,119}',obj['id']): raise ValueError("id")
    if not obj['source'].startswith(('https://','http://','urn:demo:')): raise ValueError('source')
    v=obj['value']
    if v is None: raise ValueError("missing value")
    if obj.get('type')=='date': valid_date(v)
    elif obj.get('type')=='quantity':
        if type(v) not in (int,float) or not math.isfinite(v) or not obj.get('unit'): raise ValueError("quantity/unit")
    elif obj.get('type')!='text' or not isinstance(v,str) or not v.strip(): raise ValueError("type/value")
    if obj['source'].startswith('urn:demo:') and obj['rights']!='synthetic': raise ValueError("demo only")

def run(path,db):
    data=pathlib.Path(path).read_bytes()
    digest=hashlib.sha256(data).hexdigest()
    con=sqlite3.connect(db)
    try:
        con.execute('PRAGMA foreign_keys=ON')
        if not con.execute("SELECT 1 FROM sqlite_master WHERE name='batch'").fetchone():
            con.executescript(pathlib.Path(__file__).with_name('catalog.sql').read_text('utf8'))
        with con:
            if con.execute("INSERT OR IGNORE INTO batch(id,digest) VALUES(?,?)",(digest,digest)).rowcount:
                for i,line in enumerate(data.decode('utf-8-sig').splitlines(),1):
                    if not line.strip(): continue
                    status,reason='pending',None
                    try: check(json.loads(line))
                    except (KeyError,ValueError,TypeError,OverflowError) as e: status,reason='quarantine',str(e)
                    con.execute('INSERT INTO raw VALUES(?,?,?,?,?)',(digest,i,line,status,reason))
        return dict(con.execute('SELECT status,count(*) FROM raw WHERE batch_id=? GROUP BY status',(digest,)))
    finally: con.close()
if __name__=='__main__': print(run(*sys.argv[1:]))
