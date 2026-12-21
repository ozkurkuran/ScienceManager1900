"""Compare legacy table cells by ID. Do not promote drafts."""
from pathlib import Path
from collections import Counter
import re,unicodedata,json
root=Path(__file__).resolve().parents[1]/'docs/deep-research/Scientific-Legacy-Deep-Research'
def claims(path):
    for line in path.read_text(encoding='utf-8-sig').splitlines():
        if not line.strip().startswith('|'):continue
        cells=[re.sub(r'[\s*\x60_\\]+','',unicodedata.normalize('NFC',s)).casefold() for s in re.split(r'(?<!\\)\|',line.strip().strip('|'))]
        if len(cells)>1 and re.fullmatch(r'[a-z]{3}-(?:\d{4}-\d{4}-\d\d|f\d\d)',cells[0]):
            for cell in cells[1:]:
                if cell:yield (cells[0],cell)
canonical=set()
for part in ['history','scenarios','context']:
    for f in (root/'research'/part).rglob('*.md'):canonical.update(claims(f))
out=['# Eski raporlar ve fizik ekleri','','Aynı kimlikteki tablo hücreleri Unicode, boşluk ve Markdown biçimi normalleştirilerek karşılaştırıldı. Farklı ifadeler yeni bir olgu olarak aktarılmadı. Serbest metin, anlamsal eşdeğerlik ve tarihsel doğruluk bu karşılaştırmanın dışında.','','| Grup | Dosya | Eşleşen benzersiz hücre | Farklı hücre |','| --- | ---: | ---: | ---: |']
changes=Counter()
for group in ['01-Tarih','02-Gelecek','03-PHY-Ek','results','research/_duplicates_and_drafts']:
    files=sorted((root/group).rglob('*.*'))
    entries=set(item for f in files for item in claims(f))
    changes.update(key for key,_ in entries-canonical)
    out.append(f'| {group} | {len(files)} | {len(entries & canonical)} | {len(entries-canonical)} |')
out+=['','İlk üç dizin araştırma görevlerini tarif ediyor. Görev örnekleri oyuna eklenmedi.','','## Karşılaştırma gerektiren kimlikler','']
out+=[f'- {k.upper()} · {v} hücre' for k,v in sorted(changes.items())] or ['Aynı kimlik altında farklı tablo hücresi bulunmadı.']
out+=['','BIO-1915-1929-07 satırında iki kopyada görülen fark, aynı simgenin süslü parantezle yazılmasıdır. Tek kayıt korundu.','','## Fizik eklerinin kapsamı','']
for f in sorted((root/'research/supplements/PHY').glob('*.md')):
    s=f.read_text(encoding='utf-8')
    keys=Counter(re.findall(r'(?m)^\{"(\w+)"',s))
    ids=set(re.findall(r'PHY(?:_|-)[A-Z]+(?:_|-)[A-Z0-9_]+',s.replace('\\','')))
    out.append(f'- {f.name} · {len(ids)} farklı PHY kodu. '+', '.join(f'{k} {v}' for k,v in keys.items()))
out+=['','## Keşif eşleştirmesi','','Haber ve puan tabloları discovery_id ile birleşir. Ana kariyer bağlantısı olmayan kartlar fizik haber arşivinde bağımsız kalır.','','| Keşif | Başlık | Kariyer konusu |','| --- | --- | --- |']
for row in json.loads((root.parents[2]/'packages/content/dossiers.json').read_text(encoding='utf8'))['physics']:
    out.append(f"| {row['id']} | {row['title'].split('|')[0]} | {row['topic'] or '—'} |")
(root.parents[1]/'ARCHIVE-LEGACY.md').write_text('\n'.join(s.rstrip() for s in out)+'\n',encoding='utf8')
