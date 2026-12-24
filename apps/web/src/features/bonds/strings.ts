import type { BondAct, BondMedium, BondStatus, BondWriter } from "../../../../../packages/engine";

/** Who is writing, seen from the lab. */
export const ROLES: Partial<Record<BondWriter, string>> = {
  teacher: "Eski öğretmenin|Your old teacher",
  youth1: "Karşı evdeki genç|The young person across the street",
  youth2: "Santraldeki genç|The young person at the telephone exchange",
  youth3: "Liseden bir genç|A young person from secondary school",
  youth4: "Mutfakta deney yapan genç|The young person with the kitchen experiment",
  maker: "Cam ustası|The glassblower",
  chess: "Satranç arkadaşın|Your chess partner",
  reader: "Köy öğretmeni|A village teacher",
  neighbour: "Alt sokaktan komşun|Your neighbour from the street below",
  printer: "Matbaadan|From the printing house",
  post: "Posta idaresinden|From the post office",
  radio: "Radyodan|From the radio station",
  citizen: "Kütüphanenin gece görevlisi|The night guard of a library",
  operator: "Bilgisayar odasından|From the computer room",
  guard: "Gece bekçisi|The night watchman",
  caretaker: "Bina görevlisi|The caretaker of the building",
  historian: "Kurum tarihçisi|A historian of institutes",
  kin: "Eski bir tanıdığının ailesinden|From the family of an old friend",
  school: "Bir okul sınıfından|From a school class",
  keeper: "Dağdaki gözlemevinden|From the mountain observatory",
  museum: "Küçük bir müzeden|From a small museum",
  editor: "Gönüllü ansiklopedi yazarı|A volunteer encyclopedia writer",
  knitter: "Örgü ören bir okur|A reader who knits",
  grandchild: "Alt sokaktaki bir ailenin torunu|A grandchild from the street below",
  analyst: "Verilerini inceleyen biri|Someone who studies your data",
};

/** Letters in which somebody else speaks, so the usual name is not the signature. */
export const UNSIGNED: Record<string, string> = {
  tEndSeen: "Öğretmeninin yeğeni|A relative of your teacher",
  tEnd: "Öğretmeninin yeğeni|A relative of your teacher",
  cEnd: "Ailesi adına|On behalf of the family",
  oOne: "Yakınları adına|On behalf of family and friends",
  oTwo: "Yakınları adına|On behalf of family and friends",
  oThree: "Yakınları adına|On behalf of family and friends",
  oCold: "Yakınları adına|On behalf of family and friends",
  jHeard: "Bir dinleyici|A listener",
  sAsk: "4B sınıfı|Class 4B",
  sSun: "5B sınıfı|Class 5B",
};

export const MEDIA: Record<BondMedium, string> = {
  letter: "Mektup|Letter",
  wire: "Telgraf|Telegram",
  phone: "Telefon notu|Telephone message",
  mail: "E-posta|E-mail",
  note: "Masandaki not|Note on your desk",
};

/** Where somebody is now. `{lab}` is a rival lab. */
export const WHERE: Record<BondStatus | "elsewhere" | "friendly" | "stayed", string> = {
  circle: "Kurum dışından bir tanıdık|A friend outside the institute",
  training: "Yanında yetişiyor|In training with you",
  near: "Ekibinde|On your team",
  stayed: "Eğitimden sonra kurumda kaldı|Stayed at the institute after training",
  away: "Şimdi {lab} kurumunda|Now at {lab}",
  elsewhere: "Şimdi başka bir kurumda|Now at another institute",
  rival: "{lab} kurumunda bir grup yönetiyor, sana rakip|Leads a group at {lab} and competes with you",
  friendly: "{lab} kurumunda, seninle dostça yarışıyor|At {lab}, in friendly competition with you",
  retired: "Emekli|Retired",
  gone: "Artık aramızda değil|No longer with us",
};

export const WARMTH: [number, string][] = [
  [4, "Aranız çok iyi|You are very close"],
  [1, "Aranız iyi|You are on good terms"],
  [0, "Aranız resmî|You are on formal terms"],
  [-2, "Aranız soğuk|Relations are cool"],
  [-Infinity, "Aranız kötü|Relations are bad"],
];

/** Shared moments; every one is a recorded event of this career. */
export const MOMENTS: Record<string, string> = {
  join: "Ekibe katıldı|Joined the team",
  paper: "İlk ortak yayın: “{paper}”|First paper together: “{paper}”",
  lead: "İlk kez başyazar: “{paper}”|First author for the first time: “{paper}”",
  y5: "Birlikte beş yıl|Five years together",
  y10: "Birlikte on yıl|Ten years together",
  y25: "Birlikte yirmi beş yıl|Twenty-five years together",
  prize: "Ödül: “{paper}”|Award: “{paper}”",
  counter: "Rakip teklife karşı ücretini artırdın|You matched a rival offer",
  tired: "Uzun süre yorgun çalıştı|Worked tired for a long time",
  course: "Eğitime katıldı|Took a training course",
  back: "Ekibe geri döndü|Came back to the team",
  left: "Ekipten ayrıldı|Left the team",
  dismissed: "İşten çıkardın|You dismissed them",
  offer: "Rakip bir teklifi kabul etti|Accepted a rival offer",
  release: "Rakip teklife gitmesine izin verdin|You let them go to a rival offer",
  contract: "Sözleşmesi bitti|Their contract ended",
  retired: "Emekli oldu|Retired",
  cutback: "Küçülme sırasında ayrıldı|Left when the lab had to shrink",
};

