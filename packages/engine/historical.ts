import records from "../content/historical.json";
import type { Lab, World, Command, Project } from "../contracts";
import { yearAt } from "./career";
import { random } from "./math";

export const archive = records;
export const categories = [
  "POL",
  "ECO",
  "ACC",
  "ETH",
  "SOC",
  "UNI",
  "COM",
  "JRN",
  "AWD",
  "EDU",
  "PAT",
] as const;
type Effect = {
  title: string;
  cash?: number;
  rep?: number;
  trust?: number;
  safety?: number;
  delay?: number;
  transit?: number;
  grant?: number;
  progress?: number;
  student?: number;
  guest?: number;
  discount?: number;
  express?: number;
  royalty?: number;
  q?: number;
  journal?: number;
  risk?: number;
  prestige?: number;
  open?: boolean;
  nomination?: number;
  threshold?: number;
  score?: number;
  committee?: boolean;
};
type Decision = {
  i: number;
  year: number;
  effect: Effect;
  automatic?: boolean;
};
export type HistoricalState = {
  rivals: number[];
  pending: number[];
  decisions: Decision[];
  deals: { q: number; start: number; royalty: number }[];
  supplier?: number;
  journal?: number;
  committee?: boolean;
  grant: number;
  transit: number;
  progress: number;
  training: number;
  embargo: boolean;
  crisis: boolean;
  awards: number[];
};
type Book = (key: string, n: number) => void;
const idx = records.map((_, i) => i);
const events = new Set(["POL", "ECO", "ACC", "ETH", "SOC"]);
const current = (i: number, y: number) =>
  records[i].start <= y && records[i].end >= y;
const severe = (i: number) => {
  const r = records[i];
  return (r.kind === "POL" && r.a >= 88) || (r.kind === "ECO" && r.b < 0.9);
};
function agenda(w: World, y: number) {
  const l = w.labs[0],
    h = l.history!;
  h.grant = h.transit = h.progress = h.training = 0;
  delete h.supplier;
  delete h.journal;
  const active = idx.filter(
    (i) => current(i, y) && events.has(records[i].kind),
  );
  h.embargo = active.some((i) => records[i].kind === "POL" && severe(i));
  h.crisis = active.some((i) => records[i].kind === "ECO" && severe(i));
  h.pending = active
    .filter((i) => {
      const r = records[i];
      if (r.kind === "ACC")
        return (
          y === 1900 ||
          r.start === y ||
          random(w.seed, "incident", r.id, y) < r.a / 500
        );
      return r.start === y || y === 1900 || severe(i);
    })
    .sort((a, b) => Number(severe(b)) - Number(severe(a)));
}
export function enableHistory(w: World) {
  const l = w.labs[0];
  if (!w.campaign || w.human !== 1 || w.t || !l.life || l.history)
    throw Error("Invalid historical career");
  const pool = Array.from(
    new Map(
      idx
        .filter((i) => records[i].kind === "UNI" && records[i].start <= 1900)
        .map((i) => [records[i].label.split(" (")[0], i]),
    ).values(),
  );
  const rivals = [-1];
  for (const rival of w.labs.slice(1)) {
    const [i] = pool.splice(
      Math.floor(random(w.seed, "university", rival.id) * pool.length),
      1,
    );
    rivals.push(i);
    const r = records[i];
    rival.rep += Math.floor(r.a / 30);
    rival.cash += r.b * 50;
    rival.ledger[0][2] += r.b * 50;
    rival.competition = r.c;
  }
  l.history = {
    rivals,
    pending: [],
    decisions: [],
    deals: [],
    awards: [],
    grant: 0,
    transit: 0,
    progress: 0,
    training: 0,
    embargo: false,
    crisis: false,
  };
  agenda(w, 1900);
}
export function supply(l: Lab) {
  const i = l.history?.supplier;
  if (i !== undefined) return supplierTerms(i);
}
function supplierTerms(i: number) {
  const r = records[i];
  return {
    name: r.label,
    discount: Math.max(2, Math.round((110 - r.a) / 5)),
    express: r.b >= 85 ? 2 : 1,
  };
}
export function journalPolicy(i: number) {
  const r = records[i];
  return {
    journal: Math.max(1, Math.ceil((105 - r.b) / 15)),
    risk: Math.round(r.c / 10),
    prestige: Math.ceil(r.a / 40),
    open: /açık erişim|open access/i.test(r.access),
  };
}
export function journalFor(l: Lab, j: number) {
  return j === 0 ? l.history?.journal : undefined;
}
export function reviewDuration(i: number | undefined, base: number) {
  return i === undefined ? base : journalPolicy(i).journal;
}
export function historicalOptions(l: Lab, t: number, kind: string) {
  const h = l.history!,
    year = yearAt(t);
  if (events.has(kind))
    return h.pending.filter((i) => records[i].kind === kind);
  if (h.decisions.some((d) => d.year === year && entry(d.i).kind === kind))
    return [];
  const pool = idx.filter(
    (i) =>
      records[i].kind === kind &&
      records[i].start <= year &&
      !(kind === "AWD" && h.awards.includes(i)),
  );
  if (kind === "PAT" && !pool.length) return [-1];
  const recent = Array.from(
    new Map(pool.map((i) => [records[i].label, i])).values(),
  ).sort((a, b) => records[b].start - records[a].start);
  return kind === "UNI"
    ? Array.from(new Set([...h.rivals.slice(1), ...recent]))
    : recent;
}
export const entry = (i: number) =>
  i === -1
    ? {
        id: "PAT",
        kind: "PAT",
        label: "Teknoloji transferi |Technology transfer",
        start: 1900,
        end: 1900,
        a: 50,
        b: 50,
        c: 50,
        access: "",
      }
    : records[i];
