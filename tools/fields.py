"""Build the expansion fields' topics from fields.txt and the local research DB.

Each line of fields.txt names one report record and gives it a fictional,
concept-level title. Parameters come from the record's design scores the same
way eras.py derives them. Unlock years and prerequisites follow timeline.py:
two years before the first dated event in the record, and an explicit report
prerequisite when it names a game topic, otherwise the previous topic of the
same field. Founding-field topics (founding.txt) keep only named prerequisites,
and those of the 1900-1914 period take the effort scale of the original 1900
topics. Only records whose sources all resolve are accepted.

Topics are appended after the original and era topics, so earlier topic
indexes and saves stay valid. Output: packages/content/fields.json.
"""
from pathlib import Path
import hashlib, json, re, sqlite3, sys
from collections import defaultdict

base = Path(__file__).resolve().parent
ROOT = base.parent
sys.path.insert(0, str(base))
from timeline import ID, unlock  # noqa: E402

PERIODS = [(1900, 1914), (1915, 1929), (1930, 1945), (1946, 1960), (1961, 1975),
           (1976, 1990), (1991, 2000), (2001, 2010), (2011, 2020), (2021, 2026)]
# Measurement kind per field, cycled over its topics: 0 optical, 1 electrical,
# 2 without a general device (field instrument or analysis).
MODES = {
    'AST': [0], 'GEO': [2], 'EEE': [1], 'MEC': [0, 1], 'MSE': [0, 1], 'CSE': [2],
    'AIM': [2], 'NAN': [0, 1], 'ENE': [1, 0], 'BME': [1, 2], 'AGR': [2], 'ENV': [2],
    'NEU': [1, 2], 'PHA': [2], 'PSY': [2], 'AER': [0, 1], 'INS': [0, 1],
}


def period_of(year):
    return next((s, e) for s, e in PERIODS if s <= year <= e)


def load(db):
    cit = defaultdict(list)
    for d, l, res in db.execute('SELECT digest,line,resolved FROM citation'):
        cit[(d, l)].append(res)
    rows = {}
    for d, l, lid, kind, status, body in db.execute(
            """SELECT digest,line,local_id,kind,status,body FROM current_entry
               WHERE variant='history'"""):
        rows[(lid, kind)] = (json.loads(body), status, cit[(d, l)])
    return rows


def usable(rows, lid):
    body, status, refs = rows[(lid, 'history')]
    return status == 'pending' or (bool(refs) and all(refs))


def load_questions(path):
    questions = {}
    if not path.exists():
        return questions
    for line in path.read_text('utf8').splitlines():
        if line.strip() and not line.startswith('#'):
            key, text = line.split(' ', 1)
            if text.count('|') != 1 or key in questions:
                raise ValueError(key)
            questions[key] = text
    return questions


def effort_of(scores, span, opening):
    """Era topics scale with their period; opening-period founding topics
    follow the original 1900 topics (tools/program.py) so a first career
    starts with short projects."""
    difficulty = sum(scores[4:7])
    if opening:
        return round(0.5 + difficulty/120, 2)
    return round((1 + difficulty/170)*min(2.6, span/4), 2)


