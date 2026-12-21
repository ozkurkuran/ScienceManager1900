"""Append the dated projects without renumbering any existing topic."""
import hashlib
import json
from pathlib import Path
from timeline import ID, first_year

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT/'docs/deep-research/Scientific-Legacy-Deep-Research/compiled'
DATA = ROOT/'packages/content'
ROUTES = ROOT/'tools/research_routes.txt'

# Design links supplement explicit references. Each must be available earlier.
TRANSFER = {
    'EEE-1946-1960-05': 'EEE-1946-1960-02',
    'EEE-1961-1975-03': 'EEE-1946-1960-05',
    'CSE-1976-1990-03': 'EEE-1961-1975-03',
    'AIM-2001-2010-08': 'CSE-1976-1990-03',
    'AIM-2011-2020-01': 'AIM-2001-2010-08',
    'AIM-2011-2020-06': 'CSE-1976-1990-03',
}


def read(p):
    return json.loads(p.read_text('utf8'))


def append(entries, ids, years, effort_of, period_of):
    routes = {}
    for line in ROUTES.read_text('utf8').splitlines():
        key, route, title = line.split(' ', 2)
        if key in routes or title.count('|') != 1 or max(map(len, title.split('|'))) > 40:
            raise ValueError(key)
        routes[key] = (route, title)
    profiles = read(DATA/'facilities.json')
    if set(r for r, _ in routes.values()) != profiles.keys():
        raise ValueError('Unmapped facilities')
    prompts = {}
    for line in ROUTES.with_name('research_questions.txt').read_text('utf8').splitlines():
        keys, prompt = line.split('~')
        if prompt.count('|') != 1 or not all(q.endswith('?') for q in prompt.split('|')):
            raise ValueError(line)
        for key in keys.split():
            if key in prompts or (key not in routes and key not in {k[:3]+r for k,(r,_) in routes.items()}):
                raise ValueError(key)
            prompts[key] = prompt
    raw = read(PACK/'history.json')
    design = read(PACK/'game_design.json')
    sources = read(PACK/'sources.json')
    scores = {r['id']: r for r in design['scores']}
    facts = {r['id']: r for r in raw['records']}
    graph = {r['id']: r for r in raw['knowledge_graph']}
    index = {k: i for i, k in enumerate(ids)}
    if routes.keys() & index.keys():
        raise ValueError('Overlapping project IDs')
    def year_of(k):
        start, end = map(int, facts[k]['period'].split('-'))
        event = first_year(list(facts[k]['fields'].values())[4], start, end)
        if not event:
            raise ValueError(k)
        return max(start, event - 2)

    for key in sorted(routes, key=lambda k: (year_of(k), k)):
        route, title = routes[key]
        spec = profiles[route]
        fact = facts[key]
        row = scores[key]
        knowledge = graph[key]
        if not (fact['source_keys'] and all(sources[k]['file'] == fact['file'] for k in fact['source_keys'])
                and fact['file'] == row['file'] == knowledge['file'] and list(knowledge['fields'].values())[3]):
            raise ValueError(key)
        field, start, _, num = key.split('-')
        year = year_of(key)
        if year < spec['since']:
            raise ValueError(key)
        era, end = period_of(year)
        s = [row['scores'][f] * (10 if row.get('scale') == 10 else 1) for f in design['score_fields']]
        if len(s) != 14 or not all(0 <= x <= 100 for x in s):
            raise ValueError(key)
        named = ID.findall(knowledge['fields'].get('Ön koşul', ''))
        links = list(dict.fromkeys(index[k] for k in named if k in index and years[index[k]] <= year))
        links.sort(key=lambda i: years[i], reverse=True)
        if key in TRANSFER:
            p = index[TRANSFER[key]]
            if years[p] > year:
                raise ValueError(key)
            links = [p] + [i for i in links if i != p]
        # Keep only the first gate mandatory. Other cited results confer a speed bonus.
        prompt = prompts.get(key, prompts.get(field+route, spec['question']))
        question = '|'.join(t+' — '+q for t, q in zip(
            title.split('|'), prompt.split('|'), strict=True))
        entries.append(dict(key=f'{field}{start}_{num}', report=key, topic=title,
            question=question, year=year, era=era, mode=spec['mode'],
            requires=links[0] if links else -1, explicit=bool(links and ids[links[0]] in named),
            effort=effort_of(s, end-era+1, False), probability=round(1-s[9]/300, 3),
            cost=25*s[7]+spec['fee'], interest=s[0]/100, review=2+s[11]//35,
            competition=s[13], chance=s[10], route=route, supporting=links[1:]))
        index[key] = len(ids)
        ids.append(key)
        years.append(year)


def fingerprint(out):
    return hashlib.sha256(json.dumps([out, read(DATA/'facilities.json')], sort_keys=True).encode()).hexdigest()
