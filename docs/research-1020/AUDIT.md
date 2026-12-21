# 1.020 proje araştırması · kapanış denetimi

Tarih: 2026-12-21. Görev: [../RESEARCH-BRIEF-1020.md](../RESEARCH-BRIEF-1020.md). Kurallar: [CONVENTIONS.md](CONVENTIONS.md).

## Sonuç

- 10 dalın her birinde 102 kayıt: toplam 1.020 benzersiz kayıt. Mevcut 180 konuyla birlikte her dalda 120 proje olur.
- 1.792 kaynak `sources.jsonl` içinde. Her kaydın en az bir kaynağı var, kullanılmayan kaynak yok, aynı DOI iki kez girilmemiş.
- `audit.py`: şema, erişim–cihaz tutarlılığı, kaynak kimlikleri, cihaz yılının proje yılını aşmaması, kırık/ileri tarihli bağlantılar ve döngüler, yinelenen başlık ve DOI: **0 hata**.
- `check_dois.py`: tüm DOI'ler Crossref'te açıldı. Tek gerçek hata (S-PHA-0040, ilgisiz makaleye giden DOI) ve iki künye hatası (S-PHA-0034 başlık, S-PHA-0012 sayfa) düzeltildi. Kalan uyuşmazlıklar MathML biçim etiketleri, kitap bölümü başlıkları, yeniden basım veya sayısallaştırma yılları ve yılı eksik konferans kayıtlarıdır.
- Doğrulanamayan veya elenen 111 aday `unverified*.jsonl` dosyalarında. Hiçbiri kotaya sayılmadı.

## Dal, dönem, erişim ve güven sayıları

| Dal | 1900–29 | 1930–60 | 1961–90 | 1991–2010 | 2011–26 | theory | single | shared | multi | high | medium | Elenen aday |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| NAN | 15 | 18 | 26 | 26 | 17 | 20 | 28 | 12 | 42 | 93 | 9 | 12 |
| ENE | 15 | 21 | 27 | 21 | 18 | 27 | 24 | 15 | 36 | 44 | 58 | 10 |
| BME | 11 | 36 | 30 | 14 | 11 | 8 | 45 | 17 | 32 | 60 | 42 | 7 |
| AGR | 17 | 19 | 22 | 24 | 20 | 22 | 25 | 11 | 44 | 87 | 15 | 12 |
| ENV | 18 | 22 | 24 | 20 | 18 | 56 | 37 | 8 | 1 | 68 | 34 | 16 |
| NEU | 18 | 28 | 22 | 20 | 14 | 4 | 27 | 15 | 56 | 82 | 20 | 10 |
| PHA | 15 | 20 | 26 | 22 | 19 | 7 | 17 | 39 | 39 | 33 | 69 | 16 |
| PSY | 22 | 29 | 30 | 11 | 10 | 74 | 24 | 1 | 3 | 56 | 46 | 7 |
| AER | 14 | 24 | 26 | 20 | 18 | 18 | 10 | 54 | 20 | 80 | 22 | 20 |
| INS | 15 | 27 | 36 | 15 | 9 | 3 | 46 | 15 | 38 | 65 | 37 | 1 |
| **Toplam** | **160** | **244** | **269** | **193** | **154** | **239** | **283** | **187** | **311** | **668** | **352** | **111** |

## Cihazlar

