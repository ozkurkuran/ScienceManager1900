import {
  bondState, fatigue, fieldOf, goalMet, isInvented, member, motivation, type View,
} from "../../../../../packages/engine";

/** One line per trait: analytical, precise, sociable. */
type Three = [string, string, string];
const TIRED: Three = [
  "Aynı satırı üç kez okudum, her seferinde başka bir şey anladım. Biraz uyumam lazım.|I read the same line three times and understood something different each time. I need some sleep.",
  "Dün bir vidayı ters yöne sıktım. Ellerim yoruldu, haberin olsun.|Yesterday I tightened a screw the wrong way. My hands are tired, so you know.",
  "Öğle arasında kaşık elimde uyuyakalmışım. Herkes güldü, ben de. Ama dinlenmem gerek.|At lunch I fell asleep with the spoon in my hand. Everybody laughed, and so did I. But I need rest.",
];
const LOW: Three = [
  "Son günlerde sorularım kısaldı. Bu benim için iyi bir işaret değil.|My questions have become short lately. For me that is not a good sign.",
  "Aletleri hâlâ yerine koyuyorum, ama eskisi gibi ıslık çalmıyorum.|I still put the tools back in place, but I no longer whistle.",
  "Merdivenleri eskisi kadar hızlı çıkmıyorum. Biraz konuşsak iyi olur.|I do not take the stairs as fast as I did. It would be good to talk.",
];
const HAPPY: Three = [
  "“{paper}” tam bana göre bir soru. Akşam yolda bile aklımda.|“{paper}” is my kind of question. I think about it even on the way home.",
  "“{paper}” tam elime göre bir iş. Ölçtükçe ölçesim geliyor.|“{paper}” suits my hands. The more I measure, the more I want to measure.",
  "“{paper}” için aynı tahtayı paylaşıyoruz. Silgi kimde, o hâlâ tartışmalı.|We share one board for “{paper}”. Who has the sponge is still disputed.",
];
const BUSY: Three = [
  "“{paper}” güzel iş, ama aklım kendi alanımdaki sorularda.|“{paper}” is good work, but my mind is on the questions of my own field.",
  "Bir gün kör sınama yapalım. İnsanın kendini kandırmasını zorlaştırıyor.|Let us do a blind test one day. It makes it harder to fool oneself.",
  "Tek başıma da çalışırım, ama yanımda biri olunca daha iyi düşünüyorum.|I can work alone, but I think better with somebody beside me.",
];
const FREE: Three = [
  "Bu hafta görevim yok. Eski defterleri okuyorum. İçlerinde iyi sorular var.|I have no task this week. I am reading old notebooks. There are good questions in them.",
  "Bu hafta görevim yok. Dolapları düzenledim, etiketleri yeniledim. Bana bir proje iyi gelir.|I have no task this week. I tidied the cupboards and renewed the labels. A project would do me good.",
  "Bu hafta görevim yok. Herkese yardım teklif ettim, sanırım biraz fazla.|I have no task this week. I have offered everybody my help, perhaps too often.",
];
const LINES = {
  offer: "Başka bir yerden teklif aldım. Cevap vermeden önce seninle konuşmak isterim.|I have an offer from elsewhere. I would like to talk to you before I answer.",
  contract: "Sözleşmem yakında bitiyor. Masamı mı toplayayım, yeni bir defter mi alayım?|My contract ends soon. Shall I clear my desk or buy a new notebook?",
  course: "Kurstan yeni sözcüklerle döneceğim. Yarısını kullanmayacağım, söz.|I will come back from the course with new words. I promise not to use half of them.",
  fresh: "Hangi dolapta ne var, yavaş yavaş öğreniyorum. Kahvenin yerini ilk gün buldum.|I am slowly learning what is in which cupboard. I found the coffee on the first day.",
  back: "Geri döndüm. Askım hâlâ aynı yerdeymiş, buna sevindim.|I am back. My coat hook is still where it was, and that made me glad.",
  prize: "Ödülden beri evde işimi soruyorlar. Anlatmaya başlayınca konuyu değiştiriyorlar.|Since the award they ask about my work at home. When I begin to explain, they change the subject.",
  first: "“{paper}” ilk ortak yayınımız. Derginin o sayfası hâlâ açık duruyor.|“{paper}” is our first paper together. I still keep the journal open at that page.",
  recent: "“{paper}” yayımlandı. Şimdi ne soracağız, onu düşünüyorum.|“{paper}” is published. I am thinking about what we ask next.",
  counter: "Gitmemi istemediğini unutmadım. Kapıyı da artık daha yavaş kapatıyorum.|I have not forgotten that you wanted me to stay. I even close the door more gently now.",
  y25: "Yirmi beş yıl oldu. Bu binanın her gıcırtısını ayrı ayrı tanıyorum.|It has been twenty-five years. I know every creak of this building.",
  y10: "On yıldır buradayım. Pencerenin önündeki yer artık benim sayılıyor.|I have been here ten years. The place by the window now counts as mine.",
  y5: "Beş yıl oldu. İlk hafta sorduğum soruları şimdi yeniler bana soruyor.|It has been five years. The newcomers now ask me what I asked in my first week.",
};
/** The founder is the player, so the line comes from the player's own notebook. */
const FOUNDER = {
  tired: "Defterindeki son satırı sen bile okuyamıyorsun. Bu akşam erken çık.|Not even you can read the last line in your notebook. Leave early tonight.",
  start: "Defterinin ilk sayfasında tek bir soru var. Altı boş.|The first page of your notebook holds a single question. The space below it is empty.",
  work: "Defterinin kenarında bir not: “Cevabı bilmiyorum, ama soru güzel.”|A note in the margin of your notebook: “I do not know the answer, but it is a good question.”",
};

