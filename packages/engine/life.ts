import {
  starts,
  type World,
  type Lab,
  type Start,
  type Paper,
  type Command,
} from "../contracts";
import { b } from "../content";
import { member } from "./academy";
import { random } from "./math";
import { signContract } from "./operations";
import { renewed } from "./features/shared";

export const scenarios: Record<Start, [string, string]> = {
  standard: [
    "Standart|Standard",
    "Mevcut bütçe ve kurucu.|Standard budget and founder.",
  ],
  scholar: [
    "Yoksul akademisyen|Struggling scholar",
    "Bütçenin %55’iyle başla. Kurucunun becerisi 3 puan daha yüksek.|Start with 55% funding and 3 extra founder skill points.",
  ],
  investor: [
    "Zengin yatırımcı|Wealthy investor",
    "İki kat bütçe. İlk yıl en az iki yayın çıkaramazsan başlangıç parasının dörtte birini geri ödersin.|Double funding. Publish twice in the first year or return a quarter of the opening funds.",
  ],
  university: [
    "Üniversite laboratuvarı|University lab",
    "İki araştırmacı ve ek bina kanadı hazır. Maaş ve bakım ilk haftadan işler.|Two additional researchers and one wing. Wages and upkeep start immediately.",
  ],
  inventor: [
    "Bağımsız mucit|Independent inventor",
    "Bütçenin %75’i ve yüksek motivasyon. Tek başına çalışırken %15 daha hızlısın.|75% funding and high motivation. Work 15% faster as a solo founder.",
  ],
  rescue: [
    "Çöküşteki enstitü|Institute in crisis",
    "Bir ek kanat, %70 bütçe ve ilk 20 hafta borç taksiti.|One extra wing, 70% funding and debt payments for 20 weeks.",
  ],
};

export function startLife(
  w: World,
  start: Start,
  register: (slot: number) => void,
) {
  if (
    !w.campaign ||
    w.human !== 1 ||
    w.t ||
    w.log.length ||
    w.labs[0].life ||
    !starts.includes(start)
  )
    throw Error("Scenario");
  const l = w.labs[0],
    founder = member(l.institute, 0);
  const factor = {
    standard: 1,
    scholar: 0.55,
    investor: 2,
    university: 1,
    inventor: 0.75,
    rescue: 0.7,
  }[start];
  l.cash = Math.round(l.cash * factor);
  l.ledger[0][2] = l.cash;
  l.life = {
    start,
    rival: 1,
    wins: 0,
    debt: start === "rescue" ? Math.ceil(b.cash * 0.2) : 0,
  };
  w.nextVisit = 8 + Math.floor(random(w.seed, "visit") * 5);
  if (start === "scholar") founder.skill = Math.min(20, founder.skill + 3);
  if (start === "inventor") founder.motivation = 100;
  if (start === "rescue" || start === "university") l.institute.level = 1;
  if (start === "university")
    for (const slot of [1, 2]) {
      l.staff.push(slot);
      register(slot);
      signContract(member(l.institute, slot), 0, true);
    }
}

export function installment(l: Lab, t: number) {
  if (!l.life?.debt || t > 20) return 0;
  const payment = Math.ceil((b.cash * 0.2) / 20);
  return Math.min(
    payment,
    Math.max(0, Math.ceil(b.cash * 0.2) - (t - 1) * payment),
  );
}

export function race(
  papers: Pick<Paper, "a" | "t">[],
  week: number,
  rival: number,
) {
  const count = (id: number) =>
    papers.filter((p) => p.a === id && p.t > week - 52 && p.t <= week).length;
  const ours = count(0),
    theirs = count(rival);
  return {
    week,
    rival,
    ours,
    theirs,
    reward: ours > theirs ? Math.round(b.cash * 0.08) : 0,
  };
}

export type OpenQuestionRaceResult = {
  q: number;
  rival: number;
  winner: "player" | "rival" | "tie" | "open";
  basisPaperKey: string | null;
  reusedExcluded: number;
  independent: boolean;
};

/**
 * Evaluates an optional open-question race between the player (lab 0) and `rival`
 * on question `q` starting at `sinceWeek`.
 * Shared/reused measurements (`reused`) never count as first original observation
 * or independent replication.
 */
export function openQuestionRace(
  papers: Pick<Paper, "a" | "q" | "t" | "p" | "reused" | "verification">[],
  q: number,
  rival: number,
  sinceWeek = 0,
): OpenQuestionRaceResult {
  const relevant = papers
    .filter(
      (p) =>
        p.q === q &&
        (p.a === 0 || p.a === rival) &&
        p.t >= sinceWeek &&
        p.p >= b.pre,
    )
    .sort((a, z) => a.t - z.t || a.a - z.a);

  let reusedExcluded = 0;
  const eligible = relevant.filter((p) => {
    const hasReuse = (p.reused?.length ?? 0) > 0;
    if (hasReuse) {
      reusedExcluded++;
      return false;
    }
    return true;
  });

  if (!eligible.length) {
    return {
      q,
      rival,
      winner: "open",
      basisPaperKey: null,
      reusedExcluded,
      independent: false,
    };
  }
  const firstWeek = eligible[0].t;
  const tied = eligible.filter((p) => p.t === firstWeek);
  const hasPlayer = tied.some((p) => p.a === 0);
  const hasRival = tied.some((p) => p.a === rival);
  if (hasPlayer && hasRival) {
    return {
      q,
      rival,
      winner: "tie",
      basisPaperKey: "0/" + q,
      reusedExcluded,
      independent: true,
    };
  }
  const first = tied[0];
  return {
    q,
    rival,
    winner: first.a === 0 ? "player" : "rival",
    basisPaperKey: first.a + "/" + first.q,
    reusedExcluded,
    independent: true,
  };
}

