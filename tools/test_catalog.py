from catalog import *
from stage import run
import tempfile
root=Path(__file__).parent
with tempfile.TemporaryDirectory() as tmp:
    db=Path(tmp)/'t.db'
    for _ in range(2):
        assert run(root/'demo.jsonl',db)=={'pending':2,'quarantine':1}
    c=connect(db)
    assert c.execute('select count(*) from raw').fetchone()==(3,)
    assert not c.execute('PRAGMA foreign_key_check').fetchall()
    m=json.loads((root/'decision.demo.json').read_text('utf8'))
    try: approve(c,m|{'selected':[1,3]})
    except ValueError: pass
    else: raise AssertionError()
    assert c.execute('select count(*) from claim').fetchone()==(0,)
    approve(c,m)
    assert compile_pack(c,m['version'],'demo')==compile_pack(c,m['version'],'demo')
    r=json.loads(c.execute('select body from raw where line=2').fetchone()[0])
    try: check(r|{'unit':''})
    except ValueError: pass
    else: raise AssertionError()
    assert len(issues([r,r|{'value':3,'source':'https://'},r|{'predicate':'requires','value':'missing'}]))==3
    from extend import extend
    data=compile_pack(c,m['version'],'demo')
    mapping=dict(reviewer='test',reason='demo',digest=hashlib.sha256(data).hexdigest(),en={'demo.scope':'Scope'},
        questions={'demo.scope':dict(material='demo.scope',property='demo.scope',variable='demo.scope',mode=0,probability=.5,work=1)})
    assert extend(data,mapping,12)['questions'][0][-1]==-1
    mapping['questions']['demo.scope']['requires']='demo.scope'
    try: extend(data,mapping,12)
    except ValueError: pass
    else: raise AssertionError()
    c.close()
print('OK catalog')
