# Planlanan çalışmalar

[Yayımlanan sürümler](CHANGELOG.md)

**Öncelikli çalışma** · [1900–2026 kurum yönetimi](#19002026-kurum-yönetimi) · [Mimari](#karar-ve-veri-mimarisi) · [Teslim sırası](#teslim-sırası) · [Kabul deneyleri](#uzun-kariyer-kabul-deneyleri)

**Bilimsel kariyerler** · [22 dalda ana kariyer](#22-dalda-ana-kariyer) · [Kariyer yolları](#bilimsel-geçiş-yolları) · [Araştırma payları](#araştırma-payları-ve-yeni-dal-seçimi) · [Oyun temposu](#bakım-yükü-ve-yayın-temposu) · [Kabul ölçütleri](#bilimsel-kariyer-kabul-ölçütleri)

[Araştırma arşivi](#araştırma-arşivi) · [Bilim dallarını genişletme](#bilim-dallarını-genişletme) · [Bilimsel kariyer ve kurumun gelişimi](#bilimsel-kariyer-ve-kurumun-gelişimi) · [Uygulama sırası](#uygulama-sırası-ve-durdurma-ölçütleri)

## Araştırma arşivi

[710 proje ve tesisler](docs/RESEARCH-PROJECTS.md) · [Güncel arşiv kapsamı](docs/ARCHIVE-COVERAGE.md) · [Dosya ve kimlik eşleşmeleri](docs/ARCHIVE.md) · [Eski raporlar ve fizik ekleri](docs/ARCHIVE-LEGACY.md) · [Veri üretimi ve oyun kuralları](docs/RESEARCH-COUNCIL.md)

- [ ] Yalnızca ilişkili adresi bulunan 33 kaynak için birincil eserlerin kalıcı kayıtlarını ayrıca doğrula. İlgili adresi özgün eserin bağlantısı olarak kullanma.
- [ ] Eşleşen üç fizik konusunun dışındaki 21 bağımsız arşiv kartı için yeni oynanabilir konu eklenmeden önce tarih, gereksinim ve cihaz uygunluğunu incele.
- [ ] Kurgusal iki ekoloji konusu için bağımsız tarihsel karşılık bulunursa kaynak dosyasını tamamla. Doğrudan eşleşme olmadan tarihsel kaynak atama.

## Bilim dallarını genişletme

v0.27.0 ile 17 yeni dalın konuları ve araştırmacıları oyunda: bir dal, o dalın uzmanı işe alınınca açılıyor. Kariyer hâlâ beş dalın birinden başlıyor. Henüz bir yayın tarihi belirlenmedi.

- [ ] Kaynakları henüz doğrulanmayan rapor kayıtlarını (enerji, biyomedikal, tarım ve enstrümantasyonda çoğunluk) doğrulandıkça konu olarak eklemek.
- [ ] Yeni dallarda ortak yayınları ve deneyim aktarımını sınamak. Örneğin fizik ekibine elektrik-elektronik uzmanı katıldığında iki dalın katkısını kontrol etmek.
- [ ] Yakın ve uzak dallara genişleyen ekiplerin araştırma hızını ve ölçüm hassasiyetini karşılaştırmak.

## 22 dalda ana kariyer

**Durum** · v1.58.0 ile B0–B3, B5–B8 aşamaları ve B4 entegrasyon/doğrulama boru hattı tamamlandı (`packages/engine/careerMap.ts`, `packages/engine/sciencePlan.ts`, `tools/career-map.ts`, `tools/career-routes.json`, `tools/share-check.ts`, `tools/integrate_research_1020.py`, `apps/web/src/components/CareerMapPanel.tsx`, `tests/b-careers.test.ts`, `tests/b-careers.spec.ts`).

- **B0–B3, B5–B8 (tamamlandı):** 22 dal durum haritası (0 erişilemeyen konu), doğrudan ve ara dal kariyer geçiş rehberi ile alt uzmanlık kümeleri, hedef dal niyet kaydı, yüzdelik araştırma payı planı (`SciencePlan`), otomatik bilimsel genişleme (`expansionReview`), 5 yıllık/ardışık 2 yıllık dinamik kurumsal bilimsel kimlik önerisi ve tarihçesi, Seviye 3 Enstitüde 2 → 4 → 8 araştırma grubu ölçek desteği, bakım yükü telemetrisi/izinli otomatik küçük onarım/bildirim birleştirmesi ve geç dönem üretim dengesi uygulandı ve doğrulandı.
- [ ] **B4 · 1.020 proje veri tamamlama ve katalog aktarımı.** `docs/research-1020/` altında 987/1.020 kayıt (`8/10` dal 102/102 tamam, `NEU` 88/102, `PHA` 83/102; `tools/integrate_research_1020.py --check` 0 hata) hazır. Kalan 33 kayıt (`NEU`: 14, `PHA`: 19) tamamlanıp DOI doğrulaması bitince oynanabilir kataloğa (`packages/content/fields.json`) aktarılacak.

## 1900–2026 kurum yönetimi

**Durum** · v1.57.0 ile K0–K6 aşamalarının tamamı uygulandı ve doğrulandı (`packages/engine/institution.ts`, `tools/institution-scenarios.json`, `tools/institution-bench.ts`, `tests/institution.test.ts`, `tests/institution.spec.ts`, `apps/web/src/components/InstitutionPanel.tsx`).

- **K0–K6 teslimatı:** Sürümlü 30 kariyer kıyaslama aracı (`tools/institution-bench.ts`), ortak bütçe ve yetki kapısı (`approveProposal`), açıklanabilir ret gerekçeleri (“Neden alınmadı?”), 1915 sonrası kadro sürekliliği ve ikame işe alımı, cihaz modernizasyonu/yaşam döngüsü, Dengeli/Büyüme için seviye 3 Enstitü ve 4 dal laboratuvarı odası, özel araştırma kanatları, iki bağımsız araştırma grubunun haftalık simülasyona bağlanması ve kurumsal ölçek/denge ayarları tamamlandı. Eski kayıtlar `institution` bayrağı olmadan özgün kurallarıyla açılmaya devam eder.
- **Sonuç özeti (30 kariyer):** 29/30 → **30/30** tamamlanan (1 → **0** iflas), 0 → **30** enstitü, 0 → **56** özel kanat, 0 → **232** modernizasyon, 40 → **512** otomatik işe alım (son tarih `1914-12-14` → **`2026-09-21`**), 1 → **4** ortalama laboratuvar, 0 → **2** etkin araştırma grubu, 112,9 → **144,5** ortalama yayın. Ayrıntılar [kariyer denge ölçümlerinde](docs/CAREER-BALANCE.md).

## Bilimsel kariyer ve kurumun gelişimi

**Tasarım önerisi · v1.37.0 temel alınmıştır · Uygulama tarihi belirlenmedi.** Aşağıdaki kutular ileride yapılacak işleri gösterir. Örnek süreler ve eşikler denge deneyi içindir. Mevcut arşiv ve dal genişletme işleri bağımsız sürer.

Oyuncu 1900'de bir ölçümün güvenilirliğine karar verirken 1950'de aynı soruyu bir araştırma grubuna, 2000'de ise yetiştirdiği bilim insanlarının çalışmalarına bakarak sorabilmeli. Kurum büyüdüğünde de deney defterine inip beklenmedik bir sonucun hangi ölçümden geldiğini bulabilmeli. Tek bir konuda uzmanlaşan küçük laboratuvarla 2026'ya ulaşmak da tatmin edici bir kariyer olmalı.

| İş | Oyuncunun sorusu | İlk oynanabilir kapsam | Bağımlılık |
|---|---|---|---|
| [1. Kanıt ve itibar](#1-kanıt-ve-itibar) | Bu sonuç neden ilgi gördü, ne kadar güvenilir? | Bir yayının kanıt ve itibar geçmişi | Görünür kayıtlar |
| [2. Yetki devri](#2-yetki-devri) | Ekibim hangi kararı neden aldı? | Tek gruba öneri üreten iki politika | Karar gerekçeleri ve bütçe denetimi |
| [3. Kurumun büyümesi](#3-kurumun-büyümesi) | İkinci ekip ne kazandırır, neyi zorlaştırır? | Aynı binada ortak cihaz kullanan iki grup | 2 ve kaynak çakışması testleri |
| [4. Bilimsel soy ağacı](#4-bilimsel-soy-ağacı) | Yetiştirdiğim öğrenci nereye gitti? | Bir danışman, bir mezun, bir yerleştirme | Kalıcı kişi kimliği |
| [5. Rakip kurumlar](#5-rakip-kurumlar) | Başka bir ekip bulgumu neden inceliyor? | Bir yayın ve gözlemlenebilir bir rakip tepkisi | 1 ve bilgiye erişim tarihleri |
| [6. Bilimsel kararlar](#6-bilimsel-kararlar) | Çelişkili bir sonuç karşısında ne yapabilirim? | Bir yazışma ve sonucunu izleme | 1 ve 5 |
| [7. Yıllık bilim raporu](#7-yıllık-bilim-raporu) | Geçen yıl ne değişti, şimdi neye bakmalıyım? | Mevcut kayıtlardan tek yıllık özet | İlk sürüm diğer altı işi beklemez |

### 1. Kanıt ve itibar

[Akademik yaşam](CAREER.md#akademik-yaşam) zaten yazar ve kurum itibarını ayırıyor. Oyuncunun hâlâ yanıtlaması gereken soru, yüksek itibarlı bir yayının hangi bölümünün bağımsız biçimde desteklendiği. Bir derginin seçiciliği, bir bulgunun doğrulanması ve çok sayıda atıf toplaması farklı şeyler anlatır.

*v1.42.0 ile tek yayının kanıt ve itibar geçmişi, v1.54.0 ile bağımsız atıf/doğrulama/öz atıf/veri kullanımını yıllara göre ayıran uzun dönem dağılım görünümü eklendi.*

**Kaçınılacak tasarım.** Yaşa bağlı sert bir itibar tavanı genç bir ekibin olağanüstü keşfini değersizleştirir. Tek puana göre fon, hakem kabulü ve ölçüm doğruluğu birlikte artarsa geriden gelen ekibin toparlanması zorlaşır. Olumsuz sonuç, karşı kanıt ve dürüst düzeltme otomatik ceza doğurmasın. Henüz sınanmamış bir çalışma için “değerlendirme yok” göster.

**Kabul deneyi.** Aynı veriyle farklı dergiler seçildiğinde gönderim anındaki bilimsel destek değişmez. Bir makaleyi çok okunan ama henüz doğrulanmamış, diğerini az atıflı fakat bağımsız destekli kur. Oyuncu iki durumu kaynağına giderek açıklayabilmeli. Görünüm açılıp kapatıldığında para, itibar ve rastgele sonuçlar aynı kalmalı.

### 2. Yetki devri

[Kurum yönetimi](CAREER.md#yönetim-devri) acil işleri haftalık, araştırma ve yatırım kararlarını dört haftada bir değerlendiriyor. Mevcut 520 haftalık üst sınır, 12 haftalık gider payı ve devir başına cihaz izni korunacak. Yeni iş, aynı kurum içinde farklı araştırma önceliklerine sahip grupları yönetebilmek.

*v1.47.0 ile yalnız öneri (advisory-only) modu, v1.50.0 ile sınırlı uygulama (beş ayrı izin, kilitli proje/cihaz koruması, tek hesapta sıralı bütçe ve tek cihaz izni denetimi, sorumlu ayrılışında/acil duruşta yetki sonlandırma) eklendi.*

| Sonraki politika adayı | Gerçek karar farkı | Eklemeyi erteleme gerekçesi |
|---|---|---|
| Öncü keşif | Uygun fakat az çalışılmış bir soruyu seçer | Henüz erişilemeyen konuların gizli değerini kullanıyorsa |
| Kuramsal çalışma | Uygun model ve yöntem karşılaştırmasını öne alır | Desteklenen yöntemler arasında oyuncu açısından fark yoksa |
| Uygulamalı araştırma | Mevcut sözleşme veya uygulama fırsatını değerlendirir | Her konu için otomatik ticari kazanç gerektiriyorsa |
| Tasarruf | Mevcut ekipmanla ilerlemeyi ve bakım maliyetini tartar | Yalnızca hiçbir şey yapmayarak başarılı görünüyorsa |

**Kabul deneyi.** Aynı tohumda yalnız öner seçeneği kapalı devirle aynı dünya sonucunu üretmeli. Tek cihaz izni iki grup için toplam bir alım sağlamalı. Ödeme açığı beklenirken ikinci grubun alımı reddedilmeli. Oyuncu kararı durdurup gerekçesine ve korunan bütçeye tek ekrandan ulaşabilmeli.

### 3. Kurumun büyümesi

Kampüs 4×4'ten 5×5, 6×6 ve 7×7'ye genişleyebiliyor. [Araştırma ölçeği](packages/engine/strategy.ts) yayımlanmış dalları ekip sınırına ve fon katsayısına bağlıyor. Otomatik yönetimin bu kapasiteyi nasıl kullanacağı [1900–2026 kurum yönetimi](#19002026-kurum-yönetimi) bölümünde planlandı.

*v1.50.0 ile kurumsal kariyer aşamaları (Kurucu → Uluslararası merkez), isteğe bağlı iki araştırma grubu, ortak cihaz rezervasyon sırası, açılış/kapanış önizlemeleri ve bedelsiz ödül/çifte emek engeli eklendi.*

**Kapsam sınırı.** Rektörlük, öğrenci harcı, fakülte bürokrasisi ve genel kampüs işletmesi bu çalışmanın dışında. Her yeni bina veya unvan yeni bir bilimsel tercihe hizmet etmeli. Grup açıp kapamak bedelsiz personel, fon veya başarım üretiyorsa büyüme özelliğini yayımlama.

### 4. Bilimsel soy ağacı

[Araştırma Kurulu](packages/engine/council.ts) danışmanı, eğitimin biteceği haftayı ve mezunun kurumda kalmasını ya da başka laboratuvara gitmesini kaydediyor. Bugün bu karar beceri ve itibar sonuçları doğurabiliyor. Amaç, yıllar sonra bu kararın hangi insanları ve çalışmaları birbirine bağladığını izleyebilmek.

*v1.45.0 ile ilk kuşak soy ağacı, v1.54.0 ile çok kuşaklı soy ağacı (kuşak derinliği, kadroya geçen mezun eşleşmesi, kuşak/kurum süzgeçleri ve döngü engeli) eklendi.*

**Kabul deneyi.** Aynı adlı iki mezundan biri kalsın, biri ayrılsın. Danışman emekli olsun, kadro yuvası yeniden kullanılsın. Kayıt yükleme, geri alma ve JSON aktarımı sonrasında her ilişki doğru kişiyi göstermeli. Eski kayıtta yalnız danışman ve hedef biliniyorsa bunlar korunmalı. Bir mezunun sonraki kariyerinin bilinmemesi sıfır başarı anlamına gelmemeli.

### 5. Rakip kurumlar

[Rakiplerin mevcut tepkisi](packages/engine/management.ts) son 156 haftalık oyuncu yayınlarına ve konularına bakıyor. Rakipler personel ve cihaz kararları da alıyor. Öncelik, bu davranışların gözlenebilir izini sunmak ve hangi bilginin ne zaman erişilebilir olduğunu sınamak.

*v1.45.0 ile görünür rakip geçmişi, v1.55.0 ile üç rakip tepki ağırlığının doğrulanması, isteğe bağlı 52 haftalık yarış, ortak veriyi dışlayan açık soru yarışı (`openQuestionRace`) ve rakip kayıt/performans ölçümü tamamlandı.*

**Kabul deneyi.** Aynı tohumla iki kariyerde yalnızca henüz görünür olmayan oyuncu taslağını değiştir. Başka bir ortak kaynak etkilenmediyse rakip davranışı değişmemeli. Ardından yayın ulaştığında uygun seçeneklerin nasıl değiştiğini test kaydında göster. Rakibe ücretsiz cihaz, kesin keşif veya oyuncunun başarısına göre gizli hız bonusu verme.

### 6. Bilimsel kararlar

[Kurum günlüğünde](packages/engine/life.ts) davetler ve süreli krizler var. Yeni olaylar, oyuncunun geri dönüp inceleyebildiği bir araştırma kaydından doğmalı.

*v1.47.0 ile çelişkili yayımlanmış bulgular için tek yazışma sistemi eklendi: bağımsız uyuşmazlık tespiti, dört seçenek (veri paylaşımı, ortak çalışma önerisi, kendi ekibinle yeniden inceleme, erteleme), canlı cihaz/bütçe denetimi, son günün sonuna kadar yanıt kuralı ve sonradan gelen bağımsız veriyle sonuç takibi.*

**Kabul deneyi.** Yanıt haftasında cihaz bozulsun, ardından aynı kayıt tekrar yüklensin. Artık geçersiz olan seçenek para düşmeden açıklanmalı. Son gün verilen yanıtla süre aşımı aynı anda sonuçlanmamalı. İlk uygulamada son günün sonuna kadar yanıt kabul et ve bu kuralı kartta açıkça göster.

### 7. Yıllık bilim raporu

[Mevcut raporlar](apps/web/src/screens/Reports.tsx), literatür, finans ve hedefler ayrı ihtiyaçları karşılıyor. Yıl sonunda oyuncunun bunları tek tek dolaşmadan “hangi kararım neyi değiştirdi?” sorusuna yanıt bulması amaçlanıyor.

*v1.42.0 ile ilk sürüm (`/reports`: üst özet, önceki yıl karşılaştırması, bilim, insanlar ve kurumlar, defterle uzlaştırılmış finans ve güncel yıl için sonraki kararlar) eklendi.*

**Kabul deneyi.** Aynı kararlarla birer hafta ilerleme ile toplu ilerlemenin raporlarını karşılaştır. Yıl sınırındaki her hareket yalnız bir dönemde sayılmalı. Sonradan gelen bir rakip yayını geçmişte biliniyormuş gibi görünmemeli. Raporu hiç açmayan ve on kez açan oyuncunun dünya durumu aynı olmalı. 2026 sonunda son hafta ve kapanış ödüllerinin dahil edilme sırasını doğrula.

### Uygulama sırası ve durdurma ölçütleri

Önce oyuncunun mevcut dünyayı anlamasını kolaylaştıran işler yapılacak. Ardından karar veren sistemler değiştirilecek. Her aşama ayrı sınanabilir ve sonraki aşama ertelense de tek başına kullanılabilir olmalı.

| Sıra | Teslim edilecek iş | Devam koşulu | Sorun çıkarsa |
|---|---|---|---|
| A | 1 ve 7 için tek yayının geçmişi ve ilk yıl raporu | Kaynak kayıtları ve dönem toplamları uzlaşıyor | Yeni puan eklemeden eksik veri kaydını düzelt |
| B | 4 için tek kuşak ve 5 için görünür rakip geçmişi | Kimlikler ve erişim tarihleri kayıt yüklemeye dayanıyor | Bilinmeyen bağlantıları gösterme |
| C | 6 için tek yazışma, 2 için yalnız öneri | Karar gerekçesi anlaşılır, öneri dünyayı değiştirmiyor | Yeni olay ve politika eklemeyi durdur |
| D | 2 için sınırlı uygulama ve 3 için iki grup | Tek alım, ortak kaynak, geri alma ve bütçe sınamaları geçiyor | Yetkiyi öneri düzeyinde tut |
| E | Çok kuşaklı takip, ek politikalar ve uzun dönem etkiler | Küçük ekip, büyük kurum ve uzmanlaşma farklı biçimlerde yaşayabiliyor | Tek üstün strateji üreten bonusları yeniden değerlendir |

#### Kayıt, arayüz ve denge çalışmaları

*v1.42.0–v1.55.0 arasında tamamlandı ve otomatik testlerle (`tests/paperHistory.test.ts`, `tests/annualReport.test.ts`, `tests/genealogy.test.ts`, `tests/rivalHistory.test.ts`, `tests/correspondence.test.ts`, `tests/delegationAdvice.test.ts`, `tests/groups.test.ts`, `tests/phase-e.test.ts`, `tests/careerVerification.test.ts`) doğrulandı.*

**İlk teslimatın sınırı.** İlk denemede yeni itibar formülü, otomatik harcama, yeni rakip, yeni bina veya ikinci kuşak eklenmeyecek. Oyuncuya bir yayının ne zaman kabul edildiğini, bağımsız desteğin ne zaman geldiğini ve bunların hangi yılın raporunda yer aldığını göstermek yeterli. Bu üç soruya güvenilir yanıt verilemiyorsa sonraki aşamaya geçmeden önce veri kaynağını düzelt.