export function historicalChoices(l: Lab, t: number, i: number): Effect[] {
  const h = l.history!,
    r = entry(i),
    safe = (l.safeUntil ?? -1) >= t;
  const pass = { title: "Bu yıl işlem yapma|Skip this year" };
  switch (r.kind) {
    case "POL":
      return [
        {
          title: "Yerel lojistik ağı kur|Arrange local logistics",
          cash: -25 * r.a,
          transit: Math.max(0, (h.embargo ? 4 : 1) - h.transit),
        },
        {
          title: "Ortak araştırmaya ağırlık ver|Prioritize joint research",
          progress: h.embargo ? 1 : 3,
        },
      ];
    case "ECO":
      return [
        {
          title: "Fon başvurusunu güçlendir|Strengthen grant proposals",
          cash: -Math.round(900 + r.a * 10),
          grant: Math.max(0, (r.b < 0.9 ? 7 : 3) - h.grant),
        },
        {
          title: "Kısa vadeli iş al|Take short-term work",
          cash: Math.round(1800 * r.c),
          progress: -3,
        },
      ];
    case "ACC":
      return [
        {
          title: "Güvenlik denetimi yap|Run a safety audit",
          cash: safe ? 0 : -r.a * 30,
          safety: 52,
        },
        {
          title: "Hasarı mevcut ekiple gider|Handle damage in-house",
          cash: safe ? 0 : -r.b * 15,
          delay: safe ? 0 : Math.ceil(r.c / 20),
          progress: safe ? 0 : -4,
        },
      ];
    case "ETH":
      return [
        {
          title: "Bağımsız etik kurul kur|Establish ethics committee",
          committee: true,
          cash: h.committee ? 0 : -r.a * 70,
          trust: (l.trust ?? 0) < 5 ? 1 : 0,
        },
        {
          title: "İç inceleme yap|Conduct internal review",
          progress: -2,
          trust: h.committee ? 0 : -1,
          rep: h.committee ? 0 : -Math.ceil(r.c / 30),
        },
      ];
    case "SOC":
      return [
        {
          title: "Açık oturum düzenle|Hold public hearing",
          cash: -r.b * 25,
          trust: (l.trust ?? 0) < 5 ? 1 : 0,
          rep: Math.ceil(r.c / 40),
        },
        {
          title: "Basın açıklamasıyla yetin|Issue a statement",
          trust: r.a < 0 && !h.committee ? -1 : 0,
          rep: r.a < 0 && !h.committee ? -2 : 0,
        },
      ];
    case "UNI":
      return [
        {
          title: "Ortaklık kur|Form partnership",
          cash: -r.b * 40,
          progress: Math.ceil(r.a / 20) + (h.rivals.includes(i) ? 2 : 0),
        },
        {
          title: "Misafir araştırmacı davet et|Invite visiting researcher",
          cash: -3000,
          guest: Math.ceil(r.c / (h.embargo ? 12 : 6)),
        },
      ];
    case "COM":
      return [
        {
          title: "İthalat sözleşmesi yap|Sign import contract",
          cash: -1200,
          ...supplierTerms(i),
        },
        pass,
      ];
    case "JRN":
      return [
        {
          title: "İlk yayın kanalını değiştir|Replace first journal",
          ...journalPolicy(i),
        },
        pass,
      ];
    case "EDU":
      return [
        {
          title: "Öğrenci değişimi başlat|Start student exchange",
          cash: -r.c * 40,
          student: Math.ceil(r.a / 12) + (h.progress > 0 ? 2 : 0),
          guest: h.embargo ? 3 : 6,
        },
        pass,
      ];
    case "PAT": {
      const p = l.projects
        .filter(
          (p) =>
            p.status === "published" &&
            !p.openAccess &&
            !h.deals.some((d) => d.q === p.q),
        )
        .sort((a, b) => a.due - b.due)[0];
      if (!p) return [];
      const bonus = h.supplier === undefined ? 0 : records[h.supplier].c;
      return [
        {
          title: "Patent al ve lisansla|Patent and license",
          q: p.q,
          cash: -2400,
          royalty: Math.round((r.a + bonus) * 8),
        },
        {
          title: "Hakları devret|Transfer rights",
          q: p.q,
          cash: Math.round((r.b + bonus) * 45),
          royalty: 0,
        },
      ];
    }
    case "AWD": {
      const papers = l.projects.filter((p) => p.status === "published");
      if (!papers.length) return [];
      const score = Math.min(
        100,
        papers.length * 12 +
          l.rep +
          (l.trust ?? 0) * 4 +
          papers.filter((p) => p.historic !== undefined).length * 3,
      );
      const win = score >= r.c;
      return [
        {
          title: "Aday göster|Nominate",
          nomination: i,
          score,
          threshold: r.c,
          rep: win ? Math.ceil(r.a / 10) : 0,
          cash: win ? r.b * 120 : 0,
        },
        pass,
      ];
    }
    default:
      return [];
  }
}
export function historyValid(l: Lab, t: number, c: Command) {
  if (
    !l.history ||
    c.type !== "history" ||
    Object.keys(c).length !== 3 ||
    !Number.isInteger(c.i) ||
    !Number.isInteger(c.d) ||
    !entry(c.i!)
  )
    return false;
  const i = c.i!;
  if (!historicalOptions(l, t, entry(i).kind).includes(i)) return false;
  const e = historicalChoices(l, t, i)[c.d!];
  return !!e && e.grant !== 0 && e.transit !== 0 && l.cash + (e.cash ?? 0) >= 0;
}
function resolve(
  l: Lab,
  t: number,
  i: number,
  e: Effect,
  book: Book,
  automatic = false,
) {
  const h = l.history!;
  h.pending = h.pending.filter((j) => j !== i);
  h.decisions.push({ year: yearAt(t), i, effect: e, automatic });
  if (e.cash) book("historic", e.cash);
  if (e.rep) l.rep = Math.max(0, l.rep + e.rep);
  if (e.trust) l.trust = Math.min(5, Math.max(0, (l.trust ?? 0) + e.trust));
  if (e.committee) h.committee = true;
  if (e.safety) l.safeUntil = Math.max(l.safeUntil ?? 0, t + e.safety);
  if (e.delay)
    for (const p of l.projects) if (p.status === "review") p.due += e.delay;
  if (e.guest) {
    const c = (l.council ??= {});
    c.guest = {
      until: Math.max(t, c.guest?.until ?? 0) + e.guest,
      relocation: false,
    };
  }
  if (e.student) {
    h.training = e.student;
    for (const s of l.council?.students ?? [])
      if (s.dest === undefined && s.due > t)
        s.due = Math.max(t, s.due - e.student);
  }
  h.transit += e.transit ?? 0;
  h.grant += e.grant ?? 0;
  h.progress += e.progress ?? 0;
  if (e.discount) h.supplier = i;
  if (e.journal) h.journal = i;
  if (e.q !== undefined)
    h.deals.push({ q: e.q, start: t, royalty: e.royalty! });
  if (e.nomination !== undefined && e.score! >= e.threshold!) h.awards.push(i);
}
export function historyAction(l: Lab, t: number, c: Command, book: Book) {
  resolve(l, t, c.i!, historicalChoices(l, t, c.i!)[c.d!], book);
}
export function historyWeek(w: World, book: Book, notify: () => void) {
  const l = w.labs[0],
    h = l.history!,
    y = yearAt(w.t);
  for (const d of h.deals) {
    const age = w.t - d.start;
    if (d.royalty && age > 0 && age <= 104 && age % 13 === 0)
      book("licence", d.royalty);
  }
  if (yearAt(w.t - 1) !== y) {
    for (const i of h.pending) {
      const kind = entry(i).kind;
      const e = ["ETH", "ACC", "SOC"].includes(kind)
        ? historicalChoices(l, w.t - 1, i)[1]
        : { title: "Önlem alınmadı|No action" };
      resolve(l, w.t - 1, i, { ...e, progress: undefined }, book, true);
    }
    agenda(w, y);
    const last = h.decisions.at(-1);
    if (h.pending.length || (last?.automatic && last.year === y - 1)) notify();
  } else if (w.t === 16 && h.pending.length) notify();
}
