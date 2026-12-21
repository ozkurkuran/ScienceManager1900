"""Inventory the local Scientific Legacy archive, including the uncompiled files."""
from pathlib import Path
from collections import Counter
import hashlib
import json
import re

root = Path(__file__).resolve().parents[1] / 'docs/deep-research/Scientific-Legacy-Deep-Research'
topics = {
    'Ön koşul ve alternatif yol': r'önkoşul|ön koşul|alternatif yol',
    'Sanayi ve tedarik': r'tedarik|sanayi ortak|tedarikçi',
    'Bilim insanı göçü': r'beyin göç|bilim insanı göç|sürgün',
    'Yaptırım ve erişim': r'ambargo|yaptırım|ihracat kontrol',
    'Veri ve yazılım paylaşımı': r'açık veri|açık kaynak|yazılım paylaş',
    'Standart ve metroloji': r'metroloji|standardizasyon|izlenebilirlik',
    'Eğitim': r'müfredat|doktora|lisansüstü',
    'İşlem kapasitesi': r'hesaplama gücü|hesaplama kapasitesi|süperbilgisayar',
    'Ödül adaylığı': r'aday göster|adaylık|adaylığı',
    'Senaryo işaretleri': r'gözlenebilir işaret|duraklama sonuc',
    'Öncelik tartışması': r'öncelik tartış|öncelik anlaşmaz|öncelik ihtilaf',
    'Ortak tesis': r'ortak tesis|ortak kullanım|ortak erişim',
}
patterns = {k: re.compile(v) for k,v in topics.items()}
seen, matches, counts, packs = {}, {k: [] for k in topics}, Counter(), {}
rows = []
def order(f):
    p = f.relative_to(root).as_posix()
    return (0 if p.startswith(('research/history/', 'research/context/', 'research/scenarios/', 'research/supplements/')) else 1, p)
for f in sorted((x for x in root.rglob('*') if x.is_file()), key=order):
    _, name = order(f)
    s = f.read_text(encoding='utf-8-sig')
    digest = hashlib.sha256(s.strip().encode()).hexdigest()
    group = '/'.join(name.split('/')[:2]) if name.startswith('research/') else name.split('/')[0]
    counts[group] += 1
    if f.suffix == '.json':
        packs[f.stem] = json.loads(s)
    duplicate = seen.get(digest)
    tags = []
    if not duplicate and f.suffix != '.json':
        body = s.lower().replace('i̇','i')
        for k,p in patterns.items():
            if p.search(body):
                matches[k].append(f.stem)
                tags.append(k)
    seen.setdefault(digest,name)
    rows.append(f"| {name} | {len(s)} | " + ('Kopya → '+duplicate if duplicate else ', '.join(tags) or '—') + ' |')
out = ['# Scientific Legacy arşiv taraması','',f'{sum(counts.values())} dosya, {len(seen)} farklı içerik. UTF-8 metinlerde satır sonları ve dış boşluklar eşitlendi. Aynı metin için düzenlenmiş araştırma dosyasına öncelik verildi. JSON paketleri ayrıca okundu ve konu sayılarına katılmadı. Eşleşmeler birer inceleme ipucudur. Tarihsel doğruluk veya oyunda eksiklik kanıtı sayılmaz.', '', '## Dizinler','']
out += [f'- {k} · {n}' for k,n in sorted(counts.items())]
out += ['', '## Derlenmiş içerik','']
for k,d in packs.items():
    if k == 'manifest': continue
    out.append('- '+k+' · '+(', '.join(f'{field} {len(v)}' for field,v in d.items() if isinstance(v,list)) if k not in ('sources','scenarios') else str(len(d))))
out += ['', '## Kimlik eşleşmeleri', '', 'Eşleşme için aynı dosya ve kayıt kimliği aranır. İçerik veya kaynak doğrulaması yapılmaz.', '']
def identities(records):
    return {(row['file'],row['id']) for row in records}
base = identities(packs['history']['records'] + packs['scenarios'])
for field, label in [('scores','Puan'),('news','Haber'),('context_game_params','Bağlam parametresi')]:
    expected = identities(packs['context']['records']) if field=='context_game_params' else base
    found = identities(packs['game_design'][field])
    out += [f'### {label}', '', f'{len(expected & found)} eşleşme, {len(expected - found)} eksik, {len(found - expected)} fazla.', '']
    for title,diff in [('Eksik',expected-found),('Fazla',found-expected)]:
        for file in sorted({file for file,_ in diff}):
            ids = sorted(key for name,key in diff if file==name)
            out.append(f'- {title} · {file} · {len(ids)} · '+', '.join(ids))
    out.append('')
out += ['', '## Farklı metinlerde konu eşleşmeleri','','| Konu | Dosya | Örnek |','| --- | ---: | --- |']
out += [f"| {k} | {len(v)} | {', '.join(v[:3])} |" for k,v in matches.items()]
out += ['', '## Dosya dökümü','','| Yerel yol | Karakter | Eşleşme veya aynı metnin yolu |','| --- | ---: | --- |',*rows]
(root.parents[1]/'ARCHIVE.md').write_text('\n'.join(out)+'\n',encoding='utf-8')
