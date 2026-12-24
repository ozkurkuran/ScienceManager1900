import type { ChapterGoal } from "../../../../../packages/engine";

/** Texts of the chapters, Turkish and English divided by a bar; other languages are in text.ts. */

/** Name and opening line of each chapter, in the order of `chapterYears`. */
export const CHAPTERS: readonly { name: string; intro: string; notice: string }[] = [
  {
    name: "Küçük oda, büyük sorular|Small room, big questions",
    intro: "Gaz lambasının altında birkaç tezgâh ve bir defter var. Adını henüz kimse bilmiyor.|A few benches and a notebook under a gas lamp. Nobody knows your name yet.",
    notice: "Gaz lambası camı. Kırılmaz demiyoruz, zor kırılır.|Gas lamp glass. We do not say unbreakable, only stubborn.",
  },
  {
    name: "Adını duyurma yılları|Making a name",
    intro: "Dergiler artık mektuplarına yanıt veriyor. Şimdi kalıcı bir iz bırakma zamanı.|The journals answer your letters now. Time to leave a lasting mark.",
    notice: "Duvar telefonu. Konuşmadan önce kolu çevirin.|Wall telephone. Turn the crank before speaking.",
  },
  {
    name: "Kıt yıllar|Lean years",
    intro: "Malzeme az, haberler ağır. İşini bilen küçük ekipler ayakta kalıyor.|Supplies are short and the news is heavy. Small teams that know their work endure.",
    notice: "İkinci el önlük alınır, yamalısı da olur.|Second-hand coats bought, patched ones too.",
  },
  {
    name: "Elektrikli yıllar|Electric years",
    intro: "Laboratuvara elektrik ışığı ve bir radyo geldi. Herkes daha hızlı konuşuyor.|Electric light and a radio have reached the laboratory. Everyone talks faster.",
    notice: "Ampul ve radyo tamiri. Akşamları da açığız.|Bulbs and radios repaired. Open in the evenings.",
  },
  {
    name: "Dar bütçe, büyük makineler|Tight budgets, large machines",
    intro: "Para azaldı, cihazlar büyüdü. Neyi ölçeceğini iyi seçmen gerekiyor.|Money is scarcer and the machines are larger. Choose well what you measure.",
    notice: "Daktilo şeridi, toptan fiyatına.|Typewriter ribbon at wholesale prices.",
  },
  {
    name: "Yeniden kurulan dünya|A world rebuilt",
    intro: "Fonlar geri döndü, beyaz önlükler çoğaldı. Bilim artık kalabalık bir iş.|The funds are back and white coats are everywhere. Science has become a crowded trade.",
    notice: "Çelik dolap ve floresan tüp. Kurulum bizden.|Steel cabinets and fluorescent tubes. Fitting included.",
  },
  {
    name: "Dönen bantlar|Spinning tapes",
    intro: "Köşedeki bant makinesi durmadan dönüyor. Hesap bekletmiyor, artık soru bekleniyor.|The tape machine in the corner never stops. Sums no longer keep you waiting; good questions do.",
    notice: "Kart delinir. Hızlıyız, sessiz değiliz.|Cards punched. We are fast, not quiet.",
  },
  {
    name: "Ekranların ışığı|The glow of screens",
    intro: "Yeşil ekranlar masalara kondu. Eski defterlerin yanında yeni bir dil öğreniliyor.|Green screens have landed on the desks. A new language is learned beside the old notebooks.",
    notice: "Satılık terminal. Yeşil ekran, az kullanılmış.|Terminal for sale. Green screen, lightly used.",
  },
  {
    name: "Bağlanan laboratuvarlar|Connected laboratories",
    intro: "Mektupların yerini ağ aldı. Rakibin haberi artık aynı gün masanda.|The network has replaced the letters. News of your rival reaches your desk the same day.",
    notice: "Modem kurulur. Telefonu kapatmayı unutmayın.|Modems installed. Remember to hang up the phone.",
  },
  {
    name: "Veri bolluğu|A wealth of data",
    intro: "Ölçüm çok, dikkat az. Kalabalıkta duyulan ses, güvenilir olandır.|Measurements are plentiful, attention is not. In a crowd the voice people hear is the one they trust.",
    notice: "Veri yedekleme. Dün yapmanız gerekiyordu.|Data backup. You should have done it yesterday.",
  },
  {
    name: "Açık bilim|Open science",
    intro: "Veriler paylaşılıyor, sonuçlar yeniden sınanıyor. Kurumunun mirası bu yıllarda yazılacak.|Data are shared and results are tested again. Your institute’s legacy will be written in these years.",
    notice: "Kitaplık rafı. Evet, hâlâ kitap okuyan var.|Bookshelves. Yes, people still read.",
  },
  {
    name: "Onarılabilir yıllar|Repairable years",
    intro: "Takvimin bundan sonrasını biz uydurduk. Cihazların vidası geri geldi, çatıda bahçe var, sorular yine seni bekliyor.|From here on we made the calendar up. Instruments have screws again, there is a garden on the roof, and the questions still wait for you.",
    notice: "Tornavida takımı. Yapıştırıcı satmıyoruz, ilke meselesi.|Screwdriver sets. We do not sell glue, as a matter of principle.",
  },
  {
    name: "Gece vardiyası|The night shift",
    intro: "Geceleri robot kollar ölçüyor, ekip sabah çayını sıcak içiyor. Hangi soruyu soracağınıza hâlâ siz karar veriyorsunuz.|Robot arms measure through the night and the team drinks its morning tea hot. Which question to ask is still up to you.",
    notice: "Robot kol ayarı. Bir daha çayınızı devirmez.|Robot arms adjusted. Yours will not knock the tea over again.",
  },
  {
    name: "Rafta iki yüzyıl|Two centuries on the shelf",
    intro: "Raftaki ilk defter neredeyse iki yüz yaşında. Son sayfaları da ilk günkü merakla doldur.|The first notebook on the shelf is almost two hundred years old. Fill the last pages as curiously as the first.",
    notice: "Kâğıt defter. Şarj istemez.|Paper notebooks. No charging needed.",
  },
];

