"""Compile an explicit mapping from reviewed entities into additional physics questions."""
from catalog import encode, compile_pack, connect
from pathlib import Path
import json, sys, hashlib, math

def extend(data, mapping, base):
    if not mapping['reviewer'] or not mapping['reason']: raise ValueError('review')
    if mapping['digest']!=hashlib.sha256(data).hexdigest(): raise ValueError('pack mismatch')
    pack=json.loads(data)
    if pack['schemaVersion']!=1 or pack['engineRange']!='1.x': raise ValueError('version')
    labels={r['id']:r['label'] for r in pack['claims']}
    extras=dict(version=pack['packVersion'],questions=[],work=[],probability=[],sources=sorted(pack['sources']))
    waiting=dict(mapping['questions'])
    indices={}
    while waiting:
        for key,row in sorted(waiting.items()):
            requirement=row.get('requires')
            if requirement and requirement not in indices: continue
            if row['mode'] not in (0,1) or not 0<=row['probability']<=1 or not 0<row['work']<=1000: raise ValueError('simulation parameters')
            if key not in labels: raise ValueError('unknown target')
            names=[]
            for field in ('material','property','variable'):
                entity=row[field]
                names.append(labels[entity]+'|'+mapping['en'][entity])
            indices[key]=base+len(indices)
            extras['questions'].append(names+[row['mode'],indices.get(requirement,-1)])
            extras['work'].append(row['work'])
            extras['probability'].append(row['probability'])
            del waiting[key]
            break
        else: raise ValueError('unreachable')
    return extras

if __name__=='__main__':
    db,version,selection,out=sys.argv[1:]
    data=compile_pack(connect(db),version,'public')
    base=json.loads((Path(__file__).parent.parent/'packages/content/demo.json').read_text('utf8'))
    result=extend(data,json.loads(Path(selection).read_text('utf8')),len(base['questions']))
    Path(out).write_bytes(encode(result).encode())