1.308 cihaz nesnesinde 772 farklı cihaz adı var. En sık zorunlu cihazlar: hastane klinik laboratuvarı (32), çok merkezli deneme veri merkezi (22), ticari geçirimli elektron mikroskobu (18), termiyonik lamba yükselteci (17), elektron demeti litografi sistemi (12), çok kanallı pil döngü cihazı, izole organ teknesi ve fotoçoğaltıcı tüp (10'ar). Tam sayım: `python docs/research-1020/audit.py docs/research-1020`.

Cihaz adları dallar arasında henüz eşleştirilmedi. Aynı cihaz farklı dallarda farklı adla geçebilir (ör. "Spektrofotometre" ve "Kuvars fotoelektrik spektrofotometre"). Oyun kataloğuna aktarılırken bir ad sözlüğü gerekir.

## Bilinen sınırlar

- **Medium güven (352 kayıt).** Asıl kaynak açıldı, ancak öncelik iddiası ikinci bağımsız kaynakla doğrulanamadı ya da öncelik tartışmalı. Gerekçe her kaydın `notes_tr` alanında. Oran en yüksek PHA (69/102) ve ENE (58/102) dallarında.
- **Tahmini cihaz yılı (960/1.308 cihaz nesnesi).** Yıl çoğunlukla yalnız çalışmanın kendisinden çıkarıldı ve `year_estimated: true` ile işaretlendi. Bu yıl, cihazın o tarihte kullanıldığını gösterir. Daha erken kullanılabilirlik doğrulanmadı.
- **Cihazsız ampirik çalışmalar `theory` ile işaretli.** Brief'teki dört erişim türünde cihazsız saha, anket veya gözlem çalışması için ayrı değer yok. PSY (74) ve ENV (56) kayıtlarının çoğu böyledir; `notes_tr` içinde "cihaz gerekmez; ölçüt: …" yazılıdır. Oyunda kuramsal hesaptan ayrılması istenirse yeni bir erişim değeri gerekir.
- **AER'de `shared`.** 1957 sonrası uzay görevlerinde `shared`, ulusal fırlatma ve izleme altyapısına deney veya araçla katılım anlamında kullanıldı.

## Dallar arası yineleme

`crosscheck.py` aynı DOI'yi kullanan veya aynı yıl ±1 içinde ortak katkıcısı olan farklı dallardaki kayıtları tarar. Gerçek yineleme bulunmadı.

- ENV-X017 ile INS-X013 aynı Dobson–Harrison 1926 makalesine dayanır. INS kaydı ölçüm aletini, ENV kaydı ozonun hava sistemleriyle değişimini konu alır.
- NEU-X016 (Bard 1928, beyin kesiti deneyleri) ile PSY-X021 (Cannon 1927, duygu kuramına eleştiri) ayrı çalışmalardır.
- Diğer eşleşmeler yaygın soyadlarından (Smith, Li, Chen …) kaynaklanır ve konuları farklıdır.
- Ajanlar çalışırken dallar arası çakışan adayları elediler (ör. Coolidge tüpü INS yerine BME'de, Langley ve Dale–Dudley NEU yerine PHA'da, Grätzel hücresi NAN yerine ENE'de değerlendirildi).

## Tarih tutarlılığı

Kırık bağlantı, ileri tarihli bağlantı ve döngü yok. Hiçbir cihazın kullanılabilirlik yılı proje yılından sonra değil.

Aşağıdaki 42 kaydın kaynaklarının hiçbiri olay yılına ±2 yıl yakın değil. Olay tarihi sonraki bir yayına, yeniden basıma veya tarih çalışmasına dayanıyor. Bu kayıtlar hatalı sayılmaz, ancak dönemin asıl belgesiyle ikinci kez doğrulanmaları öncelikli iştir:

NAN-X025 · ENE-X003, X007, X009, X014, X018, X024, X025, X026, X036, X041, X049, X051 · BME-X001, X002, X008, X014, X024, X036, X046 · AGR-X045, X048 · ENV-X002 · NEU-X004, X005 · PSY-X006, X010, X012, X013, X024, X052 · AER-X002, X005, X009, X028, X033, X036, X039, X051, X058, X059, X095

## Araçlar

- `audit.py [klasör] [DAL]`: yapı ve bağlantı denetimi, sayımlar.
- `check_dois.py <sources.jsonl>`: DOI'leri Crossref'te açar, başlık ve yıl uyuşmazlığını yazar. Crossref istek sınırı için bekleyerek dener.
- `crosscheck.py [klasör]`: dallar arası yineleme adayları.
- `merge_sources.py [klasör]`: dala özel `sources-<DAL>.jsonl` dosyalarını `sources.jsonl` içinde birleştirir.
