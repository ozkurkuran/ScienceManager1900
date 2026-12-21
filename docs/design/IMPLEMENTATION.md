# Arayüz uygulaması — notlar

Arayüz kodu `apps/web/src/` altındadır.

## Yapı

| Klasör | İçerik |
|---|---|
| `src/styles/tokens.css` | Tasarım belirteçleri (renk, yazı, ölçü), büyük yazı / yüksek kontrast / azaltılmış hareket |
| `src/styles/app.css` | Kabuk, kart, çip, tablo, sahne, karar kartı, sihirbaz, mobil düzen |
| `src/messages.ts`, `src/i18n.tsx` | Tüm metinler TR/EN; yerel tarih/sayı/para biçimi |
| `src/game/client.tsx` | Worker veya oda bağlantısı, zaman hızı, otomatik duraklama, sistem durumları |
| `src/game/selectors.ts` | Yalnız `View` (oyuncu bilgisi izdüşümü) üzerinde saf seçiciler |
| `src/components/` | Shell (üst çubuk, yan menü, mobil sekmeler), LabScene, DecisionQueue, ortak UI |
| `src/screens/` | Masa/özet, gelen kutusu, araştırma, laboratuvar, kurum, bilim dünyası, kariyer, sistem |

Rotalar hash tabanlıdır (`/#/research/0`), böylece statik VPS paketi ve çevrimdışı PWA değişmeden çalışır.

## Kurallar ve testler

`tests/ui-rules.test.ts` özetteki bağlayıcı kuralları sınar: yüzde ilerleme yok ve kanıt düşebilir (1),
arayüz gerçek dünya durumuna dokunmaz (2–3), haberler varış tarihine göre sıralanır (4), engeller düzeltme
eylemi taşır (6), belirsiz sonuçlar nitel ifade edilir (7), her metin iki dilde ve aynı yer tutucularla (11).
Playwright akışları (`tests/*.spec.ts`) 1360 ve 375 genişlikte yatay taşma ve `%` işareti olmadığını da denetler.

## Tasarımdan sapmalar

- Piksel sahneler (`components/pixel.ts`, `PixelCanvas.tsx`, `LabScene.tsx`, `BuildingScene.tsx`): laboratuvar
  2:1 izometrik ızgarada (karo 32×16 sanat pikseli, oda boyutu motordaki `grid(l)` ile büyür), bina ise ana
  laboratuvar ve iki kanattan oluşan bir cephe olarak veriden çizilir. Yalnız tam sayı ölçek ve en yakın komşu
  örnekleme kullanılır. Sprite'lar harici bir sprite sayfası yerine kodda tanımlı piksel çizim yordamlarıdır
  (cihaz modeli, arıza, kanat durumu); duvar, zemin ve arazi bir kez çizilip önbelleğe alınır. Pimler, etki
  alanları ve "+" hücreleri klavye ile erişilebilir SVG katmanındadır; animasyon yoktur. Aseprite sprite
  sayfaları gelince yalnız çizim yordamları değişir.
- Akademi kariyerinde genişleme, bilim insanları, yazışmalar, konferans, uluslararası sıralama ve ödüller motor verisiyle çalışır.
- Gereksinimleri eksik araştırmalar teklif listesine taslak olarak kaydedilebilir. Kaynaklar proje başlarken kontrol edilir.
- Mobil yeni araştırma sihirbazı motorun seçimlerine göre 4 adımdır (soru, yöntem, cihaz, kontrol).
- Tablet ayrı tasarlanmadı: 600–1024 px arası masaüstü kabuğu, açılır kapanır yan menüyle.
- Font alt kümeleri latin + latin-ext ile sınırlı (Türkçe karakterler dahil), çevrimdışı önbellek küçük kalır.
- Çok oyunculu oda pilotu (`?room=`) eski davranışıyla korunur; yalnız "Hazırım" düğmesi üst çubuğa taşındı.

## İşletme kuralları (yeni kariyerler)

Bilim kariyerinde cihaz aşınması ve sözleşmeler oyuncu ile rakipler için geçerlidir. Kurallar `packages/engine/operations.ts` içinde tanımlanır ve `tests/operations.test.ts` ile sınanır.

- **Duraklatma:** Etkin araştırma duraklatılabilir. Duraklayan projede haftalık deney gideri, ölçüm ve cihaz
  arıza zarı yoktur; ekip ve cihaz serbest kalır. Sürdürmek için boş bir araştırmacı ve çalışan, boşta bir cihaz gerekir.
- **Teklif rafı:** Ertelenen teklif 8 hafta sonra listeye döner, reddedilen geri gelmez. Teklifin taslağı silinir.
- **Cihaz durumu:** Yeni cihaz 100/100. Proje çalıştıran her hafta 1 puan düşer. Arıza olasılığı
  `1 + (100 − durum) / 50` katına (en çok 3×), ölçüm belirsizliği `1 + (100 − durum) / 200` katına (en çok 1,5×)
  çıkar. Kalibrasyon ve yenisiyle değiştirme 100'e, onarım en az 70'e getirir. Başlangıç cihazları yeni sayılır.
- **Yorgunluk ve motivasyon (0–100):** Çalışan araştırmacının yorgunluğu haftada 3 artar, boştakinin 8 azalır.
  Motivasyon 70'ten başlar (yeni işe alınan 60); boşta geçen ve yorgun geçen her hafta 1 düşer, yayımlanan her
  makale yazarlarına +8 verir. Yorgunluk 60 ve üstünde ekip katkısı ×0,85, motivasyon 40 altında ×0,9.