export type GoalText = {
  /** Short name of the ambition. */
  name: string;
  /** What must be done, with {n}. */
  task: string;
  how: string;
  route: string;
  /** Newspaper headline when it is reached, with {n}. */
  headline: string;
  /** Object kept on the laboratory shelf. */
  trophy: string;
};

export const GOALS: Record<ChapterGoal, GoalText> = {
  priority: {
    name: "İlk sen bul|Be the first",
    task: "{n} soruda ilk olumlu sonucu sen yayımla.|Publish the first positive result on {n} questions.",
    how: "Kimsenin yanıtlamadığı sorulardan başla. Rakibin önce yayımlarsa öncelik ona geçer.|Start with questions nobody has answered. If a rival publishes first, the priority is theirs.",
    route: "/research/proposals",
    headline: "{n} soruya ilk yanıt aynı laboratuvardan|First answers to {n} questions from one laboratory",
    trophy: "Altın kalem|Golden pen",
  },
  fresh: {
    name: "Çağın sorularını yanıtla|Answer the age",
    task: "Bu dönemde açılan konularda {n} makale yayımla.|Publish {n} papers on questions that open in this period.",
    how: "Tekliflerde en yeni konuları seç. Eski sorular bu hedefe sayılmaz.|Choose the newest topics among the proposals. Older questions do not count here.",
    route: "/research/proposals",
    headline: "Çağın {n} sorusu bu kurumda işlendi|{n} questions of the age taken up by one institute",
    trophy: "Yıldız küresi|Celestial globe",
  },
  verify: {
    name: "Güvenilen ses|The trusted voice",
    task: "Başka kurumların {n} bulgusunu bağımsız doğrula.|Independently verify {n} findings of other institutes.",
    how: "Olumlu bir rakip bulgusunu kendi ölçümlerinle sına. Ortak veriyle yapılan doğrulama sayılmaz.|Test a rival’s positive finding with your own readings. Verification with shared data does not count.",
    route: "/literature",
    headline: "{n} bulgu yeniden sınandı, hepsi ayakta|{n} findings tested again, all still standing",
    trophy: "Denge terazisi|Brass balance",
  },
  rigor: {
    name: "Hata payını yen|Beat the error",
    task: "En az iki hata grubuyla desteklenen {n} makale yayımla.|Publish {n} supported papers with at least two error groups.",
    how: "İlk ölçümden sonra cihazı kalibre edip yeniden ölç. Göndermeden önce hata grubu sayısına bak.|Calibrate the instrument after the first reading and measure again. Check the number of error groups before you submit.",
    route: "/research",
    headline: "Hata payı yenildi: {n} sağlam makale|Error beaten: {n} solid papers",
    trophy: "Pirinç kronometre|Brass chronometer",
  },
  top: {
    name: "Zor kapıyı çal|Knock on the hard door",
    task: "En seçici dergide {n} makale yayımla.|Publish {n} papers in the most selective journal.",
    how: "Daha çok ölçüm al, ikinci bir hata grubu ekle ve en seçici dergiye gönder.|Take more readings, add a second error group and submit to the most selective journal.",
    route: "/research",
    headline: "En zor dergi {n} kez kapı açtı|The hardest journal opened its door {n} times",
    trophy: "Defne çelengi|Laurel wreath",
  },
  breadth: {
    name: "Dalları buluştur|Bring the fields together",
    task: "{n} ayrı dalda en az ikişer makale yayımla.|Publish at least two papers in each of {n} fields.",
    how: "Henüz iki makalen olmayan dallardan konu seç. Yeni bir uzman yeni dallar açar.|Pick topics in fields where you do not have two papers yet. A new specialist opens new fields.",
    route: "/research/proposals",
    headline: "Tek çatı altında {n} bilim dalı|{n} fields of science under one roof",
    trophy: "Pusula|Compass",
  },
  school: {
    name: "Bir okul kur|Found a school",
    task: "Ekibine {n} eğitim ver.|Give your team {n} training courses.",
    how: "Personel sayfasından araştırmacılarını sırayla eğitime gönder. Eğitimler arasında bekleme süresi var.|Send your researchers on courses in turn from the staff pages. Each needs time between courses.",
    route: "/scientists",
    headline: "Laboratuvardan okul çıktı: {n} eğitim|A laboratory becomes a school: {n} courses",
    trophy: "Baykuş heykeli|Owl statuette",
  },
  modern: {
    name: "Yeni aletler getir|Bring in new instruments",
    task: "{n} cihaz al veya modernize et.|Buy or modernise {n} instruments.",
    how: "Cihaz pazarına ve atölyeye bak. Karar vermeden önce bütçende en az yarım yıllık gider bırak.|Visit the market and the workshop. Keep at least half a year of costs in the budget before you decide.",
    route: "/devices/market",
    headline: "Tezgâhlar yenilendi: {n} yeni alet|Benches renewed: {n} new instruments",
    trophy: "Cam prizma|Glass prism",
  },
  lead: {
    name: "Listenin başına geç|Lead the table",
    task: "Toplam {n} hafta sıralamanın başında kal.|Spend {n} weeks in all at the head of the standings.",
    how: "Son beş yılın yayınları puanlanır. Öncelik, doğrulama, seçici dergi ve iki hata grubu daha çok puan getirir.|Papers of the last five years earn points. Priority, verification, selective journals and two error groups earn more.",
    route: "/publications",
    headline: "Toplam {n} hafta zirvede|{n} weeks at the top",
    trophy: "Gümüş kupa|Silver cup",
  },
  cited: {
    name: "Kaynakçalara gir|Enter the references",
    task: "Rakip kurumlardan {n} atıf al.|Earn {n} citations from rival institutes.",
    how: "Rakiplerin de çalıştığı konularda erken ve olumlu sonuç yayımla. Onlar yazdıkça atıfların artar.|Publish early, positive results on questions your rivals also study. Citations grow as they write.",
    route: "/publications",
    headline: "Herkes aynı kurumu gösteriyor: {n} atıf|Everyone points to one institute: {n} citations",
    trophy: "Yaldızlı cilt|Gilt volume",
  },
  prize: {
    name: "Jüriyi ikna et|Win over the jury",
    task: "{n} bilim ödülü kazan.|Win {n} scientific awards.",
    how: "Yıl sonu jürisi seçici dergiye, iki hata grubuna, önceliğe ve bağımsız doğrulamaya puan verir.|The year-end jury rewards selective journals, two error groups, priority and independent verification.",
    route: "/honors",
    headline: "Jüri aynı adı {n} kez okudu|The jury read out one name {n} times",
    trophy: "Altın madalya|Gold medal",
  },
};

