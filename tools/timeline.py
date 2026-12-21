"""Derive topic unlock years and prerequisites from the local research reports.

The unlock year is two years before the first dated event a report gives for the
topic inside its period, never before the period starts. A prerequisite is the
explicit report ID when it names a topic of the game; otherwise the topic follows
the latest earlier topic of its own field. Output feeds Edition 2 only.
"""
from pathlib import Path
import hashlib, json, re, sqlite3, sys

base = Path(__file__).resolve().parent
ROOT = base.parent
ID = re.compile(r'[A-Z]{3}-\d{4}-\d{4}-\d\d')
LEAD = 2


def periods():
    """Era entries in game order, with the report ID each was drawn from."""
    rows = []
    for line in (base/'eras.txt').read_text('utf8').splitlines():
        if line[:4].isdigit():
            start, end = map(int, line.split())
            continue
        key = line.split(' ', 1)[0]
        rows.append((f'{key[:3]}-{start}-{end}-{key[3:]}', start, end))
    return rows


def first_year(text, start, end):
    years = [int(y) for y in re.findall(r'(?<!\d)(1[89]\d\d|20[0-2]\d)(?!\d)', text)]
    inside = [y for y in years if start <= y <= end]
    return min(inside) if inside else None


def unlock(text, start, end, fallback):
    year = first_year(text, start, end)
    return fallback if year is None else max(start, min(end, year - LEAD))


def build(db, program, eras):
    def body(kind, local):
        row = db.execute("""SELECT body FROM current_entry WHERE status='pending' AND variant='history'
                AND kind=? AND local_id=?""", (kind, local)).fetchone()
        return json.loads(row[0]) if row else None

    count = len(program['entries'])
    ids = [f"{e['key'][:3]}-1900-1914-{e['key'][3:]}" for e in program['entries']]
    years = [1900] * count
    fields = [e['key'][:3] for e in program['entries']]
    parents = [next((i for i, p in enumerate(program['entries']) if p['key'] == e['parent']), -1)
               for e in program['entries']]
    explicit = 0
    for (local, start, end), entry in zip(periods(), eras['entries'], strict=True):
        q = len(ids)
        history = body('history', local)
        years.append(unlock(history['dates'], start, end, entry['year']) if history and not entry['fallback'] else entry['year'])
        ids.append(local)
        fields.append(entry['key'][:3])
        # A parent must unlock no later than its child, so the order (year, index) stays acyclic.
        earlier = lambda p: (years[p], p) < (years[q], q)
        knowledge = body('knowledge', local)
        named = [ids.index(m) for m in ID.findall(knowledge['prerequisite'] if knowledge else '') if m in ids]
        named = [p for p in named if earlier(p)]
        if named:
            explicit += 1
            parents.append(max(named, key=lambda p: (years[p], p)))
            continue
        lineage = [p for p in range(q) if fields[p] == fields[q] and earlier(p)]
        parents.append(max(lineage, key=lambda p: (years[p], p)) if lineage else -1)
    out = dict(years=years, requires=parents, explicit=explicit)
    out['digest'] = hashlib.sha256(json.dumps(out, sort_keys=True).encode()).hexdigest()
    return out


if __name__ == '__main__':
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT/'scratch/science/research.db'
    db = sqlite3.connect(path.resolve().as_uri()+'?mode=ro', uri=True)
    content = ROOT/'packages/content'
    out = build(db, json.loads((content/'program.json').read_text('utf8')),
                json.loads((content/'eras.json').read_text('utf8')))
    (content/'timeline.json').write_bytes((json.dumps(out, indent=1)+'\n').encode('utf8'))
    print(len(out['years']), 'topics,', out['explicit'], 'explicit prerequisites')
