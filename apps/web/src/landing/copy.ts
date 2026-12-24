// Text for the landing page at "/". Turkish and English side by side.
// Research titles and people come from packages/content (fields.json,
// scientists.json); they are examples of what opens in the game in those
// years, not historical claims.

export type Lang = "tr" | "en";
type Pair = readonly [tr: string, en: string];

/** History ends with the last week of 2026; from there a career can go on through invented years to 2100. */
export const FIRST_YEAR = 1900;
export const LAST_YEAR = 2026;
export const CAREER_END = 2100;

export const COPY = {
  title: ["ScienceManager1900 · Bilim ve laboratuvar yönetimi oyunu", "ScienceManager1900 · A science and laboratory management game"],
  description: [
    "1900’de kiralık bir odada başla, araştırma enstitünü 2026’ya, istersen 2100’e taşı. 22 bilim dalı, 1.622 araştırma sorusu, gerçek bilim insanları. Ücretsiz, açık kaynak, tarayıcıda oynanır.",
    "Start in a rented room in 1900 and lead your research institute to 2026, or on to 2100. 22 branches of science, 1,622 research questions, real scientists. Free, open source, plays in the browser.",
  ],
  skip: ["İçeriğe geç", "Skip to content"],
  navFields: ["Bilim dalları", "Branches of science"],
  navPeople: ["Bilim insanları", "Scientists"],
  navHow: ["Nasıl oynanır", "How to play"],
  navOpen: ["Açık kaynak", "Open source"],
  langLabel: ["Dil", "Language"],
  play: ["Oyuna başla", "Start playing"],
  resume: ["Kaldığın yerden devam et", "Continue where you left off"],
  newGame: ["Yeni oyun", "New game"],
  kicker: ["Açık kaynak bilim ve laboratuvar yönetimi oyunu", "An open-source science and laboratory management game"],
  heroA: ["1900’de bir oda kirala.", "Rent a room in 1900."],
  heroB: ["Bilimin 127 yılını yaşa.", "Live through 127 years of science."],
  heroText: [
    "Küçük bir laboratuvarla başla. Soru seç, ölç, kanıt topla ve yayımla. Haberler telgrafla gecikerek gelir, rakipler aynı soruyu senden önce çözebilir. Ekibini kur, binanı büyüt; kiralık odanı 2026’ya, oradan 2100’e ulaşan bir enstitüye dönüştür.",
    "Start with a small laboratory. Pick a question, measure, gather evidence and publish. News arrives late by telegraph, and a rival may answer the same question first. Build a team, grow your building, and turn a rented room into an institute that reaches 2026 and can go on to 2100.",
  ],
  heroNote: [
    "Ücretsiz · tarayıcıda, telefonda ve tablette · çevrimdışı da çalışır · kaydın cihazında kalır",
    "Free · in the browser, on phones and tablets · works offline · your save stays on your device",
  ],
  heroBadge: ["Kiralık oda · 1 araştırmacı", "Rented room · 1 researcher"],
  heroAlt: ["1900 yılında kiralık laboratuvar odası", "A rented laboratory room in 1900"],
  archive: ["Arşiv kartı", "Archive card"],
  hire: ["Ekibine alabilirsin", "You can hire her"],
  yearNow: ["Yıl", "Year"],

  fieldsKicker: ["22 bilim dalı · 1.622 araştırma sorusu", "22 branches of science · 1,622 research questions"],
  fieldsTitle: ["Bilim yıl yıl ilerler, sen de onunla.", "Science moves year by year, and so do you."],
  fieldsText: [
    "Her dalda sorular kendi dönemlerinde açılır. 1900’de bir fizikçi element dönüşümünü sorgular; 1995’te biyologlar dizi veritabanlarında arama yapar. Aşağıdakiler oyunda o yıllarda açılan sorulardan örnekler.",
    "Questions in each branch open in their own time. In 1900 a physicist asks about the transmutation of elements; in 1995 biologists search sequence databases. These are examples of questions that open in the game in those years.",
  ],
  fieldsHead: ["Dal", "Branch"],
  fieldsNote: [
    "Fizik, kimya, biyoloji, tıp ya da matematikle başlarsın; astronomi, yer bilimleri, malzeme, bilgisayar bilimleri, yapay zeka, nörobilim ve diğer dallar uzman aldıkça açılır.",
    "You start with physics, chemistry, biology, medicine or mathematics; astronomy, earth sciences, materials, computer science, artificial intelligence, neuroscience and other branches open as you hire specialists.",
  ],

  peopleKicker: ["280’den fazla gerçek bilim insanı", "More than 280 real scientists"],
  peopleTitle: ["Arşivden çıkıp ekibine katılırlar.", "They step out of the archive and join your team."],
  peopleText: [
    "Bilim insanları kendi dönemlerinde iş ilanlarına başvurur. Onları arşiv kartlarıyla tanırsın; hangi alanda çalıştıkları, kiminle işbirliği yaptıkları ve ekibine neler katacakları yazar.",
    "Scientists answer your job adverts in their own era. You meet them through archive cards that say what they work on, who they collaborate with and what they would bring to your team.",
  ],

  howKicker: ["Bir araştırmanın yolculuğu", "The life of a research project"],
  howTitle: ["Soruyu seç, ölç, yayımla. Ama dünya seni beklemez.", "Pick a question, measure, publish. But nobody waits for you."],
  step1: ["01 · Ölç", "01 · Measure"],
  step1Title: ["Kanıtı basamak basamak topla", "Build evidence step by step"],
  step1Text: [
    "Cihaz al, deney tasarla. Her hafta ölçümler gelir; kanıt merdiveninde yukarı çıktıkça sonuç sağlamlaşır. Yüzde yok, tahmin yok: ne biliyorsan o.",
    "Buy instruments and design the experiment. Readings arrive every week, and the result firms up as it climbs the evidence ladder. No percentages, no guesses: only what you know.",
  ],
  ladder: [
    "Yetersiz|Belirsiz|Ön bulgu|Güçlü|Tekrarlanabilir",
    "Insufficient|Inconclusive|Preliminary|Strong|Reproducible",
  ],
  devices: ["Döneme göre değişen cihazlar", "Instruments change with the era"],
  step2: ["02 · Haber al", "02 · Get the news"],
  step2Title: ["Haberler gecikerek gelir", "News arrives late"],
  step2Text: [
    "1900’de Berlin’den bir ön bildirim telgrafla bir haftada ulaşır. Rakibin aynı soruyu çözdüğünü öğrendiğinde iş işten geçmiş olabilir.",
    "In 1900 a preprint notice from Berlin takes a week to arrive by telegraph. By the time you learn a rival solved your question, it may be too late.",
  ],
  telegram: ["Telgraf", "Telegram"],
  telegramFrom: ["Gönderen: Berlin Üniversitesi", "From: University of Berlin"],
  telegramBody: ["Ön bildirim gönderildi · Kimya · Yüzey dengesi", "Preprint submitted · Chemistry · Surface equilibrium"],
  telegramEvent: ["Olay tarihi", "Event date"],
  telegramArrive: ["Kuruma ulaştı", "Reached you"],
  telegramDelay: ["Gecikme", "Delay"],
  telegramWeek: ["1 hafta", "1 week"],
  d11: ["11 Şubat 1901", "11 February 1901"],
  d18: ["18 Şubat 1901", "18 February 1901"],
  step3: ["03 · Yayımla", "03 · Publish"],
  step3Title: ["Önce yayımlayan kazanır", "First to publish wins"],
  step3Text: [
    "Makaleni dergiye gönder, hakem sürecini bekle. Yayımlandığında atıflar ve itibar gelir; bir başka kurum aynı bulguyu bağımsız doğrularsa sonuç daha da güçlenir.",
    "Send your paper to a journal and wait for review. Publication brings citations and reputation, and the result grows stronger when another institute confirms it independently.",
  ],
  journalField: ["Biyoloji", "Biology"],
  journalTitle: ["Makale yayımlandı · Bitki örtüsü", "Paper published · Plant cover"],
  journalAbstract: ["Öz", "Abstract"],
  journalText: [
    "Bitki örtüsü ile yağış arasındaki bağ tüm bölgelerde aynı mı? Farklı bölgelerden gelen ölçümler aynı yönü gösteriyor.",
    "Is the link between plant cover and rainfall the same in every region? Readings from several regions point the same way.",
  ],
  journalCited: ["atıf", "citations"],
  journalWeeks: ["hafta hakem", "weeks in review"],

  growKicker: ["Kurumun büyümesi", "Your institute grows"],
  growTitle: ["Kiralık odadan gözlemevli enstitüye.", "From a rented room to an institute with an observatory."],
  stage: ["Aşama", "Stage"],
  stages: [
    ["Kiralık oda|Bir sıra evin zemin katında tek laboratuvar.", "Rented room|A single laboratory on the ground floor of a terraced house."],
    ["Laboratuvar katı|İki kat; ofis ve kütüphane eklenir.", "Laboratory floor|Two floors, with an office and a library."],
    ["Bina ve kanatlar|Yeni laboratuvarlar, cihaz salonu, iskele kurulmuş doğu kanadı.", "Building and wings|New laboratories, an instrument hall, an east wing under scaffolding."],
    ["Enstitü|İki kanat, gözlemevi kubbesi ve bölümler.", "Institute|Two wings, an observatory dome and departments."],
  ] as readonly Pair[],
  stageAlt: [
    ["Sıra evin zemin katında kiralık laboratuvar odası", "A rented laboratory on the ground floor of a terraced house"],
    ["İki katlı laboratuvar binası", "A two-floor laboratory building"],
    ["Üç katlı bina, batı kanadı ve iskeleli doğu kanadı", "A three-floor building with a west wing and a scaffolded east wing"],
    ["Gözlemevi kubbeli, iki kanatlı enstitü binası", "An institute with two wings and an observatory dome"],
  ] as readonly Pair[],

  erasKicker: ["Aynı oda, 127 yıl ve ötesi", "One room, 127 years and beyond"],
  erasTitle: ["Gaz lambasından lazer tezgahına.", "From gas lamps to laser benches."],
  erasText: [
    "Laboratuvarın yaşadığın dönemle birlikte değişir: kara tahta beyaz tahtaya, galvanometre osiloskopa, defter ekrana döner. 2026’da tarih biter; dilersen aynı ekip ve aynı binayla 2100’e kadar, kurguladığımız konular ve kişilerle devam edersin. Gelecek laboratuvarı da aynı yıllar için 132 kısa senaryo sunar.",
    "Your laboratory changes with the times: the blackboard becomes a whiteboard, the galvanometer an oscilloscope, the notebook a screen. History ends in 2026; if you wish, the same team and building carry on to 2100 with topics and people we invented. The Future lab also offers 132 short scenarios for those years.",
  ],
  eraAlt: [
    ["1900 laboratuvarı: gaz lambaları, kara tahta, ahşap tezgahlar", "The 1900 laboratory: gas lamps, a blackboard, wooden benches"],
    ["1955 laboratuvarı: karo zemin, floresan lambalar, osiloskop", "The 1955 laboratory: tiled floor, fluorescent lights, an oscilloscope"],
    ["2020 laboratuvarı: beyaz tahta, ekranlar, lazer tezgahı", "The 2020 laboratory: a whiteboard, screens, a laser bench"],
    ["Gelecek laboratuvarı, 2041: gece, ışıklı zemin ve ileri cihazlar", "The Future lab in 2041: night, a lit floor and advanced instruments"],
  ] as readonly Pair[],
  fiction: ["Kurgu", "Fiction"],
  erasPick: ["Dönem seç", "Choose an era"],

  open1: ["Her yerde oyna", "Play anywhere"],
  open1Text: [
    "Tarayıcıda açılır, telefona ve tablete uygulama gibi eklenir, internetsiz de çalışır. Kaydın kendi cihazında saklanır.",
    "It opens in the browser, installs on phones and tablets like an app and works without internet. Your save is kept on your own device.",
  ],
  open2: ["İki arayüz, aynı oyun", "Two interfaces, one game"],
  open2Text: [
    "Grafik arayüzde laboratuvarını görerek, Metin arayüzünde tablolar ve raporlarla oyna. İstediğin an geçiş yap.",
    "Play the Graphic interface to see your laboratory, or the Text interface for tables and reports. Switch whenever you like.",
  ],
  open3: ["Açık kaynak", "Open source"],
  open3Text: [
    "Oyunun bütün kodu ve bilim içeriği GitHub’da. Bir hatayı bildir, bir soruyu düzelt, yeni bir dal öner.",
    "All of the game’s code and science content is on GitHub. Report a bug, fix a question, propose a new branch.",
  ],
  github: ["GitHub’da incele", "View on GitHub"],

  endKicker: ["Tek kariyer · 1900 → 2100", "One career · 1900 → 2100"],
  endTitle: ["Laboratuvarın seni bekliyor.", "Your laboratory is waiting."],
  endText: ["Bir alan seç, kurumuna ad ver ve ilk haftanı oyna. Hesap gerekmez.", "Choose a field, name your institute and play your first week. No account needed."],
  byline: ["Bir MikroSciX projesi", "A MikroSciX project"],
} as const;