def make_entry(rows, lid, title, mode, questions, ids, years, offset, entries, founding=False):
    field, start, end = lid[:3], *map(int, lid.split('-')[1:3])
    if '|' not in title:
        raise ValueError(lid)
    if lid in ids:
        raise ValueError(f'{lid}: duplicate topic')
    if not usable(rows, lid):
        raise ValueError(f'{lid}: unresolved sources')
    history = rows[(lid, 'history')][0]
    scores = rows[(lid, 'balance')][0]['scores']
    year = unlock(history['dates'], start, end, start)
    era, era_end = period_of(year)
    span = era_end - era + 1
    q = offset + len(entries)
    # A parent must unlock no later than its child (acyclic by year, index).
    earlier = lambda p: (years[p], p) < (year, q)
    knowledge = rows.get((lid, 'knowledge'), ({}, '', []))[0]
    named = [ids.index(m) for m in ID.findall(knowledge.get('prerequisite', '')) if m in ids]
    named = [p for p in named if earlier(p)]
    lineage = [p for p in range(q) if ids[p][:3] == field and earlier(p)]
    # Founding fields keep only prerequisites a report names. The previous topic
    # of the field is no real dependency and made most new topics start at
    # three-quarter speed (see v1.38.2).
    if founding:
        lineage = []
    parent = (max(named, key=lambda p: (years[p], p)) if named
              else max(lineage, key=lambda p: (years[p], p)) if lineage else -1)
    question = questions.pop(f'{field}{lid[-7:]}', None)
    if question is None:
        raise ValueError(f'{lid}: no question')
    entries.append(dict(
        key=f'{field}{start}_{lid[-2:]}', report=lid, topic=title, question=question,
        year=year, era=era,
        mode=mode, requires=parent, explicit=bool(named),
        effort=effort_of(scores, span, founding and era == 1900),
        probability=round(1-scores[9]/300, 3), cost=25*scores[7], interest=scores[0]/100,
        review=2+scores[11]//35, competition=scores[13], chance=scores[10]))
    ids.append(lid)
    years.append(year)


def build(db, program, eras, timeline):
    rows = load(db)
    # Report IDs of the topics already in the game, by pilot index.
    known = [f"{e['key'][:3]}-1900-1914-{e['key'][3:]}" for e in program['entries']]
    for line in (base/'eras.txt').read_text('utf8').splitlines():
        if line[:4].isdigit():
            start, end = map(int, line.split())
        else:
            key = line.split(' ', 1)[0]
            known.append(f'{key[:3]}-{start}-{end}-{key[3:]}')
    offset = len(known)
    assert offset == len(timeline['years'])
    years = list(timeline['years'])
    entries, ids, counts = [], list(known), defaultdict(int)
    questions = load_questions(base/'fields_questions.txt')
    for line in (base/'fields.txt').read_text('utf8').splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        lid, title = line.split(' ', 1)
        field = lid[:3]
        if field not in MODES:
            raise ValueError(lid)
        mode = MODES[field][counts[field] % len(MODES[field])]
        counts[field] += 1
        make_entry(rows, lid, title, mode, questions, ids, years, offset, entries)
    if questions:
        raise ValueError(f'questions without a topic: {sorted(questions)}')
    # Founding-field topics are appended last so all earlier topic indexes stay valid.
    # Sort chronologically so explicit prerequisites resolve regardless of record numbering.
    founding_path = base/'founding.txt'
    founding_questions = load_questions(base/'founding_questions.txt')
    if founding_path.exists():
        founding_items = []
        for line in founding_path.read_text('utf8').splitlines():
            if not line.strip() or line.startswith('#'):
                continue
            lid, mode_s, title = line.split(' ', 2)
            if mode_s not in ('0', '1', '2'):
                raise ValueError(f'{lid}: invalid mode {mode_s}')
            if lid[:3] in MODES:
                raise ValueError(f'{lid}: not a founding field')
            start, end = map(int, lid.split('-')[1:3])
            year = unlock(rows[(lid, 'history')][0]['dates'], start, end, start)
            founding_items.append((year, lid, int(mode_s), title))
        for _, lid, mode, title in sorted(founding_items):
            make_entry(rows, lid, title, mode, founding_questions, ids, years, offset, entries,
                       founding=True)
    if founding_questions:
        raise ValueError(f'founding questions without a topic: {sorted(founding_questions)}')
    from append_research import append, fingerprint
    append(entries, ids, years, effort_of, period_of)
    out = dict(offset=offset, entries=entries, people=people(entries))
    out['digest'] = fingerprint(out)
    return out


def people(entries):
    """Researchers of the fields without an SCI report, from fields_people.txt.

    A name already in scientists.json gains the field instead of a new
    profile. A researcher is available from six years before their record's topic
    unlocks to fourteen years after it; the topic title is their subject.
    """
    by_report = {e['report']: e for e in entries}
    known = {p['name']: p['id'] for p in json.loads((ROOT/'packages/content/scientists.json').read_text('utf8'))}
    taken, out, extra = set(), [], {}
    for line in (base/'fields_people.txt').read_text('utf8').splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        lid, name = line.split('|')
        if lid not in by_report:
            raise ValueError(f'{lid}: not a game topic')
        if name in taken:
            raise ValueError(f'{name}: listed twice')
        taken.add(name)
        if name in known:
            extra.setdefault(known[name], []).append(lid[:3])
            continue
        e = by_report[lid]
        out.append(dict(
            report=lid, name=name, field=lid[:3], subject=e['topic'],
            start=max(1900, e['year']-6), end=min(2026, e['year']+14),
            collaboration=55 + int(hashlib.sha256(name.encode()).hexdigest(), 16) % 31))
    return dict(profiles=out, extra=extra)


if __name__ == '__main__':
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT/'scratch/science/research.db'
    db = sqlite3.connect(path.resolve().as_uri()+'?mode=ro', uri=True)
    content = ROOT/'packages/content'
    read = lambda name: json.loads((content/name).read_text('utf8'))
    out = build(db, read('program.json'), read('eras.json'), read('timeline.json'))
    (content/'fields.json').write_bytes((json.dumps(out, ensure_ascii=False, indent=1)+'\n').encode('utf8'))
    fields = sorted({e['key'][:3] for e in out['entries']})
    print(len(out['entries']), 'topics in', len(fields), 'fields,',
          sum(e['explicit'] for e in out['entries']), 'explicit prerequisites,',
          len(out['people']['profiles']), 'researchers,', len(out['people']['extra']), 'extended profiles')
