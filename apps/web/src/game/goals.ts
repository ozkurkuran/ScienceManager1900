import { b } from "../../../../packages/content";
import { budgetPreview, yearAt, type View } from "../../../../packages/engine";

export const chapters = [
  [
    "paper",
    "İlk adımlar|First steps",
    "İlk makaleni yayımla|Publish your first paper",
    "/publications",
  ],
  [
    "grant",
    "Kurumun geleceği|Funding the institute",
    "İlk araştırma fonunu kazan|Secure a research grant",
    "/finance/funds",
  ],
  [
    "hire",
    "Ekibini kur|Build your team",
    "Bir bilim insanı işe al|Hire a scientist",
    "/staff",
  ],
  [
    "verify",
    "Bilimsel güvenilirlik|Scientific credibility",
    "Başka bir kurumun bulgusunu bağımsız olarak doğrula|Independently verify another institute’s finding",
    "/literature",
  ],
  [
    "meeting",
    "Akademik çevre|Academic community",
    "Bir konferansa katıl|Attend a conference",
    "/congress",
  ],
  [
    "partner",
    "Uluslararası ilişkiler|International relations",
    "İş birliği teklifine olumlu yanıt al|Have a collaboration accepted",
    "/network",
  ],
  [
    "wing",
    "Büyüme|Growth",
    "Yeni laboratuvar kanadını aç|Finish a laboratory wing",
    "/campus",
  ],
  [
    "prize",
    "Bilimsel miras|Scientific legacy",
    "İlk bilimsel ödülünü kazan|Win a scientific award",
    "/honors",
  ],
] as const;
export type Chapter = (typeof chapters)[number][0];
type EventKey = Chapter | "train" | "rigor" | "talk";
export const periods = [
  [
    1900,
    "paper",
    1,
    "Kuruluş · Bir makale yayımla|Founding · Publish a paper",
    "/research/proposals",
  ],
  [
    1915,
    "grant",
    2,
    "Süreklilik · İki fon kazan|Continuity · Secure two grants",
    "/finance/funds",
  ],
  [
    1930,
    "train",
    2,
    "Yeni kuşak · İki eğitim ver|New generation · Run two training sessions",
    "/scientists",
  ],
  [
    1946,
    "meeting",
    2,
    "Bilgi alışverişi · İki konferansa katıl|Exchange · Attend two conferences",
    "/congress",
  ],
  [
    1961,
    "partner",
    1,
    "Açık kapılar · Bir iş birliği kur|Open doors · Form a partnership",
    "/network",
  ],
  [
    1976,
    "rigor",
    1,
    "Kanıt · En az iki hata grubuna dayalı bir yayın yap|Evidence · Publish with at least two error groups",
    "/research",
  ],
  [
    1991,
    "talk",
    1,
    "Kürsü · Konferansta bir sunum yap|Podium · Present at a conference",
    "/congress",
  ],
  [
    2001,
    "verify",
    1,
    "Tekrarlanabilirlik · Bir bulguyu bağımsız doğrula|Replication · Independently verify a finding",
    "/literature",
  ],
  [
    2011,
    "paper",
    2,
    "Üretkenlik · İki makale yayımla|Productivity · Publish two papers",
    "/research/proposals",
  ],
  [
    2021,
    "prize",
    1,
    "Miras · Bir bilimsel ödül kazan|Legacy · Win a scientific award",
    "/honors",
  ],
] as const;

// Derive the entire record from player-visible evidence, including after a long delegation.
export function goalRecord(v: View) {
  const l = v.lab,
    year = yearAt(v.t);
  const history: Partial<Record<EventKey, number[]>> = {};
  function add(key: EventKey, t: number) {
    (history[key] ??= []).push(t);
  }
  for (const [t, k, amount] of l.ledger) {
    if (k === "grant" && amount > 0) add("grant", t);
    if (k === "hire" || k === "train") add(k, t);
  }
  for (const r of v.papers)
    if (r.a === l.id) {
      add("paper", r.t);
      if (r.verification) add("verify", r.t);
      if (r.groups >= 2) add("rigor", r.t);
    }
  for (const e of l.institute.events) {
    if (e.outcome === "accepted") add("partner", e.due);
    if (e.outcome === "attended" || e.outcome === "presented")
      add("meeting", e.due);
    if (e.outcome === "presented") add("talk", e.due);
  }
  for (const e of l.inbox)
    if (e.source === l.id) {
      if (e.kind === "expanded") add("wing", e.t);
      if (e.kind === "prize") add("prize", e.t);
    }
  const badges = chapters.map(([id, name, task, route]) => ({
    id,
    name,
    task,
    route,
    earned: history[id]?.[0],
  }));
  const eras = v.campaign
    ? periods.map(([start, key, target, task, route], i) => {
        const end = (periods[i + 1]?.[0] ?? 2027) - 1;
        const dates = (history[key] ?? [])
          .filter((t) => yearAt(t) >= start && yearAt(t) <= end)
          .sort((a, b) => a - b);
        return {
          start,
          end,
          key,
          target,
          task,
          route,
          count: dates.length,
          earned: dates[target - 1] as number | undefined,
          current: start <= year && year <= end,
        };
      })
    : [];
  const deficit = budgetPreview(v).find((r) => r.cash < 0)?.t;
  const next = badges.find((b) => b.earned === undefined);
  const current = eras.find((r) => r.current);
  const recent = badges
    .filter((b) => b.earned !== undefined)
    .sort((a, b) => b.earned! - a.earned!)[0];
  return {
    badges,
    eras,
    current,
    next,
    recent,
    deficit,
    total: badges.filter((b) => b.earned !== undefined).length,
  };
}

export function replicationTopic(v: View) {
  const eligible = v.papers.filter(
    (r) =>
      r.a !== v.lab.id &&
      r.p >= b.pre &&
      v.available.includes(r.q) &&
      !v.lab.projects.some((p) => p.q === r.q && p.status === "published"),
  );
  return (
    eligible.find((r) => v.lab.projects.some((p) => p.q === r.q)) ?? eligible[0]
  )?.q;
}
