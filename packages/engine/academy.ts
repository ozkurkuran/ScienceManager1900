import { cohesion } from "./management";
import { kinship, kinshipNoise, topicCode } from "./affinity";
import { fieldPoints, profileFor, scientistById, fieldBonus, nearbyBonus, handover, slotOf } from "./development";
import type { Institute, Scientist, Prize } from "../contracts";
import { b, demo, pilot, fields, disciplines, questions } from "../content";
import type { Command, Lab, Paper, Project, World } from "../contracts";
import { random } from "./math";
import { economy } from "./edition";
import { yearAt, yearEnd } from "./career";
import { onSuccession } from "./institution";
import { topicFieldIndex } from "./topicIndex";

export const instituteVersion = "academy-1";
export const MAX_INSTITUTE_LEVEL = 3;
export const campusCosts = [26000, 46000, 78000];
export const campusWeeks = [8, 8, 12];
export const maintenance = [0, 65, 155, 275];
export type CampusStage = {
  level: 0 | 1 | 2 | 3;
  stage: 1 | 2 | 3 | 4;
  name: string;
  rooms: string;
  opens: string;
  minRep: number;
  minPapers: number;
};
export const campusStages: readonly CampusStage[] = [
  {
    level: 0,
    stage: 1,
    name: "Kiralık oda|Rented room",
    rooms: "1 laboratuvar|1 laboratory",
    opens: "Başlangıç odası · 4×4 cihaz düzeni|Starting room · 4×4 device layout",
    minRep: 0,
    minPapers: 0,
  },
  {
    level: 1,
    stage: 2,
    name: "Laboratuvar katı|Laboratory floor",
    rooms: "Laboratuvar, ofis, kütüphane|Lab, office, library",
    opens: "5×5 alan (25 cihaz yeri) ve +3 ekip verimi|5×5 floor (25 slots) and +3 team productivity",
    minRep: 0,
    minPapers: 0,
  },
  {
    level: 2,
    stage: 3,
    name: "Bina ve kanatlar|Building and wings",
    rooms: "2 laboratuvar, cihaz salonu, ofis, kütüphane|2 labs, device hall, office, library",
    opens: "6×6 alan (36 cihaz yeri) ve +6 ekip verimi|6×6 floor (36 slots) and +6 team productivity",
    minRep: 0,
    minPapers: 0,
  },
  {
    level: 3,
    stage: 4,
    name: "Enstitü|Institute",
    rooms: "4 laboratuvar, ofis, 2 kütüphane, finans, posta, gözlemevi|4 labs, office, 2 libraries, finance, mail, observatory",
    opens: "7×7 alan (49 cihaz yeri), +9 ekip verimi ve +1 ekip sınırı|7×7 floor (49 slots), +9 team productivity and +1 team limit",
    minRep: 12,
    minPapers: 3,
  },
];
export const tuition = 5200;
export const grid = (l: Lab) => 4 + l.institute.level;
export const upkeep = (l: Lab) => maintenance[l.institute.level] ?? maintenance[MAX_INSTITUTE_LEVEL];
export function growthRequirements(l: Lab) {
  const next = l.institute.level + 1;
  if (next > MAX_INSTITUTE_LEVEL) return null;
  const stage = campusStages[next];
  const papers = l.projects.filter((p) => p.status === "published").length;
  const cost = campusCosts[l.institute.level];
  const weeks = campusWeeks[l.institute.level];
  const repOk = l.rep >= stage.minRep;
  const papersOk = papers >= stage.minPapers;
  const cashOk = l.cash >= cost;
  return {
    stage,
    cost,
    weeks,
    rep: l.rep,
    minRep: stage.minRep,
    repOk,
    papers,
    minPapers: stage.minPapers,
    papersOk,
    cash: l.cash,
    cashOk,
    scientificReady: repOk && papersOk,
    ready: repOk && papersOk && cashOk,
  };
}
export const places = [
  "İstanbul · Türkiye|Istanbul · Türkiye",
  "Viyana · Avusturya|Vienna · Austria",
  "Kyoto · Japonya|Kyoto · Japan",
  "Buenos Aires · Arjantin|Buenos Aires · Argentina",
];
export const traits = [
  "Analitik|Analytical",
  "Titiz|Meticulous",
  "İletişimci|Communicator",
];
export const ranks = [
  "Araştırmacı|Researcher",
  "Uzman|Specialist",
  "Başaraştırmacı|Senior researcher",
  "Kürsü başkanı|Chair",
];
const first = [
  "Işıl",
  "Ali",
  "Nora",
  "Rui",
  "Ayla",
  "Jan",
  "Meri",
  "Sarp",
  "Emma",
  "Lina",
  "Elif",
  "Noa",
  "Tuna",
  "Eda",
  "Otto",
  "Mira",
  "Leon",
  "Ela",
  "Narin",
  "Arda",
  "Sena",
  "Leo",
  "Mila",
  "Duru",
  "Cem",
  "İpek",
  "Mert",
  "Ada",
];
const last = ["Bora", "Tan", "Aral", "Sato", "Falk", "Riva", "Vega"];
export function scientistName(id: number) {
  return profileFor(id)?.name ?? demo.names[id] ?? first[(id - 7) % first.length] + " " + last[id % 7];
}
function scientist(id: number): Scientist {
  return {
    id,
    specialty: (id + 1) % 5,
    trait: (id + 1) % 3,
    skill: 8 + ((id * 3) % 7),
    fame: 0,
    weeks: 0,
    papers: 0,
    citations: 0,
    training: 0,
    awards: 0,
  };
}
export const rank = (s: Scientist) =>
  s.fame >= 30 && s.skill >= 16
    ? 3
    : s.fame >= 12 && s.skill >= 12
      ? 2
      : s.fame >= 4
        ? 1
        : 0;
