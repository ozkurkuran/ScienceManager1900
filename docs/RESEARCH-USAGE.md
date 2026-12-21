> Güncel sayılar için [Araştırma arşivi kapsamı](ARCHIVE-COVERAGE.md) belgesine bakın. Aşağıdaki ölçümler v1.32.0 sürümüne aittir.

# Araştırma Arşivi Kullanım Envanteri

Bu belge, `docs/deep-research/Scientific-Legacy-Deep-Research/research/` altındaki raporların
`v1.32.0` itibarıyla oyunda ne kadarının kullanıldığını ölçerek listeler ve kullanılmayan türler
için entegrasyon önerileri sunar. Tüm sayılar `scratch/science/research.db` ve
`packages/content/*.json` üzerinde betikle ölçülmüştür.

> **Ön bulgu doğrulaması:** `ACC`, `AWD`, `EDU`, `ETH`, `FAIL`, `FUN`, `INF`, `PAT` ve `SOC`
> kimliklerinin `packages/content/` altındaki oyun verilerinde **hiç geçmediği** (0 kayıt)
> doğrulandı.

## 1. Kapsama tablosu

| Araştırma türü | Kayıt / dosya sayısı | Oyunda kullanılan kayıt | Kullanıldığı dosya / ekran | Kullanılmayan kısım |
|---|---:|---:|---|---|
| `history` · `history` | 1.764 | 509 (`dossiers.json`) / 510 konu | `packages/content/program.json`, `eras.json`, `fields.json`, `dossiers.json`, `timeline.json`; `apps/web/src/screens/Council.tsx`, `Research.tsx` | 1930–2026 kuruluş konuları (398+ kayıt, Bölüm A'da aktarılıyor) ve diğer alanların seçilmemiş dönem kayıtları; `description`, `label` metinlerinin tamamı |
| `history` · `knowledge` | 1.764 | 509 (`parent`, `impact` özeti) | `tools/fields.py` (`prerequisite`), `packages/content/dossiers.json`; `apps/web/src/screens/Council.tsx` | `alternative` (ikinci yöntem), `capability` ve ayrıntılı `evidence` alanları oyun motorunda kullanılmıyor |
| `history` · `balance` | 1.764 | 510 (`scores` dizisi) | `tools/eras.py`, `tools/fields.py` (maliyet, çaba, olasılık, rekabet, hakem süresi) | `decisions` (proje içi seçenekli kararlar) ve `delay` notları doğrudan olay/karar olarak kullanılmıyor |
| `history` · `news` | 1.764 | 0 (doğrudan konu haberi yok) | `dossiers.json` yalnızca `physics` (24 kayıt) eki için `headline`/`body` taşıyor | 1.764 `history` kaydının `news` parçası gelen kutusu/rakip haberi olarak kullanılmıyor |
| `history` · `bibliography` | 2.842 | 61 (`references` özeti) | `tools/science.py` (kaynak doğrulama), `packages/content/dossiers.json` | Kaynakçanın büyük bölümü oyun içinde görüntülenmiyor; yalnızca doğrulama kapısında kullanılıyor |
| `history` · `environment` | 1.249 | 0 | `packages/content/questions.json` içinde yalnız metin eşleşmesi var, yapılandırılmış kayıt yok | 1.249 dönemsel ortam verisi oyun motoruna aktarılmamış |
| `context/COM` | 12 dosya · 151 kimlik | 132 | `equipment-data.json`, `historical.json` (`offer`, tedarikçi puanları) | Kalan 19 kimlik (tekrar/ek/uyuşmayan) |
| `context/ECO` | 12 dosya · 149 kimlik | 132 | `historical.json` (`packages/engine/economy.ts`) | Kalan 17 kimlik |
| `context/EQU` | 12 dosya · 153 kimlik | 132 (`equipment-data.json`), 74 (`edition.json`) | `packages/content/equipment.ts`, `equipment-data.json`, `edition.json`; `apps/web/src/screens/Market.tsx` | 21 kimlik cihaz kataloğunda değil; 58 cihaz `edition.json` dışında |
| `context/JRN` | 12 dosya · 151 kimlik | 132 | `historical.json` (dergi eşikleri ve tarihçesi) | Kalan 19 kimlik |
| `context/POL` | 11 dosya · 132 kimlik | 132 | `historical.json` (`packages/engine/economy.ts`, `edition.ts`) | 1900–1914 vb. eksik dönem dosyası (11/12 dosya mevcut) |
| `context/SCI` | 12 dosya · 245 kimlik | 220 (`scientists.json`), 16 (`fields.json`) | `packages/content/scientists.json`, `fields.json`; `apps/web/src/screens/Profiles.tsx` | Kalan 25 kimlik |
| `context/UNI` | 12 dosya · 153 kimlik | 132 | `historical.json` (kurum tarihçesi/kadro bağlamı) | Kalan 21 kimlik |
| `context/ACC` | 1 dosya · 17 kimlik | **0** | Yok | Laboratuvar kazaları tarihinin tamamı |
| `context/AWD` | 1 dosya · 19 kimlik | **0** | Yok | Bilim ödülleri tarihinin tamamı |
| `context/EDU` | 1 dosya · 17 kimlik | **0** | Yok | Akademik eğitim / öğrenci sisteminin tamamı |
| `context/ETH` | 1 dosya · 19 kimlik | **0** | Yok | Bilimsel etik kurallarının tamamı |
| `context/FAIL` | 1 dosya · 19 kimlik | **0** | Yok | Bilimsel yanılgılar / yanlış hipotezlerin tamamı |
| `context/FUN` | 1 dosya · 19 kimlik | **0** | Yok | Bilimsel fonlama tarihinin tamamı |
| `context/INF` | 1 dosya · 19 kimlik | **0** | Yok | İletişim teknolojileri / bilgi yayılma hızının tamamı |
| `context/PAT` | 1 dosya · 19 kimlik | **0** | Yok | Patent ve fikri mülkiyet tarihinin tamamı |
| `context/SOC` | 1 dosya · 19 kimlik | **0** | Yok | Bilim-toplum ilişkisi ve kamuoyunun tamamı |
| `scenarios/` (2027–2100) | 22 dosya · 1.574 satır | 132 (`dossiers.json`) | `packages/content/dossiers.json`, `apps/web/src/game/future.ts`, `apps/web/src/screens/Future.tsx` | Oynanabilir 2027+ kariyer döngüsü yok; senaryolar yalnız bilgi/ekran olarak görünüyor |
| `supplements/PHY/` | 4 dosya · 824 satır | 24 (`dossiers.json` `physics`) | `packages/content/dossiers.json`, `apps/web/src/screens/Reports.tsx` | 3 uzun arşiv/veritabanı belgesinin çoğunluğu yalnız referans olarak duruyor |

> Not: `tools/science.py` şu an `history` raporlarını `research.db` içine almaktadır. 16 `context/`
> türünün oyun verisine giren 7'si kendi ayrıştırma betikleriyle `historical.json`,
> `equipment-data.json` ve `scientists.json` dosyalarına aktarılmıştır.

---

## 2. Kullanılmayan türler için entegrasyon önerileri

Her kullanılmayan tür için en çok iki öneri verilmiştir. **Hiçbir öneri henüz uygulanmamıştır.**

### `history.news`
1. **Rakip yayın bülteni (S)**
   - Oyuncu ne görür / karar verir: Rakip kurum bir konuyu yayımladığında gelen kutusuna döneme uygun bir başlık ve kısa özet düşer; oyuncu isterse konuyu takip etmeyi bırakır veya kendi deneyine hız verir.
   - Dokunulacak dosyalar: `packages/engine/index.ts` (yayın olayı), `apps/web/src/screens/Desk.tsx` (Gelen kutusu).
   - Kayıt uyumluluğu: Geriye dönük uyumlu (yalnız yeni mesaj metni).
2. **Dönemsel bilim gazetesi özeti (S)**
   - Oyuncu ne görür / karar verir: Yıl sonu özetinde o yıl yayımlanan önemli konuların gazete başlıklarını okur.
   - Dokunulacak dosyalar: `apps/web/src/screens/Reports.tsx`, `apps/web/src/ui/grafik/WeekSummary.tsx`.
   - Kayıt uyumluluğu: Tam uyumlu (kayıt şemasına yeni alan gerekmez).

### `history.balance.decisions`
1. **Proje içi ikili yöntem/hız kararı (M)**
   - Oyuncu ne görür / karar verir: Aktif bir deney yarılandığında "Hızlı ama gürültülü ölçüm" vs "Yavaş ama doğrulamalı ölçüm" gibi iki seçenekli bir karar kartı çıkar.
   - Dokunulacak dosyalar: `packages/engine/operations.ts`, `packages/contracts/index.ts`, `apps/web/src/components/DecisionQueue.tsx`.
   - Kayıt uyumluluğu: Opsiyonel karar kuyruğu alanı eklenir; eski kayıtlar etkilenmez.

### `history.knowledge.alternative`
1. **İkinci doğrulama yöntemi (M)**
   - Oyuncu ne görür / karar verir: İlk yöntem başarısız olursa veya cihaz yoksa, rapordaki alternatif yaklaşımla daha pahalı/yavaş ikinci yolu seçebilir.
   - Dokunulacak dosyalar: `packages/engine/career.ts`, `apps/web/src/screens/Research.tsx`.
   - Kayıt uyumluluğu: Mevcut `m` (yöntem) alanı üzerinden çalışır; eski kayıtlar korunur.

### `history.environment`
1. **Dönemsel ölçüm gürültüsü / saha koşulu (S)**
   - Oyuncu ne görür / karar verir: Savaş, enerji krizi veya ham madde kıtlığı dönemlerinde ilgili alanın ölçüm maliyet veya gürültü çarpanını bilgi kartında görür.
   - Dokunulacak dosyalar: `packages/engine/edition.ts`, `apps/web/src/components/EraConditions.tsx`.
   - Kayıt uyumluluğu: Tam uyumlu (türetilmiş dönem parametresi).

### `context/ACC` (Laboratuvar kazaları · 17 kayıt)
1. **Dönem riskli olay kartları (M)**
   - Oyuncu ne görür / karar verir: Kimyasal, radyasyon veya yüksek gerilim projelerinde düşük olasılıkla kaza uyarısı alır; güvenlik bütçesini artırıp riski düşürmeye veya onarım ödeyip devam etmeye karar verir.
   - Dokunulacak dosyalar: `packages/engine/operations.ts`, `packages/engine/edition.ts`, `apps/web/src/components/DecisionQueue.tsx`.
   - Kayıt uyumluluğu: Opsiyonel `safety` veya olay sayacı eklenir; eski kayıtlar 0/varsayılan kabul eder.
2. **Güvenlik yükseltmesi seçeneği (S)**
   - Oyuncu ne görür / karar verir: Atölye/laboratuvar ekranında tek seferlik güvenlik önlemi satın alarak cihaz arıza ve kaza olasılığını azaltır.
   - Dokunulacak dosyalar: `packages/engine/resale.ts` veya `packages/engine/floor.ts`, `apps/web/src/screens/Labs.tsx`.
   - Kayıt uyumluluğu: Tam uyumlu (opsiyonel bayrak).

### `context/AWD` (Bilim ödülleri · 19 kayıt)
1. **Yıllık ödül takvimi ve adaylık (M)**
   - Oyuncu ne görür / karar verir: Kurumun yüksek etkili yayınları olduğunda dönemin ödül takviminde adaylık bildirimi alır; prestij, fon bonusu ve itibar artışı kazanır.
   - Dokunulacak dosyalar: `packages/engine/career.ts`, `apps/web/src/screens/Career.tsx`, `apps/web/src/screens/Reports.tsx`.
   - Kayıt uyumluluğu: `awards?: ...` opsiyonel alanı eklenir; eski kayıtlar etkilenmez.
2. **Ödül arşivi sayfası (S)**
   - Oyuncu ne görür / karar verir: Kariyer ekranında tarihçedeki bilim ödüllerini ve kendi kazandığı ödülleri zaman çizelgesinde inceler.
   - Dokunulacak dosyalar: `apps/web/src/screens/Career.tsx`.
   - Kayıt uyumluluğu: Tam uyumlu.

### `context/EDU` (Akademik eğitim · 17 kayıt)
1. **Öğrenci / doktora yetiştirme hattı (L)**
   - Oyuncu ne görür / karar verir: Kıdemli araştırmacıların yanına öğrenci atar; belirli yıl sonra düşük maaşlı mezun araştırmacı kadroya katılır veya başka kuruma gider.
   - Dokunulacak dosyalar: `packages/engine/floor.ts`, `packages/engine/academy.ts`, `apps/web/src/screens/Staff.tsx` (`Institute.tsx`).
   - Kayıt uyumluluğu: Opsiyonel `trainees` dizisi eklenir; eski kayıtlar boş başlar.

### `context/ETH` (Bilimsel etik · 19 kayıt)
1. **Etik kurul onayı ve itibar riski (M)**
   - Oyuncu ne görür / karar verir: Tıp/biyoloji/psikoloji projelerinde etik onay adımı çıkar; süreyi uzatıp onay almak ya da hızlı gidip itibar/yaptırım riskini üstlenmek arasında karar verir.
   - Dokunulacak dosyalar: `packages/engine/society.ts`, `packages/engine/operations.ts`, `apps/web/src/components/DecisionQueue.tsx`.
   - Kayıt uyumluluğu: Opsiyonel onay bayrağı; eski kayıtlar onaylı sayılır.

### `context/FAIL` (Bilimsel yanılgılar · 19 kayıt)
1. **Yanlış kuram tuzağı konuları (M)**
   - Oyuncu ne görür / karar verir: Dönemine özgü cazip ama yanlış hipotezler Teklifler ekranında düşük maliyetli fırsat gibi görünür; yeterli veri toplanınca çürütülür, ancak "olumsuz sonuç" makalesi yayımlanabilir.
   - Dokunulacak dosyalar: `packages/engine/career.ts`, `packages/engine/math.ts`, `apps/web/src/screens/Research.tsx`.
   - Kayıt uyumluluğu: Yeni konular listenin sonuna eklendiğinde mevcut indeksler korunur.
2. **Düzeltme/çürütme görevi (S)**
   - Oyuncu ne görür / karar verir: Rakip kurumun yanlış hipotezini tekrarlayıp çürüttüğünde ekstra itibar kazanır.
   - Dokunulacak dosyalar: `packages/engine/career.ts`, `apps/web/src/screens/Rivals.tsx`.
   - Kayıt uyumluluğu: Tam uyumlu.

### `context/FUN` (Bilimsel fonlama · 19 kayıt)
1. **Dönemsel fon çağrıları (M)**
   - Oyuncu ne görür / karar verir: Finansman ekranında döneme özgü büyük vakıf veya kamu çağrıları açılır; belirli alan ve çıktı şartını kabul ederek yüksek destek alır.
   - Dokunulacak dosyalar: `packages/engine/economy.ts`, `apps/web/src/screens/Institute.tsx` (`Funds`).
   - Kayıt uyumluluğu: Opsiyonel çağrı ID'si; eski kayıtlar etkilenmez.

### `context/INF` (İletişim teknolojileri · 19 kayıt)
1. **Bilgi yayılma ve hakem süresi etkisi (S)**
   - Oyuncu ne görür / karar verir: Telgraf, radyo, internet gibi eşiklerde hakem dönüş süresinin ve rakip haberdar olma hızının nasıl kısaldığını dönem koşullarında görür.
   - Dokunulacak dosyalar: `packages/engine/edition.ts`, `apps/web/src/components/EraConditions.tsx`.
   - Kayıt uyumluluğu: Tam uyumlu (yıl bazlı türetilmiş hız çarpanı).

### `context/PAT` (Patent ve fikri mülkiyet · 19 kayıt)
1. **Patent başvurusu ve telif geliri (M)**
   - Oyuncu ne görür / karar verir: Uygulamalı/cihaz bağlantılı bir yayın tamamlandığında "Açık yayın" veya "Patent başvurusu" seçer; patent yıllık küçük telif geliri getirir ama akademik atıfı azaltır.
   - Dokunulacak dosyalar: `packages/engine/economy.ts`, `packages/engine/career.ts`, `apps/web/src/screens/Research.tsx`.
   - Kayıt uyumluluğu: Opsiyonel `patents` dizisi eklenir; eski kayıtlar etkilenmez.

### `context/SOC` (Bilim ve toplum · 19 kayıt)
1. **Kamuoyu ve toplumsal kabul göstergesi (M)**
   - Oyuncu ne görür / karar verir: Tartışmalı konularda (nükleer, genetik, aşı vb.) toplumsal destek puanı düşer veya yükselir; kamuoyu bilgilendirme kampanyasına bütçe ayırmaya karar verir.
   - Dokunulacak dosyalar: `packages/engine/society.ts`, `apps/web/src/screens/Career.tsx`, `apps/web/src/screens/Institute.tsx`.
   - Kayıt uyumluluğu: `society.ts` zaten mevcut; opsiyonel alt alanla genişler.

### `scenarios/` (2027–2100 · 22 dosya)
1. **2027+ isteğe bağlı devam modu (L)**
   - Oyuncu ne görür / karar verir: 2026 sonunda kariyeri bitirmek yerine seçtiği alanın gelecek senaryo ağacında 2100'e kadar devam edebilir.
   - Dokunulacak dosyalar: `packages/engine/career.ts`, `packages/engine/edition.ts`, `apps/web/src/screens/Future.tsx`.
   - Kayıt uyumluluğu: Mevcut 1900–2026 bitişi varsayılan kalır.

### `supplements/PHY/` (4 dosya)
1. **1900–1914 fizik derinleştirme arşivi (S)**
   - Oyuncu ne görür / karar verir: Fizik kariyerindeki ilk dönem konularının bilgi kartında ek tarihsel notlar ve bağlam okur.
   - Dokunulacak dosyalar: `packages/content/dossiers.json`, `apps/web/src/screens/Council.tsx`.
   - Kayıt uyumluluğu: Tam uyumlu (salt okunur içerik).

---

## 3. Öncelik sıralaması (oyuncuya katkı / iş büyüklüğü)

| Sıra | Tür | Öneri | Katkı | İş büyüklüğü |
|---:|---|---|---|---|
| 1 | `history.news` | Rakip yayın bülteni (gelen kutusu haberi) | Yüksek | **S** |
| 2 | `context/INF` | Yıl bazlı bilgi yayılma / hakem hızı etkisi | Orta–Yüksek | **S** |
| 3 | `history.environment` | Dönemsel ölçüm gürültüsü / saha koşulu | Orta | **S** |
| 4 | `context/AWD` | Ödül arşivi ve zaman çizelgesi (veya adaylık) | Yüksek | **S / M** |
| 5 | `context/FUN` | Dönemsel fon çağrıları | Yüksek | **M** |
| 6 | `context/FAIL` | Yanlış kuram tuzağı konuları | Yüksek | **M** |
| 7 | `history.balance.decisions` | Proje içi ikili karar kartı | Yüksek | **M** |
| 8 | `context/PAT` | Patent başvurusu ve telif geliri | Orta–Yüksek | **M** |
| 9 | `context/ACC` | Risk olayları / güvenlik bütçesi | Orta | **M** |
| 10 | `context/ETH` | Etik kurul onayı ve itibar riski | Orta | **M** |
| 11 | `history.knowledge.alternative` | İkinci doğrulama yöntemi | Orta | **M** |
| 12 | `context/SOC` | Kamuoyu / toplumsal kabul göstergesi | Orta | **M** |
| 13 | `supplements/PHY` | 1900–1914 fizik arşiv notları | Düşük–Orta | **S** |
| 14 | `context/EDU` | Öğrenci / doktora yetiştirme hattı | Yüksek | **L** |
| 15 | `scenarios/` | 2027–2100 oynanabilir devam modu | Yüksek | **L** |
