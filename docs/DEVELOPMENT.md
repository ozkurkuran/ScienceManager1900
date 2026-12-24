# Geliştirici notları

[README](../README.tr.md) oyunu tanıtır. Bu belge geliştirme, sürüm yayınlama, test ve dağıtım ayrıntılarını toplar.

## Sürüm ve değişiklik günlüğü

[Değişiklik günlüğü](../CHANGELOG.md) · [Planlanan çalışmalar](../PLANNING.md)

Her kayda `"name": ["Türkçe sürüm adı", "English release name"]` ekleyin. `npm run changelog` ile kökteki günlüğü güncelleyin ve tamamlanan işleri `PLANNING.md` listesinden çıkarın. Git grafiğinde sürümün görünmesi için yayın commit’inin ve açıklamalı etiketin başlığını `v0.24.0 · Sürüm adları ve yol haritası` biçiminde yazın.

Her sürümde tüm değişiklikleri Türkçe ve İngilizce olarak `apps/web/src/releases.json` dosyasının başına kaydedin. Bu dosya oyun menüsündeki sürüm numarasını ve değişiklik günlüğünü besler. Düzeltmelerde yama, yeni özelliklerde alt sürüm, uyumluluğu bozan değişikliklerde ana sürüm numarasını artırın. `releasedAt` alanında saniye ve saat dilimi içeren ISO 8601 yayın zamanı kullanın. Git etiketi `v` önekiyle bu sürüm numarasını, etiket tarihi de yayın kaydındaki zamanı kullanır.

### Kural kimliği

Uzun kariyerler, tarayıcıda saklanan hazır dünyadan açılır. Bu dünya yalnız kuralları aynı olan sürümlerde kullanılır; kuralların adı `packages/engine/checkpoint.ts` dosyasındaki `RULES_ID` değeridir. Kural kodu veya oyun verisi değişince `tests/rulesId.test.ts` düşer ve yeni değeri yazar. Bir kural değiştiyse `SAME_RULES` listesini boşaltın: her kariyer o sürümden sonra bir kez baştan hesaplanır. Kod yalnız yeniden yazıldıysa ve uzun kayıtlar birebir aynı sonucu veriyorsa eski kimliği bu listeye ekleyin. Emin değilseniz listeyi boşaltın. Metin, ekran ve açıklama satırı değişiklikleri kimliği etkilemez.

## Windows PowerShell

Node 22.19+ kullanın. Veri araçları ve tüm test takımı için Python 3.11+ gerekir. Temiz kurulumda kökten `npm.cmd ci` çalıştırın. Playwright testleri için bir kez `npx.cmd playwright install chromium` çalıştırın.

```powershell
# Depo kökünde çalıştırın.
npm.cmd run dev
```