export function institute(founding?: number): Institute {
  const people = demo.names.map((_, id) => scientist(id));
  if (founding !== undefined) people[0].specialty = founding;
  return {
    level: 0,
    generation: 0,
    people,
    relations: [0, 0, 0, 0],
    partners: [0, 0, 0, 0],
    events: [],
    prizes: [],
  };
}
export const member = (s: Institute, i: number) =>
  scientistById(s, s.posts?.[i] ?? s.regularPosts?.[i] ?? s.generation * 7 + i);
export function fieldOf(q: number, science?: boolean) {
  return science
    ? topicFieldIndex[q]
    : [0, 2, 4][questions[q]?.mode ?? 0];
}
export function teamFactor(
  l: Lab,
  team: number[],
  q: number,
  science?: boolean,
) {
  const s = l.institute;
  const field = fieldOf(q, science);
  const bonus =
    team.reduce((sum, i) => {
      const p = member(s, i);
      return (
        sum +
        Math.max(0, p.skill - 8) +
        rank(p) * 3 +
        // Single-field careers also draw on specialists of nearby fields.
        (l.openFields
          ? Math.max(fieldBonus(p, field), nearbyBonus(p, field))
          : fieldBonus(p, field)) +
        (p.trait === 0 ? 4 : 0)
      );
    }, 0) / team.length;
  const solo = l.life?.start === "inventor" && team.length === 1 && team[0] === 0;
  return (1+((l.competition??0)/10+(l.history?.progress??0))/100) * (solo ? 1.15 : 1) * (l.management ? cohesion(team.map(i=>member(s,i))) : 1) * (
    1 +
    (bonus +
      s.level * 3 +
      Math.min(12, s.partners.filter((n) => n > 0).length * 6)) /
      100
  );
}
export function precision(l: Lab, p: Project) {
  const s = l.institute;
  const instrument =
    p.team.some((i) => member(s, i).trait === 1 && member(s, i).skill >= 10)
    ? 0.92
    : 1;
  return instrument * (l.openFields ? kinshipNoise(kinship(l, topicCode(p.q))) : 1);
}
export function nextMeeting(t: number) {
  const n = Math.floor((t + 18) / 26);
  const host = n % places.length;
  return {
    host,
    due: n * 26 + 8,
    field: n % fields.length,
    cost: [3800, 6300, 9100, 8700][host],
  };
}
export function postage(host: number) {
  return 900 + host * 250;
}
export function letterDelay(host: number, t: number) {
  return Math.max(
    1,
    host + 2 - (yearAt(t) >= 1990 ? 3 : yearAt(t) >= 1950 ? 1 : 0),
  );
}
export function replyChance(l: Lab, i: number, host: number, id?: number) {
  const s = l.institute,
    p = id === undefined ? member(s, i) : scientistById(s, id);
  return Math.min(
    0.95,
    0.42 +
      s.relations[host] * 0.04 +
      Math.min(15, p.fame) * 0.015 +
      (p.trait === 2 ? 0.16 : 0) +
      Math.min(l.rep, 20) * 0.005,
  );
}
export function academicActions(
  l: Lab,
  t: number,
  end: number,
  add: (k: string, args?: Partial<Command>, cost?: number) => void,
) {
  const s = l.institute;
  const req = growthRequirements(l);
  if (req && req.scientificReady && !s.wingBuild && !s.construction && t + req.weeks <= end)
    add("expand", {}, req.cost);
  const meeting = nextMeeting(t),
    booked = s.events.some(
      (e) => e.kind === "meeting" && e.due === meeting.due,
    );
  for (const i of l.staff) {
    const person = member(s, i);
    if (person.skill < 20 && person.training <= t) add("train", { i }, tuition);
    if (!booked && meeting.due <= end) add("conference", { i }, meeting.cost);
    for (let host = 0; host < places.length; host++) {
      if (
        host === l.id ||
        t + letterDelay(host, t) > end ||
        s.events.some(
          (e) => e.kind === "letter" && e.host === host && t - e.sent < 13,
        )
      )
        continue;
      add("write", { i, d: host }, postage(host));
    }
  }
}
type Pay = (kind: string, amount: number) => void;
type Alert = (kind: string, q?: number, weight?: number) => void;
export function academicCommand(
  w: World,
  l: Lab,
  c: Command,
  pay: Pay,
  alert: Alert,
) {
  const s = l.institute,
    t = w.t;
  if (c.type === "expand") {
    pay("expand", -campusCosts[s.level]);
    s.construction = t + campusWeeks[s.level];
    return;
  }
  const p = member(s, c.i!);
  if (c.type === "train") {
    pay("train", -tuition);
    p.skill = Math.min(20, p.skill + 2);
    p.training = t + 13;
    alert("trained");
    return;
  }
  if (c.type === "conference") {
    const m = nextMeeting(t);
    pay("conference", -m.cost);
    s.events.push({
      host: m.host,
      person: p.id,
      sent: t,
      due: m.due,
      kind: "meeting",
      q: -1,
    });
  } else {
    const host = c.d!;
    pay("write", -postage(host));
    s.events.push({
      host,
      person: p.id,
      sent: t,
      due: t + letterDelay(host, t),
      kind: "letter",
      q:
        l.projects.find((x) => x.status === "active" && x.team.includes(c.i!))
          ?.q ?? -1,
    });
  }
}

