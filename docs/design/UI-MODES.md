# Metin ve Grafik arayüzleri

Oyun, tarayıcıda kayıtlı bir tercih yoksa Grafik görünümde açılır. Oyuncu Ayarlar’daki **Oyun arayüzü** bölümünden Grafik veya Metin görünümünü seçebilir. `sm1900.interface` tarayıcıdaki tercihi tutar. Tercih, oyun kaydına veya çok oyunculu oda komutlarına eklenmez.

## Ortak durum

`App.tsx` içindeki `GameProvider`, dil sağlayıcısı ve rota iki görünüm boyunca aynı kalır. `ui/metin` klasik gezinmeyi ve özeti, `ui/grafik` çalışma masasını, üst çubuğu, sahneleri ve olayları sunar. Bir eylemin kullanılabilirliğini oyun motoru belirler. Grafik çalışma alanında ortak formlar aynı React konumunda kaldığı için görünüm değişimi yazılan metni veya seçilen yöntemi sıfırlamaz. Kurum özeti ile laboratuvar ayrı adreslerini korur. Grafik kabuğunda ikisi de Main'e bağlanır.

## Eylem envanteri

| Grafik ekranı | Ortak işlemler |
| --- | --- |
| Üst çubuk ve masa | Zamanı durdurma, hız seçme, sonraki olaya geçme, haftayı bitirme, odada yenileme ve hazır olma, kararları açma ve dil seçme |
| Main | Projeye başlama, teklif erteleme ve reddetme, cihaz seçme, boş kareye taşıma, kalibrasyon, onarım, satış, kurum programları, izleme, yönetimi devretme ve geri alma |
| GelenKutusu | Yıl ve kategori seçme, bildirim okuma, aboneliği değiştirme, haberdeki projeyi açma |
| Arastirma | Teklifleri inceleme, kurul kararları, konu, ekip, cihaz ve yöntem seçme, taslak saklama ve silme, proje başlatma |
| Proje | Deney defteri, kanıt merdiveni, dergi gönderimi ve hakem raporu, ara verme ve sürdürme, ortak ölçüm, kalibrasyon, araştırma kararları ve proje dosyası |
| Bina | Kanatları inceleme ve genişleme başlatma |
| Personel | Adayları inceleme, işe alma, görevleri izleme, eğitim, sözleşme ve ayrılık kararları |
| CihazPazari, Atolye | Süzme, sıralama, tedarikçi ve model karşılaştırma, satın alma, prototip, bakım ve değişim |
| Finans | Hesap hareketleri, bütçe ve fon çağrıları, başvuru |
| Yayinlar | Makale, keşif, atıf ve kaynak inceleme, arşiv yılı, literatüre geçme |
| Dunya | Kuruma ulaşan rakip haberleri, ortaklıklar, yazışmalar, konferans ve sunum kararları |
| Kariyer | Hedef, başarı, ödül, itibar ve kariyer kayıtlarını inceleme |
| Ayarlar | Manuel kayıt, yükleme, yedek, JSON aktarımı, kurulum, tam ekran, bildirim, duraklama ve görünüm ayarları |
| Gelecek | Dal ve dönem seçme, pilot, ortaklık veya bekleme kararı, seçimleri geri alma |
| AnaMenu | Devam etme, yeni kariyer, ad, dal, zorluk ve dünya tohumu seçimi |
| OlayKabul, OlayNakit, OlayRakip, OlayKarar | Olayı okuma, kapatma, ilgili gelen kutusuna veya finansa gitme |

Kılavuz, yardım, değişiklik günlüğü, ek menü ve oyun sonu gibi eşleme dışındaki adresler grafik kabuğunun sağ panelinde açılır. Rota listesi `apps/web/src/ui/grafik/routes.ts` dosyasındadır. Her durumdaki geçerli düğmeler eldeki kariyere bağlıdır.

## Sahne merkezli B v4 ve oyundaki karşılıkları

Oyuncunun açtığı ekranlar `apps/web/src/` içinden derlenir.

