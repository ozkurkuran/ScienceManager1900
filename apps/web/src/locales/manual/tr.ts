import type { ManualContent } from "./types";

export const trManual: ManualContent = {
  title: "Detaylı Kullanım Kılavuzu",
  subtitle:
    "ScienceManager1900 içindeki tüm sistemler, algoritmalar, hesaplama formülleri ve 'ne olursa ne olur?' etkileri.",
  searchPlaceholder: "Kılavuzda ara (ör. kanıt, hakem, maaş, kalibrasyon, rezerv)...",
  allCategories: "Tümü",
  expandAll: "Tümünü aç",
  collapseAll: "Tümünü kapat",
  noResults: "Aramanızla eşleşen bir bölüm bulunamadı.",
  formulaLabel: "Hesaplama / Formül",
  effectsLabel: "Ne olursa ne olur?",
  tocLabel: "Bölümlere atla",
  sectionCountLabel: "{s} bölüm · {n} madde",
  note:
    "Tüm formüller doğrudan oyun motorunun güncel sabitlerinden derlenmiştir. Gerçek arayüzde kanıt ve olasılıklar nitel ifadelerle gösterilir; buradaki sayılar kararların arkasındaki işleyişi şeffafça açıklar.",
  sections: [
    {
      id: "basics",
      title: "1. Temel Döngü, Zaman ve Zorluk",
      summary:
        "Kariyer süresi (1900–2026), haftalık ilerleyiş, zorluk çarpanları ve oyunun sona erme koşulları.",
      items: [
        {
          heading: "Haftalık simülasyon ve tarih hesabı",
          body:
            "Oyun hafta bazlı çalışır. Her tur veya saat adımı haftayı (t) bir artırır. Tüm araştırma ilerlemesi, cihaz aşınması, personel yorgunluğu, sözleşme süreleri, maaşlar ve hakem kararları hafta sonunda hesaplanır.",
          formula: "tarih(t) = 1900-01-01 + t × 7 gün  |  son hafta = 2026 yılının son haftası (devam etmeyi seçersen 2100)",
          effects: [
            "Zamanı durdurduğunda (Boşluk tuşu) kararlarını risk olmadan inceleyebilir, teklif taslakları kaydedebilirsin.",
            "Haftalık giderler otomatik düşülür; taslak kaydetmek proje başlatmaz ve bütçeden para kesmez.",
            "Otomatik duraklatma ayarı açıksa cihaz arızası, süreli karar, rakip yayını ve nakit sıkıntısında saat kendiliğinden durur.",
          ],
        },
        {
          heading: "Kariyer zorluk seviyeleri",
          body:
            "Yeni kariyer başlatırken seçilen zorluk yalnız oyuncu kurumunu etkiler; rakip kurumlar her zaman Normal kurallarla oynar.",
          formula:
            "Kolay: nakit 1.50× · fon şansı 1.15× · arıza 0.75× | Normal: 1.00× | Zor: nakit 0.75× · fon şansı 0.85× · arıza 1.25× (fon üst sınırı 0.95)",
          effects: [
            "Zor modda başlangıç nakdi daha düşüktür; ilk fonu erken almak ve boşta cihaz/personel tutmamak kritik hale gelir.",
            "Kolay modda arıza oranı düşer ve başlangıç nakdi daha uzun süre dayanır; deneysel yöntemleri öğrenmek için idealdir.",
          ],
        },
        {
          heading: "Genel kariyer puanı (Score)",
          body:
            "Oyun sonu değerlendirmesinde beş bileşenin ağırlıklı ortalaması alınır.",
          formula: "puan = yuvarla((30×a + 25×r + 20×u + 15×d + 10×n) / 100)",
          effects: [
            "a (doğruluk/güvenilirlik) en yüksek ağırlığa sahiptir; yanlış veya zayıf yayınlardan kaçınmak puanı belirgin yükseltir.",
            "r (itibar/konum), u (kullanışlılık/etki), d (keşif/çeşitlilik) ve n (yenilik/öncelik) puanı tamamlar.",
          ],
        },
      ],
    },
    {
      id: "research",
      title: "2. Araştırma, Ölçüm ve Bayesyen Kanıt Algoritması",
      summary:
        "Bir ölçümün ne kadar sürdüğü, protokol farkları, hata grupları ve kanıtın nasıl birleştirildiği.",
      items: [
        {
          heading: "Ölçüm iş yükü (Weibull dağılımı)",
          body:
            "Her yeni ölçümün arka planda deterministik ama rastlantısal görünümlü bir iş yükü eşiği vardır. Eşik konunun zorluğuna (effort) ve sabit şekil parametresine bağlıdır.",
          formula:
            "eşik = max(1, yuvarla(1850 × effort × (-ln(1 - u))^(1/2)))   [medyan ≈ 1850 × effort × 0.833]",
          effects: [
            "Bazı ölçümler ortalamadan çok daha hızlı biter, bazıları ise daha uzun sürer.",
            "Aynı seed ve aynı hamle dizisi her zaman aynı ölçüm eşiklerini üretir (kayıt tekrarı tutarlıdır).",
          ],
        },
        {
          heading: "Haftalık ilerleme hızı ve ekip gücü",
          body:
            "Bir projede her hafta biriken iş miktarı; ekip gücünün 0.8 üssü, seçilen protokol hızı ve tüm çarpanların (alan deneyimi, yakınlık, cihaz hızı, yorgunluk, dersler, kör deney, konsey hesaplama gücü) çarpımıdır.",
          formula:
            "ekipGücü = Σ(kurucu: 0.84, işe alınan: 0.55 + maaş/3000) | haftalıkİş = max(1, yuvarla(1000 × ekipGücü^0.8 × workRate × planRate))",
          effects: [
            "Tek projeye ikinci araştırmacıyı eklemek hızı artırır ama 0.8 üssü yüzünden azalan verim (diminishing returns) oluşur.",
            "Özel cihaz sınıfı (2. tür) aktifse cihaz hız çarpanı 1.20× olur.",
            "Kör deney (blind) seçilirse ilerleme 0.80× hızına düşer ama sistematik hata yarıya iner.",
            "Bir proje her tamamlandığında kazanılan ders bonusu proje hızına her seviye için +0.03 ekler (en fazla 5 seviye: +0.15).",
            "Modern kariyerde temel çaba böleni (effortFactor = 2.25) toplam süreyi ölçekler.",
            "1920’den sonra çağın yöntemleri planRate çarpanını yükseltir: 1945’te +0.70, 1960’ta +0.90, 1990’da +1.10. Kendi yayın deneyimin en çok +0.25, 25 yıldan yeni cihaz +0.20 ekler.",
          ],
        },
        {
          heading: "Dört araştırma protokolü",
          body:
            "Proje başlatırken seçtiğin protokol hız ile ölçüm dağılımı (gürültü/scatter) arasında denge kurar.",
          formula:
            "Doğrudan (0): hız 1.00×, dağılım 1.00× | Karşılaştırmalı (1): hız 0.90×, dağılım 1.00× | Tarama (2): hız 1.18×, dağılım 1.14× | Hassas (3): hız 0.92×, dağılım 0.84×",
          effects: [
            "Tarama protokolü hızlı ölçüm verir ancak daha gürültülüdür; net sonuca ulaşmak için daha fazla ölçüm gerekebilir.",
            "Hassas protokol biraz daha yavaş ilerler ama düşük dağılımla güçlü kanıtı daha az tekrarla toplar.",
            "Hassas veya kör deneyler ayrıca 'hassas deney' kariyer hedefine sahip personelin motivasyonunu destekler.",
          ],
        },
        {
          heading: "Bayesyen kanıt birleştirme ve ortak hata grupları",
          body:
            "Oyun tüm ölçümleri körü körüne ortalamaz. Aynı hata grubundan (aynı cihaz + aynı kalibrasyon dönemi) gelen ölçümler ortak bir sistematik sapma (bias) taşır; bu yüzden aynı cihazdan onlarca ölçüm almak sonsuz güven vermez.",
          formula:
            "önOlasılık = 0.20 | grup = [kurumId, cihazSeriNo, epoch] | bias = kör ? 0.175 : 0.35\n" +
            "logOdds = ln(0.20/0.80) + Σ_grup [ (2 × ağırlıklıOrt - 1) / (2 × (1/toplamAğırlık + bias²)) ]\n" +
            "p = 1 / (1 + e^(-logOdds))",
          effects: [
            "Aynı cihazla 10 ölçüm yapsan bile sistematik bias² terimi güveni sınırlar; farklı bir cihaz kullanmak veya cihazı yeniden kalibre etmek (epoch artırır) YENİ ve bağımsız bir hata grubu açar.",
            "Güçlü kanıt (strong) eşiği: p ≥ 0.95 VE en az 2 bağımsız hata grubu.",
            "Ön bulgu (preliminary) eşiği: p ≥ 0.80. Bu eşik altındaki ve 0.10 üstündeki sonuçlar 'belirsiz' sayılır.",
            "Eğer p < 0.10 ise veriler hipotezin tersini (çürütme/negatif bulgu) destekler.",
            "Tarihsel bir yanılgı (misconception) o alanda aktifse sistematik bias çarpanı yükselir ve yanlış pozitif riski artar.",
          ],
        },
        {
          heading: "Nadir takip keşfi (follow-up discovery)",
          body:
            "Yönetim kuralları açıkken gerçek bir gözlemin ardından düşük olasılıkla fazladan bir takip ölçümü ortaya çıkabilir.",
          formula: "olasılık = 0.02 + 0.01 × dersSayısı (proje başına en fazla bir kez)",
          effects: [
            "Ek ölçüm zaman kazandırır ancak aynı cihazın hata grubunu korur; bağımsız replikasyon yerine geçmez.",
          ],
        },
      ],
    },
    {
      id: "publishing",
      title: "3. Hakem Süreci, Dergiler ve Yayın Geliri",
      summary:
        "Hangi dergi kaç ölçüm ister, düzeltme/ret riski nasıl hesaplanır ve telif geliri neye göre değişir.",
      items: [
        {
          heading: "Üç dergi seviyesi ve kabul kriteri",
          body:
            "Gönderdiğin derginin seviyesi (j = 0, 1, 2) istenen asgari ölçüm sayısını, inceleme süresini ve telif gelirini belirler.",
          formula: "hedefÖlçüm = konuTabanı + j | 2. seviye dergi (en seçici): ayrıca güçlü kanıt (p ≥ 0.95 ve ≥ 2 grup) şartı",
          effects: [
            "Asgari ölçümün altında gönderirsen veya 2. seviye dergiye tek hata grubuyla gidersen düzeltme (revision) istenir.",
            "Gönderim yapıldığında projede veri toplama durur; hakem süresi boyunca ekip başka bir projeye geçebilir.",
          ],
        },
        {
          heading: "İnceleme süresi (tarihsel dergi etkisiyle)",
          body:
            "Temel inceleme süreleri üç dergi için sırasıyla 2, 3 ve 5 haftadır. Modern kariyerde tarihsel dergi sayısı arttıkça süre kısalır.",
          formula: "süre = max(1, yuvarla(taban[j] × incelemeÇarpanı(yıl)))",
          effects: [
            "Erken 1900'lerde dergi sayısı az olduğundan hakem süreçleri daha uzun sürer; sonraki on yıllarda hızlanır.",
          ],
        },
        {
          heading: "Düzeltme/ret riski formülü",
          body:
            "Her gönderim belirli bir düzeltme riski taşır. Daha yüksek dergi seviyesi riski artırırken, güçlü/net kanıt ve fazla ölçüm riski azaltır.",
          formula:
            "risk = max(0.025, 0.18 + 0.04×j + (grup < 2 ? 0.09 : 0) - kanıtİndirimi(en çok 0.12) - min(0.08, ölçüm×0.008))",
          effects: [
            "Tek hata grubuyla gönderim riski doğrudan +0.09 artırır.",
            "En az 2 grup ve güçlü kanıt (veya net çürütme p < 0.10) riski en fazla 0.12 düşürür.",
            "Risk hiçbir zaman 0.025'in altına inmez; yani kusursuz çalışmada bile nadiren hakem ek inceleme isteyebilir.",
          ],
        },
        {
          heading: "Telif geliri ve yayın puanı",
          body:
            "Yayımlanan makale kurum bütçesine telif getirir ve bilimsel konum (standing) puanını artırır.",
          formula:
            "tabanTelif = [10000, 19000, 30000] | modern zayıf sonuç (0.10 ≤ p < 0.80): 0.35×\n" +
            "makalePuanı = 1 + j + (p ≥ 0.80 ? 1 : 0) + (grup ≥ 2 ? 1 : 0) + 2×doğrulama + 2×öncelik",
          effects: [
            "Belirsiz/zayıf sonuç yayımlamak itibar ve puan bakımından verimsizdir; erken göndermek yerine ek veri toplamak çoğu zaman daha kârlıdır.",
            "Başka kurumların makalene atıf yapması konum (standing) puanını sürekli besler.",
            "Patent rejimi güçlüyken telif geliri artar, açık erişim dönemlerinde görece düşer.",
            "Yayın geliri yapısal enflasyonun 0.60 katını izler; uzun kariyerde satın alma gücü kısmen korunur.",
          ],
        },
      ],
    },
    {
      id: "economy",
      title: "4. Ekonomi, Bütçe, Fonlar ve Rezerv Vergisi",
      summary:
        "Haftalık sabit/değişken giderler, boşta kalma maliyetleri, piyasa döngüleri, fon kabul şansı ve iflas kuralı.",
      items: [
        {
          heading: "Haftalık gider (burn rate) ve boşta kalma yükü",
          body:
            "Her hafta işletme giderleri, kampüs bakımı, maaşlar ve aktif proje masrafları nakitten düşülür.",
          formula:
            "haftalıkGider = işletmeMaliyeti + kampüsBakımı + Σ(işe alınan maaşları) + aktifProje × 420\n" +
            "boşta ekstra cihaz: +165/hafta | boşta işe alınan personel: +75/hafta (enflasyon ve krizle ölçeklenir)",
          effects: [
            "Kullanmadığın ekstra cihazları ve boşta bekleyen araştırmacıları elde tutmak her hafta gizli bir nakit erimesine yol açar.",
            "Bütçe tahmini (budgetPreview) önümüzdeki 12 haftayı temkinli biçimde hesaplar; nakit sıfırın altına inerse kurum kapanır (iflas).",
          ],
        },
        {
          heading: "Piyasa döngüsü: enflasyon, kriz ve sektör yatırımı",
          body:
            "Tarihsel yıllara bağlı olarak cihaz fiyatları ve işletme maliyetleri üç etkiyle dalgalanır.",
          formula:
            "enflasyon = min(20, floor((yıl - 1900) / 5)) | kriz = sıkışıkYıl ? 8 : 0 | yatırımİndirimi = dönemsel 10\n" +
            "çarpan = (100 + enflasyon + kriz - yatırımİndirimi) / 100",
          effects: [
            "Savaş veya ekonomik kriz yıllarında (tight years) fiyatlar ve giderler +8 puan yükselir, fon onay şansı düşer.",
            "Her 4 yılda bir belirli bilim alanları sektör yatırımı alır ve ilgili cihazlar 10 puan ucuzlar.",
          ],
        },
        {
          heading: "Fon kabul olasılığı ve bekleme süresi",
          body:
            "Temel fon ve rekabetçi fon başvurularının kabul şansı kurumun konumuna, ortaklıklarına ve dönemin ekonomik sıkışıklığına bağlıdır.",
          formula:
            "temel: 0.81 (ilk başvuru daima 1.00) | rekabetçi: 0.44 + itibar/konum bonusu + ortaklık×0.035 (en çok 2 ortak) - sıkışıkYıl×0.14\n" +
            "üst sınır: 0.92 (zorluk çarpanıyla en fazla 0.95)",
          effects: [
            "Fon tutarları taban olarak 42500 ve 64500 düzeyindedir; kurum büyüklüğü ve enflasyonla ölçeklenir.",
            "Kabul edilen başvurudan sonra 32–48 hafta beklenir; reddedilen fona 8 hafta sonra yeniden başvurulabilir.",
            "Ret alırsan yine birkaç hafta beklersin; bu yüzden başvurmadan önce itibar ve ortaklıklarını artırmak mantıklıdır.",
          ],
        },
        {
          heading: "Yıllık destek ve rezerv vergisi (reserve levy)",
          body:
            "Her yıl başında kurum yıllık destek alır. Ancak çok yüksek nakit biriktirirsen belirli bir eşiğin üstünden rezerv kesintisi yapılır.",
          formula:
            "rezervEşiği = yuvarla(300000 × gelirÇarpanı) | kesinti = max(0, floor((nakit - rezervEşiği) / 5))",
          effects: [
            "Gereksiz yüksek nakit tutmak yerine fazla bütçeyi hassas cihazlara, kampüs geliştirmeye, eğitime veya yeni bölümlere yatırmak daha verimlidir.",
            "Halkın bilime güveni (public opinion) yıllık desteği hafifçe yukarı veya aşağı oynatır.",
          ],
        },
      ],
    },
    {
      id: "devices",
      title: "5. Cihazlar, Aşınma, Kalibrasyon ve İkinci El Satış",
      summary:
        "Cihaz hassasiyeti (σ), yan yana yerleşim gürültüsü, arıza riski, servis/kalibrasyon ve satış değeri formülü.",
      items: [
        {
          heading: "Hassasiyet (σ) ve komşu cihaz paraziti",
          body:
            "Cihaz sınıfları ilerledikçe ölçüm standart sapması (σ) düşer (0.86'dan 0.31'e kadar). Ayrıca laboratuvar yerleşiminde bazı cihazlar yan yana konduğunda birbirini etkiler.",
          formula: "σ dizisi (6 kademe): [0.86, 0.68, 0.54, 0.50, 0.40, 0.31]",
          effects: [
            "Daha düşük σ, aynı güven düzeyine daha az ölçümle ve daha kısa sürede ulaşmanı sağlar.",
            "Birincil hassas cihaz (kind 0) ile parazit kaynağı cihaz (model 1) laboratuvarda bitişik (Manhattan mesafesi 1) konursa gürültü artar; aralarına boşluk bırak!",
          ],
        },
        {
          heading: "Aşınma, arıza ve kalibrasyon",
          body:
            "Operasyon kuralları açıkken bir projede aktif çalışan cihaz her hafta 1 puan kondisyon kaybeder. Kondisyon düştükçe hem arıza riski hem de ölçüm gürültüsü büyür.",
          formula:
            "haftalıkAşınma = -1 | arızaÇarpanı = 1 + (100 - kondisyon) / 50  (0'da 3.00×)\n" +
            "gürültüÇarpanı = 1 + (100 - kondisyon) / 200  (0'da 1.50×)",
          effects: [
            "Onarım (repair, taban 7500) cihazı yeniden çalışır hale getirir ama kondisyonu yalnız 70'e çıkarır.",
            "Servis / kalibrasyon (taban 3500) kondisyonu 100'e çıkarır VE cihazın epoch sayacını artırarak YENİ bağımsız hata grubu oluşturur.",
            "Cihaz arızalıysa o projedeki ölçümler tamamen durur, ancak haftalık maaş ve sabit giderler akmaya devam eder.",
          ],
        },
        {
          heading: "İkinci el satış değeri",
          body:
            "Kullanmadığın ve aktif projede/taslakta bağlı olmayan cihazları satarak boşta kalma giderinden kurtulabilirsin.",
          formula:
            "satış = güncelFiyat × kondisyonÇarpanı × talepÇarpanı × (üretimdeDeğilse 0.80 : 1.00)\n" +
            "kondisyonÇarpanı: kırık = 0.15 | çalışan = 0.20 + 0.60×(kondisyon/100)\n" +
            "talepÇarpanı = 0.60 + 0.60 × min(1, açıkKonuSayısı / 8)   [en yakın 100'e yuvarlanır]",
          effects: [
            "Kondisyonu yüksek ve piyasada hâlâ birçok açık konuyu destekleyen bir cihaz güncel fiyatının neredeyse tam değerine yaklaşır.",
            "Üretimden kalkmış veya bozuk bir cihazı satmak çok düşük getiri sağlar; önce satıp satmama kararını açık konulara göre ver.",
            "Satış yapılsa bile eski ölçümlerin orijinal hata grubu seri numarası sayesinde korunur.",
            "İkinci el alım: bir satıcı her mevsim (13 hafta) en çok 2 kullanılmış cihaz sunar; kondisyon 45–85, fiyat = yeniFiyat × (0.55 + 0.40 × kondisyon/100). Cihaz hemen kurulur, garantisi yoktur ve fiyatı her zaman satış değerinin üstündedir.",
          ],
        },
      ],
    },
    {
      id: "staff",
      title: "6. Personel, Uzmanlaşma, Yorgunluk ve Sözleşmeler",
      summary:
        "Araştırmacıların öğrenme hızı, alan bonusu, yorgunluk/motivasyon cezaları, sözleşme yenileme ve rakip teklifleri.",
      items: [
        {
          heading: "Uzmanlaşma puanı ve alan bonusu",
          body:
            "Araştırmacılar çalıştıkları alanda puan biriktirir. 2600 puana ulaşan araştırmacı o alanda uzman sayılır.",
          formula:
            "öğrenmeHızı = 100 + (yetenek - 8)×3 + kişilikYatkınlığı + eğitimBonusu\n" +
            "alanBonusu: 2600+ puan → +9 | 1300+ puan → +4 | komşu alan: yuvarla(bonus × yakınlık)",
          effects: [
            "Analitik, titiz ve iletişimci kişilikler farklı disiplinlerde daha hızlı öğrenir.",
            "Tarihsel araştırmacı profilleri kendi rapor alanlarında doğrudan uzmanlık puanıyla başlayabilir.",
          ],
        },
        {
          heading: "Yorgunluk, motivasyon ve ekip uyumu",
          body:
            "Çalışan personelin yorgunluğu birikir, dinlenirken azalır. Yorgun veya motivasyonsuz ekip daha yavaş üretir.",
          formula:
            "yorgun (≥ 60): 0.85× verim | düşük motivasyon (< 40): 0.90× verim\n" +
            "uyum = 1 + 0.03×(farklıKişilikTürleri - 1) + 0.01×(sadakatiYüksekOran)",
          effects: [
            "Hem yorgun hem motivasyonsuz bir araştırmacı yalnız 0.765× hızında çalışır; bu yüzden dinlendirme ve kariyer hedefi eşleştirmesi önemlidir.",
            "Farklı kişilik özelliklerini aynı ekipte buluşturmak ekip uyumunu artırır.",
          ],
        },
        {
          heading: "Sözleşmeler ve rakip transfer teklifleri",
          body:
            "Yeni işe alınan ve yenilenen sözleşmeler 156 hafta (3 yıl) sürer. Motivasyon ve sadakat toplamı 50'nin altına düşerse rakip kurumlar her 4 haftada bir teklif götürebilir.",
          formula:
            "işeAlım = 4 × maaş | yenilemeBonusu = 4 × maaş (bitişe 8 hafta kala açılır) | karşıTeklif = 8 × maaş",
          effects: [
            "Teklif penceresi 4 haftadır; zamanında karşı teklif vermezsen araştırmacı ayrılır.",
            "Tek başına kalan bir projedeki son araştırmacı ayrılırsa proje otomatik olarak duraklatılır (paused).",
          ],
        },
      ],
    },
    {
      id: "fields",
      title: "7. Bilim Alanları, Yakınlık (Affinity) ve Ön Koşullar",
      summary:
        "Alanlar arası geçiş cezası veya bonusu, laboratuvar odağı (kinship), ortak yayınlar ve konu kilitleri.",
      items: [
        {
          heading: "Alan yakınlığı ve odak (kinship)",
          body:
            "Bilim alanları birbirine ağırlıklı bir graf üzerinden bağlıdır (en güçlü yol: max-product Floyd-Warshall). Kurumun son projelerine göre yeni bir konuya ne kadar odaklandığı ölçülür.",
          formula:
            "yakınlıkAğırlığı: en yeni proje 1.00, her eski proje ×0.85\n" +
            "hızÇarpanı = 0.90 + 0.25 × odak  (odaklı 1.15×, dağınık 0.90×)\n" +
            "gürültüÇarpanı = 1 - 0.10 × odak  (odaklı 0.90×, dağınık 1.00×)",
          effects: [
            "Birbirine yakın alanlarda (ör. fizik → malzeme → nanoteknoloji) ilerlemek hem hız hem hassasiyet kazandırır.",
            "Tamamen ilgisiz bir alana sıçramak geçici olarak hız düşürür; ancak eski alanına dönünce tekrar yükselir.",
            "İlgili alanlarda yayımlanan makaleler yeni alana en fazla 5 deneyim puanı taşır (katkı = yakınlık × 0.50).",
          ],
        },
        {
          heading: "Ortak yayın (joint paper) ve ön koşul atlama",
          body:
            "Ekip içinde konu alanına yakınlığı en az 0.50 olan başka bir uzmanlığa sahip araştırmacı varsa yayın ortak yayın olarak kredilendirilir.",
          formula: "önkoşulAtlama: yıl ≥ açılışYılı + 2  |  eksikTemelHız = 0.75×",
          effects: [
            "Bir önceki konu başarısız olsa bile 2 yıl sonra üst konu yine de açılır; böylece bilim ağacı asla kilitlenmez.",
            "Ön koşul henüz yayımlanmadan başlanan araştırma 0.75× hızında ilerler.",
          ],
        },
      ],
    },
    {
      id: "council",
      title: "8. Konsey, Tedarikçiler, Öğrenciler ve İtirazlar",
      summary:
        "Köprü fonları, öncelik itirazları, cihaz tedarikçileri, standartlar, öğrenci yetiştirme ve hesaplama gücü.",
      items: [
        {
          heading: "Köprü fonu ve öncelik itirazı",
          body:
            "Ön koşulu yayımlanmamış ama zamanı gelmiş bir konu için köprü fonu (5200) açabilirsin. Bir rakip senden önce öncelik iddia ettiyse itiraz (1200) hakkın vardır.",
          formula: "itirazKazanmaŞartı: ilkGözlemTarihi(sen) < ilkGözlemTarihi(rakip) VE duyuruTarihi ≤ rakipYayınTarihi",
          effects: [
            "Öncelik itirazını kazanırsan kurum itibarın +2 artar.",
            "Aynı konuyu erken duyurmak ve ilk gözlemi hızlı almak anlaşmazlıklarda elini güçlendirir.",
          ],
        },
        {
          heading: "Üç cihaz tedarikçisi",
          body:
            "Konsey üzerinden sipariş verirken fiyat, teslim süresi ve garanti arasında seçim yaparsın.",
          formula:
            "Meridyen (Yerli): 2 hafta, 1.00× fiyat, 26 hafta garanti\n" +
            "Atlas (İthal): 4 hafta (sıkışık yılda +8 hafta), 0.86× fiyat, 13 hafta garanti\n" +
            "Kuzey (Bölgesel): 1 hafta, 1.16× fiyat, 52 hafta garanti ve 2 servis hakkı",
          effects: [
            "Kriz veya savaş yıllarında ithal sipariş +8 hafta gecikebilir; acil işlerde yerel veya bölgesel tedarikçi daha güvenlidir.",
          ],
        },
        {
          heading: "Öğrenciler, standartlar ve konsey eylemleri",
          body:
            "Öğrenci yetiştirmek (4500, 26 hafta), referans standart almak (1800 / 3400), laboratuvarlar arası karşılaştırma (2400), veri/yazılım arşivleme (1300 / 1100) ve ek hesaplama kapasitesi (12000) uzun vadeli güç sağlar.",
          effects: [
            "Mezun öğrenciyi kurumda tutmak (retain) baş araştırmacı yeteneğini +1 ve itibarı +1 artırır.",
            "Öğrenciyi başka bir kuruma yerleştirmek (place) kendi itibarını +2, ortak kurumunkini +1 artırır.",
            "Ek hesaplama kapasitesi aynı anda 2 projeye hızlandırma (allocate) atamana izin verir.",
            "Misafir araştırmacı (4000, 13 hafta) kritik dönemlerde ek destek sunar.",
          ],
        },
      ],
    },
    {
      id: "society",
      title: "9. Toplum, Tarihsel Bağlam ve Rakipler",
      summary:
        "Literatür gecikmesi, etik uyumluluk, kamuoyu desteği, patent rejimi ve rakip kurumların davranış kalıpları.",
      items: [
        {
          heading: "Tarihsel faktörler",
          body:
            "Modern kariyerde 1900–2026 arasındaki iletişim hızı, etik düzenlemeler, patent yasaları ve ünlü bilimsel yanılgılar doğrudan oyun mekaniklerine yansır.",
          effects: [
            "Literatür gecikmesi: rakip yayınların gelen kutuna ulaşma süresi erken dönemlerde daha uzundur; iletişim teknolojileri geliştikçe kısalır.",
            "Etik yükü: insan ve hayvan deneyleri içeren alanların proje kurulum maliyeti yıllar içinde artar.",
            "Kamuoyu desteği: toplumun bilime güveni yıllık devlet desteğini etkiler.",
            "Ünlü yanılgılar: belirli yıllarda belirli alanlarda sistematik hata payı geçici olarak yükselir.",
          ],
        },
        {
          heading: "Rakip stratejileri ve devredilen büyüme",
          body:
            "Üç rakip kurum oyuncu yayınlarına farklı şekillerde tepki verir. Ayrıca devredilen laboratuvarlar yalnızca 156 haftalık (3 yıl) nakit güvencesi varsa büyür.",
          effects: [
            "1. rakip oyuncunun yoğunlaştığı alanları takip etme eğilimindedir.",
            "2. rakip oyuncunun güçlü bulgularını doğrulamaya (replikasyon) yönelir.",
            "3. rakip oyuncudan farklı ve rakipsiz alanlara kaymayı tercih eder.",
          ],
        },
      ],
    },
    {
      id: "quick",
      title: "10. Hızlı Referans: Ne Olursa Ne Olur?",
      summary:
        "Sık karşılaşılan durumların anında sonuçları ve önerilen tepkiler.",
      items: [
        {
          heading: "Sık sorulan durumlar",
          body:
            "Karar vermeden önce en sık karşılaşılan sonuçları buradan hızlıca kontrol edebilirsin.",
          effects: [
            "Ölçüm sayısına ulaştım ama kanıt belirsiz → Gönderirsen 'Belirsiz sonuç' çıkar, itibar gelmez ve modern modda telif 0.35× olur. Birkaç ölçüm daha topla veya cihazı kalibre et.",
            "Hep aynı cihazla ölçüm topladım → Ortak bias yüzünden kanıt tavan yapar, hakem riski +0.09 artar ve en seçici dergi düzeltme ister. Farklı cihaz kullan veya kalibre et.",
            "Cihaz arızalandı → O projede üretim durur, diğer giderler sürer. Onar (kondisyon 70) veya servis yaptır (kondisyon 100 + yeni hata grubu).",
            "Nakit bitmek üzere → Yeni alımları durdur, boşta duran ekstra cihazları sat, fon başvurusu yap. Nakit sıfırın altına düşerse kariyer sona erer.",
            "Çok fazla nakit birikti → Yıl sonunda 300000×gelirÇarpanı üzerindeki tutarın beşte biri rezerv kesintisi olarak gider. Yatırım yapmak daha kârlıdır.",
            "Araştırmacı yoruldu veya mutsuz → Verim 0.85× / 0.90× düşer; toplam motivasyon+sadakat 50 altındaysa rakipler teklif gönderir.",
            "Sürekli farklı alana geçiyorum → Odak (kinship) düşer; hız 0.90×'a geriler. Yakın alan zinciriyle büyümek hızı 1.15×'e taşır.",
            "Boşluk / Enter / Esc tuşları → Boşluk zamanı durdurur/başlatır, Enter seçili işlemi onaylar, Esc açık pencereyi kapatır.",
          ],
        },
      ],
    },
  ],
};