/** What a choice does besides cost, fame, motivation and the relationship. */
const PLACE =
  "Öğrenci yerine ücretsiz alınır. Danışmanı 26 hafta boyunca onda bir daha yavaş çalışır.|Takes your student place without a fee. The adviser works a tenth slower for 26 weeks.";
export const ACTS: Record<BondAct, string> = {
  student: PLACE,
  protege: PLACE,
  elsewhere: "Başka bir laboratuvarda işe başlar.|Starts work at another laboratory.",
  keep: "Kurumda kalır. Liderin becerisi ve kurumun ünü birer artar.|Stays at the institute. The lead’s skill and the institute’s fame rise by one.",
  place: "Başka bir kuruma yerleşir. Ünün iki artar.|Takes a post elsewhere. Your fame rises by two.",
  partner: "Laboratuvarı bir yıl boyunca ortağın olur.|Their laboratory is your partner for a year.",
  rest: "Yorgunluğu 40 puan azalır.|Their fatigue falls by 40 points.",
  peace: "Rekabet biter, laboratuvarı bir yıl boyunca ortağın olur.|The rivalry ends and their laboratory is your partner for a year.",
  leave: "Seninle dost kalarak ayrılır.|Leaves as your friend.",
  storm: "Kırgın ayrılır ve rakip bir laboratuvara geçer.|Leaves hurt and joins a rival laboratory.",
};
export const MARKS: Record<string, string> = {
  welcome: "İki yıl içinde yeniden işe alırsan ekibe bağlı ve hevesli başlar.|Rehired within two years, they start loyal and motivated.",
  raise: "Kurumda kalır.|Stays at the institute.",
};
export const BLOCKED = {
  cash: "Kasada yeterli para yok.|There is not enough cash.",
  seat: "Boş öğrenci yeri veya danışman yok.|There is no free student place or adviser.",
  gone: "Artık geçerli değil.|No longer possible.",
};

export const UI = {
  open: "Aç|Open",
  read: "Oku|Read",
  answer: "Yanıtla|Reply",
  letters: "Mektuplar|Letters",
  post: "Sana yazan var|Someone has written to you",
  waiting: "{name} yanıtını bekliyor.|{name} is waiting for your reply.",
  wrote: "{name} yazmış.|A letter from {name}.",
  unread: "Okunmadı|Unread",
  awaits: "Yanıt bekliyor|Awaits a reply",
  others: "Okunmamış {n} mektup daha var.|Other unread letters: {n}.",
  none: "Henüz mektup yok. İlk yayınından sonra seni tanıyanlar yazmaya başlar.|No letters yet. After your first paper, people who know you will begin to write.",
  older: "Eski mektuplar ({n})|Older letters ({n})",
  known: "Yolu buradan geçenler ({n})|People who were here ({n})",
  rivals:
    "Kırgın veya hırslı bir eski ekip üyesi, geçtiği laboratuvarı biraz hızlandırır: kişi başına yüzde iki, laboratuvar başına en çok yüzde dört. Barışırsanız veya emekli olunca bu etki biter.|A former member who is hurt or ambitious makes their new laboratory slightly faster: two per cent each, four per cent at most per laboratory. The effect ends when you make peace or when they retire.",
  dear: "Sevgili {name},|Dear {name},",
  hello: "Merhaba,|Hello,",
  formal: "Sayın {name},|Dear {name},",
  fond: "Sevgiyle,|With warm wishes,",
  polite: "Saygılarımla,|Yours sincerely,",
  from: "Kimden|From",
  caller: "Arayan|Caller",
  date: "Tarih|Date",
  reply: "Yanıtın|Your reply",
  until: "Son gün {date}. Okuyup yanıt vermezsen aranız biraz soğur.|Reply by {date}. If you read it and do not reply, relations cool a little.",
  unanswered: "Yanıtsız kaldı.|It was never answered.",
  decided: "Karar başka yoldan verildi.|The decision was made elsewhere.",
  chosen: "Yanıtın, {date}|Your reply, {date}",
  remains: "Geriye kalanlar|What remains",
  papersShared: "Birlikte {n} yayın|{n} papers together",
  lettersShared: "Sana yazdığı mektup sayısı: {n}|Letters written to you: {n}",
  trained: "{year} yılında yanında yetişmeye başladı|Began training with you in {year}",
  hired: "{year} yılında ekibe katıldı|Joined the team in {year}",
  next: "Sıradaki okunmamış|Next unread",
  all: "Bütün mektuplar|All letters",
  close: "Kapat|Close",
  loading: "Zarf açılıyor…|Opening the envelope…",
  failed: "Mektubun metni yüklenemedi. Bağlantını denetle ve yeniden aç.|The text of this letter could not be loaded. Check your connection and open it again.",
  closer: "Yakınlaşırsınız|You grow closer",
  apart: "Aranız soğur|Relations cool",
  motivation: "Ekip motivasyonu|Team motivation",
  fame: "Ün|Fame",
  tire: "Yorgunluğun|Your fatigue",
  history: "Ortak geçmiş|Shared history",
  sentBy: "Gönderen: {name}|Sent by {name}",
  fromYou: "Mektupları ({n})|Letters ({n})",
  realNote:
    "Arşivdeki gerçek bir ad. Oyun onun ağzından söz yazmaz, yalnız bu kariyerin kaydını tutar.|A real name from the archive. The game puts no words in their mouth and only keeps the record of this career.",
};