export interface Voice {
  line?: string;
  /** Topic the line mentions. */
  q?: number;
  by: "person" | "notebook" | "record";
}

const YEAR = 52;
/** What a member of the team says, from what really happened to them. */
export function voiceOf(v: View, slot: number): Voice {
  const l = v.lab;
  const p = member(l.institute, slot);
  // Real scientists are never quoted: the caller shows the neutral record instead.
  if (!isInvented(p.id)) return { by: "record" };
  const papers = v.papers.filter((r) => r.a === l.id && r.authors?.includes(p.id));
  if (slot === 0) {
    const line = fatigue(p) > 70 ? FOUNDER.tired : papers.length ? FOUNDER.work : FOUNDER.start;
    return { by: "notebook", line };
  }
  const say = (line: string, q?: number): Voice => ({ by: "person", line, q });
  const r = bondState(l)?.people[p.id];
  const since = (what: string) => v.t - (r?.moments.find((m) => m[0] === what)?.[1] ?? -Infinity);
  const project = l.projects.find((x) => x.status === "active" && x.team.includes(slot));
  const last = papers.at(-1);
  if (fatigue(p) > 70) return say(TIRED[p.trait]);
  if (p.offer) return say(LINES.offer);
  if (p.contract !== undefined && p.contract - v.t < 13) return say(LINES.contract);
  if (p.training > v.t) return say(LINES.course);
  if (motivation(p) < 35) return say(LOW[p.trait]);
  if (since("back") < 26) return say(LINES.back);
  if (since("prize") < YEAR) return say(LINES.prize);
  if (last && v.t - last.t < 26) return say(papers.length === 1 ? LINES.first : LINES.recent, last.q);
  if (since("counter") < YEAR) return say(LINES.counter);
  for (const years of ["y25", "y10", "y5"] as const) if (since(years) < YEAR) return say(LINES[years]);
  if (since("join") < 26) return say(LINES.fresh);
  if (!project) return say(FREE[p.trait]);
  return say((goalMet(p, project, fieldOf(project.q, v.science)) ? HAPPY : BUSY)[p.trait], project.q);
}
