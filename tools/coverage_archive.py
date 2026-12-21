"""Reconcile the private archive against the shipped game. Never publish raw reports."""
from collections import Counter, defaultdict
from pathlib import Path
import hashlib
import json
import re
import sys

import context
from timeline import first_year, ID
from historical import compile_records

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'docs/deep-research/Scientific-Legacy-Deep-Research'
DATA = ROOT / 'packages/content'
LOCAL = ROOT / 'scratch/coverage'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read(path):
    return json.loads(path.read_text('utf-8-sig'))


def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()


def compact(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':'))


def by_id(rows):
    result = {r['id']: r for r in rows}
    require(len(result) == len(rows), 'Duplicate record ID')
    return result


def clean(s):
    return re.sub(r'\s+', ' ', re.sub(r'<br\s*/?>|[*' + chr(96) + ']', ' ', s)).strip()


def inventory(manifest):
    files = {}
    expected = {'research/' + r['file']: r for r in manifest['files']}
    outputs = manifest['outputs_sha256']
    seen = {}
    supplements = []
    for path in sorted(BASE.rglob('*'), key=lambda p: (not p.is_relative_to(BASE/'research'), p)):
        if not path.is_file():
            continue
        name = path.relative_to(BASE).as_posix()
        text = path.read_text('utf-8-sig')
        sha = digest(text.strip())
        role = None
        if name in expected:
            row = expected[name]
            require(row['sha256'] in (digest(text), hashlib.sha256(path.read_bytes()).hexdigest()),
                    'Report changed, rebuild compiled data: ' + name)
            require(not row['warnings'], name)
            role = row['category']
        elif name.startswith('compiled/') and path.name in outputs:
            require(digest(text) == outputs[path.name], 'Stale bundle: ' + name)
            role = 'bundle'
        elif name == 'compiled/manifest.json':
            role = 'manifest'
        elif name.startswith('research/supplements/PHY/'):
            role = 'physics'
            for n, line in enumerate(text.splitlines(), 1):
                if line.startswith('{"'):
                    supplements.append(dict(file=name, line=n, data=json.loads(line)))
        elif name.startswith(('01-Tarih/', '02-Gelecek/', '03-PHY-Ek/')):
            role = 'brief'
        elif name.startswith(('results/', 'research/_duplicates_and_drafts/')):
            role = 'legacy'
        elif name in ('00-BASLA.md', 'research/README.md', 'research/MASTER-CHECKLIST.md'):
            role = 'guide'
        require(role, 'Unclassified file: ' + name)
        files[name] = dict(role=role, sha256=sha, duplicate=seen.get(sha))
        seen.setdefault(sha, name)
    require(expected.keys() <= files.keys() and len(expected) == manifest['totals']['files'],
            'Missing or repeated reports')
    return files, supplements