/** Fictional heads of the three rival groups; one takes over about every thirty years. */
export const HEADS: Record<number, { names: readonly string[]; manner: string }> = {
  1: {
    names: ["Ottoline Vask", "Casimir Oyen", "Imre Sollay", "Delphine Aroyo", "Cosmo Fenwright", "Isaura Venn", "Barnaby Quillon"],
    manner: "Gösterişli. Kazandığını herkes duysun ister.|Showy. Likes everyone to hear about a win.",
  },
  2: {
    names: ["Henrik Thorvane", "Marguerite Lisle", "Tomaso Berengar", "Keiko Marrane", "Edvard Linnamar", "Yuna Castellan", "Piet Oswin"],
    manner: "Titiz ve kibar. Övgüsü de eleştirisi de ölçülüdür.|Exact and polite. Measured in praise and in blame.",
  },
  3: {
    names: ["Rufus Pellwyn", "Nadia Kestrel", "Anselm Okorin", "Linnea Corvane", "Tobias Ferrol", "Zofia Arkwell", "Mateo Brisker"],
    manner: "Sıcak ama hırslı. Geride kalmaya katlanamaz.|Warm but ambitious. Cannot bear to be behind.",
  },
};

/** What the rival says: [they lead, level, you lead] in mid-chapter, near the end and in the newspaper. */
export const WORDS: Record<number, readonly (readonly [string, string, string])[]> = {
  1: [
    [
      "Salonlarda artık bizim sonuçlarımız konuşuluyor. Sizinkileri de merak ediyoruz, çıkarsa.|The salons speak of our results now. We are curious about yours too, should they appear.",
      "Yan yana koşuyoruz. Seyirci için güzel, benim için sinir bozucu.|We are running side by side. Lovely for the audience, maddening for me.",
      "Kurumunuzdan bu kadar ses çıkacağını ummazdım. Perde daha kapanmadı.|I did not expect so much noise from your institute. The curtain is still up.",
    ],
    [
      "Kapanış konuşmamı yazmaya başladım. Size de ön sıradan yer ayırdım.|I have begun writing my closing speech. I kept you a seat in the front row.",
      "Son perdede berabereyiz. Böyle bir finali ben bile yazamazdım.|Level in the last act. Even I could not have written such a finale.",
      "Peki, alkış sizin. Ama son sözü söylemeden sahneden inmem.|Very well, the applause is yours. But I never leave the stage without the last word.",
    ],
    [
      "Alkışlar için teşekkürler. Rakibimiz de fena değildi.|Thank you for the applause. Our rival was not bad either.",
      "Berabere mi? Seyirci iki oyunu birden izledi.|A tie? The audience got two plays for one ticket.",
      "Bu dönem onların. Bir sonrakinin biletleri satışta.|This period is theirs. Tickets for the next one are on sale.",
    ],
  ],
  2: [
    [
      "Kayıtlarımıza göre bir miktar öndeyiz. Ölçüm hatası olasılığını ayrıca inceliyoruz.|Our records show us slightly ahead. We are checking for measurement error.",
      "Sayılar aynı. Belirsizlik aralıklarını karşılaştırmayı öneririm.|The numbers are equal. I suggest we compare uncertainties.",
      "Sonuçlarınızı iki kez okudum. Hata bulamadım, bunu yazmak bana zor geldi.|I read your results twice and found no error. That was hard to write.",
    ],
    [
      "Dönem sonu yaklaşıyor ve tablo lehimize. Yine de son satırı görmeden kutlamayız.|The period is closing and the table favours us. We do not celebrate before the last line.",
      "Defterlerimde bu kadar başa baş geçen bir dönem yok.|No period in my notebooks has been this close.",
      "Öndesiniz. Yönteminizi öğrencilerime örnek gösterdim, lütfen abartmayın.|You lead. I showed your method to my students. Please do not let it go to your head.",
    ],
    [
      "Önde bitirdik. Yine de onların defterlerini dikkatle okuyun.|We finished ahead. Read their notebooks carefully all the same.",
      "Aradaki fark ölçüm hatasının içinde kaldı.|The difference stayed within the measurement error.",
      "Veriler açık. Kendilerini kutlarım.|The data are clear. I congratulate them.",
    ],
  ],
  3: [
    [
      "Selam! Şimdilik öndeyiz. Yavaşlamayın, sizsiz tadı çıkmıyor.|Hello! We are ahead for now. Do not slow down, it is no fun without you.",
      "Gece lambamız sizinki sönmeden sönmüyor. Haberiniz olsun.|Our night lamp stays on as long as yours does. Just so you know.",
      "Son makalenizi duvara astık, karşısında çalışıyoruz. Yakalayacağız.|We pinned your last paper to the wall and work facing it. We will catch up.",
    ],
    [
      "Az kaldı ve öndeyiz! Bitince çay içelim, hesabı siz ödersiniz.|Nearly there, and we lead! Let us have tea afterwards. You are paying.",
      "Ekibim uyumuyor, sanırım sizinki de. Kim kazanırsa kazansın, iyi yarış oldu.|My team is not sleeping and I suspect yours is not either. Whoever wins, it was a good race.",
      "Yetişemedik galiba. Ama son haftaya kadar denemezsek kendimi affetmem.|It seems we fell short. I would not forgive myself if we stopped trying before the last week.",
    ],
    [
      "Kazandık! Onlar olmasa bu kadar koşmazdık.|We won! We would never have run so hard without them.",
      "Bir yıl daha sürse ikimiz de bayılırdık.|One more year and both of us would have fainted.",
      "Kaybettik ama çok şey öğrendik. Haftaya yine başlıyoruz.|We lost but learned a great deal. We start again next week.",
    ],
  ],
};
