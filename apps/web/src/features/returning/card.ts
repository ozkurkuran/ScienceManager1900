import { standings, yearAt, type View } from "../../../../../packages/engine";
import { disciplines, names as fieldNames } from "../../../../../packages/content";
import { format, type I18n } from "../../i18n";
import { labName } from "../../game/identity";
import { citations, ownPapers, questionsOf } from "../../game/selectors";
import { CHALLENGE_YEARS, POINTS, type Challenge } from "./challenge";
import type { Result } from "./challengeStore";

/** Everything the picture and the text show. The lab name is the only thing the player typed. */
export type CardData = {
  eyebrow: string;
  title: string;
  years: string;
  field: string;
  stats: [string, string][];
  /** One sentence under the figures. */
  line: string;
  bars: { label: string; value: number }[];
  barsTitle: string;
  seal: string;
};

/** "2026, 52. hafta" for "2026-W52". */
export const weekName = (id: string, pick: I18n["pick"]) =>
  format(pick("{year}, {week}. hafta|{year}, week {week}"), {
    year: id.slice(0, 4),
    week: Number(id.slice(6)),
  });

/** Most cited own paper; independent verification, then age, decide a tie. */
export function topFinding(v: View) {
  const rows = ownPapers(v).map((p) => ({ q: p.q, cited: citations(v, p.a, p.q), p }));
  return rows.sort(
    (a, z) => z.cited - a.cited || Number(!!z.p.priority) - Number(!!a.p.priority) || a.p.t - z.p.t,
  )[0];
}

const MAX_BARS = 14;
/** Papers per year, or per equal period in a long career. */
export function periods(weeks: number[], from: number, to: number): { label: string; value: number }[] {
  const span = to - from + 1;
  const size = Math.ceil(span / MAX_BARS);
  const bars = Array.from({ length: Math.ceil(span / size) }, (_, i) => ({ label: String(from + i * size), value: 0 }));
  for (const t of weeks) {
    const bar = bars[Math.floor((yearAt(t) - from) / size)];
    if (bar) bar.value++;
  }
  return bars;
}

export function careerCard(v: View, departments: number[] | undefined, { pick, num }: I18n): CardData {
  const own = ownPapers(v);
  const end = yearAt(v.t);
  const best = topFinding(v);
  const table = standings(v.papers);
  const place = table.findIndex((row) => row.lab === v.lab.id) + 1;
  const topic = best && questionsOf(v)[best.q];
  const start = departments?.length === 1 ? departments[0] : undefined;
  const field = start === undefined ? "" : pick(fieldNames[disciplines[start]]);
  return {
    eyebrow: pick("Bir araştırma kurumunun kariyeri|The career of a research institute"),
    title: labName(v, v.lab.id),
    years: end === 1900 ? "1900" : "1900–" + end,
    field,
    stats: [
      [num(own.length), pick("makale|papers")],
      [num(own.filter((p) => p.verification).length), pick("doğrulama|verifications")],
      [num(v.lab.institute.prizes.filter((p) => p.lab === v.lab.id).length), pick("ödül|prizes")],
      [place + "/" + table.length, pick("kurumlar arası sıra|place among institutes")],
    ],
    line: topic
      ? pick("En çok atıf alan bulgu:|Most cited finding:") + " " + pick(topic.material) + " · " + pick(topic.property)
      : pick("İlk makale yolda.|The first paper is on its way."),
    bars: periods(own.map((p) => p.t), 1900, end),
    barsTitle: pick("Yıllara göre makaleler|Papers over the years"),
    seal: field.slice(0, 1).toLocaleUpperCase() || "S",
  };
}

/** Names no topic: friends who have not played this week learn nothing. */
export function challengeCard(c: Challenge, r: Result, { pick, num }: I18n): CardData {
  const field = pick(fieldNames[disciplines[c.field]]);
  return {
    eyebrow: pick("Haftanın kariyeri|Career of the week") + " · " + weekName(c.id, pick),
    title: r.lab,
    years: CHALLENGE_YEARS.join("–"),
    field,
    stats: [
      [num(r.total), pick("puan|points")],
      [num(r.papers / POINTS.paper), pick("makale|papers")],
      [num(r.evidence), pick("kanıt puanı|evidence points")],
      [num(r.reputation), pick("itibar puanı|reputation points")],
    ],
    line: r.bankrupt
      ? pick("Kasa boşaldı ama defterler duruyor.|The money ran out, but the notebooks remain.")
      : pick("Herkes aynı odada, aynı dünyada başladı.|Everyone started in the same room and the same world."),
    bars: r.years.map((value, i) => ({ label: String(CHALLENGE_YEARS[0] + i), value })),
    barsTitle: pick("Yıllara göre makaleler|Papers over the years"),
    seal: String(Number(c.id.slice(6))),
  };
}

const METER = 5;
const meter = (value: number, full: number) => {
  const filled = Math.max(0, Math.min(METER, Math.round((value / full) * METER)));
  return "▰".repeat(filled) + "▱".repeat(METER - filled);
};
/** Points that fill a meter; a strong half-hour career reaches about four boxes. */
const FULL = { papers: 2000, evidence: 1000, reputation: 1000, cash: POINTS.cashWeek * POINTS.cashWeeks };

export function challengeText(c: Challenge, r: Result, { pick, num }: I18n, url: string): string {
  const rows: [string, number, number][] = [
    [pick("Makale|Papers"), r.papers, FULL.papers],
    [pick("Kanıt|Evidence"), r.evidence, FULL.evidence],
    [pick("İtibar|Reputation"), r.reputation, FULL.reputation],
    [pick("Kasa|Cash"), r.cash, FULL.cash],
  ];
  return [
    "Science Manager 1900 · " + pick("Haftanın kariyeri|Career of the week"),
    weekName(c.id, pick) + " · " + num(r.total) + " " + pick("puan|points"),
    ...rows.map(([label, value, full]) => meter(value, full) + " " + label),
    url,
  ].join("\n");
}

export const careerText = (d: CardData, url: string): string =>
  [
    d.title + " · " + d.years + (d.field ? " · " + d.field : ""),
    d.stats.map(([value, label]) => value + " " + label).join(" · "),
    d.line,
    "Science Manager 1900 · " + url,
  ].join("\n");
