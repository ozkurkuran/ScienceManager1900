# Yeni projeler ve tesisler

Bu sayfa ilk 710 proje sürümünü ve eski kayıt kurallarını anlatır. Yeni kariyerlerde [cihaz nesilleri ve denge sonuçları](TECHNOLOGY.md) geçerlidir.

Bilim kariyerinde uzman işe almak ilgili alanı açar. Örneğin 1900'de fizik kariyerinde Lee de Forest'ı işe alın ve Yeni araştırma ekranında Uzak telgraf konusunu seçin. Radyo gözlem istasyonuna ortak erişimle çalışabilir veya pazardan kendi istasyonunuzu alabilirsiniz. Teklif kartında araştırma sorusunu ve geçerli alternatifleri görürsünüz.

## Kararlar

- Arşivin 1900–2026 döneminde eksik kalan 710 kaydı ayrı ayrı konu başlığı ve çalışma türüyle eşleştirdik. Yapay zekâ, astronomi, bilgisayar bilimleri, elektrik-elektronik, yer bilimleri, makine ve malzeme bilimlerinin her birinde 100 ek proje var. Diğer 10 proje enstrümantasyon (4), biyomedikal (3), tarım, biyoloji ve enerjide.
- 73 optik ve 94 elektriksel konu uygun bir cihaz gerektirir. 81 analiz projesi cihaz olmadan çalışabilir. 462 proje ortak tesis erişimiyle başlayabilir. Bu projelerde ortak erişim ve doğrulama payı kurulum maliyetine dahildir. Çalışan bir birime ayrılmış uzmanlık kanadı varsa ilgili projede bu pay bir kere düşülür. Alan cihazları ölçüm hatasını düşürebilir ve yönetim kurallarında çalışma hızını %20 artırır. Hesaplama kapasitesi ayrıca Kurul üzerinden tahsis edilebilir.
- Kampüs ekranında bir tesis birimi edinildikten sonra liste fiyatının beşte birine altı haftada kalıcı bir uzmanlık kanadı inşa edilir. Başlangıçta bir yer bulunur. Her bina yükseltmesi bir yer daha açar. Aynı anda tek inşaat yapılır. Kanat, ilgili birimle çalışırken hızı ayrıca %10 artırır. Tüm eşleşen birimler arızalıysa veya satıldıysa katkı durur. Yeni cihaz alımı veya tamirle geri gelir. Ödenen proje başlangıç bedeli geriye dönük değişmez. Kanat seçimi oyuncuya aittir.
- Yeni modeller normal pazarda alınır. Tarih, alan, bütçe, tesisin konumu ve bakım kuralları geçerlidir. Laboratuvarda yer kaplarlar. Ortak erişim ayrı bir bina gerektirmez. Oyunda tarihsel katalogdaki cihazlardan yalnızca ilgili çalışma türü ve disipline eşleşenler alternatif olarak kullanılabilir.
- 204 projenin öncülü var. Önceki olumlu yayının kuruma ulaşması o konu için beklemeyi kaldırır. Öncül yoksa iki yıl sonra %75 temel hızla alternatif yol açılır. 17 ek bağlantı için görülebilir olumlu sonuç başına 5 puan, en fazla 10 puan hız katkısı verilir. Tarih ve sıra bakımından ileriye giden bağlantı kurulmaz. Altı teknoloji bağı oyun tasarımı için elle eklendi.
- Rakipler de uzman istihdam eder, aynı konu, ücret ve cihaz denetimlerinden geçer. Otomatik yönetim, başlayabileceği bir proje varsa yeni projeler için fazladan cihaz alımını erteler. Nakit baskısında çalışma veya taslağa ayrılmamış, başka bir cihazla ya da ortak erişimle ikame edilebilen fazla cihazları elden çıkarabilir.

## Genişletilmiş denge deneyi

