# Araştırma kurulu ve gelecek laboratuvarı

## Oynanış

Bilim kariyerinde Masa → Araştırma kurulu bağlantısı dört sayfa açar.

- Araştırma yolları, öncül bulguyu elde etmekle alternatif incelemeyi finanse etmeyi karşılaştırır. İnceleme yalnızca öncül engelini kaldırır. Dal, dönem, cihaz ve ekip gereksinimleri sürer. İki yıl beklemek de ücretsiz geçiş sağlar.
- Eğitim ve göç ekranında danışman 26 hafta boyunca çalışma hızının onda birini eğitime ayırır. Mezunu tutmak liderin becerisini artırır. Başka bir kuruma göndermek iki kurumun itibarını değiştirir. Konuk desteği 13 haftalıktır. Taşınma yardımı süreyi ikiye katlar. Değişim ve göç pencereleri simülasyon kuralıdır.
- Ödül ve kapasite ekranında ekip veya başyazar katkısına göre bir yayın seçilir. Adaylığın jüri puanına katkısı birdir. Ödül garanti edilmez. Ayrılan işlem hattı ilerlemeyi beşte bir artırır. Hat ücretsiz devredilebilir.
- Etki raporu, yayımlanan konuların bilimsel, ekonomik ve toplumsal puanlarını toplar. Puanlar kurgusaldır. Kanıt eşiği altındaki sonuçlar yarım ağırlıktadır.

Proje sayfasında özgün yayın, araştırmacının rolü, dönem kurumu ve öncül bilgisi yer alır. Yayımlanan çalışmada yazılım ve veriyi ayrı arşivleyebilirsiniz. Arşivlenmiş bir çalışmayı daha sonra kaynak gösteren diğer kurumların yayınları yeniden kullanım kaydına girer. Bir yayından en fazla bir ek itibar gelir.

Aynı soruda 13 hafta arayla yayımlanan olumlu sonuçların ilk gözlemleri karşılaştırılır. Rakip daha önce yayımladıysa ve ilk gözlemler kayda geçtiyse itiraz açılabilir. Daha erken özgün gözlem ve rakip yayımlayana kadar duyuru ortak öncelik getirir. Geriye dönük ilk yayın veya nakit değişikliği yapılmaz.

Cihaz pazarında üç kurgusal tedarikçi fiyat, teslim, garanti ve bakım sunar. Daralma dönemlerinde ithal teklif sekiz hafta gecikir. Anında alım mevcut stoktan yapılır. Atölyede cihaz için bir referans standardı seçebilir, ardından bir ortakla karşılaştırma yapabilirsiniz. Belge ve sözleşme yeni cihazla sıfırlanır.

## Gelecek laboratuvarı

Ana menüden açılan bağımsız modda her dalın 30 bütçe puanı vardır. 22 dalın her biri üç dönemde toplam altı karar sunar. Bir çalışma için pilot, ortak çalışma veya bekleme seçilir. Gösterge, engel, finansman, belirsizlik ve doğrulama eşiği birlikte değerlendirilir. Bu ekran, arşivdeki senaryoların yönetim oyununa uyarlanmış kısa yorumlarını kullanır. Puanlar tahmin değildir. Durum yalnızca aynı tarayıcıda, normal kariyer ve yedeklerinden ayrı saklanır.

## Arşiv

Yerel derleme için Scientific Legacy arşivi ve yerel parse_research.py gerekir. Yeni tablo biçimleri tools/research_tables.py içinde ele alınır. Kaynak tabloları ve liste biçimli kaynakçalar ortak dosya ve kod anahtarını kullanır. Tek hücreli haberler mesaj alanında tutulur. Eksik tetikleyici ve başlık uydurulmaz. 1–10 ölçekli 24 satırın özgün puanları korunur. Gösterim için puanlar onla çarpılır.

1. `python -B tools/parse_research.py` ile yerel paketleri yenileyin.
2. `python -B tools/dossiers.py` ile sürüme giren dosyayı üretin.
3. `python -B tools/archive_inventory.py` ve `python -B tools/compare_legacy.py` ile dosya dökümlerini yenileyin.
4. `python -B tools/test_research_tables.py` ile biçim ve bağlantı kontrollerini çalıştırın.

İçe aktarıcı listeyi bibliography ile okur, SOURCE_CODE_RE ile harf son ekli kodları tanır, sınıflandırma öncesinde design_table ile puan ve haber satırlarını dönüştürür ve kaynakları link_source ile zenginleştirir. Özgün adres archive_url alanında korunur. tools/source_links.json dosyasındaki 28 kaynak kaydı ve 33 ilgili bağlantı farklı etiketlerle Literatür ekranında gösterilir. İlgili bağlantıların kendisi birincil kaynağın yerine geçmez. Örneğin [Caltech kitap kaydı](https://authors.library.caltech.edu/records/5trtx-m1e15), [Parsons metni](https://en.wikisource.org/wiki/The_Steam_Turbine) ve [Kongre Kütüphanesi seçkisi](https://www.loc.gov/exhibits/america-reads/1950-to-2009.html) üç eksik kitap bağlantısını tamamlar.
