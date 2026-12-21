"""Compile the EQU and COM reports. Stable IDs use report start year + row number."""
import json
from pathlib import Path
from context import ROOT, SOURCE, files, tables, parse

OUT = ROOT / 'packages/content'
# Whole-span profiles supplement, rather than duplicate, period models.
PROFILES = [180004,180005,180002,180011,190008,194602,191503,193001,193004,
            193006,193011,194601,194605,196101,197604,197606,197607,200105,201112,201101]


def records(area):
    folder = SOURCE / area
    for f in files(folder) + [folder / (area + '-1800-2026.md')]:
        text = f.read_text('utf8')
        _, parsed = parse(text, area)
        rows = next(rows for _, header, rows in tables(text) if header[0] == 'ID')
        assert len(rows) == len(parsed)
        for row, info in zip(rows, parsed):
            ref, label, date, a, b, _, sources = row
            assert ref == info['id']
            parts = ref.split('-')
            code = int(parts[-1]) + (100 * int(parts[1]) if len(parts) == 4 else 0)
            year = max(code // 100, info['start']) if area == 'COM' else info['start']
            yield code, dict(ref=ref, label=label, date=date, year=year, sources=sources), a, b, info['params']


def build():
    companies, devices, profiles = {}, {}, {}
    notes = {}
    for line in Path(__file__).with_name('equipment-notes.txt').read_text('utf8').splitlines():
        key, text = line.split(' ', 1)
        detail, *names = text.split(' | ')
        assert len(names) in (0, 2) and int(key) not in notes
        notes[int(key)] = detail, names
    # Only historical identifiers and subject metadata belong in the archive.
    offers = {}
    for code, row, sector, _, (price, reliability, innovation, *_) in records('COM'):
        companies[code] = dict(**row, sector=sector)
        offers[code] = dict(price=price, service=reliability, precision=innovation)
    for code, row, maker, discipline, (tech, cost, upkeep, *_) in records('EQU'):
        model = dict(**row, maker=maker, discipline=discipline, tech=tech, cost=cost,
                     upkeep=upkeep)
        if code < 100:
            profiles[PROFILES[code-1]] = model
        else:
            devices[code] = model
    fields = json.loads((OUT/'disciplines.json').read_text('utf8'))['names']
    for line in Path(__file__).with_suffix('.txt').read_text('utf8').splitlines():
        if not line or line.startswith('#'):
            continue
        if line.isdigit():
            code = int(line) * 100
            continue
        code += 1
        spec, links, en = line.split(' | ')
        modes, *areas = spec.split()
        ids = [] if links == '-' else list(map(int, links.split()))
        item = devices[code]
        assert all(companies[i]['year'] <= item['year'] for i in ids), (code, ids)
        assert set(areas) <= fields.keys() and len(areas) == len(set(areas))
        assert 'areas' not in item and set(modes) <= set('012')
        detail, names = notes.pop(code)
        item.update(areas=areas, modes=modes, companies=ids, en=en, detail=detail,
                    display='|'.join(names), offer=offers[ids[0]] if ids else None)
    assert not notes
    assert all('areas' in d for d in devices.values()) and profiles.keys() <= devices.keys()
    return dict(devices=devices, profiles=profiles, companies=companies)


if __name__ == '__main__':
    data = build()
    (OUT/'equipment-data.json').write_bytes((json.dumps(data, ensure_ascii=False, indent=1)+'\n').encode())
    print({key: len(rows) for key, rows in data.items()})