export const FIELDS: ReadonlyArray<{ id: string; name: Pair; color: string; cells: ReadonlyArray<readonly [number, string, string]> }> = [
  { id: "PHY", name: ["Fizik", "Physics"], color: "#6aa0e6", cells: [
    [1900, "Kendiliğinden element dönüşümü", "Spontaneous element transmutation"],
    [1921, "Maddeye eşlik eden dalga boyu", "Wavelength accompanying matter"],
    [1946, "Hidrojen ince yapısında mikrodalga", "Microwave shift in hydrogen fine lines"],
    [1970, "Milikelvin sıvıda basınç anomalisi", "Pressure anomaly in millikelvin liquid"],
    [1994, "Su dedektöründe nötrino yön asimetrisi", "Neutrino direction asymmetry in water"],
    [2021, "Buz içi dedektörde galaktik nötrino izi", "Galactic neutrino map in ice detector"],
  ] },
  { id: "CHE", name: ["Kimya", "Chemistry"], color: "#e0954a", cells: [
    [1900, "Gerçek çözeltilerde etkin derişim", "Effective concentration in solutions"],
    [1920, "Hidrojenlemeyle uzun zincir sınaması", "Testing long chains by hydrogenation"],
    [1942, "Küçük molekül kristali kırınımı", "Diffraction of a small-drug crystal"],
    [1971, "Organik yük aktarımı iletken kristal", "Conducting organic charge crystal"],
    [1994, "Sadeleştirilmiş gradyan yaklaşımı", "Simplified gradient approximation"],
    [2021, "Kısıtlı üretici kristal tasarım modeli", "Constrained generative crystal design"],
  ] },
  { id: "BIO", name: ["Biyoloji", "Biology"], color: "#62b476", cells: [
    [1900, "Melezlerde ayrık özellik geçişi", "Discrete trait transmission in hybrids"],
    [1920, "Gelişim evrelerinde evrim izleri", "Evolutionary traces in development"],
    [1946, "Peptit omurgasında katlanma açıları", "Folding angles in peptide backbones"],
    [1971, "Kanat gelişiminde bölme sınırları", "Compartment borders in wing growth"],
    [1995, "Boşluklu dizi veritabanı araması", "Gapped sequence database search"],
    [2021, "Uçtan uca kesintisiz insan genomu", "End-to-end gapless human genome"],
  ] },
  { id: "AST", name: ["Astronomi", "Astronomy"], color: "#a98be0", cells: [
    [1900, "Güney tayfları", "Southern spectra"],
    [1920, "Evren modelleri", "Cosmic models"],
    [1946, "Sıcak başlangıç öngörüsü", "A hot beginning predicted"],
    [1970, "Çift sistem kütlesi", "Binary mass"],
    [1995, "Optik artçı ışık", "Optical afterglow"],
    [2021, "Galaksi merkezinin gölgesi", "Shadow of the galactic centre"],
  ] },
  { id: "MED", name: ["Tıp", "Medicine"], color: "#e07a72", cells: [
    [1900, "İnsan kanında kümeleşme grupları", "Agglutination groups in human blood"],
    [1919, "Pankreas özütüyle şeker düşürme", "Lowering blood sugar with extract"],
    [1946, "Rastgele atamalı klinik deneme", "Randomly allocated clinical trial"],
    [1969, "Gradyanlı manyetik alan doku görüntüsü", "Tissue imaging via magnetic gradients"],
    [1994, "Hedef kinaz baskılama önklinik denemesi", "Preclinical selective kinase blockade"],
    [2021, "Çocukluk sıtmasında kısmi koruma aşısı", "Partial-protection child malaria vaccine"],
  ] },
  { id: "CSE", name: ["Bilgisayar", "Computing"], color: "#4cc3bf", cells: [
    [1900, "Çözülebilirlik soruları", "Questions of decidability"],
    [1918, "Mantık bileşenleri", "Logic elements"],
    [1946, "İlk saklı programlı bilgisayarlar", "Early stored-program computers"],
    [1970, "Problemler arası indirgeme", "Reductions between problems"],
    [1995, "Bağlantı sıralama", "Link ranking"],
    [2021, "Mantıksal kübit dizileri", "Arrays of logical qubits"],
  ] },
];

