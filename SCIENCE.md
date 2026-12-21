# ScienceManager1900 • Bilimsel veri altyapısı

[Oyunu aç](http://127.0.0.1:5173/) · [Yerel inceleme ekranı](scratch/science/index.html) · [Envanter](scratch/science/inventory.json) · [Kariyer dengesi](docs/CAREER-BALANCE.md)

## Kullanım

Yeni kariyerde bir başlangıç dalı seçin. Yeni kariyer aynı otomatik kayıt alanını kullanır. Önceki oyunu korumak için önce JSON yedeği alın.

Araştırma bölümünde açılan konular arasında seçim yapılır. Kullanımda olmayan bir personel ve yeterli nakit gerekir. Cihaz gerektirmeyen analizlerde her üç veri noktası aynı hata grubuna girer. Deneylerde cihaz, kalibrasyon, arıza ve konum etkileri devam eder. Olumlu bir yayının kuruma ulaşması bağlantılı konuyu açar. Örneğin olasılık modeli hem hata dağılımı hem popülasyon modeli için giriş sağlar. Bunlar oyun için oluşturulan bağlantılardır.

## Yeni teslimler

UTF-8 Markdown raporlarını docs/deep-research/Scientific-Legacy-Deep-Research/research/history altında saklayın. Alt klasörler taranır. Önceki sürümlere dönmek için ham dosyaları ayrı adlarla koruyun.

```powershell
# Depo kökünde çalıştırın.
npm.cmd run science:sync
Start-Process -FilePath "$PWD\scratch\science\index.html"
```

Bu komut veritabanını, JSON envanterini ve çevrimdışı arama sayfasını yeniden oluşturur. Sayfa yalnız yerel kullanım içindir. Tüm tarihsel adayları içerdiği için oyuncuya sunulan statik pakete eklenmez. Yeni dosyalar oyun dünyasını değiştirmez. Aktif raporlar mevcut klasör içeriğiyle eşleşir. Önceki dosya özetlerinin ayrıştırılmış satırları SQLite içinde kalır.

- Her belge SHA-256 özetiyle tanımlanır. Aynı baytlara sahip dosyalar bir kez işlenir. Dosya adları saklanır. Yerel kaynak kodunun kapsamı belge özetidir. Bir dönemin farklı teslimleri otomatik birleştirilmez.
- Standart raporda 12 ana kayıt, bilgi ağı, 14 tam sayı puan ve haber kimlikleri karşılaştırılır. Dönem ortamı ve kaynakça ayrıca alınır. Eski fizik JSONL bölümleri ve üç fizik eki kendi biçimlerinde saklanır.
- research.db içinde current_entry etkin satırları, candidates tarihsel malzemeyi, proposals kurgusal puan ve haberleri içerir. citation tablosu standart raporlarda doğrudan kaynak kodlarını satırlara bağlar. Serbest metinli tarihler ve ön koşullar kesin tarihlere veya zorunlu bağımlılıklara çevrilmez.
- pending yapısal kontrollerden geçen ve insan incelemesi bekleyen rapordur. quarantine işaretli raporlar da inceleme için saklanır. Kontroller kaynakların doğruluğunu, tarihleri veya lisansları kanıtlamaz.

## 1900–2026 kariyeri

[Kariyer rehberi](CAREER.md) araştırma ve yönetim kararlarını açıklar. `npm run simulate -- --runs 3 --2026` sonuçları `scratch/simulation-2026.json` dosyasına yazar.

## Tarihsel inceleme yolu

Bir ana satır için kaynağı gerçekten inceleyip tek bir iddiayı seçtikten sonra aşağıdaki biçimde JSON listesi hazırlayın. Yer tutucuları inceleme ekranındaki dosya özeti, satır ve o satırın kaynak koduyla değiştirin. Tarihi yalnız kaynakta doğrulanan hassasiyetle girin.

```json
[{"digest":"DOSYA_OZETI","line":11,"source":"S01","id":"example.record","kind":"concept","predicate":"published","type":"date","value":"YYYY"}]
```

```powershell
python -B tools/select_claims.py raw/selection.json raw/candidates.jsonl
python -B tools/stage.py raw/candidates.jsonl catalog.db
python -B tools/catalog.py review catalog.db
```

Dönüştürücü standart ana kayıtlara bağlanan kaynakları kabul eder. Seçilen değerin kaynaktaki anlamını inceleyen kişi doğrular. Elle karar ve izin kontrolü [veri iş akışında](DATA.md) açıklanmıştır. Karantina ve onay veritabanları ayrıdır. Bu tarama hiçbir tarihsel iddiayı onaylamadı.

## Oyun senaryosu üretimi

tools/program.json dosyası seçilen dört raporun özetini ve konu eşlemelerini içerir. Aynı döneme ait yeni teslim geldiğinde önce farkları inceleyin. Bir raporun puanlarını seçmek için ilgili özeti ve eşlemeleri güncelleyin. Giriş satırları bağımlılıklarından sonra gelir. 0 optik, 1 elektrik, 2 cihazsız veri analizidir.

```powershell
npm.cmd run science:program
npm.cmd run simulate -- --runs 100 --science
```

İlk komut yalnız scratch/science/program.json üretir. İncelenen çıktı packages/content/program.json olarak seçildiğinde oyun kullanır. İkinci komut oyunda seçili paketi çalıştırır. Yeni paket kimliği eski pilot kayıtlarını açmaz. Paketleri ve kayıtları birlikte arşivleyin.

12 konu için tasarım puanlarından teorik, deneysel ve mühendislik zorluğuna göre emek, finansman ihtiyacına göre kurulum bedeli, belirsizliğe göre simülasyon olasılığı, bilimsel öneme göre rakip ilgisi ve doğrulama zorluğuna göre veri gereksinimi türetildi. Bu dönüşümler tasarım kararıdır. Eski pilot paketinde iki kurgusal sayısal model kullanılır. Matematiksel ispat, klinik sonuç veya gerçek biyolojik deney simülasyonu yapılmaz. Tüm dallar ortak istatistiksel kanıt modelini kullanır.
