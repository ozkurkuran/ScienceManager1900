"""Version-pinned fictional game design, with no historical text or asserted outcomes."""
from science import ROOT, OUT, FIELDS, encode
from pathlib import Path
import sqlite3, json, hashlib

def compile_program(db, spec):
    result=[]
    used=set()
    for key,topic,variable,mode,parent in spec['entries']:
        domain=key[:3]
        if key in used or (parent and parent not in used) or mode not in (0,1,2):
            raise ValueError(key)
        used.add(key)
        if domain in spec['reports']:
            digest=spec['reports'][domain]
            scope=domain+'-1900-1914'
            local=scope+'-'+key[3:]
            rows=db.execute("""SELECT body FROM current_entry WHERE kind='balance' AND status='pending'
                    AND digest=? AND scope=? AND local_id=?""",(digest,scope,local)).fetchall()
            if len(rows)!=1: raise ValueError('Missing selected balance '+local)
            scores=dict(zip(FIELDS,json.loads(rows[0][0])['scores'],strict=True))
            effort=round(0.5+(scores['theoretical_difficulty']+scores['experimental_difficulty']+scores['engineering_difficulty'])/120,2)
            probability=round(1-scores['research_uncertainty']/250,3)
            cost=scores['funding_need']*25
            interest=scores['scientific_importance']/100
            review=2+scores['verification_difficulty']//35
        elif key in ('MAT01','MAT02'):
            effort,probability,cost,interest,review=1.8,.8,250,.75,3
        else: raise ValueError(key)
        result.append(dict(key=key,topic=topic,variable=variable,mode=mode,parent=parent,
                        effort=effort,probability=probability,cost=cost,interest=interest,review=review))
    return dict(version=spec['version'],digest=hashlib.sha256(encode(result).encode()).hexdigest(),entries=result)

if __name__=='__main__':
    db=sqlite3.connect(OUT/'research.db')
    spec=json.loads(Path(__file__).with_name('program.json').read_text('utf8'))
    program=compile_program(db,spec)
    target=OUT/'program.json'
    target.write_bytes((json.dumps(program,ensure_ascii=False,indent=2)+'\n').encode())
    print(target,program['digest'])