export const visits = [
  [
    "Kent müzesi sergi hazırlıyor|The city museum needs an exhibit",
    "Bir gösteri düzenle|Host a demonstration",
  ],
  [
    "Atölye acil teknik yardım istiyor|Workshop requests emergency assistance",
    "Onarıma yardım et|Help with repairs",
  ],
  [
    "Genç araştırmacılar mentör arıyor|Junior researchers need a mentor",
    "Mentörlük yap|Mentor the group",
  ],
  [
    "Kongrede bir konuşmacı eksik|A conference speaker has cancelled",
    "Sunumu üstlen|Give the talk",
  ],
  ["Arşivi su bastı|Flood in the archive", "Uzman çağır|Call a specialist"],
];
export function invitationTerms(l: Lab) {
  const v = l.life?.invitation;
  if (!v || !l.staff.includes(v.slot)) return;
  const p = member(l.institute, v.slot);
  if (p.id !== v.person) return;
  if (v.kind === 4)
    return {
      p,
      match: false,
      pay: -Math.round(b.cash * 0.025),
      fatigue: 15,
      crisis: true,
    };
  const match = p.trait === [2, 1, 0, 2][v.kind];
  return {
    p,
    match,
    crisis: false,
    pay: Math.round(b.cash * [0.035, 0.06, 0.03, 0.045][v.kind]),
    fatigue: match ? 4 : 12,
  };
}
type Book = (kind: string, value: number) => void;
/** Share of the starting cash; about what a visit brought on average, floods included. */
const LECTURE_FEE = 0.029;
export function lifeAction(l: Lab, c: Command, book: Book, week: number) {
  const life = l.life!;
  if (c.type === "raceAgainst") {
    life.rival = c.i!;
    return;
  }
  const { p, pay, match, fatigue, crisis } = invitationTerms(l)!;
  if (crisis) {
    if (c.i === 1) book("salvage", pay);
    else p.fatigue = Math.min(100, (p.fatigue ?? 0) + fatigue);
  } else if (c.i === 1) {
    book("visit", pay);
    p.fatigue = Math.min(100, (p.fatigue ?? 0) + fatigue);
    p.fame += match ? 2 : 1;
    if (match) p.loyalty = Math.min(20, (p.loyalty ?? 0) + 2);
  } else p.motivation = Math.min(100, (p.motivation ?? 70) + 5);
  life.response = {
    week,
    kind: life.invitation!.kind,
    amount: c.i === 1 ? pay : 0,
    accepted: c.i === 1,
  };
  delete life.invitation;
}

export function lifeWeek(
  w: World,
  visible: () => Paper[],
  book: Book,
  report: (kind: string) => void,
) {
  const l = w.labs[0],
    life = l.life,
    t = w.t;
  if (!life || l.dead) return;
  const amount = installment(l, t);
  if (amount) {
    book("debt", -amount);
    life.debt -= amount;
  }
  if (life.invitation) {
    const terms = invitationTerms(l);
    if (!terms) delete life.invitation;
    else if (life.invitation.due < t) {
      if (terms.crisis) {
        lifeAction(l, { type: "visit", i: 0 }, book, t);
        report("salvaged");
      } else delete life.invitation;
    }
  }
  // Stories (features/stories.ts) take the place of new visits. The small
  // lectures in between pay their fee without stopping the clock, and the
  // host stays as loyal as before: otherwise rivals hire more staff away.
  if (t === w.nextVisit && renewed(w)) {
    const slot =
      l.staff[Math.floor(random(w.seed, "host", t) * l.staff.length)];
    const p = member(l.institute, slot);
    book("visit", Math.round(b.cash * LECTURE_FEE));
    p.fame += 1;
    p.loyalty = Math.min(20, (p.loyalty ?? 0) + 1);
    w.nextVisit = t + 12 + Math.floor(random(w.seed, "next", t) * 10);
  } else if (t === w.nextVisit) {
    const slot =
      l.staff[Math.floor(random(w.seed, "host", t) * l.staff.length)];
    life.invitation = {
      slot,
      person: member(l.institute, slot).id,
      due: t + 3,
      kind: Math.floor(
        random(w.seed, "visit", t) * (t < 22 ? 4 : visits.length),
      ),
    };
    w.nextVisit = t + 12 + Math.floor(random(w.seed, "next", t) * 10);
    report(life.invitation.kind === 4 ? "flood" : "invitation");
  }
  if (t % 52 === 0) {
    const r = (life.lastRace = race(visible(), t, life.rival));
    if (r.reward) {
      life.wins++;
      book("race", r.reward);
    }
    if (t === 52 && life.start === "investor" && r.ours < 2)
      book("refund", -Math.floor(l.ledger[0][2] / 4));
    report(
      r.reward ? "raceWin" : r.ours === r.theirs ? "raceDraw" : "raceLoss",
    );
  }
}
