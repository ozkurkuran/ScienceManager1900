"""Extract explicitly selected statements to stage.py input. No automatic approval."""
from science import OUT, encode, link
from stage import check
import json, sqlite3, sys
from pathlib import Path

def select(db,spec):
    output=[]
    for item in spec:
        h,line,code=item['digest'],item['line'],item['source']
        row=db.execute("""SELECT e.body,s.body FROM candidates e JOIN citation c USING(digest,line)
        JOIN candidates s ON e.digest=s.digest AND c.code=s.local_id AND s.kind='bibliography'
        WHERE e.kind='history' AND e.status='pending' AND e.digest=? AND e.line=? AND c.code=? AND c.resolved=1""",
                       (h,line,code)).fetchone()
        if not row: raise ValueError('Missing, quarantined or unresolved selection')
        record,source=map(json.loads,row)
        claim={key:item[key] for key in ['id','kind','predicate','type','value','unit','conditions'] if key in item}
        claim.update(label=item.get('label',record['label']),source=link(source['link']),source_title=source['title'],
                     rights=source['rights'] or 'unknown',locator=source['locator'] or item.get('locator',''),
                     origin=dict(digest=h,line=line,code=code,local_id=record['id']))
        check(claim)
        output.append(encode(claim))
    if not output:raise ValueError('No selections')
    return '\n'.join(output)+'\n'

if __name__=='__main__':
    db=sqlite3.connect(OUT/'research.db')
    claims=select(db,json.loads(Path(sys.argv[1]).read_text('utf-8-sig')))
    Path(sys.argv[2]).write_bytes(claims.encode())