export function academicWeek(w: World, l: Lab, alert: Alert) {
  const s = l.institute;
  const t = w.t;
  if (s.wingBuild?.due === t) {
    (s.wings ??= []).push(s.wingBuild.model);
    delete s.wingBuild;
  }
  if (t === s.construction) {
    s.level++;
    delete s.construction;
    alert("expanded", -1, 90);
  }
  for (let n = s.events.length - 1; n >= 0; n--) {
    const e = s.events[n];
    if (t - e.sent > 26) break;
    if (e.outcome || e.due !== t) continue;
    const p = scientistById(s, e.person);
    if (e.kind === "letter") {
      const ok =
        random(w.seed, "academicReply", l.id, e.host, e.sent, p.id) <
        replyChance(l, slotOf(s, p.id), e.host, p.id);
      e.outcome = ok ? "accepted" : "declined";
      if (ok) {
        s.relations[e.host] = Math.min(10, s.relations[e.host] + 1);
        s.partners[e.host] = t + 52;
        p.fame++;
      }
    } else {
      const m = nextMeeting(e.sent);
      const presentation = l.projects.find(
        (x) =>
          x.data.length &&
          member(s, slotOf(s, p.id)).id === p.id &&
          x.team.includes(slotOf(s, p.id)) &&
          fieldOf(x.q, w.science) === m.field &&
          x.status !== "published",
      );
      e.q = presentation?.q ?? -1;
      e.outcome = presentation ? "presented" : "attended";
      p.fame += presentation ? 3 : 1;
      p.skill = Math.min(20, p.skill + 1);
      if (presentation) l.rep++;
      if (e.host !== l.id)
        s.relations[e.host] = Math.min(10, s.relations[e.host] + 2);
    }
    alert(e.outcome, e.q, 85);
  }
  for (let h = 0; h < s.partners.length; h++)
    if (s.partners[h] === t) s.partners[h] = 0;
  const handed = handover(s, yearAt(t));
  for (const slot of handed) onSuccession(l, slot);
  // Hand over posts every 30 calendar years. Earlier authors stay in the archive.
  const gen = Math.floor((yearAt(t) - 1900) / 30);
  if (gen > 0) {
    // The founder changes first, then one regular post each calendar year.
    // Historical appointments remain in their posts until their own end date.
    const posts = s.regularPosts ??= Array.from({ length: 7 }, (_, i) => i);
    s.generation = gen;
    for (let i = 0; i < 7; i++) {
      const id = gen * 7 + i;
      if (posts[i] >= id || yearAt(t) < 1900 + 30 * gen + i) continue;
      const previous = s.people[posts[i]];
      const next = scientist(id);
      if (!i && l.openFields) next.specialty = l.openFields[0];
      next.fieldPoints = disciplines.map((_, f) => Math.floor(fieldPoints(previous, f) / 2));
      if (previous.contract !== undefined) next.contract = previous.contract;
      s.people[id] = next;
      posts[i] = id;
      if (l.staff.includes(i) && !s.posts?.[i]) {
        onSuccession(l, i);
        alert("succession", -1, 90);
      }
    }
  }
}
export function credit(l: Lab, p: Project, citation = false, verified = false) {
  const s = l.institute;
  if (!p.authors) return;
  for (const [i, id] of p.authors.entries()) {
    const who = scientistById(s, id);
    if (citation) {
      who.citations++;
      who.fame++;
      continue;
    }
    who.papers++;
    who.fame += (i === 0 ? 3 : 1) + Number(verified);
  }
}
export const journalPoints = (journal: number) => 1 + journal;

