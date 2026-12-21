# PHA (Farmakoloji) · durum dosyası

Görev: [../RESEARCH-BRIEF-1020.md](../RESEARCH-BRIEF-1020.md) · Kurallar: [CONVENTIONS.md](CONVENTIONS.md)

Dosyalar: `PHA.jsonl`, `sources-PHA.jsonl`, `unverified-PHA.jsonl`.

## Durum (tamamlandı)

| Alan | Değer |
|---|---|
| Tamamlanan | PHA-X001 – PHA-X102 (102 kayıt) |
| Eksik | 0 |
| Sıradaki kimlik | yok |
| Kaynaklar | S-PHA-0001 – S-PHA-0129 (129 kaynak, hepsi kullanılıyor) |
| Sıradaki kaynak kimliği | S-PHA-0130 |
| Doğrulanamayan/elenen aday | 16 (`unverified-PHA.jsonl`) |
| Denetim | `python docs/research-1020/audit.py docs/research-1020 PHA` → HATALAR 0 |

## Dönem, erişim ve güven dağılımı

| Dönem | Kayıt |
|---|---:|
| 1900–1929 | 15 |
| 1930–1960 | 20 |
| 1961–1990 | 26 |
| 1991–2010 | 22 |
| 2011–2026 | 19 |

Erişim: `multi` 39, `shared` 39, `single` 17, `theory` 7.
Güven: `high` 33, `medium` 69.

En sık cihazlar: hastane klinik laboratuvarı (32), çok merkezli deneme veri merkezi (22),
izole organ teknesi (10), bakteri kültürü ve etüv (8), kromatografi (8), sıvı sintilasyon
sayacı (7), hücre kültürü (7), yüksek verimli dizi okuma (5).

## Doğrulama yöntemi

- DOI'ler Crossref `works/<DOI>` ucundan ve Europe PMC REST aramasından doğrulandı. Crossref'in
  `query.bibliographic` arama ucu bu oturumda sürekli 429 verdiği için kaynak arama ağırlıkla
  Europe PMC üzerinden yapıldı; her kaydın DOI'si yine doğrudan sorguyla veya Europe PMC
  meta verisinden teyit edildi.
- DOI'si olmayan eski yayınlar PMC/PubMed kalıcı bağlantısıyla verildi (ör. Woods 1940 → PMC2065323).
- Öncelik iddiası ikinci bağımsız kaynakla doğrulanan kayıtlar `high`; asıl kaynak açıldığı hâlde
  bağımsız ikinci kaynak bulunamayan ya da öncelik tartışmalı olanlar `medium` bırakıldı.
- Cihaz yılları, çalışmanın kendisinden çıkarıldığında `year_estimated: true` ile işaretlendi.

## Dal sınırları (uygulanan)

- İlaç molekülü, etki mekanizması, farmakokinetik, klinik ilaç/aşı denemesi → PHA.
- Ölçüm cihazının geliştirilmesi → INS; görüntüleme, implant, cihaz → BME; sinir sisteminin
  işleyişi → NEU; davranış ve zihin → PSY; hayvancılık/gıda → AGR; nanoparçacık malzemesi → NAN.
  Bu dallarla sınırda kalan kayıtlarda fark `notes_tr` içinde açıklandı
  (PHA-X002 INS, X041/X055 NEU, X058 AGR, X070/X095/X102 BME, X082/X097 NAN, X028/X033/X061 PSY).
- Mevcut 18 PHA konusuyla sınırda kalan kayıtlarda fark açıkça yazıldı
  (X011 ve PHA1900_02, X016 ve PHA1900_04, X010/X017/X035 ve PHA1900_03, X033/X061 ve PHA1900_06,
  X044 ve PHA1900_07, X049 ve PHA1900_09, X068 ve PHA1900_10, X065 ve PHA1900_11,
  X087 ve PHA1900_12, X076/X085 ve PHA1900_13, X090 ve PHA1900_15, X092 ve PHA1900_17,
  X063 ve PHA1900_18, X071 ve PHA1900_08).

## Etik bağlam

İnsan ve hayvan çalışmalarının tümünde `notes_tr` dönemin onam/etik düzenini ve bugünkü
beklentiyi birlikte verir. Özellikle: PHA-X019 (ağır hasta çocuklar), PHA-X029 ve PHA-X073
(çocuklarda aşı denemesi), PHA-X061 ve PHA-X102 (onam yeterliği), PHA-X071 (geçmişte zarar
vermiş bileşiğin denetimli yeniden kullanımı), PHA-X094 (bebeklerde girişimsel sahte uygulama),
PHA-X095 ve PHA-X101 (geri alınamaz girişim), PHA-X098 (kaynakları kısıtlı bölgede onam),
PHA-X099 (salgında kısaltılmış onam). Dozlama, sentez reçetesi ve zararlı madde üretim
ayrıntısı hiçbir kayıtta verilmedi.

## Parti günlüğü

| Parti | Kimlikler | Dönem | Not |
|---|---|---|---|
| 1 | X001–X015 | 1900–1929 | Reseptör kavramı, hormon ve etkin madde yalıtımı, nicel çözümleme |
| 2 | X016–X035 | 1930–1960 | Antibakteriyel çağ, antimetabolit tasarımı, farmakokinetik, deneme yöntemi |
| 3 | X036–X048 | 1961–1990 | Metabolizma enzimi, doğal ürünler, mekanizma çalışmaları |
| 4 | X049–X061 | 1961–1990 | Reseptör alt tipleri, tasarıma dayalı engelleyiciler, biyoteknoloji ürünleri |
| 5 | X062–X083 | 1991–2010 | Yapıya dayalı tasarım, antikor tedavileri, güvenlik sinyalleri, yöntem reformları |
| 6 | X084–X102 | 2011–2026 | Hedefli ve genetik tedaviler, platform denemeleri, mikrobiyota, yeni antibakteriyel arayışı |
| Ek | X037, X041, X055, X056, X091 | — | İkinci bağımsız kaynak eklenerek `medium` → `high` |