def build():
    pack = lambda name: read(BASE/'compiled'/f'{name}.json')
    game = lambda name: read(DATA/f'{name}.json')
    m = pack('manifest')
    files, supplements = inventory(m)
    h, c, future, design, sources = map(pack, ('history', 'context', 'scenarios', 'game_design', 'sources'))
    history, ctx, scenarios = map(by_id, (h['records'], c['records'], future))
    primary = by_id(h['records'] + c['records'] + future)
    counts = defaultdict(Counter)
    linked = defaultdict(list)
    ledger = []
    groups = dict(records=h['records']+c['records'], scenarios=future, knowledge_graph=h['knowledge_graph'],
                  scores=design['scores'], news=design['news'], context_game_params=design['context_game_params'],
                  environment=h['environment'], dynamics=c['dynamics'], sources=list(sources.values()))
    for kind, rows in groups.items():
        if kind in ('scores', 'news', 'knowledge_graph', 'context_game_params'):
            target = ctx if kind == 'context_game_params' else history if kind == 'knowledge_graph' else history | scenarios
            require(by_id(rows).keys() == target.keys(), kind + ' coverage')
        for n, row in enumerate(rows):
            f = row['file']
            counts[f][kind] += 1
            key = row.get('id') or row.get('key') or f'{kind}-{n+1}'
            if 'id' in row:
                require(primary[key]['file'] == f, key)
            for ref in row.get('source_keys', []):
                require(ref in sources and sources[ref]['file'] == f, f'{key} → {ref}')
                linked[ref].append(key)
            ledger.append(dict(table=kind, key=key, row=row))
    require(set(counts) == {r['file'] for r in m['files']}, 'File coverage')
    for row in m['files']:
        for k, v in row['counts'].items():
            if k == 'records' and row['category'] == 'scenarios' and v:
                # Three reports repeat the scenario IDs in a classification table.
                body = (BASE/'research'/row['file']).read_text('utf8')
                summary = re.findall(r'^\|\s*([A-Z]{3}-F\d+)\s*\|[^\n]*?\|\s*scenario\s*\|', body, re.M)
                require(len(summary) == v and set(summary) == {r['id'] for r in future if r['file'] == row['file']}, row['file'])
                counts[row['file']]['classification'] = v
                continue
            require(counts[row['file']][k] == v, f"{row['file']} {k}")
    for key, rows in [('history_records', history), ('context_records', ctx), ('history_environment', h['environment']),
                      ('context_dynamics', c['dynamics']), ('sources', sources), ('scenarios', future)]:
        require(len(rows) == m['totals'][key], key)
    dossiers = game('dossiers')
    topics = {v['id']: k for k, v in dossiers['dossiers'].items()}
    available = {t['key'] for name in ('program', 'eras', 'fields') for t in game(name)['entries']}
    require(len(topics) == len(dossiers['dossiers']) and topics.keys() <= history.keys()
            and set(topics.values()) <= available, 'Unknown or duplicate career topic')
    require(all(topics.get(t['report']) == t['key'] for t in game('fields')['entries']), 'Expansion mapping')
    require(by_id(dossiers['scenarios']).keys() == scenarios.keys(), 'Scenario coverage')
    require({r['data']['discovery_id'] for r in supplements if 'name_tr' in r['data'] and 'discovery_id' in r['data']}
            == by_id(dossiers['physics']).keys(), 'Physics mismatch')
    tables = context.build()
    require(compile_records(tables) == game('historical'), 'Historical parameters changed')
    rules = game('edition')['society']['fail']
    require(context.society(tables['areas'], rules) == game('history')['society'], 'Society changed')
    require(context.series(tables['areas'])['agencies'] == game('history')['agencies'], 'Funding changed')
    direct = set(by_id(game('historical'))) | set(by_id(game('scientists')))
    for group in ('devices', 'companies'):
        direct.update(v['ref'] for v in game('equipment-data')[group].values())
    indirect = {r['id'] for k in ('FUN', 'INF') for r in tables['areas'][k]['records']} | set(rules)
    require(direct | indirect <= ctx.keys(), 'Unknown context')
    graph = by_id(h['knowledge_graph'])
    candidates = []
    records = []
    totals = defaultdict(Counter)
    for key, r in primary.items():
        vals = list(r['fields'].values())
        require(r['source_keys'] and key in vals[0], key)
        code = r['code']
        if key in history:
            kind = 'topic' if key in topics else 'precursor' if r['period'] == '1800-1899' else 'candidate'
            title, detail = vals[1], [vals[-2], vals[-1]]
            if kind == 'candidate':
                start, end = map(int, r['period'].split('-'))
                event = first_year(vals[4], start, end)
                prior = graph[key]['fields'].get('Ön koşul', '')
                dependencies = sorted(set(ID.findall(prior)))
                candidates.append(dict(id=key, year=max(start, event-2) if event else None,
                                       mapped=[topics[x] for x in dependencies if x in topics],
                                       pending=[x for x in dependencies if x not in topics],
                                       sourceCount=len(set(r['source_keys']))))
        elif key in scenarios:
            kind, title, detail = 'scenario', vals[-1], [vals[1]]
        else:
            kind = 'direct' if key in direct else 'derived' if key in indirect else 'summary'
            title, detail = vals[1], [vals[2]]
        totals[code][kind] += 1
        records.append(dict(id=key, code=code, kind=kind, period=r['period'], title=clean(title),
                            detail=list(map(clean, detail)), topic=topics.get(key, ''), refs=r['source_keys']))
    for row in dossiers['physics']:
        records.append(dict(id=row['id'], code='PHY', kind='physics', period='1900-1914',
                            title=row['title'].split('|')[0], detail=[], topic=row['topic'], refs=[]))
    refs = {k: clean(s['title']) for k, s in sources.items()}
    unused = sorted(sources.keys() - linked.keys())
    # Preserve the playable mappings, not just the shrinking backlog.
    profiles = game('facilities')
    expansion = game('fields')
    projects = []
    for entry in expansion['entries']:
        if 'route' not in entry:
            continue
        spec = profiles[entry['route']]
        require(entry['mode'] == spec['mode'] and entry['year'] >= spec['since'], entry['key'])
        projects.append(dict(id=entry['report'], topic=entry['topic'], key=entry['key'],
            year=entry['year'], facility=spec['name'], model=spec['model'],
            fee=spec['fee'], requires=entry['requires'], supporting=entry['supporting'],
            sourceURL=bool(dossiers['dossiers'][entry['key']]['url'])))
    audit = dict(projects=projects, candidates=candidates, files=files, counts=counts, totals=totals, unused=unused,
                 tables={k: len(v) for k, v in groups.items()}, supplemental=len(supplements))
    return audit, dict(records=records, sources=refs), ledger, supplements


def main():
    audit, catalog, ledger, supplements = build()
    LOCAL.mkdir(exist_ok=True, parents=True)
    outputs = {DATA/'archive-index.json': catalog, ROOT/'docs/archive-audit.json': audit}
    for path, value in outputs.items():
        text = json.dumps(value, ensure_ascii=False, indent=1) + '\n'
        if '--check' in sys.argv:
            require(path.read_text('utf8') == text, f'Out of date: {path}')
        else:
            path.write_text(text, 'utf8', newline='\n')
    with (LOCAL/'ledger.jsonl').open('w', encoding='utf8') as out:
        for row in ledger + supplements:
            print(compact(row), file=out)
    payload = compact(dict(audit=audit, catalog=catalog, rows=ledger, supplements=supplements))
    template = (ROOT/'tools/archive-review.html').read_text('utf8')
    (LOCAL/'index.html').write_text(template.replace('/*DATA*/', payload.replace('<', r'\u003c')), 'utf8')
    print(len(audit['files']), 'files', len(ledger), 'rows', len(supplements), 'supplement rows')
    print(Counter(r['kind'] for r in catalog['records']), len(audit['unused']), 'unlinked sources')


if __name__ == '__main__':
    main()