export function journalScore(p: Paper) {
  return (
    journalPoints(p.j) +
    Number(p.p >= b.pre) +
    Number(p.groups >= 2) +
    2 * Number(p.verification) +
    2 * Number(!!p.priority)
  );
}
export function standings(papers: Paper[]) {
  const cited = new Map<string, number>();
  for (const p of papers)
    for (const ref of p.refs) cited.set(ref, (cited.get(ref) ?? 0) + 1);
  return demo.labs
    .map((name, lab) => {
      const rows = papers.filter((p) => p.a === lab);
      const citations = rows.reduce(
        (n, p) => n + (cited.get(lab + "/" + p.q) ?? 0),
        0,
      );
      return {
        name,
        lab,
        papers: rows.length,
        citations,
        points: rows.reduce((n, p) => n + journalScore(p), citations),
      };
    })
    .sort((a, b) => b.points - a.points || a.lab - b.lab);
}
export const prizeNames = [
  "Akademi yayın ödülü|Academy paper award",
  "Bağımsız doğrulama madalyası|Independent verification medal",
];
export function jury(w: World) {
  const year = yearAt(w.t);
  if (w.t !== yearEnd(year)) return [];
  // The two-week journal embargo also applies to the international jury.
  const eligible = w.papers.filter(
    (p) => p.t > yearEnd(year - 1) - 2 && p.t <= w.t - 2,
  );
  const awards: Prize[] = [];
  for (const kind of [0, 1]) {
    const rows = eligible.filter((p) => (kind ? p.verification : p.p >= b.pre));
    const score=(p:Paper)=>{
      const nomination=w.labs[p.a].council?.nomination;
      return journalScore(p)+Number(nomination?.year===year&&nomination.q===p.q);
    };
    const best = Math.max(...rows.map(score));
    const winners = rows.filter((p) => score(p) === best);
    const labs = new Set(winners.map((p) => p.a));
    for (const lab of labs) {
      const winner = winners.find((p) => p.a === lab)!;
      awards.push({
        year,
        kind,
        lab,
        q: winner.q,
        points: best,
        money: Math.floor(
          (w.edition ? economy.prize[kind] : kind ? 24000 : 16000) / labs.size,
        ),
        author: w.labs[lab].council?.nomination?.year===year && w.labs[lab].council?.nomination?.q===winner.q && !w.labs[lab].council?.nomination?.individual ? undefined : winner.authors?.[0],
      });
    }
  }
  return awards;
}
