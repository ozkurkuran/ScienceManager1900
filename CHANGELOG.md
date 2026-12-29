# Değişiklik günlüğü

[Planlanan çalışmalar](PLANNING.md) · [Sürüm yayınlama](docs/DEVELOPMENT.md#sürüm-ve-değişiklik-günlüğü)

<!-- apps/web/src/releases.json üzerinden npm run changelog ile üretilir. -->

## v1.70.2 · Kurum ve kariyer çevirileri

2026-12-30 01:28:00+03:00

- Kurumsal yönetim, 22 dal kariyer haritası, çoklu dal pay planı, bilimsel kimlik, bakım ayarları ve yıllık bilim raporu metinleri Almanca, Fransızca, İspanyolca, Felemenkçe ve İtalyancaya çevrildi.
- Dinamik bilimsel kimlik unvanları ve kurumsal karar gerekçeleri seçilen dilde gösterilir; kayıtlı kariyer verisi değişmez.

<details>
<summary>English · Institute and career translations</summary>

- Translated institutional governance, the 22-discipline career map, multi-field share planning, scientific identity, maintenance controls, and the annual science report into German, French, Spanish, Dutch, and Italian.
- Dynamic scientific identity titles and management decision rationales now display in the active language without altering saved career data.

</details>

## v1.70.1 · Kayıt ve yedek koruması

2026-12-26 07:55:33+03:00

- Bir kayıt yuvasının veya otomatik yedeğin açıklaması bozulsa bile kariyer açılır. Oyun, sağlam kayıtların özetini yeniden oluşturur.
- Ana kayıt yazılamazsa önceki otomatik yedek ve geri alma noktası korunur.

<details>
<summary>English · Save and backup protection</summary>

- A damaged slot or backup description no longer blocks your career. The game rebuilds the summary from an intact save.
- If the game cannot save your progress, it keeps the previous automatic backup and undo point.

</details>

## v1.70.0 · Bekletmeyen açılış

2026-12-24 19:50:05+03:00

- Uzun kariyerler yeni sürümden sonra da hemen açılır. Oyunun kuralları değişmediyse kariyer artık baştan hesaplanmaz; v1.68.0'dan bu yana açılmış kariyerler bu sürümde beklemeden devam eder.
- Baştan hesaplama gerektiğinde de çok daha kısa sürer: elle yüklenen kayıtlarda ve kuralları değiştiren sürümlerden sonra. Oynanmış yıllar aynen kalır.
- 2026'dan sonraki uydurma konular artık listelerde de “Kurgu” etiketi taşıyor: Araştırma merkezi, teklif panosu, yayın arşivi, literatür ve cihaz sayfaları.

<details>
<summary>English · No more waiting at the door</summary>

- Long careers now open at once after an update too. When the rules of the game have not changed, a career is no longer recomputed; careers already opened since v1.68.0 carry on without a wait.
- When recomputing is needed it takes far less time: for saves loaded by hand and after releases that change the rules. The years already played stay exactly as they were.
- Topics invented for the years after 2026 now carry the “Fiction” label in lists as well: the Research centre, the proposal board, the publication archive, the literature and the instrument pages.

</details>

## v1.69.1 · Kariyerin ortasında davet yok

2026-12-24 19:42:40+03:00

- Süren bir kariyerin ana ekranında artık “Haftanın kariyeri” daveti çıkmıyor; yeni bir kariyer başlamış gibi görünüyordu. Haftanın kariyerine yeni kariyer ekranından ve açılış menüsünden ulaşılır.
- Haftanın kariyerini oynarken kalan hafta ve puan, ana ekranda eskisi gibi görünür.

<details>
<summary>English · No invitation mid-career</summary>

- The home screen of a running career no longer shows the “Career of the week” invitation, which looked as if a new career had started. You can still find it on the new career screen and in the opening menu.
- While you play the career of the week, the weeks left and your score still appear on the home screen.

</details>

## v1.69.0 · Tarihten makaleler

2026-12-24 19:21:18+03:00

- Literatür sayfasına gerçek bilim tarihinden 205 makale geldi. Planck’tan CRISPR’a, her makale kariyerinde gerçek yayın tarihinde belirir; tarihi gelmeyen görünmez.
- Her makalenin başlığı ve kısa özeti oyunu oynadığın dilde, yedi dilde yazıldı. Yanında yazarları, dergisi, özgün başlığı ve makalenin kaydına bağlantı var.
- Grafik görünümde makaleler döneminin baskısına benzeyen bir dergi sayfasında açılır. Dala göre süzebilir, istediğin on yıla atlayabilirsin.
- Oyun artık GitHub Pages üzerinde de çalışabiliyor. Kayıtlar her adreste ayrı tutulur.

<details>
<summary>English · Papers from history</summary>

- The Literature page now holds 205 real papers from the history of science. From Planck to CRISPR, each one appears in your career on its real publication date and stays hidden until then.
- Every paper has its title and a short summary in the language you play in, in all seven languages, with its authors, journal, original title and a link to its record.
- In the graphic view, papers open as a journal page set like the print of their time. You can filter by branch and jump to any decade.
- The game can now also run on GitHub Pages. Careers are stored separately at each address.

</details>

## v1.68.0 · Elli yıllık merak

2026-12-24 12:41:21+03:00

- 2050'den sonrası için 528 yeni araştırma konusu yazıldı; 2027–2100 arasında artık 1.056 kurgu konu var. 22 dalın her birine 24 soru eklendi: yörüngede birleştirilen aynalar, kunduzların döndüğü dereler, kâğıda basılan işlemciler ve daha fazlası.
- Uzun kariyerlerin son elli yılında yayınlar artık çoğunlukla bu yeni konulardan çıkıyor. Birçoğu önceki bir konunun üzerine kurulur ve yıllara yayılan bir araştırma dizisi oluşturur.
- Süren kariyerler de yeni konuları kaydı açtıkları haftadan itibaren görür; o haftaya kadar oynanan yıllar değişmez. Her kariyer bu sürümden sonra bir kez baştan hesaplanır, bu yüzden uzun kariyerlerin ilk açılışı bir dakikaya yaklaşabilir.
- Yayındaki site artık sayfa ziyaretlerini Cloudflare ile sayar. Oyun, kariyerinizle ilgili hiçbir şey göndermez; kayıtlar cihazınızda kalır.

<details>
<summary>English · Fifty more years of questions</summary>

- 528 new research topics were written for the years after 2050, so 2027–2100 now has 1,056 invented topics. Each of the 22 fields gains 24 questions, from mirrors assembled in orbit to streams where beavers return and processors printed on paper.
- In the last fifty years of a long career most papers now come from these new topics. Many of them build on an earlier one and form lines of research that run for decades.
- Careers in progress get the new topics from the week the save is opened, and the years already played stay as they were. Each career is recomputed once after this release, so the first opening of a long one can take up to about a minute.
- The live site now counts page visits with Cloudflare. The game sends nothing about your career, and saves stay on your device.

</details>

## v1.67.0 · 2100'e kadar

2026-12-24 11:56:56+03:00

- Kariyer 2026'da bitmek zorunda değil: yılın son haftasında “2100’e doğru devam et”i seçerseniz aynı ekip, para ve binayla sürer. 2026'da bitmiş eski kariyerler de kaydı açıp devam edebilir.
- Üç yeni bölüm gelir: Onarılabilir yıllar (2027–2040), Gece vardiyası (2041–2070) ve Rafta iki yüzyıl (2071–2100). Her birinin kendi hedefleri, rakibi ve odası vardır.
- Bu yıllar için 528 araştırma konusu, 45 cihaz, 132 araştırmacı ve 44 hikâye yazıldı. Hepsi kurgudur; konu, kişi ve cihaz sayfalarında “Kurgu” etiketi görünür.
- Üstteki “Kararlar” sayısı artık menüdeki rozetlerle aynı işleri sayar ve bekleyen işin sayfasını açar.
- Teklifler sayfasında okunmayan proje düğmeleri ve en dar telefonlarda sayfanın yana taşması düzeltildi.
- 2027 öncesinin kuralları değişmedi. Bu sürümden sonra her kariyer bir kez baştan hesaplanır; uzun kariyerlerin ilk açılışı biraz sürer.

<details>
<summary>English · On to 2100</summary>

- A career need not end in 2026: choose “Go on towards 2100” in the last week and carry on with the same team, money and building. Careers that already ended in 2026 can be opened and continued too.
- Three new chapters follow, for 2027–2040, 2041–2070 and 2071–2100, each with its own goals, rival and room.
- 528 research topics, 45 instruments, 132 researchers and 44 stories were written for these years. All of them are invented; the pages of topics, people and instruments carry a “Fiction” label.
- The “Decisions” number at the top now counts the same things as the badges in the menu and opens the page where one waits.
- Unreadable project buttons on the Proposals page and a page wider than the screen on the narrowest phones were fixed.
- The rules before 2027 are unchanged. After this release each career is worked out again once, so the first opening of a long career takes a while.

</details>

## v1.66.0 · Kısa sayfalar ve net rozetler

2026-12-24 11:08:51+03:00

- Menüdeki sayı artık yalnızca karar bekleyen işleri gösterir; yenilikler küçük bir noktayla belli olur. Ekibin üstlendiği işler sayılmaz.
- Kariyer, Bilgi ve keşifler, Ödüller, Teklifler ve Fon çağrıları kısaldı: sekmeler, arama, filtreler ve “Daha fazla göster” adımlarıyla açılır. 1930'da 40 ekran tutan Kariyer sayfası masaüstünde 2 ekrana indi.
- Geniş ekranda Araştırma ve Literatür sayfalarının sağ tarafı boş kalmaz: listeden seçtiğiniz proje veya yayın yanında açılır.
- Telefonda nakit, grafik görünümün üst çubuğunda okunur; alt menüdeki rozet yazının üstüne binmez.
- Kariyer başlangıcında 17 dal “Yakında” diye anılıyordu. Bu dallar oyunda var ve uzman aldıkça açılıyor; yazı düzeltildi.
- Tanıtım metinleri oyunla uyumlu: kariyer 1900–2026 arasında sürer, 2027–2100 ayrı Gelecek laboratuvarındadır. Oyun arama motorlarında görünebilir ve paylaşılan bağlantı resimli bir kartla açılır.

<details>
<summary>English · Shorter pages and clear badges</summary>

- A number in the menu now means only decisions that wait for you; new things show as a small dot. Work your team handles is not counted.
- Career, Knowledge, Awards, Proposals and Funding calls are much shorter: they open with tabs, search, filters and “Show more” steps. The Career page, 40 screens long in 1930, now takes 2 on a desktop.
- On wide screens the right side of Research and Literature is no longer empty: the project or paper you choose opens beside the list.
- On phones the graphic view shows your cash in the top bar, and the badge in the bottom menu no longer covers the label.
- The start of a career called 17 fields “coming soon”. They are in the game and open as you hire specialists; the text now says so.
- The introduction now matches the game: a career runs from 1900 to 2026, and 2027–2100 is the separate Future laboratory. Search engines may list the game, and shared links show a picture card.

</details>

## v1.65.0 · Hızlı açılış ve güvenli kayıt

2026-12-24 05:02:57+03:00

- Uzun kariyerler hemen açılır: 2026'ya ulaşmış yoğun bir kariyer yaklaşık 20 saniye yerine 1 saniye içinde gelir. Oyunun kuralları değiştiğinde kariyer bir kez baştan hesaplanır ve ilerlemesi ekranda görünür.
- Oyun aynı anda tek sekmede sürer; iki sekme artık birbirinin kaydını silmez. İkinci sekmede “Burada devam et” ile kariyeri oraya alabilirsiniz.
- Oyun, tarayıcıdan kayıtlarınızı yer açmak için silmemesini ister. Bazı tarayıcılar bunun için izin sorabilir.
- Araştırma merkezi ve raporlardaki “Araştırma dizini” düğmesi artık okunur.

<details>
<summary>English · Quick opening and safer saves</summary>

- Long careers open at once: a busy career that has reached 2026 appears in about 1 second instead of 20. When the rules of the game change, the career is worked out again once, with its progress on screen.
- The game runs in one tab at a time, so two tabs no longer overwrite each other's save. Choose “Continue here” in the second tab to move the career there.
- The game asks the browser not to delete your saves when it needs room. Some browsers may ask for your permission.
- The “Research index” button in the research centre and the reports is now readable.

</details>

## v1.64.1 · Denge denetimi kurtarmayı sayar

2026-12-24 04:29:36+03:00

- Yayın öncesi denge denetimi, kurtarma görüşmesi açan kurumları da iflas etmiş sayar. İlk yılın iflas oranı v1.63.0 ile aynıdır; oynanış değişmez.

<details>
<summary>English · Balance check counts rescues</summary>

- The balance check before a release now counts labs that open a rescue as insolvent. The first-year insolvency rate matches v1.63.0; gameplay is unchanged.

</details>

## v1.64.0 · Dönemler, hikâyeler ve geri dönüş

2026-12-24 03:31:43+03:00

- Büyüme artık tuzak değil: yeni konu, işe alım ve karşı teklif önerileri yalnız eldeki nakde değil, yıllık gelir ve gidere de bakar. Gider geliri aşıyorsa Dr. Bilge ekibi küçültmeyi, birikim yetiyorsa büyümeyi önerir. Kabul edilen karşı teklif bir süre yeni teklif gelmesini önler.
- Para bittiğinde kariyer hemen kapanmaz. Alacaklılarla masaya oturup kredi, ortaklık veya küçülme seçersiniz; koşulları yerine getirirseniz kurum kurtulur.
- Kariyer dönemlere ayrıldı. Her bölümün başında üç hedeften birini seçersiniz, bir rakip aynı hedefi kovalar, bölüm gazete manşetiyle biter. Hedefe ulaşırsanız ödül töreni yapılır ve odanız yenilenir.
- Tekrar eden beş davetin yerini, döneme ve ekibinizdeki kişilere bağlı 69 hikâye aldı. Bazı kararların sonucu yıllar sonra geri döner.
- Eski öğrencileriniz ve çalışanlarınız size mektup yazar, bazıları rakip olur. Bir kısmı yanıt bekler ve verdiğiniz yanıt ilişkinizi değiştirir.
- 1920'den sonra onarım, sözleşme, karşı teklif ve fon başvurularını yıllık harcama sınırıyla ekibinize devredebilirsiniz. Geç dönemde araştırma hızlanır ve sıradan haberler zamanı durdurmaz.
- Oyuna döndüğünüzde “Kaldığın yer” özeti açılır. Herkesin aynı dünyayla oynadığı haftanın kariyeri, paylaşılabilir kariyer kartı, sonraki kariyere geçen bir hatıra ve kapatılabilen sesler eklendi.
- Eski kayıtların geçmişi değişmez; yeni kurallar kaldığınız haftadan başlar.

<details>
<summary>English · Eras, stories and reasons to return</summary>

- Growth is no longer a trap: advice on new topics, hiring and counter-offers looks at yearly income and costs, not only at cash. Dr. Sage suggests a smaller team when costs exceed income and growth when the savings carry it. An accepted counter-offer keeps new offers away for a while.
- Running out of money no longer ends a career at once. You meet your creditors and choose a loan, a partner or a smaller institute; meet the terms and the institute is saved.
- A career is now divided into eras. You choose one of three goals at the start of each chapter, a rival pursues the same goal, and the chapter ends with a newspaper front page. Reach the goal and there is an award ceremony and a change in your room.
- The five repeating invitations gave way to 69 stories tied to the period and to the people in your team. Some decisions come back years later.
- Former students and colleagues write to you, and some become rivals. Some letters await an answer, and your answer changes the relationship.
- From 1920 you can hand repairs, contracts, counter-offers and grant applications to your team within a yearly budget. Research speeds up in later decades, and routine news no longer stops time.
- A “Where you left off” summary opens when you return. New: a career of the week that everyone plays in the same world, a career card to share, one keepsake for your next career, and sounds that you can mute.
- The past of older saves does not change; the new rules start from the week where you left off.

</details>

## v1.63.0 · 3B yerleşim planı

2026-12-22 02:23:43+03:00

- Grafik modunda Kurum › Cihaz envanteri sayfasındaki yerleşim planı artık 3B: kendi cihazlarınız, masalarınız ve ekibiniz bulundukları karelerde görünür. Cihaza dokunup boş kareye taşımak, etki alanları ve personel yönlendirme eskisi gibi çalışır. WebGL olmayan cihazlarda ve Metin modunda piksel plan kalır.

<details>
<summary>English · 3D layout plan</summary>

- In Grafik mode the layout plan on Institute › Instruments is now 3D: your own instruments, desks and team stand on their actual tiles. Tapping an instrument and an empty tile to move it, effect zones and crew orders work as before. Devices without WebGL and Text mode keep the pixel plan.

</details>

## v1.62.3 · Reddedilen fon erken yeniden açılır

2026-12-22 01:40:20+03:00

- Reddedilen öncü deneyler veya akademi desteği artık 8 hafta sonra yeniden istenebilir; 32 ve 48 haftalık bekleme yalnız kabul edilen başvurularda geçerli. Eski kayıtlardaki geçmiş başvurular değişmez.
- Koşulları sağlamayan fonda başvuru kapalıdır ve nedeni kartta kırmızı kutuda gösterilir: eksik itibar ya da dolmamış bekleme süresi.
- Yüklenirken eski bir komutu atlanan kariyer kaydı artık yeniden kaydedildikten sonra da açılır.

<details>
<summary>English · Refused grants reopen sooner</summary>

- A refused pioneer or academy grant can now be requested again after 8 weeks; the 32 and 48 week waits apply only to approved requests. Past requests in older saves are unchanged.
- A fund you do not qualify for cannot be requested, and its card states why in a red box: missing reputation or an unfinished wait.
- A career save that drops an outdated command on load now still opens after it is saved again.

</details>

## v1.62.2 · Dr. Bilge bekleme sırasında zamanı ilerletir

2026-12-22 00:54:32+03:00

- Dr. Bilge, etik kurul incelemesi veya ortak merkez teslimi beklenirken zamanı ilerletmeyi, fon için ölçüm eksikse sıradaki sonuca kadar ilerlemeyi önerir. Ortak merkez rezervasyonu gerekiyorsa Kararlar sekmesine yönlendirir.

<details>
<summary>English · Dr. Sage advances time while waiting</summary>

- Dr. Sage suggests advancing time during ethics review or while awaiting a facility delivery, and advancing to the next result when funding requires more readings. The advisor opens Decisions when a facility booking is needed.

</details>

## v1.62.1 · Yeni oyuncu kendi dalını seçer

2026-12-22 00:43:36+03:00

- Kayıtlı kariyeri olmayan oyuncu artık hazır bir kurumla değil, yeni kariyer ekranıyla başlar ve bilim dalını kendisi seçer. Kayıt yükle düğmesiyle dışa aktarılmış bir kariyer de açılabilir.

<details>
<summary>English · New players choose their own field</summary>

- Players with no saved career now start at the new-career screen instead of a ready-made institute, and choose their own field. The Load a save button opens an exported career.

</details>

## v1.62.0 · Adım adım açılan kurum

2026-12-22 00:21:58+03:00

- Öğreticili oyunda menüler sade başlar: araştırma, fon ve yayın. Personel ve cihaz bölümleri ilk yayınla, bina, kongre ve yazışma üçüncü yayınla, araştırma kurulu ve kurum yönetimi beşinci yayınla açılır. Yayın gecikirse bölümler zamanla da açılır.
- Yeni bölüm açılınca oyun bir kez haber verir. Menüdeki Tümünü şimdi aç düğmesi beklemeden her şeyi açar. Serbest oyun ve mevcut kayıtlar bütün menülerle sürer.

<details>
<summary>English · An institute that opens step by step</summary>

- Tutorial careers start with simple menus: research, funding and publishing. Staff and device sections open with the first paper, the building, congress and correspondence with the third, and the research council and management with the fifth. If papers are slow, sections also open with time.
- The game tells you once when new sections open. Open everything now in the menu skips the wait. Free play and existing saves keep every menu.

</details>

## v1.61.0 · Devam et

2026-12-21 23:54:30+03:00

- Üst çubukta zamanı tek bir Devam et düğmesi ilerletir. Oyun bir sonuç, karar veya önemli olayda durur. Tek hafta için 1 hf düğmesi var; hızlar ve Akıllı ilerle, Zaman seçenekleri menüsünde.
- Başlatılabilir konu kalmayınca Yeni konu aç düğmesi çıkar. Yeni konu açacak uzmanları ve gerekiyorsa cihazı, açacağı konu sayısı, maliyeti ve nakit ömrüne etkisiyle karşılaştırırsınız. Dr. Bilge de aynı seçenekleri önerir.
- Akıllı ilerle, Kurum günlüğü ve Tarih gündemi pencerelerinde koyu zeminde okunmayan yazılar düzeltildi.

<details>
<summary>English · Continue</summary>

- One Continue button in the top bar moves time. The game stops at a result, a decision or an important event. The 1 wk button plays a single week; speeds and Smart advance are in the Time options menu.
- When no topic is left to start, an Open new topics button appears. Compare scientists, and a device when one is needed, by the topics they open, their cost and their effect on cash runway. Dr. Sage suggests the same options.
- Fixed unreadable dark text on a dark background in the Smart advance, Institute journal and Historical agenda windows.

</details>

## v1.60.0 · Tanıtım sayfası

2026-12-21 21:10:26+03:00

- ScienceManager1900, Türkçe ve İngilizce bir tanıtım sayfasıyla açılır. Oyun /play adresinde açılır ve oyun paketi oyuna girildiğinde indirilir.
- Cihazda kayıt varsa tanıtım sayfasından kariyerinize devam edebilirsiniz. Eski oyun bağlantıları doğrudan oyunu açar.

<details>
<summary>English · Landing page</summary>

- ScienceManager1900 has a Turkish and English landing page. The game opens at /play and downloads when you enter.
- Continue your career from the landing page when a save is present on your device. Existing game links open the game directly.

</details>

## v1.59.2 · Grafik kariyer testi

2026-12-21 17:57:04+03:00

- İkinci el pazarının tarayıcı testi grafik kariyer kurulumundan da devam edebiliyor.

<details>
<summary>English · Graphical career test</summary>

- The second-hand market browser test now runs through graphical career setup.

</details>

## v1.59.1 · Arayüz testi düzeltmesi

2026-12-21 17:54:26+03:00

- Metin ve grafik görünümlerini doğrulayan tarayıcı testindeki TypeScript tipi düzeltildi.

<details>
<summary>English · Interface test fix</summary>

- Fixed the TypeScript type in the browser tests for text and graphical views.

</details>

## v1.59.0 · Dr. Bilge ve grafik açılış

2026-12-21 17:50:50+03:00

- Danışman, tanıtımda Dr. Ece Bilge ve oyun içinde Dr. Bilge adıyla görünür. İngilizcede Dr. Ece Sage ve Dr. Sage kullanılır. Soyadı diğer oyun dillerinde de yerelleştirildi.
- Oyun varsayılan olarak grafik görünümde açılır. Metin görünümüne Ayarlar’dan geçilir ve seçiminiz kaydedilir.

<details>
<summary>English · Dr. Sage and graphical startup</summary>

- The advisor is introduced as Dr. Ece Sage and appears as Dr. Sage during play. Her surname is localized in all game languages.
- The game opens in graphical view by default. Switch to text view in Settings to save your preference.

</details>

## v1.58.4 · Oyun bağlantıları

2026-12-21 16:31:30+03:00

- Oyun bağlantıları ve kurulu uygulamanın açılış adresi game.mikroscix.com/play yoluna alındı.

<details>
<summary>English · Game links</summary>

- Game links and the installed app now open at game.mikroscix.com/play.

</details>

## v1.58.3 · GitHub tanıtımı

2026-12-21 21:54:10+03:00

- GitHub deposuna Türkçe ve İngilizce oyun tanıtımı, ekran görüntüleri ve geliştirici notları eklendi.

<details>
<summary>English · GitHub project overview</summary>

- The GitHub repository now includes English and Turkish game overviews, screenshots and developer notes.

</details>

## v1.58.2 · Yeni kariyer levhası

2026-12-21 15:08:36+03:00

- Grafik kariyer kurulumunda kurum levhası cephe görselinin altında ortalanır. Uzun kurum ve kurucu adları birden fazla satıra yayılır.

<details>
<summary>English · New career nameplate</summary>

- In graphical career setup, the institute nameplate is centered below the facade image. Long institute and founder names wrap to fit.

</details>

## v1.58.1 · Açık kaynak sürümü

2026-12-21 11:52:41+03:00

- Oyun GNU AGPLv3 ile açık kaynak olarak yayımlandı. Ayarlar ekranından kaynak koduna ulaşabilirsiniz.

<details>
<summary>English · Open source release</summary>

- ScienceManager1900 is now open source under GNU AGPLv3. Find the source code in Settings.

</details>

## v1.58.0 · 22 dalda bilimsel kariyer

2026-12-21 11:48:00+03:00

- 22 bilim dalı için kariyer haritası, doğrudan ve ara dal geçiş rehberi, alt uzmanlık kümeleri ve hedef dal niyet kaydı (B0–B1), araştırmacı-hafta tabanlı çoklu dal payı planı (B2) ve otomatik bilimsel genişleme (B3) K0–K6 ortak bütçe ve yönetim motoruyla bütünleştirildi.
- Dinamik kurumsal bilimsel kimlik önerisi ve tarihçesi (B5), Seviye 3 Enstitüde 4 ve 8 araştırma grubuna kadar ölçek desteği (B6), bakım telemetrisi ile izinli otomatik küçük onarım/önleyici bakım/bildirim birleştirmesi (B7), yıllık rapor dal emeği dağılımı ve 1.020 proje doğrulama boru hattı (B4) eklendi.

<details>
<summary>English · Scientific careers across 22 fields</summary>

- Integrated the 22-discipline career map, direct and intermediate transition guide, subspecialty topic clusters and target discipline intent (B0–B1), researcher-week multi-field share allocation plans (B2), and automatic scientific expansion (B3) with the K0–K6 shared budget and governance engine.
- Added dynamic institutional scientific identity proposals and history (B5), Level 3 Institute scaling up to 4 and 8 research groups (B6), maintenance telemetry with permitted auto minor repair, preventive care and notice coalescing (B7), annual report discipline effort breakdown, and the 1,020-topic audit pipeline (B4).

</details>

## v1.57.0 · 1900–2026 kurumsal yönetim

2026-12-21 11:25:00+03:00

- 1900–2026 uzun kariyerleri için K0–K6 kurumsal yönetim sistemi eklendi: ortak bütçe ve izin kapısı, “Neden alınmadı?” karar gerekçeleri, 1915 sonrası kadro sürekliliği ve ikame işe alımı, cihaz modernizasyonu ve yaşam döngüsü, Dengeli ve Büyüme stratejileri için 4 laboratuvarlı Enstitü ve özel araştırma kanatları, iki bağımsız araştırma grubunun haftalık simülasyona bağlanması ve kurumsal ölçek dengesi.
- Kurumsal yönetim ekranı (yetki anahtarları, dal laboratuvarı odaları, kadro talepleri ve son karar gerekçeleri) Türkçe/İngilizce, metin/grafik ve mobil/masaüstü görünümlerde eklendi; eski kayıtlar kendi kurallarıyla uyumlu açılmaya devam eder.

<details>
<summary>English · 1900–2026 institutional management</summary>

- Added the K0–K6 institutional management system for 1900–2026 careers: shared budget and permission gate, explainable 'Why was it not taken?' decision rationale, post-1915 staffing continuity and replacement hiring, equipment modernization and lifecycle management, Level 3 Institute (4 lab rooms) and special wings for Balanced and Growth strategies, real weekly execution of two independent research groups, and institutional scale balance.
- Added the institutional governance panel (permission toggles, discipline lab rooms, staff vacancies and recent decision rationale) across TR/EN, text/graphic, and mobile/desktop views; legacy saves continue to replay under their original rules.

</details>

## v1.56.4 · Bilimsel kariyer yolları planı

2026-12-21 10:42:51+03:00

- Planlama belgesi 22 dalda kariyer yollarını, araştırma paylarını, yeni uzmanlıklara geçişi, kurum kimliğini ve uzun dönem oyun temposunu kapsayacak şekilde genişletildi. Oyun kuralları değişmedi.

<details>
<summary>English · Scientific career paths roadmap</summary>

- The roadmap now covers career paths across 22 fields, research allocation, new specializations, institutional identity and long-term pacing. Gameplay is unchanged.

</details>

## v1.56.3 · Kurumun büyüme planı

2026-12-21 10:34:43+03:00

- Planlama belgesine uzun kariyerlerde işe alım, cihaz yenileme, laboratuvarlar, araştırma grupları ve finansman için yol haritası ve kabul testleri eklendi. Bu sürüm oyun kurallarını değiştirmiyor.

<details>
<summary>English · Institutional growth roadmap</summary>

- The planning document now covers hiring, equipment renewal, laboratories, research groups and funding in long careers, with a roadmap and acceptance tests. Gameplay is unchanged.

</details>

## v1.56.2 · Grafik gelen kutusu

2026-12-21 10:30:02+03:00

- Grafik gelen kutusunda her haber geldiği kağıda benziyor: makaleler dergi sayfası, telgraflar telgraf formu, mektuplar pullu zarf, kurum içi raporlar antetli not olarak görünür. Liste gün başlıklarıyla gruplanır, filtrelerde kategori simgeleri var, uzun kurum adları taşmaz.

<details>
<summary>English · Graphic inbox</summary>

- In the Graphic inbox each item looks like the paper it came on: papers as journal pages, telegrams as telegram forms, letters as stamped envelopes, internal reports as letterhead memos. The list is grouped by day, filters have category icons, and long institute names no longer overflow.

</details>

## v1.56.1 · Yeni kariyer taslağı korunur

2026-12-21 10:05:17+03:00

- Yeni kariyer sihirbazı sayfa yeniden yüklendiğinde (ör. yeni sürüm devreye girince) artık ilk adıma dönmez; seçilen dal, kurum ve kurucu adı ile bulunulan adım korunur.

<details>
<summary>English · New career draft is kept</summary>

- The new-career wizard no longer jumps back to its first step when the page reloads (for example when a new release takes over); the chosen field, institute and founder names and the current step are kept.

</details>

## v1.56.0 · Cihaz nesilleri

2026-12-21 10:03:40+03:00

- Yeni kariyerlerde 100 cihaz modeli daha satışa çıkıyor. 710 projenin 106’sı kuramsal, 213’ü ortak erişimli, 284’ü tek cihazlı, 107’si iki cihazlı. Ortak tesislerin sıra süresi ve kapasitesi araştırma ekranında görünür.
- Cihaz eskidikçe arıza riski artar. Laboratuvarda veya grafik pazarda boş cihazları modernize ederek hız ve hassasiyeti artırabilirsin. Eski kayıtlar önceki kurallarla devam eder.
- Yönetici aynı projeyi cihaz sayısından bağımsız olarak bir kez değerlendirir. Yatırımda gelecek on yılın konularını, rakip yayınlarını ve boş cihazların maliyetini hesaba katar.

<details>
<summary>English · Instrument generations</summary>

- New careers add 100 instrument models. Of 710 projects, 106 are theoretical, 213 allow shared access, 284 require one device and 107 need two. Research shows facility availability and wait times.
- Older instruments fail more often. Retrofit idle equipment in the lab or graphical market to improve speed and precision. Existing saves keep their original rules.
- Managers consider each project once regardless of compatible device count. Investment decisions account for the next decade of research, rival papers and idle equipment costs.

</details>

## v1.55.0 · Kariyer planı doğrulama ve yarışlar

2026-12-21 09:56:00+03:00

- Kurum günlüğündeki 52 haftalık yayın yarışı açıkça isteğe bağlı olarak işaretlendi ve ortak/yeniden kullanılan verileri bağımsız doğrulama saymayan açık soru yarışı değerlendirmesi (openQuestionRace) eklendi.
- Bilimsel kariyer ve kurumun gelişimi planının kalan doğrulama maddeleri (üç rakip tepki ağırlığı, klasik ve iki kişilik pilot uyumluluğu, sıfır rastgelelikli arayüz seçicileri, geri alma, kötüye kullanım koruması, beş kuruluş dalında denge örneklemi ve uzun kariyer kayıt/hız sınırları) otomatik testlerle güvenceye alındı.

<details>
<summary>English · Career plan verification and races</summary>

- Marked the 52-week publication race in the institute journal as explicitly optional and added open-question race evaluation (openQuestionRace) that excludes shared/reused data from independent priority or replication.
- Covered the remaining verification items of the scientific career and institutional growth plan (three rival response weights, classic and two-player compatibility, zero-RNG UI selectors, undo, exploit resistance, five-field balance sampling, and long-career save/latency bounds) with automated tests.

</details>

## v1.54.2 · Laboratuvar işaretleri

2026-12-21 09:31:49+03:00

- Laboratuvar iğneleri ve alttaki seçim şeridi cihaz numarasını bir kez gösterir; önceden “1 1.” ve “1. 1. Prizma tezgâhı” yazıyordu.
- Telefonda laboratuvar adı ve etki alanı sahnenin üstüne, cihaz ve kişi şeridi altına taşındı. Oda kırpılmadan tam görünür, cihaz iğneleri yalnız numarasını gösterir ve nesneyi örtmez.
- Laboratuvar sahnesindeki “kişi”, “Sıfırla” ve “arızalı” gibi yazımlar Türkçe karakterlerle düzeltildi.

<details>
<summary>English · Lab pins</summary>

- Lab pins and the selection tray show each instrument number once; they used to read “1 1.” and “1. 1. Prism bench”.
- On phones the lab name and effect zone sit above the scene and the instrument and staff tray below it. The room shows uncropped, and instrument pins show only their number so they no longer cover the object.
- Turkish labels in the lab scene (people count, reset, fault) now use proper Turkish characters.

</details>

## v1.54.1 · Küçük ekranda gelen kutusu

2026-12-21 09:30:29+03:00

- Grafik arayüzde Gelen kutusu 1280×720, 1024×768 ve tablet ekranlarında da pencereye sığar. 1100 pikselin altında filtreler üstte bir sıra olur; liste ve açık mektup yan yana durup kendi alanlarında kayar.
- Gelen kutusu filtrelerinde sayı köşeye taşındı; Okunmamış ve Araştırma gibi etiketler artık kelime ortasından bölünmez. Dar ekranda seçili filtre okunaklı kalır.

<details>
<summary>English · Inbox on smaller screens</summary>

- In the graphic interface the Inbox also fits 1280×720, 1024×768 and tablet screens. Below 1100 pixels the filters become a row on top, and the list and the open letter sit side by side and scroll in place.
- Inbox filter counts moved to the corner, so labels such as Unread and Research no longer break mid-word. On narrow screens the selected filter stays readable.

</details>

## v1.54.0 · Çok kuşaklı soy ağacı ve ek politikalar

2026-12-21 09:26:00+03:00

- Grup öneri politikalarına dört yeni seçenek eklendi: Öncü keşif (henüz yayınlanmamış konular), Kuramsal çalışma (cihazsız kuramsal analiz), Uygulamalı araştırma (açık fon çağrıları) ve Tasarruf (en düşük toplam giderli üretim).
- Bilimsel soy ağacı çok kuşaklı izleme (kuşak derinliği, kadroya geçen mezun bağlantısı, kuşak ve kurum süzgeçleri) ile genişletildi; Yıllık bilim raporuna bağımsız atıf, doğrulama, öz atıf ve veri kullanımını yıllara göre ayıran uzun dönem etki dağılımı eklendi.

<details>
<summary>English · Multi-generation genealogy and extra policies</summary>

- Added four new advisory group policies: Pioneer discovery (unpublished topics), Theoretical work (device-free theoretical analysis), Applied research (active funding calls), and Austerity (lowest total cost with existing equipment).
- Extended scientific genealogy with multi-generation lineage tracking (generation depth, retained-graduate links, generation and institute filters) and added a yearly long-term citation and independent use distribution table to the Annual Science Report.

</details>

## v1.53.3 · Tasarım paketleri depo dışında

2026-12-21 09:20:56+03:00

- docs/design altındaki grafik tasarım paketleri (v2–v4 klasörleri ve zip dosyaları, yaklaşık 85 MB görsel) depoya eklenmiyor; diskte kalıyor ve git durumunda artık görünmüyor. Oyunda değişiklik yok.

<details>
<summary>English · Design packages kept out of git</summary>

- The graphic design packages under docs/design (v2–v4 folders and zip files, about 85 MB of images) are kept out of git; they stay on disk and no longer show up in git status. Nothing changes in the game.

</details>

## v1.53.2 · Kararlı portre testi

2026-12-21 08:17:30+03:00

- Çizim portrelerinin vektör olduğunu denetleyen test 261 SVG dosyasını okuyor. Tüm test paketi paralel çalışırken 5 saniyelik varsayılan süreyi aşıp ara sıra başarısız oluyordu; bu teste 30 saniye süre tanındı. Oyunda değişiklik yok.

<details>
<summary>English · Stable portrait test</summary>

- The test that checks sketch portraits are vector drawings reads 261 SVG files. When the whole suite ran in parallel it sometimes exceeded the 5-second default and failed; the test now has 30 seconds. Nothing changes in the game.

</details>

## v1.53.1 · Yeşil testler

2026-12-21 04:29:53+03:00

- Testler: personel şeridindeki arşiv monogramı testi laboratuvar sayfasındaki sahnede çalışıyor; v1.40.0'dan beri ana ekranda 3D diorama var. Bütün uçtan uca testler yeniden geçiyor (135).

<details>
<summary>English · Green tests</summary>

- Tests: the archive monogram test of the crew roster runs on the lab page scene; since v1.40.0 the home screen shows the 3D diorama. All end-to-end tests pass again (135).

</details>

## v1.53.0 · Resimdeki bina

2026-12-21 04:20:52+03:00

- Grafik modunda 3D bina artık yedek resimdeki binanın aynısı. Her aşamanın kendi binası var: kiralık oda, alınlıklı iki katlı tuğla bina, sol kanat ve iskele, iki kanat, kubbe ve ağaçlar. Sokak lambası, kaldırım ve yoldan geçen biri de sahnede. Tuğla artık siyah görünmüyor: sahne, resimlerin çizildiği ortam ışığıyla aydınlanıyor.
- Yeni araştırma sayfası konu seçilmeden açıldığında artık laboratuvarın hemen başlatabileceği ilk konuyu gösteriyor. Önceden listedeki ilk konu açılıyordu; yeni bir biyoloji kariyerinde bu konu başlangıçtaki ışık mikroskobuyla yapılamıyordu ve sayfa “Bu yöntem için uygun cihaz yok” diyordu. Yöntem de konunun başlatılabildiği yöntemle açılıyor.
- Testler: Grafik personel testleri laboratuvar sayfasındaki sahnede çalışıyor; v1.40.0'dan beri ana ekranda 3D diorama var. Uzun öğretici akışı ve 5 saniyelik beklemeler meşgul makinede süre aşıyordu; bekleme 10 saniyeye çıktı, öğretici akışı yavaş test sayılıyor.

<details>
<summary>English · The building in the picture</summary>

- In Grafik mode the 3D building now matches the fallback picture. Each stage has its own building: a rented room, a two-floor brick hall with a pediment, a west wing and scaffolding, two wings with a dome and trees. A street lamp, the pavement and a passer-by are in the scene too. The brick no longer reads black: the scene uses the environment light the pictures were rendered with.
- Opened without a topic, the new research page now shows the first topic the lab can start right away. Before, it opened the first topic of the list; in a new biology career the starting light microscope could not measure it and the page said no suitable instrument was available. The method also opens on one that can start the topic.
- Tests: the Grafik crew tests run on the lab page scene; since v1.40.0 the home screen shows the 3D diorama. The long tutorial flow and 5-second waits timed out on a busy machine; waits are now 10 seconds and the tutorial flow counts as a slow test.

</details>

## v1.52.0 · Uzmanlık kanatları

2026-12-21 04:04:22+03:00

- Kampüste 15 tesis türü için uzmanlık kanatları inşa edilebilir. Bina yükseldikçe yeni yer açılır.
- Çalışan birim ortak erişim bedelini kaldırır. Kanadın birimiyle yürütülen ilgili çalışmalar %10 hızlanır.

<details>
<summary>English · Specialist wings</summary>

- Build specialist wings for 15 facility types on campus. Upgrades add slots.
- An operational unit waives shared access fees. Matching research using the wing’s unit runs 10% faster.

</details>

## v1.51.2 · Kaydırmasız masa sayfaları

2026-12-21 04:03:21+03:00

- Grafik arayüzde Gelen kutusu, Bilimsel aletler, Atölye ve bakım ve Personel sayfaları masaüstünde pencereye sığar; sayfa kendisi kaymaz. Uzun mesaj, haber listesi ve bakım tablosu kendi alanında kayar. Alt menünün altında içerik kalmaz.

<details>
<summary>English · Desk pages without page scroll</summary>

- In the graphic interface the Inbox, Scientific instruments, Workshop and Staff pages fit the window on desktop; the page itself no longer scrolls. Long letters, the news list and the maintenance table scroll in place. No content sits under the bottom menu.

</details>

## v1.51.1 · Proje soruları

2026-12-21 04:00:44+03:00

- Araştırma soruları konuya ve bilim dalına göre ayrıldı. Önceki kariyerler aynı proje sırasıyla devam eder.

<details>
<summary>English · Project questions</summary>

- Research questions now vary by topic and field. Earlier careers retain their project order.

</details>

## v1.51.0 · Daha fazla isim önerisi

2026-12-21 03:59:44+03:00

- Yeni kariyer sihirbazı artık her dilde çok daha fazla ad öneriyor: kurucu adları ad ve soyad listelerinden birleştiriliyor (dil başına 570'ten fazla), laboratuvar adları yer adları ile kurum türlerinden oluşuyor (dil başına en az 100). Önceden her dilde yalnız altı kurucu ve altı laboratuvar adı vardı.
- Kurucu adının yanında da “Başka ad öner” düğmesi var; laboratuvar adındaki gibi her basışta yeni bir ad ve soyad doldurur. İki düğme Metin modundaki sihirbaza da eklendi.

<details>
<summary>English · More name suggestions</summary>

- The new-career wizard now suggests far more names in every language: founder names combine given names and surnames (over 570 per language), and laboratory names combine places with institution types (at least 100 per language). Before, each language had only six founder and six laboratory names.
- The founder name now has its own “Suggest another name” button; like the laboratory one, each press fills in a new given name and surname. Both buttons were also added to the Metin wizard.

</details>

## v1.50.2 · Araştırma kaynakları

2026-12-21 03:54:03+03:00

- 18 proje dosyasına bağlantı eklendi. Özgün belgeye ulaşılamayan on dosyada ilgili okumalar ayrıca işaretlendi.
- Arşivdeki ek kaynaklar doğrudan açılabiliyor. Göttingen rüzgâr tünelinin NASA künyesi düzeltildi.

<details>
<summary>English · Research sources</summary>

- Added links to 18 project files. Ten files mark related reading where the original was unavailable.
- Supplementary links open from the archive. Corrected the NASA citation for the Göttingen wind tunnel.

</details>

## v1.50.1 · Literatürde araştırma dizini

2026-12-21 03:52:14+03:00

- Grafik Literatür ekranında Araştırma dizini düğmesi artık yalnız Dönem görünümünde değil; Konular, Dergiler ve Dönem görünümlerinin hepsinde üst şeritte duruyor (Metin modundaki gibi).

<details>
<summary>English · Research index in Literature</summary>

- In the graphic Literature screen, the Research index button now sits in the top strip of the Topics, Journals and Era views alike, not only in Era, matching text mode.

</details>

## v1.50.0 · Araştırma grupları ve sınırlı yetki

2026-12-21 03:52:00+03:00

- İsteğe bağlı araştırma grupları (en fazla 2 grup) ve sınırlı yetki devri eklendi: grup başına yalnız öner / izin verilenleri uygula geçişi, beş ayrı yetki anahtarı (konu, personel, harcama, gönderim, cihaz), tek hesapta birleşik bütçe/rezerv/tek cihaz alım denetimi, kilitli proje ve cihaz koruması, acil yetki geri alma ve açılış/kapanış önizlemeleri.
- Kurumsal kariyer aşamaları (Kurucu, Laboratuvar, Araştırma grubu, Enstitü, Uluslararası merkez) ve ortak cihaz rezervasyon sırası (talep haftası ve kalıcı grup kimliği önceliği, uzun bekleme uyarısı) eklendi.

<details>
<summary>English · Research groups and limited delegation</summary>

- Added optional research groups (up to 2 groups) and limited delegation: per-group advisory-only / execute-permitted mode, five independent permission toggles (topic, staff, spend, submit, device), unified pre-spend budget/reserve/single-device-authorization checks, locked project/device protection, emergency permission revocation, and open/close previews.
- Added descriptive institutional milestones (Founder, Laboratory, Research group, Institute, International center) and a deterministic shared-device reservation queue (ordered by request week then immutable group ID, with long-wait indicators).

</details>

## v1.49.0 · Boyanmış laboratuvar

2026-12-21 03:47:51+03:00

- Grafik moddaki laboratuvar dört dönemde de (1900, 1955, 2020, 2041) elle boyanmış görünümlü diorama oldu: dokulu duvar ve zemin, pencerelerden ışık, dönem eşyaları. 1990–2029 için ayrı 2020 laboratuvarı ve telefonda her döneme ayrı görsel eklendi.
- Kurgusal araştırmacılar yüzü, dönem kıyafeti ve yaşa göre ağaran saçıyla yeniden çizildi; portreler, bölüm arka planları ve bina kesitleri güncellendi. Gerçek bilim insanları arşiv kartında kalır.
- Laboratuvardaki cihaz ve kişi işaretleri nesnelerin üzerine oturur. Canlı 3D katmanı aynı görünümü kullanır ve telefonlar için hafifletildi.
- Tabletlerde üst çubuk tek satıra sığar, dik iPad'de laboratuvar tam genişlikte üstte gösterilir, dokunma alanları büyütüldü.

<details>
<summary>English · Painted laboratory</summary>

- The Graphic-mode lab is now a painted-look diorama in all four eras (1900, 1955, 2020, 2041), with textured walls and floors, window light and period props. Added a separate 2020 lab for 1990–2029 and per-era phone images.
- Fictional researchers were redrawn with faces, period clothing and hair that greys with age; portraits, section backdrops and building cutaways were updated. Historical scientists keep archive cards.
- Lab pins sit on their objects. The live 3D layer uses the same look and was lightened for phones.
- On tablets the top bar fits one line, portrait iPads show the lab full width on top, and touch targets are larger.

</details>

## v1.48.0 · 710 yeni araştırma projesi

2026-12-21 03:43:35+03:00

- 12 dalda 710 yeni araştırma sorusu, 204 öncül bağlantısı ve 17 ek kanıt bağlantısı eklendi. 1900–2026 arşivindeki 1.620 araştırmanın her biri bir kariyer konusuna bağlandı.
- 15 yeni cihaz ve tesis modeli eklendi. Proje ekranı gerekli donanımı, uygun alternatifleri ve ortak tesis ücretlerini gösteriyor. Önceki konu numaraları korundu.
- Rakipler uzman işe alarak yeni alanlara açılabiliyor. Otomatik yönetici gereksiz alımları erteliyor ve nakit sıkışıklığında devam eden işler ile taslakları koruyarak ihtiyaç fazlası cihazları satabiliyor.
- Otomatik yönetici sunum hedefi döneminde, alanı eşleşen ve veri toplamış bir ekip üyesini konferansa gönderir.

<details>
<summary>English · 710 new research projects</summary>

- Added 710 research questions across 12 fields, 204 prerequisite links and 17 supporting links. Each of the 1,620 archive records from 1900–2026 now maps to a career topic.
- Added 15 instruments and facilities. The project screen shows required equipment, alternatives and shared access fees. Earlier topic numbers are preserved.
- Rivals can recruit specialists to enter new fields. Automatic management defers unnecessary purchases and may sell surplus instruments under cash pressure while protecting ongoing projects and drafts.
- During the presentation challenge, automatic management seeks a conference matching an active project with data and sends a team member.

</details>

## v1.47.1 · 3D bina kadrajı

2026-12-21 03:43:12+03:00

- Grafik modunda 3D bina artık bütünüyle görünüyor. Kamera binanın boyutuna göre uzaklaşıyor ve yedek resimdeki gibi sağ önden, yukarıdan bakıyor; kanatlar eklenince de bina kadraja sığıyor. Önceden kamera ön cepheye çok yakındı. Kurum sayfasında ve Kurum günlüğünde aşama etiketi yeniden görünüyor; 3D sahnenin altında kalıyordu. Kurum sayfasındaki sahne en fazla ekran yüksekliğinin %68'i kadar yer kaplıyor.
- Grafik menüsü testi, v1.42.0'da Kariyer altına eklenen Yıllık rapor bağlantısını sayıyor.

<details>
<summary>English · 3D building framing</summary>

- In Grafik mode the 3D building is now shown whole. The camera backs off to the building's size and looks from the front right and above, like the fallback picture; the building still fits once wings are added. Before, the camera sat too close to the front. On the institute page and in the institute journal the stage label is visible again; it was hidden under the 3D scene. On the institute page the scene takes at most 68% of the screen height.
- The Grafik menu test counts the annual report link added under Career in v1.42.0.

</details>

## v1.47.0 · Bilimsel yazışmalar ve öneri modu

2026-12-21 03:33:00+03:00

- Çelişkili yayımlanmış bulgular için tek yazışma sistemi eklendi: aynı konuda bağımsız bir kurum farklı sonuç bildirdiğinde iki çalışma, kanıt durumu ve son günün sonuna kadar geçerli yanıt penceresi tek kartta görünür; mevcut veriyi paylaş, ortak çalışma öner, kendi ekibinle yeniden incele veya şimdilik yanıt verme seçenekleri canlı cihaz ve bütçe koşullarına göre denetlenir, yeni bağımsız veri gelince sonuç kaydı güncellenir.
- Kurum yönetimine yalnız öneri (advisory-only) grup politikası eklendi: bir sorumlu ve Bağımsız doğrulama ya da Hızlı yayın politikası seçildiğinde gerçek dergi koşulları, hata grupları ve 12 haftalık gider payı üzerinden neden seçildiği, elenen seçenekler ve tahmini süre/maliyet dünya durumunu değiştirmeden gösterilir.

<details>
<summary>English · Scientific correspondence and advisory mode</summary>

- Added single-correspondence scientific decisions for conflicting published findings: when an independent institute reports a different result on the same question, both studies, evidence and an inclusive response deadline appear on one card; share data, propose joint study, re-examine or defer options are validated against live device and cash state, and outcomes update as new independent data arrives.
- Added an advisory-only group policy panel to institute management: selecting a lead and either Independent verification or Fast publication explains the recommended action, ruled-out alternatives, and estimated time/cost using real journal criteria and the 12-week reserve without mutating world state.

</details>

## v1.46.1 · Süren deneye tek tıkla geçiş

2026-12-21 03:27:33+03:00

- Araştırma merkezinde Deney masasındaki kartın herhangi bir yerine tıklayınca deney sayfası açılır. Kartın altındaki Deneyi aç düğmesi ve üzerine gelince kalkan kart bunun tıklanabilir olduğunu gösterir. Hakem rafındaki makaleler de aynı şekilde açılır.

<details>
<summary>English · One-click access to running experiments</summary>

- In the research centre, clicking anywhere on a Lab bench card opens that experiment. An Open experiment button at the bottom of the card and a lift on hover show that it is clickable. Papers on the referee shelf open the same way.

</details>

## v1.46.0 · Bildirim sayaçları

2026-12-21 03:21:01+03:00

- Grafik arayüzde alt sekmeler (ör. Fon çağrıları, Teklifler) bekleyen bildirim sayısını gösterir. Sayaç, o sekme açılana kadar kalır; yeniden yüklemede de korunur.
- 20'den fazla okunmamış bildirim birikince Menü, kenar menüsü ve Gelen kutusu tek tıkla Tümünü okundu say seçeneği sunar.

<details>
<summary>English · Notification counters</summary>

- In the graphic interface, sub-tabs such as Funding calls and Proposals show how many updates are waiting. The counter stays until that tab is opened and survives a reload.
- When more than 20 unread updates pile up, the Menu, the side menu and the Inbox offer a one-click Mark all read button.

</details>

## v1.45.0 · Bilimsel soy ağacı ve rakip geçmişi

2026-12-21 03:18:00+03:00

- Araştırma Kurulundaki lisansüstü eğitim kayıtlarına değişmeyen öğrenci kimliği (#S1, #S2…), eğitim başlangıç haftası ve fiilî yerleştirme tarihi eklendi; beklenen bitiş tarihi ile fiilî yerleştirme ayrıldı, danışmanlık ilişkileri kalıcı bilim insanı kimliğine bağlandı ve danışmanın mevcut onda birlik proje yükü görünür kılındı.
- Rakip kurumlar ekranına görünür yayın ve erişim geçmişi (ön bildirim, yayın ve kuruma ulaşım tarihleri), zaman içindeki alan dağılımı ve görünür temaslar eklendi; makalenize doğrudan atıf yapan çalışmalar ile yayınınızdan sonra aynı konuda çıkan atıfsız çalışmalar açıkça ayrıldı.

<details>
<summary>English · Scientific genealogy and rival history</summary>

- Added immutable student identifiers (#S1, #S2…), start week and actual placement week to graduate school records in the Research Council; separated expected completion from actual placement, bound mentorship strictly to immutable scientist IDs, and surfaced the adviser's existing one-tenth project load.
- Added observable publication and arrival history (notice, publication and arrival dates), field focus over time, and visible ties to the Rival Institutes screen; strictly separated direct citations of your papers from uncited later papers on the same question.

</details>

## v1.44.1 · Kurum günlüğünde bina görseli

2026-12-21 03:14:46+03:00

- Grafik modunda Kurum günlüğü penceresindeki bina görseli artık pencereye sığıyor. v1.40.0'dan beri görsel 700 piksel genişlikte kalıp sağdan taşıyordu, 3D sahne yüklenince de aynı bina altında ikinci kez çiziliyordu. Şimdi yalnız tek bir sahne görünüyor.

<details>
<summary>English · Building picture in the institute journal</summary>

- In Grafik mode the building picture in the institute journal now fits the window. Since v1.40.0 it stayed 700 pixels wide and ran off the right edge, and once the 3D scene loaded the same building was drawn a second time below it. Now only one scene appears.

</details>

## v1.44.0 · Araştırma dizini

2026-12-21 03:09:57+03:00

- Araştırma ve Literatür ekranlarında 1.764 tarihsel kaydı, 1.286 bağlam kaydını, 132 kurgu senaryosunu, 24 fizik ekini ve 4.701 kaynak künyesini arayın. Dizin, kariyere bağlı 910 konuyu diğer kayıtlardan ayırır.
- Arşiv denetimi dosya özetlerini, kaynakları ve oyun bağlantılarını denetler. Yerel inceleme ekranı 710 adayın tarih ve ön koşul bilgilerini gösterir.

<details>
<summary>English · Research index</summary>

- Search 1,764 historical entries, 1,286 context entries, 132 fictional scenarios, 24 physics supplements and 4,701 references from Research and Literature. The index distinguishes 910 career topics from other entries.
- Archive checks reconcile file hashes, sources and game links. A local review page shows dates and prerequisites for 710 candidates.

</details>

## v1.43.0 · Sıradaki adım

2026-12-21 03:07:53+03:00

- Üst çubukta, Haftayı bitir’in yanında her zaman görünen bir Sıradaki adım düğmesi var (Metin, Grafik ve telefon). Kariyeri sessizce durduran şeyi gösteriyor: veri hedefi tutan proje için Makale gönder, duraklatılmış proje için Projeyi sürdür, boşta araştırmacı ve başlatılabilir konu varsa Yeni araştırma başlat.
- Yapılacak bir şey yoksa aynı düğme tek tıkla ileri sarar: makale hazır olana, sonraki ölçüme, hakem kararına ya da sonraki olaya kadar. Önemli bir olayda ya da en geç 52 hafta sonra durur; artık hafta hafta tıklamak gerekmiyor.
- Grafik üst çubuğu 1301–1500 px genişlikte sığsın diye Hafta özeti yalnız simgesiyle, 1301–1400 px’te logo gizli gösteriliyor.

<details>
<summary>English · Next step</summary>

- The top bar now always shows a Next step button beside End week (Text, Graphic and phone). It points at what silently stalls a career: Submit a paper when a project meets its data target, Resume the project when one is paused, Start new research when a researcher is free and a topic can be started.
- When there is nothing to do, the same button fast-forwards in one click: until the paper is ready, the next reading, the review decision or the next event. It stops on important events or after 52 weeks, so there is no need to click week by week.
- To fit the Graphic top bar at 1301–1500 px, Weekly summary shows only its icon, and the logo is hidden at 1301–1400 px.

</details>

## v1.42.0 · Kanıt geçmişi ve yıllık rapor

2026-12-21 03:02:00+03:00

- Yayın künyesine (Grafik ve Metin) Kanıt ve itibar geçmişi eklendi: yayın anındaki ölçüm sayısı, hata grupları, dergi kararı ve kanıt düzeyi sonradan gelen bağımsız doğrulamalardan, çelişkili tekrarlardan ve atıflardan tarih sırasıyla ayrılıyor; ortak veri yeniden kullanımı bağımsız doğrulama sayılmıyor ve itibar hareketleri kural bazında gösteriliyor.
- Yıllık bilim raporu (/reports) eklendi: seçilen takvim yılı için üst özet, önceki yıl karşılaştırması, yeni bulgular ve önceki yıl yayınlarına o yıl gelen bağımsız doğrulamalar, insanlar ve kurumlar özeti, gerçekleşen defter kalemleriyle tam uzlaştırılmış finans tablosu ve yalnız güncel aktif yıl için öncelikli sonraki karar bağlantıları sunuluyor.
- Yayın bağlantıları artık ortak yayın kimliğiyle (#/literature?paper=a/q) doğrudan ilgili yayın künyesini açıyor.

<details>
<summary>English · Evidence history and annual report</summary>

- Added Evidence and reputation history to publication records (Graphic and Text): publication-day measurements, error groups, journal decision and evidence level are separated chronologically from subsequent independent verifications, conflicting repeats and citations; reused data is not counted as independent verification and reputation changes are broken down by rule.
- Added the Annual Science Report (/reports): provides a year selector, top summary, previous-year comparison, new findings and independent verifications arriving for prior-year papers without recounting publications, people and institutes activity, a ledger-reconciled financial table, and prioritized next-decision links for the active year only.
- Publication links now open the exact paper record directly via its shared identifier (#/literature?paper=a/q).

</details>

## v1.41.4 · Grafik arayüz düzenlemeleri

2026-12-21 02:53:27+03:00

- Alt menüde aynı anda tek bölüm seçili görünür (örneğin Kariyer sayfasında Bilim dünyası artık seçili görünmez). Telefonda etiketler bölünmez; yalnız seçili bölümün etiketi yazılır.
- Gelen kutusu, araştırma, finans, personel, literatür ve yeni araştırma panoları ahşap yerine v4 koyu cam yüzeye geçti; bütün ekranlarda kenar boşlukları eşitlendi.
- Sol özet kartı okunur hale geldi, kaydırırken sabit kalır. Dünya haritası ve Gelecek odası 3D görselle gösterilir. Kurgusal personel portreleri 3D büst oldu; gerçek bilim insanları arşiv kartında kalır.
- Mobilde Kariyer ve Yayınlar sayfalarındaki yana taşma giderildi.

<details>
<summary>English · Graphic interface polish</summary>

- The dock now marks exactly one section. On phones labels no longer break; only the current section shows its label.
- Inbox, research, finance, staff, literature and new-research boards moved from wood to the v4 dark glass surface, with equal page margins.
- The context rail is readable and sticky. World map and future room use 3D renders. Fictional staff portraits are 3D busts; historical scientists keep archive cards.
- Fixed horizontal overflow on Career and Publications on phones.

</details>

## v1.41.3 · Kayıt uyarlama notu

2026-12-21 02:47:57+03:00

- Eski bir kariyer kaydı açılırken yeni kurallarda geçersiz kalan komutlar atlandıysa, oyunun üstünde kaç komutun atlandığını söyleyen kapatılabilir bir not görünür.

<details>
<summary>English · Save adaptation notice</summary>

- When loading an old career save skips commands that newer rules no longer allow, a dismissible notice at the top of the game says how many were skipped.

</details>

## v1.41.2 · Yanıp sönen öğretici hedefleri

2026-12-21 02:42:41+03:00

- Öğreticide tıklanacak öğe artık yanıp sönüyor. Grafik modunda hedefin çevresindeki halkadan altın bir dalga yayılıyor ve açıklama balonu hedefe doğru kıpırdıyor. Metin modunda hedefin çerçevesi nabız gibi büyüyüp küçülüyor. Yalnız okunacak alanlar, örneğin deney defteri, yanıp sönmüyor. Hareketi azalt ayarı açıksa vurgu sabit kalıyor.
- Grafik öğreticisinin ilk adımında alt menüdeki Araştırma düğmesi hiç vurgulanmıyordu; yalnız bir balon onu gösteriyordu. Üst çubukta ve alt menüdeki hedefler artık kendi çerçeveleriyle yanıp sönüyor.

<details>
<summary>English · Pulsing tutorial targets</summary>

- The item to click in the tutorial now pulses. In Grafik mode a gold wave spreads from the ring around the target and the callout nudges toward it. In Metin mode the target's outline swells and shrinks. Areas that are only to be read, such as the lab notebook, do not pulse. With reduced motion turned on the highlight stays still.
- In the first step of the Grafik tutorial the Research button in the bottom menu had no highlight; only a callout pointed at it. Targets in the top bar and the bottom menu now pulse with their own outline.

</details>

## v1.41.1 · Başlatılmış konu rehberi

2026-12-21 02:33:30+03:00

- Yeni araştırma ekranı, projesi zaten olan bir konuda artık yanıltıcı cihaz ve yöntem engelleri göstermiyor. Yerine projenin durumu (ör. 1/3 sonuç), doğrudan proje bağlantısı, veri hedefi tutunca makale gönderme çağrısı ve proje sürerken yapılabilecekler (araştırmacı işe alma, cihaz, fon) çıkıyor.
- Başlatılabilecek başka konu yoksa ekran bunu açıkça söylüyor ve sıradaki konuları en geç açılacakları yılla listeliyor. Konu listesinde başlatılabilir konular önce, başlatılmışlar ayrı grupta.

<details>
<summary>English · Started topic guide</summary>

- The New research screen no longer shows misleading device and method blockers for a topic that already has a project. Instead it shows the project’s state (e.g. 1/3 results), a direct project link, a submit prompt once the data target is met, and what to do while it runs (hire, devices, funds).
- When no other topic can be started, the screen says so and lists the next topics with the latest year they open. The topic list shows startable topics first and started ones in their own group.

</details>

## v1.41.0 · Dört aşamalı kurum büyümesi

2026-12-21 02:32:00+03:00

- Bina büyümesi dört aşamaya genişletildi: Kiralık oda (4×4), Laboratuvar katı (5×5), Bina ve kanatlar (6×6) ve Enstitü (7×7). Enstitü aşaması itibar, yayın ve nakit koşullarını arar, 12 haftalık inşaatla açılır, +9 ekip verimi ve tek dallı kariyerlerde +1 ekip sınırı kazandırır.
- Grafik modundaki Bina kesiti ve büyüme paneli canlı oyun durumuna bağlandı: etkileşimli oda hücreleri ilgili ekranlara yönlendirir, inşaat hafta kutuları gerçek inşaat süresini izler, koşul rozetleri ve genişletme düğmesi doğrudan oyun komutunu çalıştırır. Metin modunda da aynı dört aşamalı büyüme yolu ve gözlemevi kubbesi eklendi.
- Ana menü cephesi, Laboratuvar üst şeridi, Bina kesiti ve Kurum puanı aynı bina seviyesini ve oyun dönemini okur.

<details>
<summary>English · Four-stage institute growth</summary>

- Institute building growth now spans four stages: Rented room (4×4), Laboratory floor (5×5), Building and wings (6×6) and Institute (7×7). The Institute stage requires reputation, publications and cash, takes 12 weeks to build, and grants +9 team productivity plus +1 team limit in single-field careers.
- The Graphic mode cutaway and growth panel is now wired to live game state: interactive room cells navigate to their screens, week boxes track real construction duration, and condition chips with the expansion button trigger the engine command directly. Text mode shows the same four-stage growth path and an observatory dome at stage 4.
- The main menu facade, Laboratory HUD, Building cutaway and Institute score all read the same building stage and game era.

</details>

## v1.40.3 · Kolay başlangıç

2026-12-21 02:22:12+03:00

- Yeni başlayan bir kariyer artık daha kolay ilerliyor. v1.32 ile eklenen 1900–1914 konuları aynı dönemin özgün konuları kadar kısa sürüyor (ortalama çaba 4,85 yerine 1,73). Sonraki dönemlerin konuları değişmedi.
- Kuruluş alanlarının 497 yeni konusu artık yalnız raporun açıkça adını verdiği önkoşula bağlı. Önceki sürümlerde her konu alanının bir önceki konusuna bağlanıyordu; bu yüzden tekliflerin yarısından fazlası “eksik temel” uyarısıyla üç çeyrek hızda başlıyordu. Bu oran %54’ten %3’e indi ve konular yılı gelince açılıyor. Fizikte oyunun başında iki yerine dört teklif var.
- Kurallar değişince bir kariyer kaydı artık açılmaz hale gelmiyor. Yeni kurallarda geçersiz kalan eski bir komut atlanıyor ve kariyer en yakın geçerli durumdan sürüyor. v1.38.1 ve v1.38.2 kurallarıyla oynanan 40 deneme kariyerinin hepsi açıldı; 35.000’i aşkın komuttan 75’i atlandı.

<details>
<summary>English · Easier start</summary>

- A new career now moves along more easily. The 1900–1914 topics added in v1.32 take as long as the original topics of the period (average effort 1.73 instead of 4.85). Topics of later periods are unchanged.
- The 497 new topics of the founding fields now depend only on a prerequisite their report names. Earlier each topic depended on the previous topic of its field, so more than half of the proposals started at three-quarter speed with a missing-foundation warning. That share fell from 54% to 3% and topics open in their year. Physics now starts with four proposals instead of two.
- A career save no longer stops loading when the rules change. An old command the current rules reject is skipped and the career continues from the nearest valid state. All 40 test careers played under the v1.38.1 and v1.38.2 rules loaded; 75 of more than 35,000 commands were skipped.

</details>

## v1.40.2 · Güncel testler

2026-12-21 02:15:19+03:00

- Uzun süredir başarısız olan iki uçtan uca test güncellendi. Araştırma planlama testi, sıradaki sonucun süresini hem oyun rehberinde hem proje sayfasında ayrı ayrı denetliyor; tek disiplin testi, hafta özetinin v1.29.0'dan beri gösterdiği birikmiş emek satırını bekliyor. Oyunun davranışı değişmedi.

<details>
<summary>English · Up-to-date tests</summary>

- Two end-to-end tests that had been failing for a while were updated. The research planning test now checks the time to the next result separately in the game guide and on the project page; the single-discipline test expects the accumulated-effort line the week summary has shown since v1.29.0. Game behaviour is unchanged.

</details>

## v1.40.1 · Etkileşimli 3D kamera

2026-12-21 02:12:15+03:00

- Canlı 3D diorama sahnelerine fare ve dokunmatik OrbitControls desteği (sürükleyerek döndürme, tekerlekle yakınlaştırma, sağ tıkla kaydırma) ile Döndür ve Sıfırla düğmeleri eklendi.
- Canlı 3D katmanı artık Laboratuvar dışında Dış cephe ve Bina kesiti görünümlerinde de etkinleştirildi; WebGL olmayan veya yavaş cihazlarda otomatik olarak ön-renderlı görsele döner.

<details>
<summary>English · Interactive 3D camera</summary>

- Added mouse and touch OrbitControls support (drag to rotate, scroll to zoom, right-drag to pan) along with Auto-rotate and Reset buttons to the live 3D diorama scenes.
- The live 3D layer is now enabled on the Facade and Building cutaway views in addition to the Laboratory screen, keeping automatic fallback to pre-rendered images on non-WebGL or low-end devices.

</details>

## v1.40.0 · Diorama 3D Grafik modu

2026-12-21 02:02:45+03:00

- Grafik modu piksel görünümünden 3D diorama ve cam arayüz katmanına geçirildi. 59 önceden render edilmiş görsel (dönem ve bölüm arka planları, cihaz ve personel görselleri, bina dış cepheleri ve kesitleri) çevrimdışı önbellekle birlikte eklendi. Metin modu değişmedi.
- Laboratuvar ana ekranı artık dönemine uygun 3D diorama sahnesini, etkileşimli cihaz ve personel pinlerini, alt seçim tepsisini ve çevresel etki alanı göstergesini sunuyor. WebGL destekleyen cihazlarda isteğe bağlı canlı Three.js katmanı çalışıyor, desteklemeyen veya yavaş cihazlarda otomatik olarak ön-renderlı görsele dönüyor.
- Bina ekranında Grafik modunda dört aşamalı büyüme yolu ve bina kesiti görünümü eklendi; inşaat ilerlemesi hafta kutularıyla gösteriliyor. Market, envanter, öğretici, proje ve yeni kariyer ekranlarındaki cihaz/personel görselleri 3D renderlara geçirildi; tarihsel bilim insanları arşiv monogram kartlarında kaldı.

<details>
<summary>English · Diorama 3D Graphic mode</summary>

- The Graphic mode moved from pixel art to a 3D diorama and glass UI layer. 59 pre-rendered assets (era and section backdrops, device and staff visuals, building facades and cutaways) were added with offline caching. Text mode is unchanged.
- The laboratory home screen now displays the era-matched 3D diorama scene, interactive device and staff pins, a bottom selection tray, and the active environmental zone legend. WebGL-capable devices load a progressive live Three.js layer with automatic fallback to the pre-rendered image.
- In Graphic mode, the building screen now shows the four-stage growth path and cutaway diagram, with construction progress shown as week boxes. Device and fictional staff visuals in market, inventory, tutorial, project and new career screens now use 3D renders; historical scientists remain archive monogram cards.

</details>

## v1.39.0 · Gelecek dönem haberleri

2026-12-21 02:01:29+03:00

- Ayarlar’a “Gelecek dönem haberlerini göster” seçeneği eklendi. Açıkken Grafik arayüzde Literatür · Dönem ve tarih görünümü henüz yaşanmamış kurgu haberlerin başlıklarını yazar; bu haberler kesik altın çerçeveyle ayrılır ve tıklanınca “Gelecek haberi” kartında açılır. Başlıklar şeride sığmazsa yalnız alt şerit kayar, sayfa kaymaz. Seçenek varsayılan olarak kapalıdır.
- Telefonda dikey zaman çizgisi de seçenek açıkken gelecek haberleri bugün çizgisinin altında başlıklarıyla listeler.

<details>
<summary>English · Upcoming period news</summary>

- Settings gain “Show upcoming period news”. When on, the Graphic interface’s Literature · Era and history view writes out the titles of fictional news that has not happened yet; these items have a dashed gold edge and open in an “Upcoming news” card. If the titles do not fit, only the lower lane scrolls, not the page. The option is off by default.
- On phones, the vertical timeline also lists upcoming news with their titles below the today line when the option is on.

</details>

## v1.38.2 · Önkoşulu hazır konular

2026-12-21 01:49:10+03:00

- Rakip kurumlar ve kariyeri devredilen kurum artık önkoşulu henüz yayımlanmamış konuları ancak başka seçenek azsa seçiyor. v1.32–v1.36 ile eklenen 497 konunun çoğu aynı alanın önceki konusuna bağlı olduğundan bu konular üç çeyrek hızla ilerliyor, projeler uzuyor ve kurumlar erken batıyordu. 2026’ya kadar oynatılan kariyerlerde önkoşulu eksik başlangıçlar %57’den %16’ya indi, kurumların ortalama dayanma yılı 1924’ten 1942’ye çıktı.
- Denge denetimi artık yalnız ilk yılı değil, dört yapay zekâ kurumuyla 2026’ya kadar oynatılan on iki kariyeri de ölçüyor. Önkoşulu eksik başlangıç payı %25’i aşarsa ya da kurumlar ortalama 1930’dan önce batarsa denetim başarısız olur.

<details>
<summary>English · Topics with a ready foundation</summary>

- Rival institutes and delegated careers now choose topics whose prerequisite is still unpublished only when few other options remain. Most of the 497 topics added in v1.32–v1.36 depend on the previous topic of their field, so these projects ran at three-quarter speed, took longer and drove institutes into early bankruptcy. In careers played to 2026, starts without a foundation fell from 57% to 16% and the average year institutes last rose from 1924 to 1942.
- The balance check now measures not only the first year but also twelve careers played to 2026 with four AI institutes. It fails if more than 25% of starts lack a foundation or institutes fail on average before 1930.

</details>

## v1.38.1 · Eski kariyer kayıtları

2026-12-21 01:46:00+03:00

- v1.35.0 ve öncesinde kaydedilen kariyerler yeniden açılıyor. Kuruluş alanı konuları eklendikçe kayıt imzası değiştiği için oyun bu kayıtları "Kayıt bu sürümle açılamadı" uyarısıyla reddediyordu. Konular yalnız listenin sonuna eklendiğinden eski kayıtlar aynı konu numaralarıyla yeniden oynatılır ve bir sonraki kayıtta güncel imzayı alır. Bundan sonraki konu eklemeleri de kayıtları bozmayacak.

<details>
<summary>English · Earlier career saves</summary>

- Careers saved in v1.35.0 and earlier open again. Each batch of founding-field topics changed the save signature, so the game rejected these saves with "Save incompatible". Topics are only appended to the list, so earlier saves replay with the same topic numbers and take the current signature on the next save. Future topic additions will not break saves either.

</details>

## v1.38.0 · İkinci el cihazlar

2026-12-21 01:32:22+03:00

- Cihaz pazarında artık ikinci el cihazlar da satılıyor. Her mevsim en çok iki ilan çıkar; cihazın durumu 45 ile 85 arasında, fiyatı yeni fiyatın altında ama aynı cihazı hemen geri satınca alınandan her zaman yüksektir. İkinci el cihaz hemen kurulur, garantisi yoktur ve durumuna göre aşınır. Teklifler Metin ve Grafik pazarında, telefondaki alım sayfasında da görünür.
- Grafik pazarın Karşılaştır sekmesine Katalogdan ekle ile en çok iki katalog cihazı eklenebiliyor; her satırın en iyi değeri tüm sütunlar arasında yıldızlanır.
- Açık araştırmalarla uyum listesi her cihaz için neden uyduğunu ya da uymadığını söylüyor, örneğin hangi ölçüm türünü yaptığını ve konunun ne istediğini.
- Grafik arayüzde tek sayfalı bölümler de sekme satırını ve konum yolunu gösteriyor; cihaz pazarı, atölye, cihaz envanteri ve bina tek satırı paylaşıyor.
- Proje sayfası bağlantıyla doğrudan bir sekmede açılabiliyor (örneğin #/research/1?tab=publish). Hafta özetindeki Yayımla ve Deftere git bağlantıları bunu kullanıyor.

<details>
<summary>English · Second-hand devices</summary>

- The device market now also sells second-hand devices. At most two listings appear each season; their condition is between 45 and 85, and their price is below the new price but always above what selling the same device straight back would fetch. A second-hand device is installed at once, has no warranty and wears from its condition. Offers appear in the Text and Graphic markets, including the phone purchase page.
- In the graphical market's Compare tab, Add from catalogue adds up to two catalogue devices; the best value in each row is starred across all columns.
- The fit with open research list now says why each device fits or not, for example which kind of measurement it makes and what the topic needs.
- In the graphical interface single-page sections also show the tab row and breadcrumb; the device market, workshop, device inventory and building share one row.
- A link can open the project page directly on a tab (for example #/research/1?tab=publish). The week summary's Publish and Go to notebook links use it.

</details>

## v1.37.1 · Bilimsel kariyer ve kurum planı

2026-12-21 01:13:00+03:00

- PLANNING.md’ye kanıt ve itibar, yetki devri, kurumun büyümesi, bilimsel soy ağacı, rakipler, bilimsel kararlar ve yıllık raporlar için gerekçeler, uygulama sırası ve kabul deneyleri eklendi. Oynanış değişmedi.

<details>
<summary>English · Scientific career and institute roadmap</summary>

- PLANNING.md now covers the rationale, implementation order and acceptance tests for evidence and reputation, delegation, institute growth, academic genealogy, rivals, scientific decisions and annual reports. Gameplay is unchanged.

</details>

## v1.37.0 · Literatür panosu

2026-12-21 01:12:22+03:00

- Grafik arayüzde Literatür sayfası uzun açılır listeler yerine üç görünüme ayrıldı: Konu panosu, Dergi rehberi, Dönem ve tarih. Sağ üstteki seçiciyle geçilir; sayfa kaymaz, yalnız paneller kayar. Soldaki Yayınlar paneli bu sayfadan kalktı.
- Konu panosunda takip ettiğin her konu bir dosya kartıdır: öncelik kimde, Sen ve Dünya şeritlerinde bilinen yayınlar, iki tarafın son yayını ve durumu tek cümleyle anlatan bir okuma. Öncelik, kuruma ulaşmış en erken yayına göre gösterilir; rakip yayınlar ancak kuruma ulaşınca görünür.
- Kuruma ulaşan yayınlar dergi kapaklı kartlarla listelenir ve Tümü, Benimkiler, Rakipler, Doğrulanamayan ve En çok atıf süzgeçleriyle daralır. Seçilen yayının künyesi bir dergi sayfası gibi açılır: soru, sonuç, yazarlar, hakem süresi, atıf, hata grubu, kaynak, bu konudaki öbür yayınlar, bağlı dönem haberi ve atıf dizini.
- Dergi rehberi üç dergiyi kapak olarak gösterir: hakem süresi, itibar, yayın ödülü, istenen kanıt ve son sayıdan yayınlar. Altındaki tablo süren her projenin her dergiye hazır olup olmadığını, Yayımla sekmesinin kurallarıyla hesaplar.
- Dönem ve tarih görünümü 1893–1914 arasını bir zaman çizgisinde gösterir: üstte kaynaklı gerçek bilim tarihi, altta kurgusal dönem haberleri. Henüz yaşanmamış haberler yalnız yıl ve soru işaretiyle görünür. Seçilen haberin etki puanları ve senin konunla bağı yanında, 61 ek kaynak bağlantısı bir çekmecede açılır.

<details>
<summary>English · Literature board</summary>

- In the graphical interface the Literature page replaces its long expanders with three views: Topic board, Journal guide, Era and history. Switch with the control at the top right; the page itself no longer scrolls, only its panels do. The left Publications panel is gone from this page.
- On the Topic board each followed topic is a dossier card: who holds priority, the known papers on You and World lanes, the latest paper on each side and a one-line reading of the situation. Priority shows the earliest paper that has reached the institute; rival papers appear only once they arrive.
- Papers that reached the institute are listed as cards with journal covers and can be narrowed to All, Mine, Rivals, Not replicated or Most cited. The selected paper opens as a journal page: question, result, authors, review time, citations, error groups, references, other papers on the question, linked period news and the citation index.
- The Journal guide shows the three journals as covers: review time, reputation, publication reward, expected evidence and the latest papers. The table below shows whether each active project is ready for each journal, using the Publish tab's rules.
- The Era and history view puts 1893–1914 on one timeline: sourced real history of science above, fictional period news below. News that has not happened yet shows only its year and a question mark. The selected item shows its impact scores and any link to your topic, and the 61 additional source links open in a drawer.

</details>

## v1.36.0 · Kuruluş alanı konuları (1991–2026)

2026-12-21 01:12:00+03:00

- 1991–2000, 2001–2010, 2011–2020 ve 2021–2026 dönemleri için beş kuruluş alanında toplam 200 yeni araştırma konusu ve araştırma sorusu eklendi (kuruluş alanlarında 1900–2026 arası toplam 601 konu).
- Yeni araştırma raporlarının üretim hattı adımları ve 1900–2026 sonrası kalan 2 yılı aşan açılış boşlukları docs/RESEARCH-PIPELINE.md dosyasında belgelendi.

<details>
<summary>English · Founding-field topics (1991–2026)</summary>

- Added 200 new research topics and questions across the five founding fields for the 1991–2000, 2001–2010, 2011–2020 and 2021–2026 eras (601 total founding-field topics across 1900–2026).
- Documented the production pipeline steps for new research reports and the remaining >2-year unlock gaps across 1900–2026 in docs/RESEARCH-PIPELINE.md.

</details>

## v1.35.0 · Kuruluş alanı konuları (1961–1990)

2026-12-21 01:08:00+03:00

- 1961–1975 ve 1976–1990 dönemleri için beş kuruluş alanında toplam 101 yeni araştırma konusu ve araştırma sorusu eklendi (kaynağı henüz doğrulanmayan BIO-1976-1990-08 dışarıda bırakıldı).

<details>
<summary>English · Founding-field topics (1961–1990)</summary>

- Added 101 new research topics and questions across the five founding fields for the 1961–1975 and 1976–1990 eras (BIO-1976-1990-08 was omitted due to unresolved sources).

</details>

## v1.34.0 · Kuruluş alanı konuları (1930–1960)

2026-12-21 01:05:00+03:00

- 1930–1945 ve 1946–1960 dönemleri için beş kuruluş alanında (fizik, biyoloji, kimya, tıp ve matematik) dönem başına 10 olmak üzere 100 yeni araştırma konusu ve araştırma sorusu eklendi.
- Teklifler ekranına sıralama (önerilen, en yeni/en eski yıl, en düşük maliyet, ada göre) ve 30 veya daha fazla açık teklifte otomatik açılan kompakt liste/kart görünümü eklendi.
- Kullanılmayan araştırma arşivi türlerinin ölçülmüş kapsam tablosu ve entegrasyon önerileri docs/RESEARCH-USAGE.md dosyasında belgelendi.
- Çoklu URL içeren kaynakça kayıtlarında ilk geçerli adresin ayıklanması sağlandı (MAT-1946-1960-12) ve tarih raporu eşitlemesi dönem başına 12'den fazla kayda açıldı.

<details>
<summary>English · Founding-field topics (1930–1960)</summary>

- Added 100 new research topics and questions (10 per period across physics, biology, chemistry, medicine and mathematics) for the 1930–1945 and 1946–1960 eras.
- Added sorting (default, newest/oldest year, lowest cost, title) and a compact list/cards toggle on the Proposals screen, defaulting to list view when 30 or more proposals are open.
- Documented the measured coverage table and integration proposals for unused research archive types in docs/RESEARCH-USAGE.md.
- Extracted the first valid URL from multi-URL bibliography entries (MAT-1946-1960-12) and allowed more than 12 records per period in history report syncing.

</details>

## v1.33.0 · Grafik ekranlar v2

2026-12-21 00:53:29+03:00

- Grafik arayüzde Yeni kariyer artık tam ekran, üç adımlı bir akış: solda piksel oda ve bina sahnesi, sağda adım paneli. Seçilen dalın ilk cihazı odada parlar, laboratuvar adı kapı tabelasında canlı görünür, zorluklar nitel satırlarla karşılaştırılır ve son adımda her seçimi düzenlenebilir kuruluş belgesi gösterilir. Metin ile Grafik arasında geçince girilen değerler korunur.
- Grafik Yeni araştırma ekranı üç sütunlu bir masa oldu: teklif kartı ve araştırma verimi, iş hızı ile saçılım çarpanlarını gösteren yöntem kartları, cihaz kartları ve başlangıç gideri, haftalık gider, ilk ölçüm, veri hedefi ve nakit ömrü değişimini gösteren kontrol paneli.
- Grafik proje sayfası yenilendi: deney defterinde hata çubuklu ve H1/H0 çizgili ölçüm grafiği, altı basamaklı kanıt merdiveni (merdivende inebilen piyon), Yayımla, Güçlendir ve Kararlar sekmeleri, dört kutucuktan açılan proje dosyası çekmecesi ve onaylı Araştırmayı sonlandır. Telefonda Defter, Yayımla, Güçlendir, Kararlar ve Dosya sekmeleri var.
- Grafik cihaz pazarında seçili cihazın ölçüm saçılımı eldeki cihazlarla bir eksende karşılaştırılıyor, karşılaştırma tablosunda her satırın en iyisi yıldızlı, kasa uyarısı ve alım onay penceresi nakit, nakit ömrü, boşta gider ve boş yerleri önce → sonra gösteriyor. Telefonda Katalog, Cihazlarım ve Atölye sayfaları ile tüm alım seçeneklerini sıralayan bir alım sayfası var.
- Grafik Personel ekranında tarihsel bilim insanları her yerde baş harfli arşiv kartıyla görünüyor; görev kartları alan uyumunu ve nakit ömrü değişimini, başvurular Metin'deki tüm oyun değerlerini gösteriyor.
- Öğretici İlk makalem Grafik arayüzde tek bir rehber paneli ve tek hedefi vurgulayan bir ışık kullanıyor: yedi adımlı ilerleme şeridi, adımın düğmesi panelin içinde, üst çubuk ve alt çubuk hiç kapanmıyor. Metin arayüzündeki öğretici değişmedi.
- Grafik arayüzde hafta özeti sayfayı artık aşağı itmiyor: üst çubuktaki Hafta özeti düğmesinin altında açılıyor, nakit ve nakit ömrünü önce → sonra, olayları ilgili yere bağlantılarıyla ve sıradaki beklenen sonucu gösteriyor. ×4 ve ×16 hızda geçen haftalar tek özette, haftalık nakit grafiğiyle birleşiyor. Öğretici açıkken özet kendiliğinden açılmıyor.
- Grafik kabuk tasarıma uyduruldu: üst çubukta renkli nakit ömrü, alt çubukta Masa · Haberler ve altın üst çizgili etkin grup, sayaçlar en çok 9+, sekme satırında konum yolu; telefonda 52 piksellik üst çubuk ve Lab, Masa, Araştırma, Kurum, Menü sekmeleri. Grafik ekranlarda şapkalı harf ve yüzde kullanılmıyor.

<details>
<summary>English · Graphic screens v2</summary>

- In the graphical interface New career is now a full-screen three-step flow: a pixel room and building scene on the left, the step panel on the right. The chosen field's first instrument glows in the room, the lab name appears live on the door plate, difficulties are compared in plain words and the last step shows a founding charter where every choice can be edited. Entered values survive switching between Text and Graphic.
- The graphical New research screen is now a three-column desk: the offer card with research productivity, method cards with their work-rate and scatter multipliers, device cards, and a control panel with setup cost, weekly cost, first result, data target and the change in cash runway.
- The graphical project page was rebuilt: the lab notebook chart with error bars and H1/H0 lines, a six-step evidence staircase whose pawn can step down, the Publish, Strengthen and Decisions tabs, a project file drawer opened from four tiles, and End research with a confirmation. Phones get Notebook, Publish, Strengthen, Decisions and File tabs.
- In the graphical device market the selected device's measurement scatter is placed on an axis next to owned devices, the comparison table stars the best value in each row, and the cash warning and purchase dialog show cash, runway, idle cost and free slots before → after. Phones get Catalogue, My devices and Workshop pages plus a purchase page listing every source.
- On the graphical Staff screen historical scientists appear everywhere as archive cards with their initials; task cards show field fit and the runway change, and applicants show every game value the Text view lists.
- The First paper tutorial uses a single guide panel and one spotlight in the graphical interface: a seven-step progress strip, the step's action inside the panel, and the top bar and dock are never covered. The tutorial in the Text interface is unchanged.
- In the graphical interface the week summary no longer pushes the page down: it opens under the Week summary button in the top bar and shows cash and runway before → after, the events with links to where they happened, and the next expected result. Weeks passed at ×4 and ×16 merge into one summary with a weekly cash chart. While the tutorial runs it does not open by itself.
- The graphical shell now follows the design: a coloured cash runway in the top bar, Desk · News and a gold-topped active group in the dock, counters capped at 9+, and a breadcrumb in the tab row; phones get a 52-pixel top bar and the Lab, Desk, Research, Institute, Menu tabs. Graphical screens use no circumflex letters and no percentages.

</details>

## v1.32.0 · Kuruluş alanı konuları (1900–1929)

2026-12-21 00:47:40+03:00

- Kuruluş alanlarına (PHY, BIO, CHE, MED, MAT) 1900–1914 ve 1915–1929 dönemlerinde araştırma veritabanındaki kullanılmayan 96 kayıt oynanabilir konu olarak eklendi. Konular ve soruları tools/founding.txt ile tools/founding_questions.txt üzerinden üretiliyor; mevcut konuların sıra ve içerikleri değişmeden korundu.
- Kuruluş alanlarının konu dizin dosyaları (packages/content/dossiers.json) yeni konularla yeniden üretildi ve kariyer zaman çizelgesi filtresi eklenen kuruluş konularını tüm kuruluş ve rakip laboratuvarlarda gösterecek şekilde güncellendi.

<details>
<summary>English · Founding-field topics (1900–1929)</summary>

- Added the 96 unused 1900–1914 and 1915–1929 records from the research database as playable topics in the founding fields (PHY, BIO, CHE, MED, MAT). Titles and questions are generated from tools/founding.txt and tools/founding_questions.txt while keeping existing topic indexes and contents unchanged.
- Rebuilt topic dossiers (packages/content/dossiers.json) for the new entries and updated the career timeline filter so the added founding-field topics appear for founding and rival laboratories alike.

</details>

## v1.31.1 · Sade menü

2026-12-20 23:39:12+03:00

- Grafik arayüzde Menü düğmesi artık oyundaki her sayfayı sıralamıyor; yalnız alt çubukta olmayanları gösteriyor. Geniş ekranda sağ altta küçük bir panelde Sistem sayfaları durur. Dar ekranda alt çubuğa sığmayan Para, Bilim dünyası ve Kariyer sayfaları da eklenir.

<details>
<summary>English · Lean menu</summary>

- In the graphical interface the Menu button no longer lists every page in the game, only those the bottom bar lacks. On wide screens a small panel at the bottom right holds the System pages. On narrow screens it also lists the Money, World of science and Career pages that do not fit in the bar.

</details>

## v1.31.0 · Personel kartları

2026-12-20 02:01:13+03:00

- Grafik arayüzde Personel ekranı Kadro, Tarihsel profiller ve Başvurular sekmelerine ayrıldı. Kadroda her araştırmacı portreli bir kartta durur; görevsiz olanın kartında BOŞTA damgası vardır. Bir karta tıklayınca sağda kişinin dosyası açılır. Kartlar ve Tablo düğmesiyle kadroyu tablo olarak da görebilirsin.
- Görev seçme listesinin yerini görev kartları aldı: yeni araştırma başlatma, süren projeye katılma, eğitim, ücretli iş, konferans ve mektup. Her araştırma kartı alan uyumunu yazar; uzmanlık dalındaki teklifler önce gelir.
- Tarihsel profiller arşiv kartı ızgarasında durur. Dala göre süzebilir, ada göre arayabilir ve sıralayabilirsin. Seçtiğin kişinin dosyası maaşı, işe giriş maliyetini ve nakit ömrüne etkisini gösterir.
- Başvurular yan yana kartlarda puan, maaş, ustalık ve giriş maliyetiyle karşılaştırılır. Ayrıntı düğmesi çalışma değerlerini, beş dalın alan deneyimini ve puan dökümünü açar. Telefonda görev seçimi alt pencerede açılır, başvurular kaydırılarak gezilir.

<details>
<summary>English · Staff cards</summary>

- In the graphical interface the Staff screen has Roster, Historical profiles and Applications tabs. Each researcher has a portrait card, and idle ones carry an IDLE stamp. Click a card to open that person's file on the right. Use Cards and Table to switch the roster to a table.
- Task cards replace the task list: start research, join a running project, training, paid work, conferences and letters. Each research card shows the field match, and proposals in the researcher's specialty come first.
- Historical profiles appear as a grid of archive cards. Filter by field, search by name and change the order. The selected file shows salary, signing cost and the effect on cash runway.
- Compare applications side by side by score, salary, skill and signing cost. Details opens work values, field experience and the score breakdown. On phones tasks open in a bottom sheet and you swipe through applications.

</details>

## v1.30.0 · Oyun içinde İlk makalem

2026-12-20 01:52:47+03:00

- İlk makalem artık tam oyun menüsünde çalışıyor. Sarı çerçeve araştırma merkezinden proje kurulumuna, veri toplamadan dergi gönderimine kadar kullanacağın düğmeyi gösteriyor. Diğer işlemler kilitli. Serbest oyuna geçerek istediğin an yönlendirmeyi kapatabilirsin.
- Bütçen uygunsa ilk sonucun ardından başka bir ekipten ortak ölçüm isteyip değerleri ve belirsizlikleri karşılaştırıyorsun. Öğretici, proje ilerlemesine göre hakem kararına ve ilk yayına kadar devam ediyor.

<details>
<summary>English · My first paper in the game</summary>

- My first paper now runs inside the full game. A gold outline marks the active control from the research centre through project setup, data collection and submission. Other actions are locked. Switch to free play to exit at any time.
- If funds allow, request a shared reading after the first result and compare both values and uncertainties. The tutorial follows project progress through review and publication.

</details>

## v1.29.1 · İflas bildirimi

2026-12-20 01:44:24+03:00

- Oyun bittiğinde sonuç ekranı otomatik açılır. İflas uyarısında kalan nakdi ve haftalık gideri görebilir, kayıtlara geçebilir veya yeni kariyer başlatabilirsin.

<details>
<summary>English · Bankruptcy notice</summary>

- Results open automatically when the game ends. The bankruptcy notice shows cash and weekly costs, with links to saves and a new career.

</details>

## v1.29.0 · Araştırmada sıradaki sonuç

2026-12-20 01:40:24+03:00

- Rehberde sıradaki ölçüme, analiz sonucuna veya hakem kararına tek tıkla ilerleyebilirsin. Rehber haftalık gideri ve sıradaki sonuç için tahmini süreyi gösterir. Önemli olaylar ilerlemeyi durdurur.
- Haftayı bitir düğmesi bir hafta ilerletir. Özette nakit değişimini ve yeni sonuç çıkmayan haftalarda ekibin biriken emeğini önceki değeriyle birlikte görebilirsin.

<details>
<summary>English · Next research result</summary>

- Advance to the next measurement, analysis result or review decision in one click from the guide. See weekly costs and the estimated wait for the next result. Important events interrupt the advance.
- End week advances one week. The summary shows the change in cash and compares accumulated effort before and after work that has yet to yield a result.

</details>

## v1.28.0 · Tarih gündemi

2026-12-20 01:37:00+03:00

- Yeni tek oyunculu bilim kariyerlerinde Tarih gündemini aç. Her olayın kuruma etkisini, seçenekleri ve sonuçlarını karar vermeden önce gör. Kararlar ve süresi dolan olaylar geçmişte saklanır.
- Savaşlar ve krizler fonları, ithalatı ve ziyaretleri etkiler. Tarihsel kurumlarla yarışabilir, şirketlerle anlaşabilir ve öğrencilerini değişim programına alabilirsin.
- Dergi politikası seç, yayınlarını lisansla veya devret ve bilim ödüllerine aday göster. Kazalara ve kamuoyu tepkisine güvenlik denetimi ve etik kurulla hazırlan.

<details>
<summary>English · Historical agenda</summary>

- Open the historical agenda in new solo science careers. Review each event’s impact, choices and consequences before deciding. The log keeps decisions and expired events.
- Wars and crises affect grants, imports and visits. Compete with historical institutions, contract suppliers and arrange student exchanges.
- Choose journal policies, license or transfer publication rights and enter award nominations. Use safety audits and an ethics committee to prepare for accidents and public backlash.

</details>

## v1.27.0 · Masa panoları

2026-12-20 01:26:28+03:00

- Grafik arayüzün üst çubuğunda hız ×1, ×4 ve ×16 düğmeleriyle seçilir. Alt menü sekiz yuvaya indi: Kurum ve Bilim dünyası kendi çekmecesini açar, rozetler grubun toplamını gösterir.
- Gelen kutusunda haberler posta gözlerinde ve zarflarda durur. Açılan haber kanal başlıklı, tarih damgalı bir mektup olarak okunur. Geç ulaşan haberde gecikme yazar. J ve K ile önceki ve sonraki habere geçebilirsin.
- Araştırma merkezi tek masada: süren deneyler ve son ölçümleri, hakem rafındaki makaleler, teklif panosu ve alana göre süzülen yayın arşivi.
- Personel ekranında dönem çubuğu, kadro kartı, sayfalanan tarihsel profiller ve başvurular yan yana. Finans ekranı kasa, haftalık gider dağılımı, geçmiş ile tahmini tek grafikte gösteren nakit seyri ve gelir gider defterini birlikte sunar.

<details>
<summary>English · Desk boards</summary>

- In the graphical interface, pick ×1, ×4 or ×16 speed with buttons in the top bar. The dock now has eight slots: Institute and Science world open their own drawers and badges add up each group.
- The inbox keeps news in pigeonholes and envelopes. The selected item reads as a letter with its channel and date stamps, and late arrivals show their delay. Press J and K for the previous and next item.
- The research centre is one desk: running experiments with their latest readings, papers on the referee shelf, the proposal board and a publication archive you can filter by field.
- Staff shows the period bar, roster card, paged historical profiles and applications side by side. Finance brings together the strongbox, weekly spending, a cash course with history and forecast on one chart, and the ledger.

</details>

## v1.26.0 · Hızlı başlangıç ve kurum günlüğü

2026-12-20 01:04:00+03:00

- Yeni kariyerde aynı dünyayı tekrar oyna, son ayarlarla yeni bir dünya aç, rastgele bir kariyer başlat veya kendi ayarlarını seç. Öğreticili ve serbest başlangıç korunur.
- Akıllı ilerle ile bir hafta, sonraki sonuç, asgari yayın koşulu, hakem kararı veya önemli olay hedeflenebilir. Önemli gelişmelerde ve en geç 52 haftada zaman durur.
- Standart başlangıca beş senaryo eklendi. Yoksul akademisyen, zengin yatırımcı, üniversite laboratuvarı, bağımsız mucit ve çöküşteki enstitü farklı kaynaklarla başlar.
- Yeni bilim kariyerlerinde kurum günlüğü ekip tercihlerini, kişiliğe göre değişen davetleri ve süreli krizleri gösterir. Bina, yayın rafı ve kupalar gelişimi yansıtır. Her 52 haftada seçtiğin rakiple yayın sayısında yarışabilirsin.
- Tablette laboratuvar karelerine dokunmayı engelleyen panel çakışması düzeltildi. Dar ekranlarda yükleme seçeneklerine ilk ekrandan erişilebilir.

<details>
<summary>English · Quick start and institute journal</summary>

- Replay the same world, use current settings with a fresh seed, start a random career or customize your own. Choose tutorial or free play for any start.
- Smart advance targets a week, a new result, minimum publication requirements, a review decision or a major event. Important developments interrupt time within a 52-week limit.
- Five scenarios join the standard start with different resources for a struggling scholar, wealthy investor, university lab, independent inventor and institute in crisis.
- In new science careers the institute journal shows team preferences, personality-dependent invitations and timed crises. Watch the building, books and trophies grow and compete against a chosen rival every 52 weeks.
- The tablet lab controls no longer overlap floor tiles. Installation options are visible on the first screen of narrow phones.

</details>

## v1.25.0 · Öğreticili ve serbest oyun

2026-12-20 00:21:00+03:00

- Yeni kariyerin ilk ekranında Öğreticili oyun varsayılan olarak seçilir. Beş bilim dalının her birinde ilk makaleni adım adım yayımlayabilir veya Serbest oyun ile doğrudan masaya geçebilirsin.
- Serbest oyunda danışman kapalı başlar. Öğreticiden aynı kariyeri sürdürerek çıkabilirsin. Klasik demoyu Senaryo bölümünden seçebilirsin.
- İlk makalede ret riski yüksekse danışman, bütçe elverdiğinde bağımsız ölçüm önerebilir.
- Grafik arayüzde proje dosyasının kısa ekranlarda Yayımla sekmesini kapatması düzeltildi.

<details>
<summary>English · Tutorial and free play</summary>

- New careers default to Tutorial. Publish your first paper step by step in any of the five fields or choose Free play to go straight to your desk.
- The advisor starts closed in Free play. Leave the tutorial without restarting your career. The classic demo is available under Scenario.
- When a first paper faces a high risk of rejection, the advisor can suggest an independent reading if the budget allows.
- Fixed the project file covering the Publish tab on short screens in the graphical interface.

</details>

## v1.24.0 · Dokuz eskiz daha

2026-12-20 12:00:00+03:00

- Commons’ta lisansı doğrulanan 9 tarihi kişi daha eskizle çiziliyor: Feynman, Chandrasekhar, Mirzakhani, Margaret Burbidge, Dorothy Hodgkin, Mikhail Lukin, Ichiro Kato, Viktor Kaplan, Andrija Mohorovičić.
- Atıf gerektiren yeni eskizlerin kaynağı ve yazarı Ayarlar’daki Portre atıfları bölümüne eklendi.

<details>
<summary>English · Nine more sketches</summary>

- Nine more historical figures whose licences were verified on Commons are now drawn as sketches: Feynman, Chandrasekhar, Mirzakhani, Margaret Burbidge, Dorothy Hodgkin, Mikhail Lukin, Ichiro Kato, Viktor Kaplan, Andrija Mohorovičić.
- Credits for the new sketches that require attribution are listed under Portrait credits in Settings.

</details>

## v1.23.0 · İlk makalem

2026-12-20 00:08:08+03:00

- Yeni kariyerin son adımında Rehberle başla seçeneğiyle ilk makaleni beş adımda hazırlayabilirsin. İlk yayınını henüz yapmadıysan açılış ekranından veya Dr. Ece Bilge’nin rehberinden de katılabilirsin.
- En fazla üç uygun konunun tahmini sürelerini ve kurulum ücretlerini karşılaştır. Önerilen araştırmacıyı, yöntemi, cihazı ve bütçeyi onayladıktan sonra haftalık sonuçları ve hakem kararlarını tek ekrandan izle.
- Rehber her adımda tek bir işlemi öne çıkarır. İlgili menüler ilerledikçe görünür. Tüm menülere istediğin an dönebilirsin.

<details>
<summary>English · My first paper</summary>

- Choose Start with guidance on the last career setup screen to prepare your first paper in five steps. Before your first publication you can also join from the opening screen or the advisor.
- Compare estimated durations and setup costs for up to three eligible topics. Confirm the proposed researcher, method, instrument and costs, then follow weekly results and peer review on one screen.
- The guide highlights one action at a time and reveals relevant menus as you progress. You can return to all menus at any time.

</details>

## v1.22.0 · Araştırmacılar için ücretli işler

2026-12-19 23:42:11+03:00

- Personel ekranında boşta olan araştırmacılara uzmanlıklarına göre bir haftalık ücretli işler verilebilir. Kurum dört haftada bir tekliflerden birini kabul edebilir.
- Kabul edilen işin ödemesi hafta sonunda kurum kasasına girer ve hafta özeti ile gelir gider defterinde görünür.

<details>
<summary>English · Paid assignments for researchers</summary>

- Available researchers can take one-week paid assignments based on their specialty in the Staff screen. An institute can accept one offer every four weeks.
- Accepted assignments pay into the institute's budget at the end of the week and appear in the weekly summary and ledger.

</details>

## v1.21.0 · Araştırma süreleri ve hafta özeti

2026-12-19 23:30:46+03:00

- Tüm bilim dallarında sıradaki ölçüm veya analiz sonucu ile veri hedefine kalan tahmini süre hafta cinsinden görünür.
- Zaman ilerlediğinde hafta özeti yeni sonuçları, sonuç çıkmadan ilerleyen çalışmaları, hakem incelemelerini ve kurum bildirimlerini gösterir.

<details>
<summary>English · Research estimates and weekly summary</summary>

- In every discipline, research shows the estimated weeks until the next measurement or analysis result and until the data target is reached.
- When time advances, the weekly summary shows new results, work that progressed without yielding a result, peer reviews, and institute notices.

</details>

## v1.20.1 · Fon çağrıları ve sıradaki makale

2026-12-19 23:23:57+03:00

- Ana ekranda açık fonlar ve yaklaşan yeniden açılış tarihleri görünür. Finans menüsü yeni başvuru imkânını işaretler. Proje fonlarına da Fon çağrıları ekranından başvurulabilir.
- Her makale yayımında grafik görünümde yayın bildirimi açılır. Yayınlar, gelen kutusu ve Ece’nin rehberi sıradaki araştırmaya yönlendirir.

<details>
<summary>English · Funding calls and the next paper</summary>

- The overview shows open funding and upcoming reopening dates. The Finance menu marks newly available applications. You can also apply for project funding from the Funding calls screen.
- Every published paper opens a publication alert in graphic mode. Publications, the inbox and the advisor point to the next research project.

</details>

## v1.20.0 · 251 tarihi eskiz ve portre atıfları

2026-12-19 23:06:23+03:00

- Tarihi bilim insanı eskizleri 251 kişiye çıktı. CC BY ve CC BY-SA kaynaklı eskizler Ayarlar sayfasındaki yeni Portre atıfları bölümünde kaynak, yazar ve lisansıyla anılıyor.

<details>
<summary>English · 251 historical sketches and portrait credits</summary>

- Historical sketches now cover 251 people. Sketches drawn from CC BY and CC BY-SA photographs are credited with source, author and licence in the new Portrait credits section of Settings.

</details>

## v1.19.1 · Yayın sonrası Ece’nin önerisi

2026-12-19 23:06:03+03:00

- Yayımlanmış bir projenin defterinde Ece, kurumun güncel durumuna göre atabileceğin bir sonraki adımı ve ilgili düğmeyi gösterir. Makalene aynı panelden ulaşabilirsin.

<details>
<summary>English · Advisor guidance after publication</summary>

- On a published project’s page, Alex suggests a next step based on the institute’s current situation and provides a button to act on it. The panel also links to your publications.

</details>

## v1.19.0 · Daha çok tarihi eskiz

2026-12-19 21:57:22+03:00

- Tarihi bilim insanı eskizleri 97 kişiye çıktı; fotoğraf çerçeveleri ve arka plan izleri temizlendi. Eskizler artık Kurum personel tablosunda ve laboratuvar sahnesinin ekip panelinde küçük avatar olarak da görünür.

<details>
<summary>English · More historical sketches</summary>

- Historical sketches now cover 97 people, with photo frames and background marks removed. Sketches also appear as small avatars in the staff table and in the lab scene's crew panel.

</details>

## v1.18.0 · Araştırma kararlarında Ece’nin rehberi

2026-12-19 21:52:33+03:00

- Dergi kartındaki “Ece’ye sor”, ölçüm hedefini, bağımsız grupları, kanıt düzeyini ve derginin seçiciliğini açıklıyor. Zorunlu revizyon ile koşullar sağlandığında kalan ret riski ayrı gösteriliyor.
- Tüm bilim dallarında Ece, kullanılabilen ölçüm seçeneklerini ve gönderimi ya da yeniden başlamayı bekleten koşulları projenin durumuna göre gösteriyor. Proje defteri ölçüm gruplarını numaralandırıyor.

<details>
<summary>English · Ece’s guide to research decisions</summary>

- Ask Alex on a journal card explains its reading target, independent groups, strength of evidence and selectivity. Required revision and the rejection risk after meeting the requirements are shown separately.
- Across all disciplines, Alex describes the evidence options currently available and the conditions holding up submission or resumption. The notebook numbers the reading groups.

</details>

## v1.17.0 · Yeni cihaz pazarı

2026-12-19 21:45:11+03:00

- Masaüstü cihaz pazarı envanteri, resimli kataloğu ve seçili cihazı üç sütunda gösteriyor. Özette ölçüm saçılımını ve proje uyumunu görün, tedarikçi tekliflerini, cihaz karşılaştırmasını ve teknik puanı ayrı sekmelerde inceleyin.
- Mobilde katalog, cihaz ayrıntısı, alım seçenekleri ve Cihazlarım ayrı ekranlar. Alım onayı, işlemden önce kalan nakdi ve nakit ömrünü oyunun hesaplarıyla gösteriyor.

<details>
<summary>English · Redesigned device market</summary>

- The desktop market shows inventory, an illustrated catalogue and the selected instrument in three columns. See measurement scatter and project compatibility in the overview, with separate tabs for supplier quotes, comparisons and technical scores.
- Mobile has separate catalogue, device detail, purchase options and My devices screens. Before confirming an acquisition, see the cash and runway calculated by the game.

</details>

## v1.16.1 · Proje defteri yayın düzeltmesi

2026-12-19 21:38:10+03:00

- Proje defteri sürümünün paketleme hatası giderildi. Canlı derleme cihaz pazarının mevcut girişini kullanıyor.

<details>
<summary>English · Project notebook release fix</summary>

- Fixed the project notebook release build. The production bundle uses the existing equipment market entry point.

</details>

## v1.16.0 · Grafik proje defteri

2026-12-19 21:36:38+03:00

- Grafik modundaki proje ayrıntısı B v3 tasarımını kullanıyor. Masaüstünde deney defteri, kanıt merdiveni, dergi kapakları ve karar masası aynı ekranda. Dört özet kartı ekip, cihaz, bütçe, öncelik, rakipler ve geçmiş için proje dosyasını açıyor.
- Mobilde Defter, Yayımla, Güçlendir, Kararlar ve Dosya sekmeleri var. Zamanı geçmiş başlangıç kararları gerekçesiyle görünüyor. Cihaz uygun olduğunda kalibrasyon proje içinden yapılabiliyor.

<details>
<summary>English · Graphical project notebook</summary>

- Graphical project details use the B v3 design. Desktop puts the experiment notebook, evidence ladder, journal covers and decision desk on one screen. Four summary cards open the project file for team, devices, budget, priority, rivals and history.
- Mobile has Notebook, Publish, Strengthen, Decisions and File tabs. Expired early decisions remain visible with their reasons. Eligible instruments can be calibrated from the project.

</details>

## v1.15.0 · Hakem tavsiyesi ve cihaz çizimleri

2026-12-19 21:27:11+03:00

- Hakem raporunda Kanıt gücü satırı Dr. Ece Bilge’nin tavsiyesini açar. Ece, ölçümlerin ne söylediğini ve hangi durumda ek ölçüm veya daha düşük koşullu bir derginin uygun olduğunu açıklar.
- Cihaz pazarında her modelin oyun çizimi kartında görünür. Kartlar devam eden projelerle uyumu ve seçilen araştırma konusunu gösterir.

<details>
<summary>English · Referee advice and device illustrations</summary>

- The Strength of evidence row in the referee report opens Dr. Alex Sage’s advice. Alex explains what the readings show and when to collect more data or consider a journal with less stringent requirements.
- Every model in the market has an in-game illustration on its card. Cards show compatibility with ongoing projects and the selected research topic.

</details>

## v1.14.0 · Tarihi bilim insanlarının eskizleri

2026-12-19 21:24:12+03:00

- Grafik modunda kadrodaki tarihi bilim insanları, kendi telifsiz fotoğraf ve gravürlerinden çizilmiş kalem eskizleriyle görünür (65 kişi: Einstein, Curie, Darwin, Turing ve diğerleri). Lisansı uygun görsel bulunamayanlar genel portresini korur. Kaynaklar docs/PORTRAITS.md dosyasında.
- Masaüstü grafik modunda laboratuvar sahnesi, öneri kutusu açıkken de alt menünün üstünde kalacak şekilde küçülür. Küçük ekranda Devam et düğmesindeki bilgi satırı taşmaz.

<details>
<summary>English · Sketches of historical scientists</summary>

- In graphics mode, historical scientists on the roster appear as pencil sketches drawn from their own public-domain photographs and engravings (65 people, including Einstein, Curie, Darwin and Turing). Those without a suitable image keep the generic portrait. Sources are listed in docs/PORTRAITS.md.
- In desktop graphics mode the lab scene shrinks to stay above the bottom menu even when the advice box is open. On small screens the Continue button's info line no longer overflows.

</details>

## v1.13.2 · Görünür sürüm numarası

2026-12-19 21:02:13+03:00

- Mobil ve masaüstünde Grafik görünümün üst çubuğu açık olan sürümü gösteriyor. Sürüm numarası değişiklik günlüğünü açıyor.
- Dergi kartları etki düzeyine göre farklı üst kenar renkleri kullanıyor.

<details>
<summary>English · Visible version number</summary>

- The graphical header shows the running version on mobile and desktop. The version number opens the changelog.
- Journal cards use distinct top border colors for each impact tier.

</details>

## v1.13.1 · Dergi etkisi ve hakem talepleri

2026-12-19 20:54:31+03:00

- Dergi kartları etki düzeyini, yayının temel itibar puanını, ödülü, inceleme süresini ve varsa ret riskini gösteriyor. Eksik ölçümler ve kanıt gereksinimleri kartlarda vurgulanıyor.
- Hakem raporu proje başlığının hemen altında gösteriliyor. Revizyon ve ek veri toplama işlemlerine rapordan ulaşılabiliyor.

<details>
<summary>English · Journal impact and referee requests</summary>

- Journal cards show impact tier, the base reputation points for publication, the reward, review time, and rejection risk where applicable. Missing readings and evidence requirements are highlighted on each card.
- The referee report appears directly below the project heading, with actions for sending a revision and collecting more data.

</details>

## v1.13.0 · Renkli menü grupları

2026-12-19 20:48:36+03:00

- Grafik görünümde alt menü altı renkli gruba ayrıldı. Araştırma kurulu Araştırma grubunda yer alıyor ve kısayol simgeleri grup renklerini taşıyor.

<details>
<summary>English · Colour-coded menu groups</summary>

- The graphical desk menu now has six colour-coded groups. The Research council is in the Research group, and shortcut icons use their group colours.

</details>

## v1.12.0 · Dr. Ece Bilge ve dergi seçimi

2026-12-19 20:43:01+03:00

- Grafik görünümde Dr. Ece Bilge laboratuvarda ve proje sayfasında sıradaki adımı açıklar. Küçülttüğünüz rehberi “Ne yapmalıyım?” ile yeniden açabilirsiniz.
- “Dergileri karşılaştır” ile projenin başındaki gönderim seçeneklerine ulaşın. İnceleme sürelerini, eksik ölçümleri ve ödülleri karşılaştırıp istediğiniz dergiye gönderin.
- Klasik oyunda kurum ve kurucu adları içeren kayıtlar yeniden açıldığında projeler kaldığı yerden devam eder.

<details>
<summary>English · Dr. Alex Sage and journal selection</summary>

- In graphical mode, Dr. Alex Sage explains the next step in the lab and on project pages. Reopen the minimised guide with “What next?”.
- Use “Compare journals” to jump to submission options at the top of the project. Compare review times, missing readings and rewards, then submit to your chosen journal.
- Classic games with institute and founder names now resume their projects correctly after reloading.

</details>

## v1.11.1 · Belirgin seçimler ve yeni kariyer düzeni

2026-12-19 20:35:07+03:00

- Laboratuvarda cihaz çizimine doğrudan tıklayabilirsiniz. Seçilen cihaz ve araştırmacı vurgulanır, düğmeler basıldığında renk değiştirir.
- Yeni kariyer adımları üst çubuğun hemen altında başlar. Grafik kurulumunun zemini alt menüye kadar uzanır ve zaman denetimleri yan yana durur.

<details>
<summary>English · Clear selections and compact setup</summary>

- Click instruments directly in the lab scene. Selected instruments and researchers are highlighted, and buttons change shade when pressed.
- New career steps begin just below the header. The graphical setup background extends to the bottom navigation, and time controls sit together.

</details>

## v1.11.0 · Her cihaza kendi çizimi

2026-12-19 20:24:43+03:00

- Laboratuvar sahnesinde ve koleksiyonda 174 cihaz, ortak ölçü aleti yerine kendi silüetiyle görünür: osiloskoplar, tüpler, dizileyiciler, kütle spektrometreleri, rasathane kubbeleri, uzay teleskopları, hızlandırıcılar, süper bilgisayarlar ve kuantum işlemciler. Aynı aileden cihazlar renk ve ışık düzeniyle birbirinden ayrılır.

<details>
<summary>English · A drawing for every instrument</summary>

- In the lab scene and collection, 174 instruments now show their own silhouette instead of the shared meter: oscilloscopes, tubes, sequencers, mass spectrometers, observatory domes, space telescopes, accelerators, supercomputers and quantum processors. Instruments of one family differ by colour and lamp pattern.

</details>

## v1.10.0 · Mobil yoğunluk ön izlemesi

2026-12-19 20:13:29+03:00

- Mobil metin modunda yeni kariyer kurarken dört ekran yoğunluğunu örnek kartlarda anında karşılaştırabilirsiniz. Seçiminiz cihazda saklanır ve Ayarlar’dan değiştirilebilir.

<details>
<summary>English · Mobile density preview</summary>

- When starting a career in mobile text mode, compare four display densities instantly on sample cards. Your choice is saved on this device and can be changed in Settings.

</details>

## v1.9.0 · Personel kartından görev verme

2026-12-19 19:49:49+03:00

- Grafik modunda kadrodan bir portre seçip Görev ver menüsünden yeni bir araştırma başlatabilir, cihaz ve yöntem belirleyebilir veya araştırmacıyı mevcut bir ekibe katabilirsiniz. Ekipte başka biri varsa kişiyi görevden alabilirsiniz.
- Aynı kartta eğitim, konferans ve iş birliği mektubu seçeneklerini, ücretleri ve yaklaşan etkinlikleri görebilirsiniz. Küçük ekranlarda portreler yatay kaydırılır ve görev kartı tam açılır. Uzun laboratuvar adları ana menüde alt satıra geçer.

<details>
<summary>English · Tasks from staff cards</summary>

- In graphics mode, select a portrait and use Assign task to start research, choose an instrument and method, or join a project. A researcher can leave if another team member remains.
- The same card shows training, conference registration, collaboration letters, fees and upcoming events. On small screens the portraits scroll horizontally and the full task card stays in view. Long lab names wrap on the main menu.

</details>

## v1.8.0 · Cihazların kullanım alanları

2026-12-19 19:48:04+03:00

- Pazar ve laboratuvar kartlarında cihazın işlevini, kullanım alanlarını ve uyumlu açık araştırmaları görün. Oyun içi ölçüm saçılımı ve arıza olasılığı motorun değerlerinden gelir.
- Gerçek üretici ve ürünler tarihî referans olarak görünür. GeForce, Kinect ve H100 için üç kurgusal model örneği eklendi. Pazarda kurgusal adlarla da arama yapılabilir.

<details>
<summary>English · Instrument applications</summary>

- Market and lab cards explain what instruments do, where they are used and which unlocked research they support. Measurement scatter and breakdown chances come from the game engine.
- Real manufacturers and products appear as historical references. GeForce, Kinect and H100 have three fictional model examples, which are also searchable in the market.

</details>

## v1.7.0 · Yaşayan laboratuvar

2026-12-19 19:41:59+03:00

- Grafik modunda araştırmacının üzerine gelin veya dokunun. Kişiyi seçip bir kareye, cihaza ya da etkin projeye dokunarak yönlendirin. Boş cihazda yeni araştırmayı seçtiğiniz kişiyle başlatabilirsiniz.
- Araştırmacılar cihazların çevresinden yürür, görevlerine gider, boşken cihazları inceler ve konuşma balonlarıyla yorum yapar. Aynı projenin ekibi cihazı paylaşır.
- Kare emri haftalıktır, kişisel masa kalıcıdır. Cihaza giden yolun uzunluğu ekip verimini etkiler. Bitişik masalar ekip arkadaşlarının motivasyonunu artırır. Yorgun araştırmacılar boşta kaldıklarında masalarında dinlenir.

<details>
<summary>English · Living laboratory</summary>

- Hover or tap a researcher in graphics mode. Select a tile, instrument or active project to direct them. Start new work at an idle instrument with the selected researcher.
- Researchers walk around instruments to work, inspect them when idle and share observations in speech bubbles. Project teams share an instrument.
- Tile orders last a week and personal desks persist. Path length affects team output. Adjacent desks improve teammates’ motivation. Tired idle researchers rest at their desks.

</details>

## v1.6.0 · Yeni kariyerlerde yerel adlar

2026-12-19 19:41:15+03:00

- Yeni kariyerde seçili dile ait listelerden rastgele bir kurucu ve laboratuvar adı önerilir. İki adı da değiştirebilirsiniz.

<details>
<summary>English · Localized names for new careers</summary>

- New careers suggest a random founder name and a random laboratory name from lists for the selected language. You can edit both names.

</details>

## v1.5.1 · Dönemden bağımsız yüzler ve cihazlar

2026-12-19 19:33:42+03:00

- Grafik arayüzde bilim insanlarının ten ve saç rengi artık dönemle değişmez. Portre ve laboratuvar figürü aynı kişiyi aynı renkle gösterir.
- Cihazlar yıllar geçtikçe biçim değiştirmez; yalnız oda renkleri döneme uyar. Farklı kuşaklardan cihazlar aynı laboratuvarda ayrı görünür.

<details>
<summary>English · Faces and instruments that outlast the era</summary>

- In the graphical interface, scientists keep their skin and hair colour in every era. The portrait and the lab figure show the same person in the same colours.
- Instruments keep their shape as the decades pass; only the room colours follow the era. Instruments from different generations look distinct in the same lab.

</details>

## v1.5.0 · Çevresel etki alanları

2026-12-19 19:30:27+03:00

- Laboratuvar ve cihaz pazarında manyetik alan, radyasyon, gürültü ve titreşim veya yüksek ısı yayan cihazları görebilirsiniz. Arızalı cihazlar çevrelerini etkilemez.
- Kenar komşusu cihazlarda ölçüm belirsizliği 1,8 katına çıkar. Manyetik alan yalnızca optik cihazları etkiler. Çakışan etkiler birikmez. Eski kariyerlerde geçmiş ölçümler korunur.

<details>
<summary>English · Environmental effects</summary>

- The lab and market identify sources of magnetic fields, radiation, noise and vibration, or high heat. Broken devices have no effect on their surroundings.
- Measurement uncertainty increases by a factor of 1.8 in edge-adjacent devices. Magnetic fields affect only optical devices. Overlapping effects do not stack. Previous readings are preserved in existing careers.

</details>

## v1.4.0 · Tarihî kayıtlar ve oyun puanları

2026-12-19 19:28:05+03:00

- 150 şirket kaydından puanlar ve risk yorumları kaldırıldı. Kurgusal tedarikçi puanları cihaz teklifinde, araştırmacı puanları oyun değeri olarak gösteriliyor. Hesaplar değişmedi.
- 132 cihaz açıklaması yeniden yazıldı. 28 modern ticari model oyunda işlevine göre adlandırıldı. Tarihî adlar kayıtlarda ve aramada korunuyor.
- Yardım ve kılavuzda yedi dilde marka, bağımsızlık ve kurgu açıklaması yer alıyor. Yazı tipi ve simge lisanslarına Yardım bölümünden ulaşabilirsiniz.

<details>
<summary>English · Historical records and game scores</summary>

- Removed scores and risk commentary from 150 company records. Fictional supplier scores appear on equipment offers and researcher ratings are labeled as game values. Calculations are unchanged.
- Rewrote 132 equipment descriptions. In play, 28 modern commercial models are named by function. Historical names remain in records and search.
- Help and the manual now explain trademarks, independence and fictional game values in seven languages. Font and icon licenses are available in Help.

</details>

## v1.3.0 · Ayrı metin ve grafik arayüzleri

2026-12-19 19:05:50+03:00

- İlk açılışta ve yeni kariyerde Metin veya Grafik seçin. Üst çubuk, Ayarlar veya Alt+G ile aynı ekranda geçiş yapın. Tercih bu tarayıcıda saklanır.
- Grafik arayüzünde laboratuvarın altında çalışma masası, yanında haftalık ölçümler ve kararlar bulunur. Cihazlar, personel ve bina oyun durumuna göre çizilir. Önemli haberler tam ekran açılır.

<details>
<summary>English · Separate text and graphical interfaces</summary>

- Choose Text or Graphical on first launch and when starting a career. Switch in place with the top bar, Settings or Alt+G. Your choice stays in this browser.
- In the graphical interface the desk sits below the laboratory, with weekly measurements and decisions alongside it. Instruments, people and buildings reflect your career. Major news opens full screen.

</details>

## v1.2.1 · Dil listesi

2026-12-19 19:02:15+03:00

- Üst paneldeki dil düğmesi artık bir liste açar. Yedi dil arasında sırayla dolaşmak yerine istediğiniz dili doğrudan seçersiniz.

<details>
<summary>English · Language list</summary>

- The language button in the top bar now opens a list. Pick the language you want directly instead of cycling through all seven.

</details>

## v1.2.0 · Yedi dil ve kullanım kılavuzu

2026-12-19 18:51:45+03:00

- Oyun artık Türkçe ve İngilizcenin yanında Almanca, Fransızca, İspanyolca, Felemenkçe ve İtalyanca oynanabilir. Dili Ayarlar ekranından seçebilir ya da üst paneldeki dil düğmesiyle sırayla değiştirebilirsiniz.
- Yeni Kılavuz sekmesi oyunun kurallarını ve hesaplamalarını her dilde anlatır. Kılavuzda arama yapabilir, konuya göre süzebilirsiniz. Kılavuza Sistem menüsünden, Başlangıç ekranından ve Rehber’den ulaşılır.

<details>
<summary>English · Seven languages and a user manual</summary>

- Besides Turkish and English, the game is now available in German, French, Spanish, Dutch and Italian. Choose a language in Settings or use the language button in the top bar to cycle through them.
- The new Manual tab explains the game rules and calculations in every language. You can search it and filter by topic. Open it from the System menu, the Start screen or the Guide.

</details>

## v1.1.0 · İki arayüz, tek kariyer

2026-12-19 18:01:26+03:00

- Ana menüden veya genel bakıştan Metin ve Grafik arasında geçiş yapabilirsiniz. Tercihiniz bu tarayıcıda saklanır. Her iki görünüm aynı kariyeri kullanır.
- Grafik görünümde laboratuvarın renkleri dönemle değişir. Cihazları sahneden yönetebilir ve haftanın kararlarına ulaşabilirsiniz. Cihaz panelinde boş kareleri listeden de seçebilirsiniz.

<details>
<summary>English · Two interfaces, one career</summary>

- Switch between Text and Graphical from the main menu or overview. Your browser remembers your choice. Both views share the same career.
- The graphical view uses period colours. Manage instruments directly in the lab and review weekly decisions. You can also move instruments by choosing an empty cell from a list in the instrument panel.

</details>

## v1.0.0 · Tek kariyer kural seti

2026-12-19 17:56:22+03:00

- Bilim kariyerleri artık tek kuralla çalışır. v0.42.0 kurallarıyla başlatılan kariyerler açılır. Önceki kariyer kuralları desteklenmez. Tarayıcıdaki kayıtlar silinmez.
- Eski kurum kurulum ekranları ve kullanılmayan yönetim seçenekleri kaldırıldı. Devir açıklaması 520 haftalık sınırı ve 12 haftalık gider payını gösterir.
- Yinelenen veri araçları ve eski raporlar kaldırıldı. Rehberler güncellendi. Simülasyon çıktıları scratch klasörüne yazılır.

<details>
<summary>English · Unified career rules</summary>

- Science careers now use one set of rules. Careers started under v0.42.0 rules still load. Earlier career rules are unsupported. Browser saves are retained.
- Removed obsolete institute setup screens and unused management options. Delegation guidance shows the 520-week limit and 12-week expense reserve.
- Removed duplicate data tools and outdated reports. Updated the guides. Simulation output now goes to the scratch directory.

</details>

## v0.42.0 · Mali disiplin ve uzun vadeli yönetim

2026-12-19 17:29:05+03:00

- Yeni bilim kariyerlerinde yönetici önce fon başvurularına bakar ve ücretli kararlar için en az 12 haftalık gideri ayırır. Yalnız çalışan araştırmacılara karşı teklif verir. Aynı kişiye yeniden ödeme için 26 çalışma haftası gerekir.
- Projeyi uygun uzmanlığa sahip boş araştırmacı başlatır. Planlama ekranı seçilen kişiyi ve süre tahminini gösterir. Tarihsel araştırmacı ayrıldığında halefi kalan sözleşme süresini devralır.
- Yeni kariyerlerde 52, 104, 260 ve 520 haftalık devir seçenekleri eklendi. Tek alım izni korunur. Daha uzun devirlerde ayrı bir izinle yönetici en az 52 hafta arayla cihaz satın alabilir.
- Tek dalla başlayan yeni kariyerlerde rakipler de birer dalla başlar. Aynı kuruluş ekipmanı ve bütçe kuralları geçerlidir. Uzman alarak yeni dallar açabilirler. Eski kayıtlar kendi yönetim kurallarını korur.
- Beş başlangıç dalında kariyer sonuçlarını ve cihaz alım izinlerini karşılaştıran simülasyon aracı eklendi.

<details>
<summary>English · Financial discipline and long-term delegation</summary>

- In new science careers the manager prioritizes grants and sets aside at least 12 weeks of expenses for paid decisions. Only working researchers receive counter-offers, with 26 weeks of work required between payments.
- The best available specialist starts each project. Planning shows the selected researcher and estimated duration. Successors take over the remaining contract of a departing historical researcher.
- New careers offer delegation for 52, 104, 260 or 520 weeks. The single-purchase option remains available. A separate permission allows purchases at least 52 weeks apart during longer handovers.
- In new single-field careers rivals also start in one field, with the same equipment and budget rules. Specialists unlock further fields. Existing saves keep their original management rules.
- A simulation tool compares career outcomes and purchase permissions across the five founding fields.

</details>

## v0.41.0 · Paralel araştırma ve kariyer dengesi

2026-12-19 17:09:38+03:00

- Yeni bilim kariyerlerinde yönetici iki projeyi aynı anda yürütebilir, boş personeli ekibe atayabilir ve acil idari işleri haftalık ele alır. Yeni dal için cihaz gerekiyorsa işe alımda satın alma iznini ve toplam maliyeti dikkate alır. Devir başına en fazla bir cihaz satın alır.
- Başka bir cihaz kullanılırken listedeki daha eski cihazı satabilirsiniz. Projeler, taslaklar ve ölçüm grupları doğru cihazla eşleşmeye devam eder.
- Yeni kariyerlerde rakipler ikinci araştırmacıyı işe alabilir, cihaz alıp satabilir ve yıpranma, personel ve atıl kapasite giderlerini üstlenir. Yıllık destek, fonlar, yayın ödülleri ve rezerv kesintisi eşiği kalıcı enflasyonun %60’ını izler.
- Yeni kariyerlerde alan cihazları çalışmayı %20 hızlandırır. Hakem ret riski kanıt düzeyiyle kademeli değişir. Standart kadrolar birer yıl arayla devredilir ve halefler alan puanlarının yarısını alır. Önceki kayıtlar eski yönetim kurallarını kullanır.

<details>
<summary>English · Parallel research and career balance</summary>

- In new science careers, managers can run two projects, assign idle staff and handle urgent administration weekly. Hiring for a field that needs new equipment accounts for purchase permission and combined costs. Each delegation allows at most one purchase.
- You can sell an earlier device while a later one is in use. Projects, drafts and measurement groups stay linked to the correct device.
- In new careers, rivals can hire a second researcher and trade equipment. They face wear, staffing and idle costs. Annual support, grants, royalties and the reserve levy threshold track 60% of underlying inflation.
- In new careers, field instruments speed up work by 20%. Review risk changes gradually with the evidence. Regular posts change hands a year apart and successors inherit half the field points. Earlier saves retain their management rules.

</details>

## v0.40.0 · İflas dengesi ve araştırma stratejileri

2026-12-19 16:52:32+03:00

- Yeni bilim kariyerlerinde kullanılmayan ek cihazlar ve projeye atanmayan personel haftalık gider oluşturur. Finans ekranında bu tutarları izleyebilirsiniz. Fiyat artışları, krizler ve sektör yatırımları maliyetleri değiştirir. Eski kayıtların kuralları korunur.
- Yönetici, projelerin iş yükünü ve yatırımların yıllık maliyetini karşılaştırır. Cihaz alımı için devir sırasında izin verin. Rakipler son üç yılda kendilerine ulaşan yayınlarınıza göre araştırma önceliklerini değiştirir.
- Araştırmacıların kariyer hedefleri, bağlılığı ve ekip uyumu ilerlemeyi etkiler. Gecikmeler ve dergi retleri deneyim kazandırır. Beklenmedik bulgular ek ölçüm sağlayabilir.

<details>
<summary>English · Insolvency balance and research strategies</summary>

- In new science careers, unused extra equipment and unassigned hires incur weekly expenses shown in Finance. Inflation, crises and sector investment affect costs. Existing saves retain their rules.
- The manager compares project workloads and annual investment costs. Authorize purchases when delegating. Rivals adapt research priorities to your publications they have seen from the last three years.
- Career goals, loyalty and team cohesion influence progress. Delays and journal rejections teach teams how to improve. Unexpected findings can prompt an extra reading.

</details>

## v0.39.0 · İkinci el cihaz satışı

2026-12-19 16:49:18+03:00

- Kullanılmayan cihazları laboratuvar sayfasından ikinci el satabilirsiniz. Fiyat bugünkü yeni fiyattan hesaplanır; cihazın durumuna (yeni %80, yıpranmış %20, arızalı %15) ve çalıştırabildiği açık konu sayısına göre değişir. Üretimden kalkmış modeller daha ucuza gider. Devam eden bir proje ya da taslak bu cihazı veya listede ondan sonraki bir cihazı kullanıyorsa satış yapılamaz.
- Yeni kariyerlerde yönetimi devrettiğinizde yönetici, açtığı dalların bekleyen konuları için gereken cihazı satın alır. Nakit azaldığında hiçbir konunun gerektirmediği cihazı satar, son çalışan cihazı elde tutar. 100 devredilmiş kariyerde yayın sayısı her başlangıç dalında arttı, iflas sayısı değişmedi.

<details>
<summary>English · Second-hand device sales</summary>

- You can sell unused devices second-hand from the lab page. The price starts from today's new price and follows the device's condition (80% new, 20% worn, 15% broken) and how many open topics it can run. Discontinued models fetch less. A device cannot be sold while an unfinished project or draft uses it or a device listed after it.
- In new careers the delegated manager buys the devices its opened fields' waiting topics need, and sells devices no topic needs when cash runs low, always keeping the last working one. Across 100 delegated careers papers rose for every starting field while bankruptcies stayed the same.

</details>

## v0.38.0 · Araştırma tahminleri ve cihaz yatırımı

2026-12-19 16:41:48+03:00

- Yeni kör sınamalarda kanıt hesabı özgün ölçümlerin daha düşük sistematik hatasını dikkate alır. Ortak veri ve önceki sınamalar eski ağırlığını korur.
- Yönetimi devrederken bir cihaz alımına izin verebilirsiniz. Yönetici araştırma önceliğine uygun modelleri maliyet ve açtıkları olanaklara göre karşılaştırır, nakit rezervini korur.
- Onarım ve kalibrasyon ücretleri garanti ve kalan bakım haklarını hesaba katar. Araştırma süresi tahminleri ekibin yorgunluğu ve motivasyonuyla güncellenir.

<details>
<summary>English · Research estimates and equipment investment</summary>

- Evidence from new blind tests accounts for lower systematic error in original readings. Shared data and earlier tests retain their previous weights.
- When delegating, you can authorize one device purchase. The manager compares models by cost and research opportunities in your chosen focus while protecting cash reserves.
- Repair and calibration prices reflect warranty coverage and remaining service visits. Research time estimates update with team fatigue and motivation.

</details>

## v0.37.1 · Senaryo dengesi ve yönetim uyarıları

2026-12-19 16:34:05+03:00

- Gelecek laboratuvarında düşük belirsizlik pilot maliyetini azaltır. Ortaklığa uygunluk arttıkça ortak çalışmanın kanıt desteği güçlenir. Eski kararlar geri alınana kadar korunur.
- Yönetimi devrederken fon başvurusunu bekleten eksik etik beyanı, merkez rezervasyonunu veya duraklatılmış projeyi görebilir ve doğrudan projeye gidebilirsiniz.

<details>
<summary>English · Scenario balance and delegation warnings</summary>

- In the future lab, lower uncertainty reduces pilot costs and better partnership fit strengthens collaborative evidence. Existing decisions retain their original results until undone.
- Before delegating, check for a missing ethics declaration, an outstanding facility booking or a paused project holding up funding and jump directly to the project.

</details>

## v0.37.0 · Araştırma kurulu ve gelecek laboratuvarı

2026-12-19 16:15:01+03:00

- Masadan Araştırma kuruluna girin. Öncül çalışmaları karşılaştırın, lisansüstü öğrenci ve konuk araştırmacı kabul edin, ödüle aday gösterin, işlem süresini paylaşın ve yayınlarınızın üç alandaki etkisini izleyin.
- Projelerde kaynak dosyasını inceleyin, veri ve yazılımı ayrı arşivleyin ve yakın tarihli sonuçlarda önceliğe itiraz edin. Cihaz pazarında teslim, garanti ve bakım tekliflerini karşılaştırın. Atölyede referans standardını ve karşılaştırma ortağını seçin.
- Literatüre 24 fizik haber kartı ve 61 ek kaynak bağlantısı geldi. Ana menüdeki Gelecek laboratuvarı, 22 dalda 132 kurgusal senaryo sunar. Kararlar kariyerden ayrı olarak bu tarayıcıda saklanır.

<details>
<summary>English · Research council and future lab</summary>

- Visit the Research council from the desk to compare paths, host students and visiting scholars, nominate papers, allocate compute and track three measures of impact.
- Inspect historical records, archive data and software separately and appeal priority on close results. Compare delivery, warranty and service offers, then choose a reference standard and a comparison partner in the workshop.
- Literature adds 24 physics news cards and 61 source links. Future lab on the start menu offers 132 fictional scenarios in 22 disciplines, saved in this browser separately from your career.

</details>

## v0.36.0 · Yönetici yakın dallara genişliyor

2026-12-19 16:04:30+03:00

- Yönetimi devrettiğinizde kurum artık konuları bitince yıllarca boşta beklemiyor. Açılacak konu kalmadığında yönetici, en yakın dallardan birinde yapılabilecek konusu olan bir uzmanı işe alıyor ve o dalda da çalışmaya başlıyor. Örneğin fizik kurumu elektrik-elektronik, enstrümantasyon ve astronomiye, kimya kurumu biyoloji ve farmakolojiye genişliyor.
- Yönetici bunu yalnız kasa üç yıllık gideri karşılarken ve son bir yılda kasa düşmemişken yapar. 1900–2026 arası 100 denemede boşta geçen süre yaklaşık %85'ten %20'ye indi, yayın sayısı üç-dört katına çıktı, iflaslar değişmedi. Kural yalnız yeni başlatılan kariyerlerde geçerli.

<details>
<summary>English · The manager grows into near fields</summary>

- When you delegate, the institute no longer sits idle for years once its topics run out. With nothing left to start, the manager hires a specialist from a nearby field that has topics the lab can take on, and starts working there too. A physics institute, for example, grows into electrical engineering, instrumentation and astronomy; a chemistry institute into biology and pharmacology.
- The manager does this only while the cash covers three more years of spending and has not fallen over the past year. Across 100 trials from 1900 to 2026, idle time fell from about 85% to 20%, papers grew three- to fourfold and bankruptcies did not change. The rule applies only to newly started careers.

</details>

## v0.35.0 · Tartışmalı bulgular ve hakem raporları

2026-12-19 16:03:04+03:00

- Keşifler ekranı her soru için yayımlanan sonuçlara bakıp tartışmalı, çürütülmüş veya olumsuz sonuçlu bulguları ayrı gösteriyor. Destekleyen ve karşı çıkan yayın sayısı da görünüyor.
- Revizyon istenen veya reddedilen makalede hakem raporu çıkıyor: ölçüm sayısı, bağımsız ölçüm grupları ve kanıt gücünün dergi beklentisini karşılayıp karşılamadığı.
- Yeni kariyerlerde süren bir araştırmanın baş yazarı ekipten seçilebiliyor.

<details>
<summary>English · Disputed findings and referee reports</summary>

- The discoveries screen marks findings as disputed, refuted or negative based on published results, and shows how many papers support or contradict each one.
- Papers sent back or rejected now come with a referee report: whether the readings, independent groups and strength of evidence meet the journal’s expectations.
- New careers can choose the lead author from the team of a running project.

</details>

## v0.34.0 · Zorluk ve itibar bileşenleri

2026-12-19 15:55:14+03:00

- Yeni kariyerde Kolay, Normal veya Zor seçilebiliyor. Zorluk başlangıç parasını, fon kabulünü ve cihaz arızalarını yalnız sizin kurumunuz için değiştiriyor. Eski kayıtlar Normal olarak açılıyor.
- Kariyer ekranı itibarı verimlilik, tanınma, etki ve mali sürdürülebilirlik olarak ayırıyor ve rakiplerin kamuya açık kayıtlarıyla karşılaştırıyor.
- Fonlar ekranında başvuru geçmişi ve kazanılan toplam tutar görünüyor. Bir rakip sizin sürdürdüğünüz bir soruda duyuru veya yayın yaparsa Rakipler ekranı uyarıyor.

<details>
<summary>English · Difficulty and reputation parts</summary>

- New careers can be Easy, Normal or Hard. Difficulty changes starting money, grant approval and breakdowns for your institute only. Older saves open as Normal.
- The career screen splits reputation into productivity, recognition, impact and financial sustainability, compared with rivals’ public records.
- The funds screen lists past applications and the total won. The rivals screen warns when a rival announces or publishes on a question you are still researching.

</details>

## v0.33.0 · Araştırma kararları ve konu takibi

2026-12-19 15:47:43+03:00

- Doğrulanamayan sonuçları filtreleyin, kaynakları karşılaştırın ve uygun konularda yeni bir çalışma planlayın. Bilim kariyerinde takip ettiğiniz konuların yayınları kuruma ulaşınca Masa ve Literatür ekranlarında görünür.
- Projedeki Araştırma kararlarından kör sınamayı, ön baskıyı ve açık erişimi seçebilir, yayımdan sonra telifi bursa ayırabilirsiniz. Ortak merkezden iki hafta sonrasına ölçüm alın.
- Temel araştırma ve altyapı çağrıları ayrı hedefler ve etik beyan gerektirir. Masadaki Kurum programlarından güvenlik denetimi planlayın veya yıllık desteği artıran bir bilim günü düzenleyin.

<details>
<summary>English · Research decisions and topic alerts</summary>

- Filter failed replications, compare their sources and plan an eligible study. In a science career, new papers on followed topics appear on the desk and in Literature once they reach you.
- Use Research decisions to choose blind testing, preprints and open access, or reinvest a published paper’s royalty in a scholarship. Book a reading at a shared facility two weeks ahead.
- Basic research and infrastructure calls require different milestones and an ethics declaration. Use Institute programs on the desk to schedule a safety audit or boost annual support with a public science day.

</details>

## v0.32.0 · Cihaz değişimi ve kayıt güvenliği

2026-12-19 15:38:37+03:00

- Süren bir araştırma başka bir boş cihaza veya yönteme geçirilebiliyor. Toplanan ölçümler kalıyor. Araştırma ayrıntısında ayrılan ve harcanan bütçe ayrı görünüyor.
- Otomatik duraklatma olay türüne göre ayarlanabiliyor: cihaz arızası, süreli karar, rakip yayını ve nakit sıkıntısı. 4, 13 veya 52 haftada bir ayrı bir otomatik yedek alınıyor ve Sistem ekranından yüklenebiliyor.
- Kayıt yuvaları kaydı yazan sürümü gösteriyor ve okunamayan kayıtları bozuk olarak işaretliyor. Tarayıcı depolaması dolmak üzereyken uyarı çıkıyor.

<details>
<summary>English · Retooling and safer saves</summary>

- A running project can move to another free instrument or method, keeping its readings. Research details show allocated and spent budget separately.
- Auto-pause can be set per event type: breakdowns, deadlines, rival publications and cash shortages. A separate automatic backup is taken every 4, 13 or 52 weeks and can be loaded from the System screen.
- Save slots show the version that wrote them and flag saves that cannot be read. A warning appears when browser storage is nearly full.

</details>

## v0.31.1 · Erken işe alımda iflas düzeltmesi

2026-12-19 15:33:23+03:00

- İlk haftalarda tarihî bir araştırmacı alıp yönetimi devrettiğinizde kurum artık iflasa sürüklenmiyor. Kuruluşun ilk iki yılından sonra, son bir yılın gidişatıyla kasa iki yıl içinde bitecekse yönetici boştaki en pahalı araştırmacıyı bırakır. Kasa yarım yıllık giderin altına düşerse bunu ilk yıllarda da yapar.
- 40 denemede bu durumdaki iflaslar 36'dan 2'ye indi. Kural yalnız yeni başlatılan kariyerlerde geçerli; eski kayıtlar aynen oynanıyor.

<details>
<summary>English · Early-hire bankruptcy fix</summary>

- Hiring a historical researcher in the first weeks and delegating no longer drives the institute into bankruptcy. After the first two years, if last year's trend would empty the cash within two years, the manager releases the costliest idle researcher. It also does so in the founding years if cash falls below six months of spending.
- Across 40 trials such bankruptcies fell from 36 to 2. The rule applies only to newly started careers; older saves replay unchanged.

</details>

## v0.31.0 · Atıf dizini

2026-12-19 15:32:27+03:00

- Literatür ve Yayınlar ekranlarında en çok atıf alan çalışmaları sıralayın. Atıf dizininden bir yayının kaynaklarını ve ona atıf yapan çalışmaları açın, özetleri okuyun ve önceki yayına dönün.

<details>
<summary>English · Citation index</summary>

- Sort Literature and Publications by citation count. Open the citation index to explore references and citing papers, read their summaries and return to the previous paper.

</details>

## v0.30.0 · Cihaz ve araştırma karşılaştırmaları

2026-12-19 15:21:06+03:00

- Cihaz pazarındaki Cihazlarım bölümü envanteri ve boş yerleri gösterir. Karşılaştır ile satın alırsanız ve beklerseniz ne değişeceğini görün. Seçtiğiniz konu için uygun yöntemleri, mevcut cihazları, nakdi ve arıza riskini karşılaştırın.
- Yeni araştırmada cihazsız çalışma ve pazardaki uygun modeller aynı yöntemle kıyaslanır. Ölçüm belirsizliği konumu, bobin etkisini ve aşınmayı hesaba katar. Yeni bilim dallarında hızlı ve hassas yöntem adları da görünür.
- Atölyede bakımın ölçüm belirsizliğine ve arıza riskine etkisi, kampüste yeni kanadın kapasiteye, verime ve giderlere etkisi görünür. Cihaz puanı güncel fiyat ve hassasiyeti kullanır. Prototipin arızalı teslim riski ve onarım bedeli gösterilir.

<details>
<summary>English · Device and research comparisons</summary>

- My devices shows your inventory and free slots. Compare buying with waiting, including compatible methods, available instruments, cash and breakdown risk for your selected topic.
- New research compares device-free work and compatible market models for the same method. Uncertainty reflects placement, coil interference and wear. Rapid and precision methods also have labels in the new disciplines.
- The workshop previews service effects on uncertainty and failure risk. Campus compares capacity, productivity and spending before and after expansion. Device ratings use current prices and precision. Prototype offers show delivery fault risk and repair cost.

</details>

## v0.29.0 · Bilim dallarına göre cihaz pazarı

2026-12-19 15:18:53+03:00

- Pazara EQU dönem raporlarından 132 model eklendi. 22 bilim dalı arasındaki 665 cihaz bağlantısını inceleyebilir, cihazları marka, dal ve açık araştırma konusuna göre süzebilirsiniz. Ortak cihazları birden çok dalda kullanabilirsiniz.
- Teknik ayrıntılarda üreticiler, öncüler, belgelenmiş fiyatlar, kullanım alanları ve riskler yer alıyor. COM arşivinde 150 şirket kaydı var. Bağlantılı şirketlerin fiyat, güvenilirlik ve inovasyon puanları oyun fiyatını, arıza riskini ve ölçüm hassasiyetini etkiliyor.

<details>
<summary>English · Equipment by discipline</summary>

- The market adds 132 models from EQU period reports. Browse 665 links across 22 disciplines, filter by brand, field or unlocked topic, and share instruments across departments.
- Specifications include makers, pioneers, documented prices, applications and risks. The COM archive contains 150 company records. Linked suppliers’ price, reliability and innovation scores influence game prices, failures and precision.

</details>

## v0.28.0 · Araştırma ve personel yönetimi

2026-12-19 15:17:18+03:00

- Yeni kariyerlerde araştırma duraklatılıp sürdürülebiliyor. Duraklayan proje para harcamaz ve ölçüm almaz. Teklifler 8 hafta ertelenebiliyor veya reddedilebiliyor.
- Cihazlar kullanıldıkça aşınıyor. Aşınan cihaz daha sık arızalanıyor ve daha gürültülü ölçüyor. Kalibrasyon cihazı yeniliyor, onarım kısmen düzeltiyor. Laboratuvar ve atölyede cihaz durumu ile son bakım tarihi görünüyor.
- Araştırmacıların motivasyonu, yorgunluğu ve 3 yıllık sözleşmesi var. Yorgun veya isteksiz ekip yavaş çalışıyor. Biten sözleşmeler ve rakip kurumların iş teklifleri karar kuyruğuna düşüyor; yenileme, karşı teklif veya ayrılma seçilebiliyor. Eski kayıtlar değişmeden açılıyor.

<details>
<summary>English · Research and staff management</summary>

- New careers can pause and resume research. A paused project costs nothing and takes no readings. Proposals can be postponed for 8 weeks or declined.
- Instruments wear with use. Worn instruments break more often and read noisier. Calibration restores them and repair helps partly. The lab and workshop show condition and last service.
- Researchers have motivation, fatigue and three-year contracts. Tired or unmotivated teams work slower. Ending contracts and rival job offers join the decision queue: renew, counter or let them go. Older saves open unchanged.

</details>

## v0.27.0 · On yedi yeni bilim dalı

2026-12-19 15:14:59+03:00

- Astronomiden nanoteknolojiye, farmakolojiden havacılığa 17 yeni dalda 311 araştırma konusu var. Her konu kendi tarihinde açılıyor ve önceki konulara dayanıyor.
- Bir dal, o dalın uzmanı işe alındığında açılıyor. Yeni dallar için 96 tarihî araştırmacı eklendi; Iijima, Fermi ve Goodenough gibi mevcut araştırmacılar artık yeni dallarını da açıyor.
- Kişi profillerinde ve devretme odağında açtığınız yeni dallar da görünüyor. Rakip kurumlar beş kurucu dalda kalıyor.
- 1900–2026 kariyerinin içeriği değiştiği için bu kariyerdeki eski kayıtlar açılmıyor.

<details>
<summary>English · Seventeen new fields of science</summary>

- There are 311 research topics in 17 new fields, from astronomy and nanotechnology to pharmacology and aerospace. Each topic opens in its own year and builds on earlier ones.
- A field opens when you hire one of its specialists. 96 historical researchers join the new fields, and researchers such as Iijima, Fermi and Goodenough now open their new fields too.
- Profiles and the delegation focus list the new fields you open. Rival institutes stay in the five founding fields.
- Because the 1900–2026 career content changed, older saves of that career will not open.

</details>

## v0.26.0 · Tıp ve laboratuvar cihazları

2026-12-19 14:56:53+03:00

- Tıp kariyerinde aynalı galvanometre, kapiler elektrometre, kimograf ve röntgen tüpü ilk yıldan itibaren pazarda. 1903’te daha hassas telli galvanometre de satışa çıkıyor.
- Pazar, kurumunuzun alanlarına özel cihazları önce gösteriyor. Kısa oyunda tıp ve kimya cihazlarıyla da doğrudan ölçüm yapabilirsiniz.

<details>
<summary>English · Medical and laboratory instruments</summary>

- Medical careers offer a mirror galvanometer, capillary electrometer, kymograph and X-ray tube from the first year. A more precise string galvanometer arrives in 1903.
- The market lists instruments for your departments first. Short games now support direct measurements with medical and chemistry instruments.

</details>

## v0.25.0 · Renkli menüler ve bildirimler

2026-12-19 14:51:56+03:00

- Masaüstünde ve mobilde her menü öğesinin bir simgesi, her bölümün kendine özgü bir rengi var. Telefonu çevirdiğinizde bölüm sırası aynı kalır. Mobil kurulum kartı da ekran yoğunluğu ayarına uyar.
- Sayı rozetleri okunmamış haberleri, yeni teklifleri, pazara gelen cihazları ve sürüm yeniliklerini gösterir. İlgili bölümü açınca rozet kalkar. Gelen kutusunda yalnızca okuduğunuz haberler sayaçtan düşer. Hareketi azalt ayarı rozetleri sabit tutar.

<details>
<summary>English · Menu colors and notifications</summary>

- Each menu item has an icon and each section has its own color on desktop and mobile. Sections stay in the same order when you rotate your phone. The mobile installation card also follows the display density setting.
- Badges count unread news, new proposals, newly available devices and release changes. Opening a section clears its badge. The inbox count drops only as you read messages. Reduced motion keeps badges still.

</details>

## v0.24.1 · Kimya laboratuvarına iletkenlik köprüsü

2026-12-19 14:46:44+03:00

- Yeni kimya laboratuvarları Abbe refraktometresinin yanında bir Kohlrausch iletkenlik köprüsüyle başlar. Kimyanın elektrik ölçümü isteyen konuları ilk günden açılabilir; yalnızca optik cihazla başlayan kimya kariyerleri bu konulara giremediği için gelirsiz kalıp iflas ediyordu. Mevcut kayıtlar cihazlarını korur.

<details>
<summary>English · A conductivity bridge for chemistry labs</summary>

- New chemistry labs start with a Kohlrausch conductivity bridge next to the Abbe refractometer. Chemistry's electrical topics open from day one; careers that began with only the optical instrument could not reach them, ran out of income and went bankrupt. Existing saves keep their equipment.

</details>

## v0.24.0 · Sürüm adları ve yol haritası

2026-12-19 14:34:09+03:00

- Ana menüde güncel sürümün, değişiklik günlüğünde ise her sürümün adı seçtiğin dilde görünür.
- Projenin kök dizininde sürüm geçmişini CHANGELOG.md, planlanan işleri PLANNING.md dosyasında bulabilirsin.
- Yerel oda sunucusunun başlatılırken kapanmasına neden olan hata düzeltildi.

<details>
<summary>English · Release names and roadmap</summary>

- The main menu shows the current release name and the changelog lists every release by name in your chosen language.
- The project root now includes the release history in CHANGELOG.md and planned work in PLANNING.md.
- Fixed the local room server exiting during startup.

</details>

## v0.23.0 · Bilim dalları arasında yakınlık

2026-12-19 14:24:09+03:00

- Bilim dalları artık 22 dallık bir yakınlık haritasına bağlı: fizik elektrik-elektroniğe, malzemeye ve oradan nanoteknolojiye; biyoloji tıbba, farmakolojiye ve sinir bilimlerine; matematik bilgisayar bilimlerine ve yapay zekâya yakındır. Yeni 17 dal, içerikleri eklendiğinde bu haritayla kendiliğinden oynanabilir olacak.
- Tek dalla başlayan kariyerlerde odak avantajı kademeli: yakın dallara genişlemek hızın ve ölçüm hassasiyetinin çoğunu korur, uzak dallara dağılmak hızı ×0,90'a kadar düşürür. Son projeler daha ağır sayılır; kendi işine dönünce avantaj geri gelir.
- Yayınların komşu dallara deneyim taşır. Ekipte yakın dalın uzmanı varsa ekibe katkı verir ve yayın o dala da ortak yayın olarak sayılır; ortak yayınlar dal genişliği ödülüne de katılır.

<details>
<summary>English · Discipline affinities</summary>

- Disciplines now sit on an affinity map of 22 fields: physics is close to electronics, materials and from there nanotechnology; biology to medicine, pharmacology and neuroscience; mathematics to computer science and AI. The 17 new fields will use this map as soon as their content arrives.
- In single-field careers the focus advantage is graded: expanding into nearby fields keeps most of the speed and precision, scattering over distant fields drops speed to as low as ×0.90. Recent projects weigh more, and returning to your own work restores the edge.
- Papers carry experience into nearby fields. A specialist of a nearby field helps the team and makes the paper a joint paper in that field too; joint papers also count toward the breadth reward.

</details>

## v0.22.0 · Ana menü ve haftalık plan

2026-12-19 14:18:44+03:00

- Uygulama olarak kurulan oyun artık ana menüyle açılır: devam et, yeni kariyer, kayıtlar, ayarlar ve yardım. Tarayıcıda ana menüye Sistem bölümünden ulaşılır.
- Üst çubuk, akademi kariyerlerinde kurumun itibarının yanında senin kişisel itibarını da gösterir. Telefonda ×4 ve ×16 hızları kaldırıldı.
- Kurum özeti yaklaşan son tarihleri (hakem kararı, fonun yeniden açılması, mektup yanıtı, kongre, inşaat, ödüller) ve araştırma tablosunda geçen süreyle haftalık gideri gösterir.
- Gelen kutusu Karar, Araştırma, Fon ve para, Rakip ve dergi, Kurum ve Dünya sekmeleriyle süzülür.
- Finans ekranında ay, çeyrek ve yıl için plan ile gerçekleşen karşılaştırması ve nakdin yaklaşık bitiş tarihi var. Oyun sonu rakiplerle karşılaştırma tablosu ve katkıların zaman çizelgesini gösterir.

<details>
<summary>English · Main menu and weekly planning</summary>

- The installed app now opens on a main menu: continue, new career, saves, settings and help. In a browser tab the main menu is under System.
- In academy careers the top bar shows your personal reputation beside the institute's. Phones no longer offer ×4 and ×16 speeds.
- The overview lists upcoming dates (referee decisions, grants reopening, letter replies, congresses, construction, prizes) and adds elapsed time and weekly cost to the research table.
- The inbox filters by Decision, Research, Funds, Rivals, Institute and Global.
- Finance compares plan and actual by month, quarter and year and estimates when cash runs out. The end of the game shows a comparison with rivals and a timeline of your contributions.

</details>

## v0.21.2 · 1900 laboratuvarında doğru cihazlar

2026-12-19 14:16:23+03:00

- 1900 başlangıç cihazları düzeltildi. Biyoloji ışık mikroskobuyla, kimya Abbe refraktometresiyle, matematik hesap cetveliyle, tıp kapiler elektrometreyle başlar. Her cihazın kendi çizimi vardır ve ilgili dalın ilk projesinde kullanılabilir. Fizik ve önceki kayıtlar değişmedi.

<details>
<summary>English · Period-accurate instruments</summary>

- Corrected the 1900 starting equipment. Biology starts with a light microscope, chemistry with an Abbe refractometer, mathematics with a slide rule and medicine with a capillary electrometer. Each has its own artwork and works on an opening project in its field. Physics and existing saves are unchanged.

</details>

## v0.21.1 · Dala göre başlangıç cihazları

2026-12-19 14:09:28+03:00

- Yeni kariyerlerde başlangıç cihazları seçilen dala göre belirlenir. Tıp laboratuvarına artık prizma tezgâhı ve indüksiyon bobini verilmez. Mevcut kayıtlar cihazlarını korur.

<details>
<summary>English · Field-specific starting equipment</summary>

- Starting equipment now follows the chosen discipline. New medical labs no longer receive a prism bench and induction coil. Existing saves keep their equipment.

</details>

## v0.21.0 · Kişiye özel uzmanlaşma

2026-12-19 14:03:03+03:00

- Uzmanlaşma süresi artık araştırmacının ustalığına, çalışma tarzına, bilim dalına ve eğitim modeline göre değişir. Model değiştirince birikmiş puanlar korunur.
- Profillerde kalan süreyi, eğitim seçiminde ise her dal için eğitim öncesi ve sonrası tahminleri görebilirsin. Ustalığı 20 olanlar da yeni bir alanda uzmanlaşmak için eğitim modeli değiştirebilir.

<details>
<summary>English · Individual specialization</summary>

- Time to specialize now depends on skill, working style, discipline and training model. Changing models preserves earned points.
- Profiles show remaining work weeks. Compare estimates by field before and after training, and change models even at skill 20 to learn new specialties.

</details>

## v0.20.0 · Ekip uzmanlığı ve araştırma odağı

2026-12-19 14:01:11+03:00

- Yeni kariyerlerde kurucu seçtiğin dalda uzmanlaşır. İşe aldığın bilim insanlarının uzmanlık alanları kalıcı olarak açılır. Önceki kayıtlar kendi kurallarıyla devam eder.
- Tek dalda çalışan kurumlar 1,15 kat hızlı araştırma yapar. Kendi ölçümlerindeki belirsizlik 0,90 ile çarpılır.
- Proje ekibi sınırı üç kişiden başlar. İkinci yayın dalından itibaren her yeni dal ekibe bir kişilik yer ve taban fon tutarının onda biri kadar ek destek kazandırır.

<details>
<summary>English · Team expertise and research focus</summary>

- In new careers the founder specializes in your starting field. Hiring scientists permanently opens their specialties. Existing saves keep their original rules.
- Institutes working in one field research 1.15 times as fast. Uncertainty in their own measurements is multiplied by 0.90.
- Project teams start with three seats. Each published discipline after the first adds one seat and one tenth of the base grant amount.

</details>

## v0.19.0 · Tek dalla başlangıç ve sürüm göstergesi

2026-12-19 13:54:16+03:00

- Oyun sürümü artık yeni kariyer ekranında ve oyun boyunca üst çubukta görünür.
- Kariyere tek bir bilim dalıyla başlarsın. İlk işe alımdan sonra diğer dallarda da araştırma yapabilirsin.

<details>
<summary>English · Single-field starts and version display</summary>

- The game version now appears in career setup and in the top bar throughout the game.
- Choose one starting discipline. After your first hire, you can research other fields too.

</details>

## v0.17.0 · Araştırma deneyimi ve uzmanlık

2026-12-19 13:38:20+03:00

- Araştırmacılar çalıştıkları her dalda ayrı deneyim kazanır. 13 haftada +4 verim, 26 haftada kalıcı uzmanlık ve +9 verim kazanırlar. Aynı kişi birden fazla dalda uzmanlaşabilir.
- Profiller alan ilerlemesini, proje ekranı ekip üyelerinin alan katkılarını gösterir. Eski kayıtlardaki çalışma haftaları geçmiş sonuçlar değişmeden hesaba katılır.

<details>
<summary>English · Research experience and specialties</summary>

- Researchers gain experience separately in each field. After 13 working weeks they gain +4 productivity. After 26 weeks they specialize permanently and receive +9 instead. Each person can specialize in multiple disciplines.
- Profiles show field progress and projects show team members’ field bonuses. Work in older saves counts without changing past results.

</details>

## v0.16.0 · Yeni dallara açılma

2026-12-19 13:30:42+03:00

- Başlangıç dalın ne olursa olsun dönemin tüm bilim insanlarını işe alabilirsin. İlk işe alımdan sonra beş dalda da proje başlatabilir ve yönetimi istediğin dala yönlendirebilirsin. Uzmanlık eşleşmesi çalışmayı hızlandırır.

<details>
<summary>English · Expanding into new fields</summary>

- Recruit any scientist of the era regardless of your starting discipline. After your first hire, start projects and delegate research across all five disciplines. Matching specialties still speed up research.

</details>

## v0.15.0 · Tarihsel bilim insanları ve eğitim

2026-12-19 13:11:09+03:00

- Personel ekranında kariyer yılına ve bilim dalına uygun tarihsel bilim insanlarını işe alabilirsin. Dönem bittiğinde kadroyu başka bir araştırmacı devralır. Yayın ve ödüller ilk sahibinde kalır.
- Bilim İnsanları ekranında her araştırmacı için 16 eğitim modeli arasından o yıl ve dalda açık olanları seçebilirsin. Modeller ücret, ustalık artışı, eğitim aralığı ve çalışarak öğrenme hızını belirler.

<details>
<summary>English · Historical scientists and training</summary>

- Hire historical scientists from your discipline and era on the Staff screen. A regular researcher takes over at the end of the period. Publications and awards stay with their original recipients.
- On the Scientists screen, choose from 16 education models as they become available for each researcher’s field and year. Models determine tuition, skill gain, training intervals and learning speed on projects.

</details>

## v0.14.0 · Tek dallı kariyer ve bilim ekonomisi

2026-12-19 12:59:49+03:00

- Yeni kariyer tek bir bilim dalıyla başlar; hiçbir dal önceden seçili gelmez. Laboratuvarına ve kendine ad verebilirsin.
- Yeni kariyerlerde para bilime bağlı: kurumun son on yıldaki yayın kalitesi yıllık desteği ve fon tutarlarını belirler. Bir bulguyu ilk yayımlayan kurum öncelik ödülü ve itibar kazanır.
- Yeni kariyerlerde konular araştırma raporlarındaki tarihlere göre açılır ve ön koşulları raporlardan gelir.
- Fon daralmaları artık tarihteki ekonomik krizlere ve topyekûn savaşlara denk gelir. Fon tutarları yılın kamu fon iklimini ve kurulan fon kuruluşlarını izler.
- Cihazlar araştırma raporlarındaki gerçek cihaz sınıflarının ortaya çıktığı yıllarda satışa çıkar; 1961'de lazer girişimölçer, 1981'de sayısal veri toplayıcı eklenir. Bakım yükü yüksek cihazlar daha sık arızalanır, tedarikçi sayısı arttıkça fiyatlar düşer. Prizma tezgâhı daha hassas başlar.
- Yeni kariyerlerde dönemin koşulları araştırma raporlarından gelir: dergiler çoğaldıkça hakem süresi kısalır, iletişim hızlandıkça rakip yayınlarını daha erken öğrenirsin, etik kurallar biyoloji ve tıp projelerinin kurulumunu pahalılaştırır, kamuoyu yıllık desteği, patent iklimi yayın teliflerini biraz değiştirir. Dönemin ünlü yanılgıları (N-ışınları, soğuk füzyon gibi) sürdükçe o dalın ölçümleri daha yanıltıcı olur. Fon çağrıları sayfasındaki "Dönemin koşulları" kartı bunları gösterir.
- Cihaz kataloğu 76 modele çıktı. Biyoloji, tıp, matematik ve kimyanın kendi cihazları var: ışık mikroskobundan uzun okuma dizileyiciye, röntgen tüpünden fMRI'ya, mekanik hesap makinesinden eksa ölçekli süperbilgisayara, kütle spektrografından otonom kimya laboratuvarına. Her dalda yaklaşık 10–20 yılda bir daha hassas yeni bir cihaz çıkar. Pazar yalnızca genel cihazları ve kendi dalının cihazlarını, çıkış yılına göre gösterir. Biyoloji kariyeri ışık mikroskobuyla, tıp kariyeri röntgen tüpüyle başlar.
- Oyun rehberi farklı dallardaki konuları önerir, gerektiğinde araştırmacı alımı, cihaz ve fon başvurusu önerir ve belirsiz sonuçta daha fazla ölçüm ister.
- Yönetimi devretme en fazla 10 hafta sürer ve Masa'nın en altında, varsayılan olarak kapalı bir bölümdedir.
- Kurum ve sistem menüsündeki satırlarda simgeler var.

<details>
<summary>English · Single-field careers and the science economy</summary>

- A new career starts with a single discipline, and none is preselected. You can name your laboratory and yourself.
- In new careers money follows science: the institute's last ten years of publications set its annual support and grant sizes. The first institute to publish a finding earns a priority award and reputation.
- In new careers topics open on the dates given in the research reports, and their prerequisites come from the reports.
- Funding squeezes now match historical economic crises and total wars. Grant sizes follow the year's public funding climate and the funding agencies founded so far.
- Devices go on sale in the years their real instrument classes appeared in the research reports; a laser interferometer arrives in 1961 and a digital data logger in 1981. Demanding devices break more often, and prices fall as more suppliers enter. The prism bench starts more precise.
- In new careers the conditions of the day come from the research reports: review gets shorter as journals multiply, faster communication brings rival papers sooner, ethics rules make biology and medicine projects cost more to set up, public opinion nudges annual support and the patent climate nudges paper royalties. While a famous error of the day runs (N-rays or cold fusion, for example), readings in its field mislead more. The "Conditions of the day" card on the funding calls page shows all of this.
- The device catalogue grew to 76 models. Biology, medicine, mathematics and chemistry have their own instruments: from the light microscope to the long-read sequencer, the X-ray tube to fMRI, the mechanical calculator to the exascale supercomputer, and the mass spectrograph to the autonomous chemistry lab. Every field gets a more precise new device roughly every 10 to 20 years. The market lists general devices and your own field's instruments by year of release. A biology career starts with a light microscope, a medicine career with an X-ray tube.
- The guide suggests topics across fields, recommends hiring, devices and grant applications when needed, and asks for more readings when a result is unclear.
- Delegation lasts at most 10 weeks and sits in a section at the bottom of the Desk, closed by default.
- Rows in the institute and system menu have icons.

</details>

## v0.13.0 · Bilim ve eğitim arşivleri

2026-12-19 12:50:45+03:00

- Araştırma Merkezi ve proje sayfalarında beş dala bağlı 223 araştırmacı profili ve 16 eğitim kaydı var. Döneme göre süzebilir, ad ve uzmanlık arayabilirsin.

<details>
<summary>English · Science and education archives</summary>

- Browse 223 researcher profiles and 16 education records across five disciplines in the Research Center and project pages. Filter by period or search by name and specialty.

</details>

## v0.11.0 · Açılışta kurulum ve tam ekran

2026-12-19 07:38:57+03:00

- Ana ekranda ve yeni kariyerin ilk adımında oyunu uygulama olarak yükleyebilir veya desteklenen tarayıcılarda doğrudan tam ekran oynayabilirsin. Bu seçeneklere Ayarlar’dan da ulaşabilirsin.
- Yeni sürümlere geçerken açık oyun sekmeleri güncellenir. Çevrimdışı oynama desteği korunur.

<details>
<summary>English · Installation and full screen at launch</summary>

- Install the game or play in full screen on supported browsers from the home screen or the first step of a new career. Both options are also available in Settings.
- Open game tabs refresh when a new release takes over. Offline play remains available.

</details>

## v0.10.1 · Yatay ekranda ölçek düzeltmesi

2026-12-19 07:37:07+03:00

- Yatay görünümde bilgi şeridi, kartlar, menü, haberler ve araştırma ekranları seçilen yoğunluğu ve ölçeği izler. Telefonu çevirince ayarlar korunur.

<details>
<summary>English · Landscape scaling fix</summary>

- Landscape status, cards, menus, inbox and research views follow the chosen density and scale. Preferences persist across rotation.

</details>

## v0.10.0 · Uygulama olarak kurulum

2026-12-19 07:34:52+03:00

- Ayarlar’dan oyunu uygulama olarak yükleyip simgesinden açabilirsiniz. Oyun, sekmeler ve adres çubuğu olmadan ayrı bir pencerede çalışır.

<details>
<summary>English · App installation</summary>

- Install the game from Settings and launch it from its icon to play in a separate window without tabs or an address bar.

</details>

## v0.9.0 · Yatay telefon düzeni

2026-12-19 07:32:24+03:00

- Yatay oyun düzeni telefonu çevirince açılır. Üst şeritten kurum bilgilerine, beş gruplu menüden oyun ekranlarına ulaşabilirsiniz. Ayarlardan önceki düzene dönebilirsiniz.
- Çift sütunda laboratuvar ile cihaz ayrıntıları, haberler ile içerikleri ve araştırma planı ile maliyetleri yan yana açılır. Küçük yatay ekranlarda zaman ve menü tek sırayı paylaşır.

<details>
<summary>English · Landscape phone layout</summary>

- Turn your phone sideways for a linked status bar and five menu groups. Restore the previous layout in settings.
- Two columns pair the lab with device details, messages with their contents and research plans with costs. Time controls and navigation share one row on small landscape screens.

</details>

## v0.8.0 · Mobil görünüm ayarları

2026-12-19 07:23:09+03:00

- Mobil görünümde dört yoğunluk, ayarlanabilir ölçek, kaydırınca küçülen üst panel ve yatay ekranda iki sütun seçebilirsiniz.
- Alt menüyü 5–7 simgeyle kişiselleştirebilir, simge adlarını gizleyebilir ve düzeni sıfırlayabilirsiniz.
- Adayları, cihazları ve projeleri listede karşılaştırın. Aday, cihaz ve öneri ayrıntıları alttan açılır.
- Mobil masaya kurum puanı, bilim bülteni ve duraklatma, hız, sonraki olay ve tek hafta kontrolleri eklendi.

<details>
<summary>English · Mobile layout settings</summary>

- Mobile layout offers four densities, adjustable scale, a collapsing header and two landscape columns.
- Customise 5–7 bottom tabs, hide labels or reset the layout.
- Compare candidates, equipment and projects in lists. Candidate, equipment and proposal details open in a bottom sheet.
- The mobile desk now includes the institute score, science bulletin, pause, playback speeds, next event and single-week controls.

</details>

## v0.7.0 · Deney protokolleri ve rakip stratejileri

2026-12-19 07:04:44+03:00

- Yeni beş dallı kariyerlerde hızlı tarama ve hassas ölçüm seçenekleri açıldı. Rakipler dönemsel uzmanlık, ilk yayın ve doğrulama hedeflerine göre konu seçiyor. Eski kayıtların simülasyon kuralları korundu.
- Aday, kurucu, araştırmacı, kurum ve cihaz kartlarında ağırlıklı puanlar ve dokunarak açılan ayrıntılar eklendi.
- Bilim bülteni, dergi rehberi, genişletilmiş yayın özetleri, 11 kaynaklı tarih kaydı ve yakında açılacak dalların listesi eklendi.
- Ayarlardan para birimi simgesini, açıklama uzunluğunu, ana ekran bildirimlerini ve bülten sıklığını seçebilirsiniz.

<details>
<summary>English · Experimental protocols and rival strategies</summary>

- New five-field careers offer screening and precision methods. Rivals weigh rotating specialties, priority and replication. Existing saves retain their simulation rules.
- Candidate, founder, researcher, institute and device cards now show weighted scores with expandable details.
- Added a science bulletin, journal guide, expanded paper summaries, 11 sourced history entries and a preview of upcoming fields.
- Settings now control the currency symbol, description length, dashboard notifications and bulletin frequency.

</details>

## v0.6.1 · Dünya tohumu açıklaması

2026-12-19 06:46:31+03:00

- Yeni kariyer ekranında dünya tohumu, varsayılan 1900 değeri ve rastgele dünya seçimi açıklandı.

<details>
<summary>English · World seed guide</summary>

- New career setup now explains world seeds, the 1900 default, and random world selection.

</details>

## v0.6.0 · Saatli sürüm geçmişi

2026-12-19 06:44:57+03:00

- Oyun menüsüne sürüm numarası ve saatli değişiklik günlüğü eklendi. Geçmiş sürümler arşivlendi.

<details>
<summary>English · Timestamped release history</summary>

- Added the game version and a timestamped changelog to the menu. Earlier releases are included.

</details>

## v0.5.1 · Danışmanın yerel adı

2026-12-19 06:42:11+03:00

- Danışmanın adı Türkçede Dr. Ece Bilge, İngilizcede Dr. Alex Sage oldu.

<details>
<summary>English · Localized advisor name</summary>

- The advisor is now Dr. Ece Bilge in Turkish and Dr. Alex Sage in English.

</details>

## v0.5.0 · Kariyer başarıları ve bilimsel danışman

2026-12-19 06:36:27+03:00

- Sekiz kariyer başarısı, on dönem görevi ve duruma göre öneri veren bilimsel danışman eklendi.

<details>
<summary>English · Career achievements and scientific advisor</summary>

- Added eight career achievements, ten period challenges, and a scientific advisor who responds to game state.

</details>

## v0.4.1 · İlk makale rehberi

2026-12-19 06:29:32+03:00

- İlk makaleye kadar oyuncuyu yönlendiren etkileşimli rehber eklendi.
- Laboratuvar ve kampüs, oyun verisinden üretilen piksel görünümlerine geçti.

<details>
<summary>English · First paper tutorial</summary>

- Added an interactive guide through the first publication.
- Lab and campus scenes now render pixel art from game data.

</details>

## v0.4.0 · Dal seçimi ve kayıt yuvaları

2026-12-19 06:15:19+03:00

- Başlangıçta 1–5 bilim dalı seçimi ve on kayıt yuvası eklendi.
- Kampüs genişletmesi, bilim insanı kariyerleri, konferans, yazışma, uluslararası sıralama, ödüller ve kişisel itibar eklendi.
- Finansman ve iflas dengelendi. Yayın özetleri ve kaynaklı tarih seçkisi eklendi.

<details>
<summary>English · Field selection and save slots</summary>

- Added starting discipline selection and ten save slots.
- Added campus expansion, scientist careers, conferences, correspondence, international standings, awards, and personal reputation.
- Rebalanced funding and insolvency. Added research briefs and sourced historical highlights.

</details>

## v0.3.1 · Araştırma taslakları

2026-12-19 05:49:34+03:00

- Kaynakları eksik araştırmaların taslak olarak saklanması ve tekrar kontrol edilmesi eklendi.

<details>
<summary>English · Research drafts</summary>

- Added drafts and requirements revalidation for research awaiting resources.

</details>

## v0.3.0 · İki dilli arayüz

2026-12-19 05:46:05+03:00

- İki dilli mobil ve masaüstü arayüzü araştırmaya, kararlara ve haberlere bağlandı.
- Proje planlama, hakem koşulları, cihaz değiştirme ve bütçe tahminleri eklendi.

<details>
<summary>English · Bilingual interface</summary>

- Connected the bilingual mobile and desktop interface to research, decisions, and news.
- Added project planning, peer-review criteria, device replacement, and budget forecasts.

</details>

## v0.2.0 · 2026’ya uzanan kariyer

2026-12-19 05:33:58+03:00

- Beş dallı kariyer 2026’ya uzatıldı ve tarih araştırma raporları işlendi.

<details>
<summary>English · Career through 2026</summary>

- Extended the five-discipline career to 2026 and ingested historical research reports.

</details>

## v0.1.0 · İlk tek oyunculu önizleme

2026-12-19 04:38:15+03:00

- İlk tek oyunculu önizleme yayımlandı.

<details>
<summary>English · First single-player preview</summary>

- Published the first single-player preview.

</details>
