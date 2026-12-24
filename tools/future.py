"""Build the 2027-2100 topics and researchers from tools/future/<FIELD>.txt
and the later topics from tools/future/later/<FIELD>.txt.

Everything here is fiction. A field file holds topic lines
    T|year|kind|parent|scenario|TR title|EN title|TR question|EN question
and researcher lines
    P|name|start|end|TR subject|EN subject
kind is 0, 1 or 2 (optical, electrical, no general device) in the five founding
fields and a facility letter (see facilities.json) in the others. parent is the
number of an earlier topic of the same file (1 = first) or 0. scenario is the
number (1-6) of the field's record in dossiers.json or 0; its scores set the
topic's parameters, others get stable values from their key.

A later file holds only T lines from 2050 on, all with scenario 0. Its topics are
numbered after the 24 of the field's first file (25 = first), and its kinds must
already be used in the field, so no instrument changes its uses in played years.
Mathematics has no optical instrument, so its later topics are never kind 0.

Topics are appended after fields.json, so earlier topic indexes stay valid:
first the 24 of every field, then the later ones of every field. Saves point to
these indexes: never reorder, insert or remove a line.
Usage: future.py [--check FIELD ...]   Output: packages/content/future.json
"""
from pathlib import Path
import hashlib, json, sys

base = Path(__file__).resolve().parent
ROOT = base.parent
content = ROOT/'packages/content'
CHAPTERS = [(2027, 2040), (2041, 2070), (2071, 2100)]
PER_CHAPTER = 8
PEOPLE = 6
FIRST = PER_CHAPTER * len(CHAPTERS)
LATER = {2050: 5, 2060: 5, 2070: 5, 2080: 5, 2090: 4}
FOUNDING = ('PHY', 'CHE', 'BIO', 'MED', 'MAT')


def read(name):
    return json.loads((content/name).read_text('utf8'))


def spread(key, what, low, high):
    """A stable value between low and high for this topic."""
    n = int(hashlib.sha256(f'{key}/{what}'.encode()).hexdigest()[:8], 16)
    return low + (high-low)*n/0xffffffff


def field_file(code, routes, scenarios, titles):
    problems, topics, people = [], [], []
    fail = lambda n, text: problems.append(f'{code}.txt:{n}: {text}')
    text = (base/'future'/f'{code}.txt').read_text('utf8')
    for n, line in enumerate(text.splitlines(), 1):
        if not line.strip() or line.startswith('#'):
            continue
        cells = [c.strip() for c in line.split('|')]
        if not all(cells):
            fail(n, 'empty cell')
        elif cells[0] == 'P' and len(cells) == 6:
            name, start, end = cells[1], int(cells[2]), int(cells[3])
            if not (2027 <= start < end <= 2100 and 12 <= end-start <= 40):
                fail(n, 'a career lasts 12-40 years between 2027 and 2100')
            people.append(dict(name=name, start=start, end=end, subject='|'.join(cells[4:])))
        elif cells[0] == 'T' and len(cells) == 9:
            year, kind, parent, scenario = int(cells[1]), cells[2], int(cells[3]), int(cells[4])
            chapter = next((c for c in CHAPTERS if c[0] <= year <= c[1]), None)
            if not chapter:
                fail(n, 'year outside 2027-2100')
                continue
            if kind not in (('0', '1', '2') if code in FOUNDING else routes):
                fail(n, f'kind {kind}')
                continue
            if topics and year < topics[-1]['year']:
                fail(n, 'years must not decrease')
            if not 0 <= parent <= len(topics):
                fail(n, 'parent must be an earlier topic')
            if scenario and not chapter[0] == scenarios[f'{code}-F{scenario:02}']['start']:
                fail(n, 'scenario belongs to another chapter')
            tr, en, ask, ask_en = cells[5:]
            for title in (tr, en):
                if title.lower() in titles:
                    fail(n, f'title already used: {title}')
                titles.add(title.lower())
                if len(title) > 60:
                    fail(n, f'title too long: {title}')
            if not (ask.endswith('?') and ask_en.endswith('?') and max(len(ask), len(ask_en)) <= 130):
                fail(n, 'a question ends with ? and has at most 130 characters')
            topics.append(dict(year=year, kind=kind, parent=parent, scenario=scenario,
                               topic=f'{tr}|{en}', question=f'{ask}|{ask_en}', chapter=chapter[0]))
        else:
            fail(n, 'unknown line')
    for start, _ in CHAPTERS:
        count = sum(t['chapter'] == start for t in topics)
        if count != PER_CHAPTER:
            problems.append(f'{code}.txt: {count} topics from {start}, not {PER_CHAPTER}')
    used = sorted(t['scenario'] for t in topics if t['scenario'])
    if used != [1, 2, 3, 4, 5, 6]:
        problems.append(f'{code}.txt: every scenario once, found {used}')
    if len(people) != PEOPLE:
        problems.append(f'{code}.txt: {len(people)} researchers, not {PEOPLE}')
    return topics, people, problems