[Oyunu aç](http://127.0.0.1:5173/). Durdurmak için terminalde Ctrl+C. Tek oyuncu için ikinci süreç gerekmez. Aynı kariyeri birden fazla sekmede aynı anda düzenlemeyin.

Oyunu ayrı bir pencerede açmak için HTTPS üzerinden veya localhost’ta **Ayarlar → Uygulama olarak yükle** seçeneğini kullanın. iPhone ve iPad’de Safari’nin paylaşım menüsünden **Ana Ekrana Ekle** seçeneğini kullanın. Oyunu yeni simgesinden başlatın. Cihaz veya tarayıcı değiştirirken önce kaydınızı JSON olarak yedekleyin.

Çevrimdışı yenileme için üretim sürümünü kullanın.

```powershell
npm.cmd run build
npm.cmd run preview
```

[Üretim önizlemesi](http://127.0.0.1:4173/) ilk başarılı ziyarette uygulamayı ve Web Worker dosyasını önbelleğe alır. Tarayıcı profili, adres veya port değişirse ayrı bir IndexedDB alanı açılır. Taşımak için Kayıt ekranındaki JSON indir ve JSON yükle seçeneklerini kullanın. Dosyayı özel tutun. Tek oyunculu yedek tüm simülasyon durumunu içerir. Önceki kayda dön son işlemi geri alır. Bir defada en fazla 5 MB ve uzun kariyerde 20.000, diğer kayıtlarda 10.000 komut kabul edilir. Oyun motoru, içerik veya denge uyuşmazsa eski sürümle açın. Otomatik sürüm geçişi yoktur.

## İlk beş dakika

1. **Araştırma › Teklifler** ekranında **Lümenit · Işıma** önerisini başlatın. Düzenle ile kayıtlı malzeme, özellik ve değişken üçlüsünü ve cihazı değiştirebilirsiniz. Başlangıçta kurucu tek başına yeterlidir.
2. **1 hf** düğmesiyle 8 Ocak'a geçin. Varsayılan ilk projede üç ölçüm çıkar. H1 değeri tahmini model desteğidir. Dikey çizgiler rastgele ölçüm hatasını gösterir. Grup içi ortak sapma kanıt hesabında ayrıca kalır.
3. Hızlı yayın için **Nova Acta** seçin ve iki hafta ilerleyin. **Annales Polaris** seçerseniz ilk üç ölçümle beş hafta sonra revizyon gerekir. Revizyon gönderip beş hafta daha bekleyin. Yan menüdeki Yayınlar ve Literatür bölümlerini inceleyin.
4. Daha fazla kanıt için göndermeden önce **Atölye ve bakım** ekranından kalibre edin ve yeni ölçüm bekleyin. Ortak ölçüm de başka bir cihaz grubudur. Aynı ortak cihazla yapılan tekrarlar tek grup sayılır. Güçlü destek için en az iki grup ve %95 gerekir. Başka bir kurumun önceki bulgusunu kendi cihazınızla desteklemek bağımsız doğrulama sağlayabilir.
5. **Fon çağrıları** ekranındaki Öncü deneyler çağrısına başvurun. İkinci çalışanı almadan önce maaş ve dört haftalık işe giriş maliyetini kontrol edin. Araştırma ayrıntısındaki ekip düğmeleri personel atar veya serbest bırakır. Boşta çalışanların sözleşmesi Personel ekranından bitirilebilir.
6. Laboratuvarda bir cihaz ve ardından boş bir hücre seçin. Bobinin kenar komşuluğundaki optik cihazların σ değeri %80 artar. Arızayı Atölye ekranında veya karar kartından onarın. **Devam et** bir sonuç, karar veya önemli habere kadar, en çok 52 hafta ilerler. Yanındaki **Zaman seçenekleri** menüsünde ×1/×4/×16 hızları ve **Akıllı ilerle** bulunur. Boşluk tuşu duraklatır, Enter haftayı bitirir. Kritik haber otomatik ilerlemeyi durdurur.

Arayüz yapısı, tasarımdan sapmalar ve açık sorular: [docs/design/IMPLEMENTATION.md](design/IMPLEMENTATION.md).

## İki kişilik pilot

Geliştirme sunucusunu açık tutup ikinci terminalde `npm.cmd run dev:rooms` çalıştırın. [Aynı odayı](http://127.0.0.1:5173/?room=deney1) iki ayrı tarayıcı profili veya normal ve gizli pencerede açın. Yeni oda için farklı bir isim seçin. İsimde 1–32 ASCII harf, rakam, alt çizgi ve tire kullanılabilir. İki üye Hazırım seçince hafta ilerler. İlk bekleyen oyuncu Yenile ile son durumu alır. Revizyon çakışmasında güncel durumu kontrol edip seçimi yeniden yapın. Çerezleri silmek yerel üyeliğe erişimi kaybettirir.

Wrangler yalnızca 127.0.0.1:8787 üzerinde çalışır. Oda başına bir SQLite Durable Object, tek yetkili dünya ve işlem makbuzları vardır. Kalıcılık apps/rooms/.wrangler altındadır. Sunucu yalnız üyeye ait görünümü ve ulaşmış yayınları döndürür. İki üyeden biri iflas ederse oda sonlanır. Üretim kimlik doğrulaması, oturum kurtarma, uzaktan erişim ve sunucu dağıtımı yoktur.

## Mimari ve denetim

- packages/engine haftalık saf hesapları ve bellekte yerinde güncellenen dünya nesnesini içerir. step verilen dünyayı değiştirir. Bağımsız dallar için serialize ve restore kullanın. Para en küçük birimde, emek binde kişi-haftadır. Her personel ve cihaz tek aktif işe tam zamanlı atanır.
- packages/contracts veri tiplerini, packages/content sürümlü kurguyu ve dengeyi içerir. Matematik sabit bir kontrol noktasındaki iki basit fizik modelini karşılaştırır. Karşılaştırmalı yol alternatif cihaz ve farklı emek katsayısı kullanır. Öncelik H1 desteği en az %80 olan ilk yayın gününde paylaşılır. Dergi kararı kontrollü kurallarla verilir. Atıf itibar kazandırır, ödeme yıllık destek ve yayın ödüllerinden gelir.
- apps/web altında React, SVG, Worker, IndexedDB ve statik çıktı dist bulunur. apps/rooms ayrı emülatördür. tools klasörü veri hazırlama ve simülasyon içindir.
- [Katalog iş akışı](../DATA.md) ve [kariyer denge ölçümleri](CAREER-BALANCE.md) ayrı belgelerde yer alır.

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e
node tools/restart.mjs
npm.cmd run simulate -- --runs 100
```

Tarayıcı testleri önce derleme yapar ve ihtiyaç duyulan yerel servisleri başlatır. test-results geçicidir. Linux CI taslağı sadece okuma izni ister ve dağıtım içermez. Uzak CI çalıştırılmadı.

## Yerel statik yapılandırma

Cloudflare Static Assets emülasyonu için önce derleyin. Ardından boş bir portta `npx.cmd wrangler dev --local --ip 127.0.0.1 --port 8790 -c apps/web/wrangler.jsonc` çalıştırılabilir. Statik yapılandırma yalnız dist klasörünü seçer. Gelecekte elle yayımlamadan önce lisans, paket izinleri ve hedef hesap ayrı incelenmelidir. Oda yapılandırmasını statik yayına dahil etmeyin. Dağıtım komutu ve hesap bağlantısı eklenmedi.


## Bilim kariyeri

Beş daldan birini seçerek başlayın. Kurum büyüdükçe yeni dallar açabilirsiniz. v1.0.0, v0.42.0 kurallarıyla başlatılan kariyerleri açar. Daha eski kariyerleri sürdürmek için ilgili sürüm gerekir. Yeni kariyer başlatmadan önce otomatik kaydınızın JSON yedeğini alın.

[Yeni araştırma raporlarını ekleme, veri inceleme ve pilot senaryo](../SCIENCE.md)

## Dağıtım

Tek oyunculu sürümün [VPS kurulum notları](../deploy/README.md). GitHub Actions yalnız elle başlatılır.

## Tarihî adlar ve tanıtım

Yardım ekranındaki Oyun hakkında bölümü ve kılavuz, tarihî adların kullanımını ve oyun puanlarının kurgusal olduğunu açıklar. Mağaza metinlerinde ve tanıtım görsellerinde gerçek markaları, logoları, ürün ambalajlarını veya sponsorluk izlenimi veren ifadeleri kullanmayın. Ekran görüntülerinde tarihî kayıtları kapalı tutun ve markasız bir cihaz seçin.

Cihaz açıklamalarını `tools/equipment-notes.txt` içinde kendi cümlelerinizle yazın. Her satırda sabit cihaz kimliği ve açıklama bulunur. Ticari modeller için sonuna ` | Türkçe genel ad | English generic name` ekleyin. Kaynak raporlar mevcutken `python -B tools/equipment.py` ile kataloğu üretin. Kaynak kodlarını koruyun. Şirket arşivine puan, risk yorumu veya üçüncü taraf tanıtım metni eklemeyin.