| Tuvaldeki ekranlar | Grafik modunda karşılığı |
| --- | --- |
| Kabuk ve laboratuvar | `/`. Üst çubukta ×1, ×4, ×16 hız düğmeleri. Alt menüde sekiz yuva var: Laboratuvar, Gelen kutusu, Araştırma, Kurum, Para, Bilim dünyası, Kariyer ve Menü. Kurum ile Bilim dünyası kendi çekmecesini açar, rozetler yalnız grubun bekleyen kararlarını sayar, yenilikler sessiz bir noktadır. Mobilde Para, Bilim dünyası ve Kariyer Menü'ye kalır. |
| Gelen kutusu, masaüstü ve mobil | `/inbox`. Posta gözleri (kategori başına mektup yığını), zarf kartları, kanal başlıklı ve damgalı mektup. Gecikmeli haberde "n hafta gecikmeli" notu çıkar. J ve K süzülen listede önceki ve sonraki habere geçer. Mobilde gözler yatay kayan çiplere dönüşür. |
| Araştırma merkezi | `/research`. Deney masası (aktif projeler, son ölçümler ve kanıt damgası), hakem rafı (değerlendirme ve revizyondaki makaleler), teklif panosu (iğneli notlar) ve alana göre süzülen yayın arşivi aynı masada. |
| Personel, masaüstü ve mobil | `/staff`. Dönem çubuğu (açık dallar, ekip sınırı, fon katsayısı, uzmanlık kuralları) ve üç sütun: kadro portreleri ve seçilen kişinin kartı (görev seçici dahil), sayfalanan tarihsel profil ve başvurular. |
| Finans ve bütçe | `/finance`. Kasa kartı, yığılmış haftalık gider çubuğu, geçmiş nakit çubukları ile tahmini tek eksende gösteren nakit seyri, kenar çizgili gelir gider defteri ve plan–gerçekleşen. |
| Proje ayrıntısı, masaüstü ve mobil | `/research/:q`. Masaüstünde defter solda, kanıt ve karar masası sağda, proje dosyası çekmecede. Mobilde Defter, Yayımla, Güçlendir, Kararlar ve Dosya ayrı sekmelerde. |
| Cihaz pazarı, masaüstü ve mobil | `/devices/market`. Katalog, envanter, tedarikçiler, karşılaştırma ve alım onayı. |

Masa panoları `ui/grafik/desk.css`, `ResearchDesk.tsx`, `StaffDesk.tsx` ve `FinanceDesk.tsx` dosyalarındadır. Paylaşılan ekran grafik modda bu panoları çizer; metin modundaki her denetim grafik panoda da bulunur (`shells.spec.ts`).

## Doğrulama

- `npm run test:e2e` ile tarayıcı testlerini çalıştırın. `shells.spec.ts` iki ekran genişliğinde her rotanın form denetimlerini karşılaştırır. İlk fizik kariyerindeki denetimlerin listesini Playwright çıktısına `actions.json` olarak ekler. PWA ve rehber farklı konumlarda sunulduğundan ayrı sınanır. Yayın ve yeniden yükleme iki modda da gerçek komutlarla yürütülür.
- `node tools/compare-interfaces.mjs` v0.40.0 için 5277, güncel sürüm için 5276 numaralı yerel portları varsayar. İki URL ve çıktı klasörü sırayla değiştirilebilir. Dokuz ekranın oynanabilir içerik alanı 1440×900 ve 390×844'te karşılaştırılır. Sürüm, mod seçici, dil listesi ve rozetleri taşıyan gezinme çubukları hariçtir. Bir renk kanalında 16 basamağı aşan fark test hatasıdır.
- `npx tsx tools/sprites.ts` oyunla aynı çizim yordamlarından PNG sayfaları, Aseprite kaynakları, kare etiketleri ve üretim kayıtları çıkarır. Varsayılan çıktı `scratch/sprites` altındadır. Dosyalar oyunda çalışma anında hesaplanan çizimlerin dışa aktarımıdır. Hareket azaltıldığında ilk kare kullanılır. Kalibrasyon anlık bir motor eylemidir ve tamamlandığı hafta gösterilir.
