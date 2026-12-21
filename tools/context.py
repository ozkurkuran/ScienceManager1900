"""Compile the non-science context reports (FUN, ECO, POL, ...) into game parameters.

Each report has a records table (ID, label, years, ...) and a "Kurgusal oyun
parametreleri" table keyed by the same IDs. Period files are preferred over the
whole-span summary when an area has both, because they carry more records.
Numbers on a 0-100 scale stay numbers; verbal levels map to the same scale.
Only labels, years and fictional parameters are exported, never historical prose.
"""
from pathlib import Path
import hashlib, json, re, sys

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT/'docs/deep-research/Scientific-Legacy-Deep-Research/research/context'
LEVELS = {'çok düşük': 10, 'düşük': 25, 'düşük-orta': 37, 'orta': 50, 'orta-yüksek': 62,
          'yüksek': 75, 'çok yüksek': 90}
YEAR = re.compile(r'(?<!\d)(1[89]\d\d|20[0-2]\d)(?!\d)')


def cells(line):
    return [c.strip() for c in line.strip().strip('|').split('|')]


def tables(text):
    """Yield (section heading, header, rows) for every markdown table."""
    heading, header, rows = '', None, []
    for line in text.splitlines() + ['']:
        if line.startswith('|'):
            row = cells(line)
            if header is None:
                header = row
            elif not set(''.join(row)) <= set('-: '):
                rows.append(row)
            continue
        if header:
            yield heading, header, rows
        header, rows = None, []
        if line.startswith('#'):
            heading = line


def value(text):
    plain = text.replace(',', '.').replace('+', '').strip()
    if re.fullmatch(r'-?\d+(\.\d+)?', plain):
        return float(plain) if '.' in plain else int(plain)
    return LEVELS.get(text.strip().lower(), text)


def parse(text, area):
    records, params, columns = {}, {}, []
    for heading, header, rows in tables(text):
        if not header or header[0] != 'ID':
            continue
        if 'parametre' in heading.lower():
            columns = header[1:]
            for row in rows:
                params[row[0]] = [value(c) for c in row[1:]]
        elif not records:
            for row in rows:
                if not row[0].startswith(area + '-') or len(row) < 3:
                    continue
                years = [int(y) for y in YEAR.findall(row[2])]
                records[row[0]] = dict(id=row[0], label=row[1],
                                       start=min(years) if years else None,
                                       end=max(years) if years else None)
    out = [dict(r, params=params[i]) for i, r in records.items() if i in params]
    return columns, out


def files(folder):
    whole = [f for f in folder.glob('*.md') if re.search(r'-1[89]00-2026\.md$', f.name)]
    periods = sorted(set(folder.glob('*.md')) - set(whole))
    return periods or whole


def build(source=SOURCE):
    areas = {}
    for folder in sorted(p for p in source.iterdir() if p.is_dir()):
        columns, records, issues = [], [], []
        for f in files(folder):
            cols, rows = parse(f.read_text('utf8'), folder.name)
            if not rows:
                issues.append(f.name)
                continue
            columns = columns or cols
            if cols != columns:
                issues.append(f.name + ': columns differ')
                continue
            records += rows
        records.sort(key=lambda r: (r['start'] or 0, r['id']))
        areas[folder.name] = dict(columns=columns, records=records, issues=issues)
    out = dict(areas=areas)
    out['digest'] = hashlib.sha256(json.dumps(out, sort_keys=True, ensure_ascii=False).encode()).hexdigest()
    return out


# A year is tight for civilian research in an economic crisis (public funding
# multiplier below CRISIS) or in total war (political tension at least WAR).
CRISIS, WAR = 0.9, 98


def covering(area, year):
    return [r for r in area['records'] if r['start'] and r['start'] <= year <= (r['end'] or r['start'])]


def series(areas, first=1900, last=2026):
    """Yearly game modifiers: public funding factor, tension, tight flag and its cause."""
    eco, tension, tight, cause, agencies = [], [], [], [], []
    for year in range(first, last + 1):
        e = covering(areas['ECO'], year)
        p = [r for r in covering(areas['POL'], year) if isinstance(r['params'][0], (int, float))]
        factor = round(sum(r['params'][1] for r in e) / len(e), 2) if e else 1.0
        level = max((r['params'][0] for r in p), default=40)
        crisis = min(e, key=lambda r: r['params'][1]) if e else None
        war = max(p, key=lambda r: r['params'][0]) if p else None
        is_war, is_crisis = level >= WAR, factor < CRISIS
        eco.append(factor)
        tension.append(level)
        tight.append(int(is_war or is_crisis))
        cause.append(war['label'] if is_war else crisis['label'] if is_crisis else '')
        agencies.append(sum(1 for r in areas['FUN']['records'] if r['start'] and r['start'] <= year))
    return dict(first=first, eco=eco, tension=tension, tight=tight, cause=cause,
                agencies=agencies, agencyTotal=len(areas['FUN']['records']))