v1.51.1 üzerinde `tools/career-balance.ts 3 2` ile aynı örneklem, alanlara bölünerek çalıştırıldı. İlk beş koşu aşağıdaki önceki deneyi de içerir. 15 kariyerin tamamı 2026 yılına ulaştı. Otomatik yönetici 10 kariyerde yeni projelere girdi. Üç kimya ve iki biyoloji başlangıcında diğer konuları seçti. Rakiplerin yeni alanlarda 750 yayını var. Bu ölçüm kanat yatırımını kapsamaz. Kanat maliyeti, süre, kapasite, arıza, indirim ve kayıt yüklemesi ayrıca `tests/wings.test.ts` ile sınanır.

| Başlangıç | Tohum numaraları | Toplam yayın | Yeni proje | Rakiplerin yeni yayınları | En düşük son nakit |
|---|---|---:|---:|---:|---:|
| Fizik | 0, 5, 10 | 294 | 81 | 156 | 487.508 |
| Biyoloji | 1, 6, 11 | 377 | 21 | 121 | 414.266 |
| Kimya | 2, 7, 12 | 365 | 0 | 162 | 571.106 |
| Tıp | 3, 8, 13 | 350 | 50 | 198 | 436.959 |
| Matematik | 4, 9, 14 | 354 | 56 | 113 | 521.573 |

## İlk denge deneyi

Aynı tohum ve başlangıç dalıyla, dengeli stratejide, yıllık yenilenen alım izniyle `node_modules/.bin/tsx.cmd tools/career-balance.ts 1 2` çalıştırıldı. Önceki ölçüm 9ec67ec sürümünden. Son ölçümde oyuncunun beş kariyerindeki toplam yayın sayısı 621’den 566’ya indi. Rakipler yeni alanlardaki 251 yayını tamamladı. Beş örnekte de oyuncu 2026 sonuna ulaştı. İlk taslakta tıp ve matematik örnekleri nakit sıkışmasıyla erken bitmişti.

| Dal | Tohum | Önceki yayın | Yeni toplam yayın | Yeni konularda başlatılan proje | Rakiplerin yeni konulardaki yayınları | Son nakit |
|---|---|---:|---:|---:|---:|---:|
| Fizik | study-0 | 126 | 99 | 25 | 42 | 657.064 |
| Biyoloji | study-1 | 127 | 120 | 0 | 46 | 414.266 |
| Kimya | study-2 | 123 | 122 | 0 | 59 | 811.702 |
| Tıp | study-3 | 126 | 116 | 16 | 67 | 678.624 |
| Matematik | study-4 | 119 | 109 | 18 | 37 | 523.235 |

Bu örnekler tüm tohumları temsil etmez. Biyoloji ve kimya başlangıçlarında otomatik yönetici bu örneklerde yeni konulardan birini seçmedi. Erişim testi ayrıca tüm alanlar açıkken, yeterli bütçe ve uygun cihazla 710 konunun tamamında hem oyuncu hem rakip için yasal başlatma komutu üretildiğini sınar.

## Veriyi yenileme

Ham arşiv bulunan makinede sırasıyla `npm run science:sync`, `python -B tools/fields.py`, `python -B tools/dossiers.py`, `npm run archive:build` ve `npm run archive:check` çalıştırılır. Önceki 912 konunun sırası korundu. Kayıtlar aynı numaralarla yüklenir. Komutlar yeni kurallarla yeniden oynatıldığı için eski bir kariyerin sonraki sonuçları değişebilir.

`tools/research_routes.txt` başlıkları ve çalışma türlerini, `packages/content/facilities.json` 15 türün varsayılan sorusunu, tarihini, uygun cihazlarını ve fiyatını içerir. `tools/research_questions.txt` içindeki konu kimliği önceliklidir. Ardından bilim dalı ve çalışma türü birlikte değerlendirilir. Eşleşme yoksa tesisin varsayılan sorusu kullanılır. Kurgu soruları ve eşleştirmeler bilimsel doğrulama iddiası taşımaz. Bağlantısı eksik 18 projeden sekizi arşiv, yayın veya patent kayıtlarına bağlandı. Onunda özgün belge yerine ilgili okuma sunulur. Kapsam raporunda sourceURL yalnızca doğrudan bağlantıları sayar. Yerel inceleme ekranında Yeni kariyer projeleri listesinden özgün ön koşul ve kabiliyet metinleri incelenebilir.