- **Sözleşme:** İşe alınan veya transfer edilen araştırmacı 156 haftalık (3 yıl) sözleşme imzalar; kurucunun
  sözleşmesi yoktur. Bitişten 8 hafta önce karar düşer; yenileme 4 haftalık maaş tutarındadır ve motivasyonu
  +10 artırır. Yenilenmeyen sözleşme bitince araştırmacı ayrılır.
- **Rakip teklifi:** Dört haftada bir, motivasyonu 50'nin altındaki araştırmacıya rakip bir kurum teklif
  yapabilir; olasılık motivasyon düştükçe artar ama oyuncuya yüzde değil "düşük / orta / yüksek ayrılma riski"
  olarak gösterilir. Teklif 4 hafta açık kalır: 8 haftalık maaşla karşı teklif (+15 motivasyon), gitmesine izin
  verme ya da yanıtsız bırakma (süre bitince ayrılır). Ekibi boşalan etkin proje duraklar.
- **Cihaz veya yöntem değiştirme:** Süren proje boşta ve çalışan başka bir uygun cihaza ya da yönteme
  geçirilebilir. Toplanan ölçümler kalır; yeni cihazın ölçümleri ayrı grup sayılır ve sıradaki ölçüme doğru
  birikmiş ilerleme sıfırlanır. Ücret alınmaz.
- **Proje bütçesi:** Kariyerlerde her proje kurulum, haftalık deney ve ortak ölçüm harcamalarını `spent` alanında
  toplar. "Ayrılan" tutar plan haftası × haftalık deney gideri + kurulum olarak gösterilir.
- Teklif, sözleşme bitişi ve ayrılma haberleri kritik sayılır ve zamanı durdurur. Yetki devredilen yönetici
  bütçeye göre sözleşmeleri yeniler ve çalışan araştırmacılara karşı teklif yapar.

## Zorluk, itibar bileşenleri ve fon geçmişi

- **Zorluk** (`packages/engine/difficulty.ts`) yalnız yeni kariyerde seçilir. Kolay: başlangıç nakdi ×1,5, fon kabulü ×1,15, cihaz arızası ×0,75. Zor: ×0,75, ×0,85, ×1,25.
  Kabul olasılığı Kolay ve Zor'da en çok 0,95'tir. Yalnız oyuncunun kurumu etkilenir; rakipler değişmez.
- **İtibarın bileşenleri** (`apps/web/src/game/reputation.ts`) oyuncunun projeksiyonundan türetilir: verimlilik
  (yayın sayısı), tanınma (öncelik, doğrulama, ödül), etki (alınan atıf) rakiplerin kamuya açık kayıtlarının
  ortalamasıyla karşılaştırılır ve "güçlü / benzer / zayıf" diye gösterilir. Mali sürdürülebilirlik nakit
  ömrüne göre: 52 hafta ve üstü sağlam, 13–51 yeterli, altı kırılgan.
- **Fon başvuruları** kariyerlerde `Lab.applications` içinde tarih, fon ve kazanılan tutarla tutulur ve Fonlar
  ekranında listelenir.
- **Konu çakışması:** Bir rakip, kurumun sürdürdüğü bir soruda duyuru veya yayın yaptıysa Rakipler ekranında uyarı çıkar.

## Bilgi durumları, hakem raporu ve yazar sırası

- **Bilgi kaydı durumu** (`apps/web/src/game/knowledge.ts`) yalnız kamuya açık yayınlardan türetilir; her kurum o
  sorudaki son yayınıyla bir kez sayılır. Kanıtı 0,8 ve üstü destekler, 0,1'in altı hipotezle çelişir (kanıt
  merdiveniyle aynı eşik). Destekleyen ve çelişen varsa "tartışmalı"; çelişenler en az iki kurum ve
  destekleyenlerden çoksa "çürütüldü"; yalnız çelişen varsa "olumsuz sonuç"; bunlar yoksa doğrulama yayını
  "doğrulandı" yapar.
- **Hakem raporu:** Revizyon istenen veya reddedilen makalede motorun uyguladığı ölçütler (ölçüm hedefi, bağımsız
  ölçüm grubu, derginin kanıt gücü beklentisi) uygun / eksik olarak listelenir.
- **Yazar sırası:** Yeni kariyerlerde süren projede ekipten biri baş yazar yapılabilir (`lead` komutu); yazarlar
  makale gönderilirken ekip sırasıyla kaydedilir.

## Kayıt ve zaman ayarları

- Otomatik duraklatma olay grubuna göre açılıp kapanabilir: cihaz arızası, süreli karar (revizyon, personel),
  rakip yayını/duyurusu, nakit sıkıntısı. Oyun sonu, yükleme ve hatalar her zaman durdurur
  (`apps/web/src/game/autosave.ts`).
- Oyun her hafta otomatik kaydedilir. Buna ek olarak 4, 13 (varsayılan) veya 52 haftada bir ayrı bir otomatik yedek
  alınır ve Sistem ekranından yüklenebilir.
- Kayıt yuvaları onları yazan sürümü gösterir; okunamayan kayıt "Bozuk kayıt" olarak işaretlenir. Tarayıcı
  depolamasında 10 MB'den az yer kalırsa ya da %90'ı dolarsa uyarı şeridi çıkar.

## Sahibine açık sorular

- Ülkeye göre para birimi (şimdilik "₤").
- Özellik ölçeği 1–20 ve zorluk adları.
- "Tarihsel dünya" veri paketlerinin demoda yer alıp almayacağı.
- Tablet için masaüstü kabuğu mu, dikeyde mobil kabuk mu?