def society(areas, fail_fields, first=1900, last=2026):
    """JRN, INF, ETH, SOC, PAT and FAIL as yearly raw values; edition.json scales them.

    journals: journals founded so far; info: fastest spread of the communication
    technologies available; ethics: heaviest research rule in force, with its name;
    opinion: summed public-opinion impact of events running (or ended within three
    years), with the strongest one's name; patent: mean revenue potential of the
    patent regimes set in the last 25 years (40 when none); misconceptions: famous
    errors mapped to a field, with their years and allure.
    """
    num = lambda r, i: r['params'][i] if isinstance(r['params'][i], (int, float)) else 0
    started = lambda key, year: [r for r in areas[key]['records'] if r['start'] and r['start'] <= year]
    out = dict(journals=[], info=[], ethics=[], rule=[], opinion=[], cause=[], patent=[])
    for year in range(first, last + 1):
        out['journals'].append(len(started('JRN', year)))
        out['info'].append(max((num(r, 0) for r in started('INF', year)), default=0))
        rules = started('ETH', year)
        out['ethics'].append(max((num(r, 0) for r in rules), default=0))
        out['rule'].append(max(rules, key=lambda r: r['start'])['label'] if rules else '')
        live = [r for r in started('SOC', year) if (r['end'] or r['start']) + 3 >= year]
        out['opinion'].append(max(-100, min(100, sum(num(r, 0) for r in live))))
        out['cause'].append(max(live, key=lambda r: abs(num(r, 0)))['label'] if live else '')
        regimes = [num(r, 0) for r in started('PAT', year) if r['start'] > year - 25]
        out['patent'].append(round(sum(regimes) / len(regimes)) if regimes else 40)
    out['journalTotal'] = len(areas['JRN']['records'])
    records = {r['id']: r for r in areas['FAIL']['records']}
    missing = [i for i in fail_fields if i not in records]
    if missing:
        raise ValueError('Unknown FAIL records: ' + ', '.join(missing))
    out['misconceptions'] = [dict(field=f, start=records[i]['start'], end=records[i]['end'] or records[i]['start'],
                                  allure=num(records[i], 0), label=records[i]['label'])
                             for i, f in sorted(fail_fields.items())]
    return out


def devices(areas, equ, first=1900):
    """EQU: the year each device model goes on sale and its upkeep load (0-100)."""
    records = {r['id']: r for r in areas['EQU']['records']}
    missing = [i for i in equ if i not in records]
    if missing:
        raise ValueError('Unknown EQU records: ' + ', '.join(missing))
    return dict(since=[max(first, records[i]['start']) for i in equ],
                upkeep=[records[i]['params'][2] for i in equ])


def suppliers(areas, first=1900, last=2026):
    """COM: how many supplier companies exist each year (their reliability barely varies)."""
    count = [sum(1 for r in areas['COM']['records'] if r['start'] and r['start'] <= year)
             for year in range(first, last + 1)]
    return dict(count=count, total=count[-1])


if __name__ == '__main__':
    out = build(Path(sys.argv[1]) if len(sys.argv) > 1 else SOURCE)
    full = ROOT/'scratch/science/context.json'
    full.parent.mkdir(parents=True, exist_ok=True)
    full.write_bytes((json.dumps(out, ensure_ascii=False, indent=1)+'\n').encode('utf8'))
    compact = series(out['areas'])
    edition = json.loads((ROOT/'packages/content/edition.json').read_text('utf8'))
    compact['devices'] = devices(out['areas'], edition['devices']['equ'])
    compact['suppliers'] = suppliers(out['areas'])
    compact['society'] = society(out['areas'], edition['society']['fail'])
    compact['source'] = out['digest']
    (ROOT/'packages/content/history.json').write_bytes((json.dumps(compact, ensure_ascii=False)+'\n').encode('utf8'))
    print('tight years:', sum(compact['tight']), 'of', len(compact['tight']))
    for k, a in out['areas'].items():
        print(k, len(a['records']), 'records', ('issues: ' + ', '.join(a['issues'])) if a['issues'] else '')
