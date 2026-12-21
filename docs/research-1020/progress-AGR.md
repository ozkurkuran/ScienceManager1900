# AGR (Tarım bilimleri) · durum dosyası

Kurallar: [CONVENTIONS.md](CONVENTIONS.md). Görev: [../RESEARCH-BRIEF-1020.md](../RESEARCH-BRIEF-1020.md).

Dosyalar: `AGR.jsonl`, `sources-AGR.jsonl`, `unverified-AGR.jsonl`.

## İlerleme

| Alan | Değer |
| --- | --- |
| Tamamlanan | 102 (AGR-X001 – AGR-X102) |
| Eksik | 0 |
| Sıradaki kimlik | yok (dal tamam) |
| Kullanılan kaynaklar | S-AGR-0001 – S-AGR-0195 |
| Sıradaki kaynak kimliği | S-AGR-0196 |
| Denetim | `python docs/research-1020/audit.py docs/research-1020 AGR` → AGR hatası 0 |

## Dönem dağılımı (gerçekleşen)

| Dönem | Yazılan |
| --- | ---: |
| 1900–1929 | 17 |
| 1930–1960 | 19 |
| 1961–1990 | 22 |
| 1991–2010 | 24 |
| 2011–2026 | 20 |

Erişim: 25 single, 44 multi, 22 theory, 11 shared. Güven: 87 high, 15 medium.

## Partiler

| Parti | Kimlikler | Dönem | Kaynaklar |
| --- | --- | --- | --- |
| 1 | X001–X016 | 1905–1926 | S-AGR-0001–0030 |
| 2 | X017–X036 | 1928–1959 | S-AGR-0031–0069 |
| 3 | X037–X058 | 1961–1987 | S-AGR-0070–0112 |
| 4 | X059–X082 | 1994–2010 (+1998, 1999) | S-AGR-0113–0157 |
| 5 | X083–X102 | 2012–2022 | S-AGR-0158–0195 |

## Mevcut AGR konuları (tekrar edilmedi)

1906 melez gücü · 1907 havadan amonyak · 1915 traktör ve askı · 1917 tarla deneyi tasarımı ·
1937 seçici yabancı ot ilacı · 1951 yarı cüce buğday · 1960 bitki doku kültürü · 1957 damla sulama ·
1960 yüksek verimli pirinç · 1981 gen aktarılmış bitkiler · 1992 ticari GD ürünler · 1998 zenginleştirilmiş pirinç ·
1990 hassas tarım · 1971 uzaktan fenotipleme · 2008 dikey tarım · 2011 genom düzenlenmiş ürünler ·
2017 azot bağlayan mikroplar · 2021 iklim ve verim tahmini.

Sınırda kalan ve `notes_tr` içinde açıklanan durumlar: melez tohumculuk adımları (X007, X033, X048),
ot ilaçları (X045 ile AGR1900_05), gen aktarımı (X049, X056, X057 ile AGR1900_10), hassas tarım
(X069 ile AGR1900_13), fenotipleme (X090 ile AGR1900_14), sera/dikey üretim (X040, X085 ile AGR1900_15),
genom düzenleme (X089, X102 ile AGR1900_16), azot mikrobiyolojisi (X002, X101 ile AGR1900_17).
Dallar arası sınır notları: ENV (X017, X025, X038, X060, X068, X079, X097), INS (X009, X023, X046, X070),
PHA (X029, X037, X053, X098), BME (X027, X030, X062, X100), medicine (X080, X092, X098).

## Yöntem notları

- Bütün DOI'ler Crossref API ile denetlendi (`api.crossref.org`); kaynaklarda yazar, başlık, yıl, cilt ve
  sayfa Crossref meta verisinden alındı. Öncelik iddiaları için ikinci bağımsız kaynak eklendi.
- Son denetim (2026-12-21): 195 kaynağın tümü Crossref'e sırayla, beklemeli yeniden soruldu; DOI'lerin
  hepsi çözüldü. Yıl farkı görünen S-AGR-0019 (Hereditas 1920) ve S-AGR-0155 (Nutrition Reviews 1996),
  Crossref'in sonradan sayısallaştırma tarihini "issued" olarak vermesinden kaynaklanıyor; cilt/sayı
  basım yılını doğruluyor. S-AGR-0069 ve S-AGR-0100 başlıkları Crossref'teki tam biçime getirildi.
  Kayıtların andığı her kaynak tanımlı, kullanılmayan kaynak yok.
- Cihaz kullanılabilirlik yılı kaynaktan ayrıca doğrulanamadığında, çalışmanın kendisinde kullanıldığı
  için o yıl verildi ve `year_estimated: true` işaretlendi; bu durum her kaydın `notes_tr` alanında yazılı.
- Cihazsız saha/tarla ve hesap çalışmaları `access: theory` olarak işaretlendi; `notes_tr` içinde
  "saha çalışması, özel cihaz gerekmez" ya da hesap ölçütü belirtildi (denetim betiği başka erişim
  türlerinde cihaz zorunlu kılıyor).
- `access: shared` yalnız dönemin tek bir çiftlik veya laboratuvar ölçeğini aşan donanımı için kullanıldı
  (izotop oranı kütle ölçeri, eser öge çözümlemesi, dizileme ve büyük bellekli hesaplama tesisleri).
- Hayvan çalışmalarının tümünde (X003, X006, X016, X024, X026, X027, X029, X030, X037, X047, X053,
  X054, X060, X062, X088, X092, X100) dönemin etik durumu ve bugünkü değerlendirme `notes_tr` içinde
  yazıldı; büyütme amaçlı antibiyotik (X029) ve süt verimi hormonu (X053) için bugünkü yasaklar belirtildi.
- Güveni 'medium' olan 15 kayıt: X010, X014, X015, X022, X035, X042, X045, X047, X048, X061, X065,
  X085, X087, X094, X099 (asıl yapıt kitap/derleme, tek kaynak ya da doğrulanamayan öncelik).

## Doğrulanamayan veya elenen adaylar

`unverified-AGR.jsonl` (12 kayıt): Stakman 1917 fizyolojik ırklar, Mitscherlich yasası, silaj
fermantasyonu, Ivanov suni tohumlama, Mulder eser ögeler, Borlaug mekik ıslahı, Bti alt türü,
glifosat patenti, mısır pan-genomu, Shull 1909 saf hat, Flavr Savr, IWGSC ana dizi makalesi.
Bunlar kotaya sayılmadı; her biri için yerine geçen kayıt veya gerekçe dosyada yazılı.