export const ERA_COLUMNS = [1900, 1920, 1945, 1970, 1995, 2020] as const;

export const PEOPLE: ReadonlyArray<{ name: string; era: string; subject: Pair; field: Pair }> = [
  { name: "Albert Einstein", era: "1900–1914", subject: ["Teorik fizik, görelilik ve kuantum", "Relativity and quantum physics"], field: ["Fizik", "Physics"] },
  { name: "Lise Meitner", era: "1900–1914", subject: ["Radyoaktivite ve nükleer fizik", "Radioactivity and nuclear physics"], field: ["Fizik · Kimya", "Physics · Chemistry"] },
  { name: "Barbara McClintock", era: "1930–1945", subject: ["Sitogenetik ve moleküler genetik", "Cytogenetics"], field: ["Biyoloji", "Biology"] },
  { name: "Alan Turing", era: "1930–1945", subject: ["Hesaplanabilirlik kuramı", "Computability"], field: ["Matematik", "Mathematics"] },
  { name: "Subrahmanyan Chandrasekhar", era: "1930–1945", subject: ["Teorik astrofizik ve yıldız evrimi", "Stellar evolution"], field: ["Fizik", "Physics"] },
  { name: "Rosalind Franklin", era: "1946–1960", subject: ["X-ışını kristalografisi ve fiziksel kimya", "X-ray crystallography"], field: ["Kimya · Fizik", "Chemistry · Physics"] },
  { name: "Chien-Shiung Wu", era: "1946–1960", subject: ["Deneysel nükleer fizik, beta bozunumu", "Beta decay"], field: ["Fizik", "Physics"] },
  { name: "Aziz Sancar", era: "2011–2020", subject: ["Biyokimya ve moleküler biyoloji, DNA onarımı", "Biochemistry and DNA repair"], field: ["Biyoloji · Kimya", "Biology · Chemistry"] },
];

export const ERAS = [1900, 1955, 2020, 2041] as const;
export const GITHUB = "https://github.com/ozkurkuran/ScienceManager1900";