def later_file(code, routes, titles, before):
    """The later topics of a field; `before` are the topics of its first file."""
    problems, topics = [], []
    fail = lambda n, text: problems.append(f'later/{code}.txt:{n}: {text}')
    text = (base/'future/later'/f'{code}.txt').read_text('utf8')
    for n, line in enumerate(text.splitlines(), 1):
        if not line.strip() or line.startswith('#'):
            continue
        cells = [c.strip() for c in line.split('|')]
        if cells[0] != 'T' or len(cells) != 9 or not all(cells):
            fail(n, 'a line is T|year|kind|parent|0|TR title|EN title|TR question|EN question')
            continue
        year, kind, parent, scenario = int(cells[1]), cells[2], int(cells[3]), int(cells[4])
        if not 2050 <= year <= 2098:
            fail(n, 'year outside 2050-2098')
            continue
        if kind not in routes:
            fail(n, f'kind {kind} is not used in this field, only {"".join(sorted(routes))}')
        if topics and year < topics[-1]['year']:
            fail(n, 'years must not decrease')
        known = before+topics
        if not 0 <= parent <= len(known):
            fail(n, 'parent must be an earlier topic')
        elif parent and known[parent-1]['year'] >= year:
            fail(n, 'parent must open in an earlier year')
        if scenario:
            fail(n, 'scenario must be 0')
        tr, en, ask, ask_en = cells[5:]
        for title in (tr, en):
            if title.lower() in titles:
                fail(n, f'title already used: {title}')
            titles.add(title.lower())
            if len(title) > 60:
                fail(n, f'title too long: {title}')
        if not (ask.endswith('?') and ask_en.endswith('?') and max(len(ask), len(ask_en)) <= 130):
            fail(n, 'a question ends with ? and has at most 130 characters')
        topics.append(dict(year=year, kind=kind, parent=parent, scenario=0, topic=f'{tr}|{en}',
                           question=f'{ask}|{ask_en}', chapter=max(c[0] for c in CHAPTERS if c[0] <= year)))
    for decade, count in LATER.items():
        found = sum(t['year']//10*10 == decade for t in topics)
        if found != count:
            problems.append(f'later/{code}.txt: {found} topics in the {decade}s, not {count}')
    return topics, problems


def entry(code, i, t, offset, first, scenarios, routes, later=0):
    key = f"{code}{t['chapter']}_{i+1:02}"
    s = scenarios.get(f"{code}-F{t['scenario']:02}") if t['scenario'] else None
    risk = s['risk'] if s else spread(key, 'risk', 35, 75)
    budget = s['budget'] if s else spread(key, 'budget', 55, 98)
    review = s['review'] if s else spread(key, 'review', 45, 90)
    # Topic i of a field sits at first+i, or at later+i-FIRST in the second batch.
    up = t['parent']-1
    up = first+up if up < FIRST else later+up-FIRST
    out = dict(
        key=key, topic=t['topic'], question=t['question'], year=t['year'], era=t['chapter'],
        requires=offset+up if t['parent'] else -1, explicit=bool(t['parent']),
        effort=round(2.6 + (risk+review)/80, 2), probability=round(1-risk/300, 3),
        cost=25*round(budget), interest=round(spread(key, 'interest', .72, .97), 2),
        review=3+int(review > 70), competition=round(spread(key, 'competition', 50, 95)),
        chance=round(spread(key, 'chance', 15, 60)))
    if t['kind'] in '012':
        out['mode'] = int(t['kind'])
    else:
        out.update(mode=routes[t['kind']]['mode'], route=t['kind'], supporting=[])
    if s:
        out['scenario'] = s['id']
    return out


def main(args):
    codes = list(read('disciplines.json')['names'])
    routes, fields = read('facilities.json'), read('fields.json')
    scenarios = {s['id']: s for s in read('dossiers.json')['scenarios']}
    check = args[:1] == ['--check']
    wanted = args[1:] if check and args[1:] else codes
    titles = {part.strip().lower() for name in ('program.json', 'eras.json', 'fields.json')
              for e in read(name)['entries'] for part in e['topic'].split('|')}
    known = {p['name'] for p in read('scientists.json')} | {p['name'] for p in fields['people']['profiles']}
    entries, people, problems, firsts = [], [], [], {}
    offset = fields['offset'] + len(fields['entries'])
    for code in wanted:
        topics, staff, found = field_file(code, routes, scenarios, titles)
        problems += found
        first = len(entries)
        firsts[code] = (first, topics)
        if not found:
            entries += [entry(code, i, t, offset, first, scenarios, routes) for i, t in enumerate(topics)]
        for p in staff:
            if p['name'] in known:
                problems.append(f"{code}.txt: {p['name']} is already in the game")
            known.add(p['name'])
            people.append(dict(p, field=code, collaboration=round(spread(p['name'], 'collaboration', 55, 86))))
    batch = len(entries)
    used = {}
    for e in fields['entries']+entries:
        used.setdefault(e['key'][:3], set()).add(e.get('route') or str(e['mode']))
    for code in wanted:
        first, before = firsts[code]
        kinds = {'1', '2'} if code == 'MAT' else {'0', '1', '2'} if code in FOUNDING else used.get(code, set())-{'0', '1', '2'}
        topics, found = later_file(code, kinds, titles, before)
        problems += found
        later = len(entries)
        if not problems:
            entries += [entry(code, FIRST+i, t, offset, first, scenarios, routes, later) for i, t in enumerate(topics)]
    if problems:
        sys.exit('\n'.join(problems))
    if not check:
        out = dict(offset=offset, first=batch, entries=entries, people=people)
        out['digest'] = hashlib.sha256(json.dumps(out, ensure_ascii=False, sort_keys=True).encode()).hexdigest()
        (content/'future.json').write_bytes((json.dumps(out, ensure_ascii=False, indent=1)+'\n').encode('utf8'))
    print(len(entries), 'topics,', len(people), 'researchers', 'ok' if check else 'written')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8')
    main(sys.argv[1:])
