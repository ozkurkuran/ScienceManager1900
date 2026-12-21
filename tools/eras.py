"""Build fictional topic parameters from local design scores. Never export historical claims."""
from pathlib import Path
import hashlib, json, sqlite3, sys

base = Path(__file__).resolve().parent
db = sqlite3.connect((Path(sys.argv[1]) if len(sys.argv)>1 else base.parent/'scratch/science/research.db').resolve().as_uri()+'?mode=ro',uri=True)
# Secondary fields provide period-level game modifiers only.
partners={'PHY':['AST','MEC'],'BIO':['GEO'],'CHE':['MSE'],'MED':['EEE'],'MAT':['CSE']}
def modifier(domain,year):
    rows=db.execute("""SELECT body FROM proposals WHERE status='pending' AND kind='balance'
            AND variant='history' AND scope LIKE ?""",(domain+'-'+str(year)+'-%',)).fetchall()
    if len(rows)!=12: return 0
    return round(sum(json.loads(row[0])['scores'][8] for row in rows)/120)
foundation={domain:modifier(domain,1800) for domain in partners}
entries = []
for line in (base/'eras.txt').read_text('utf8').splitlines():
    if line[:4].isdigit():
        start,end=map(int,line.split())
        continue
    key,title=line.split(' ',1)
    field=key[:3]
    fallback=key=='BIO00'
    if fallback:
        scores=[75,50,45,60,70,30,30,36,60,55,40,55,50,60]
    else:
        rows=db.execute("""select body from proposals where status='pending' and variant='history'
             and kind='balance' and local_id=?""",(f'{field}-{start}-{end}-{key[3:]}',)).fetchall()
        if len(rows)!=1: raise ValueError((key,start,len(rows)))
        scores=json.loads(rows[0][0])['scores']
    second=len(entries)%2
    span=end-start+1
    year=start+int(span*(len(entries)%10)/10)
    if end==2026 and len(entries)%10==9: year=2026
    partner=partners[field][second%len(partners[field])]
    entries.append(dict(partner=partner,transfer=modifier(partner,start),key=f'{field}{start}_{second}',topic=title,year=year,era=start,mode=(second if field in ['PHY','CHE'] else 2),
        effort=round((1+sum(scores[4:7])/170)*min(2.6,span/4),2),
        probability=round(1-scores[9]/300,3),cost=25*scores[7],interest=scores[0]/100,
        review=2+scores[11]//35,competition=scores[13],chance=scores[10],fallback=fallback))
assert len(entries)==90
out=dict(entries=entries,foundation=foundation)
out['digest']=hashlib.sha256(json.dumps(out,sort_keys=True).encode()).hexdigest()
(base.parent/'packages/content/eras.json').write_bytes((json.dumps(out,ensure_ascii=False,indent=2)+'\n').encode('utf8'))
