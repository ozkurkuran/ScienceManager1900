import { useI18n } from "../../../i18n";
import { useView } from "../../../game/client";
import { Link } from "../../../router";
import { useNames } from "../../../screens/common";
import { FollowButton } from "../../../screens/Programs";
import { EvidenceChip } from "../../../components/ui";
import { paperLevel } from "../../../game/selectors";
import type { Paper } from "../../../../../../packages/contracts";
import {
  firstWeekOf,
  shortLab,
  topicReading,
  yearOfWeek,
  type Dossier,
  type Reading,
} from "./model";
import { FictionMark } from "../../../features/chapters/FictionMark";

const LANE_X = 70;
const LANE_END = 330;
const TODAY_X = 322;

/** Week of the first day of month `m` (0-11) in `year`. */
const monthWeek = (year: number, m: number) =>
  Math.ceil((Date.UTC(year, m, 1) - Date.UTC(1900, 0, 1)) / 604800000);

function useMonthLabel() {
  const { dayShort } = useI18n();
  // dayShort gives "5 Mar"; keep only the month word.
  return (week: number) => dayShort(week).replace(/[\d.]/g, "").trim();
}

/** Two lanes, "Sen" and "Dünya", from January of the first relevant year to today. */
export function PriorityLanes({ d }: { d: Dossier }) {
  const { view: v } = useView();
  const { pick, dayShort } = useI18n();
  const names = useNames();
  const month = useMonthLabel();
  const now = v.t;
  const all = [...d.own, ...d.world];
  const startYear = Math.min(
    yearOfWeek(now),
    ...all.map((p) => yearOfWeek(p.t)),
  );
  const start = firstWeekOf(startYear);
  const span = Math.max(1, now - start);
  const x = (t: number) => LANE_X + ((t - start) / span) * (TODAY_X - LANE_X);
  const ticks: { at: number; label: string }[] = [];
  if (yearOfWeek(now) === startYear) {
    for (let m = 0; m < 12; m++) {
      const w = monthWeek(startYear, m);
      if (w > now) break;
      ticks.push({ at: w, label: month(w) });
    }
  } else {
    for (let y = startYear; y <= yearOfWeek(now); y++)
      ticks.push({ at: firstWeekOf(y), label: String(y) });
  }
  const dot = (p: Paper, own: boolean, last: boolean) => {
    const cy = own ? 16 : 40;
    const label = own
      ? names.journal(p.j)
      : names.journal(p.j) + " · " + shortLab(names.lab(p.a));
    return (
      <g key={p.a + "-" + p.t}>
        <circle
          cx={x(p.t)}
          cy={cy}
          r="6"
          fill={own ? "#1f4e79" : "#9b2c2c"}
          stroke="#fffdf6"
          strokeWidth="2"
        />
        {last && (
          <text
            x={Math.min(x(p.t) + 9, 300)}
            y={cy + 4}
            className="g-lit-lane-label"
          >
            {label}
          </text>
        )}
      </g>
    );
  };
  const summary = [
    pick("Sen|You") +
      ": " +
      (d.own.map((p) => names.journal(p.j) + " " + dayShort(p.t)).join(", ") ||
        "—"),
    pick("Dünya|The world") +
      ": " +
      (d.world.map((p) => names.lab(p.a) + " " + dayShort(p.t)).join(", ") ||
        "—"),
  ].join(" · ");
  return (
    <svg
      className="g-lit-lanes"
      viewBox="0 0 340 66"
      role="img"
      aria-label={
        pick("Öncelik zaman çizgisi|Priority timeline") + " · " + summary
      }
    >
      {ticks.map((tick) => (
        <text key={tick.at} x={x(tick.at)} y="62" className="g-lit-tick">
          {tick.label}
        </text>
      ))}
      <text x="0" y="20" className="g-lit-lane-name">
        {pick("Sen|You")}
      </text>
      <text x="0" y="44" className="g-lit-lane-name">
        {pick("Dünya|The world")}
      </text>
      <path
        d={`M${LANE_X} 16H${LANE_END}M${LANE_X} 40H${LANE_END}`}
        stroke="#d6c9ad"
        strokeWidth="2"
      />
      <path d={`M${TODAY_X} 6V52`} stroke="#b4532a" strokeDasharray="3 3" />
      <text x={TODAY_X - 3} y="6" className="g-lit-today">
        {pick("bugün|today")}
      </text>
      {d.own.map((p, i) => dot(p, true, i === d.own.length - 1))}
      {d.world.map((p, i) => dot(p, false, i === d.world.length - 1))}
    </svg>
  );
}

/** One-line plain reading of a topic, from known papers only. */
export function useReadingText() {
  const { pick } = useI18n();
  const names = useNames();
  return (r: Reading) => {
    const agreement =
      r.kind === "behind" || r.kind === "ahead"
        ? r.agree === true
          ? " " +
            pick(
              "İki bağımsız çalışma aynı yöne bakıyor: bu, sonucun tekrarı sayılabilir.|Two independent studies point the same way: this can count as a replication.",
            )
          : r.agree === false
            ? " " +
              pick(
                "Sonuçlar birbiriyle çelişiyor; bağımsız bir tekrar soruyu çözebilir.|The results conflict; an independent replication could settle it.",
              )
            : ""
        : "";
    switch (r.kind) {
      case "behind":
        return (
          pick(
            "{lab} aynı soruyu {n} hafta önce yayımladı.|{lab} published the same question {n} weeks earlier.",
          )
            .replace("{lab}", names.lab(r.lab))
            .replace("{n}", String(r.weeks)) + agreement
        );
      case "ahead":
        return (
          pick(
            "{lab} aynı soruyu senden {n} hafta sonra yayımladı.|{lab} published the same question {n} weeks after you.",
          )
            .replace("{lab}", names.lab(r.lab))
            .replace("{n}", String(r.weeks)) + agreement
        );
      case "ownOnly":
        return pick(
          "Bağımsız doğrulama için başka bir kurumun aynı bulguyu elde etmesi gerekir.|Independent verification needs another institute to obtain the same finding.",
        );
      case "worldOnly":
        return pick(
          "{lab} bu soruyu yayımladı; senin bu konuda yayının yok.|{lab} has published on this question; you have no paper on it.",
        ).replace("{lab}", names.lab(r.lab));
      default:
        return pick(
          "Bu konuda henüz kuruma ulaşan yayın yok.|No paper on this topic has reached the institute yet.",
        );
    }
  };
}

export function PriorityChip({ d }: { d: Dossier }) {
  const { pick } = useI18n();
  const names = useNames();
  const p = d.priority;
  if (p.kind === "own")
    return (
      <span className="g-lit-priority" data-tone="own">
        {pick("Öncelik sende|Priority is yours")}
      </span>
    );
  if (p.kind === "other")
    return (
      <span className="g-lit-priority" data-tone="other">
        {pick("Öncelik|Priority")}: {shortLab(names.lab(p.holder))}
      </span>
    );
  return (
    <span className="g-lit-priority" data-tone="none">
      {pick("Henüz yayın yok|No paper yet")}
    </span>
  );
}

function LatestBox({
  label,
  paper,
  empty,
}: {
  label: string;
  paper?: Paper;
  empty: string;
}) {
  const { dayShort } = useI18n();
  const names = useNames();
  const { view: v } = useView();
  return (
    <div className="g-lit-mini">
      <span>{label}</span>
      {paper ? (
        <>
          <b>
            {paper.a === v.lab.id ? "" : shortLab(names.lab(paper.a)) + " · "}
            {names.journal(paper.j)} · {dayShort(paper.t)}
          </b>
          <EvidenceChip level={paperLevel(paper)} />
        </>
      ) : (
        <i>{empty}</i>
      )}
    </div>
  );
}

/** Dossier card of one tracked topic. */
export function DossierCard({ d }: { d: Dossier }) {
  const { view: v, acts, send, isBusy } = useView();
  const { pick } = useI18n();
  const names = useNames();
  const reading = useReadingText();
  const project = v.lab.projects.find((p) => p.q === d.q);
  const read = acts.find((c) => c.q === d.q && c.type === "readTopic");
  return (
    <article
      className="g-lit-dossier"
      data-priority={d.priority.kind}
      aria-labelledby={`dossier-${d.q}`}
    >
      <header>
        <h3 id={`dossier-${d.q}`}>{names.topic(d.q)}</h3>
        <FictionMark q={d.q} />
        <PriorityChip d={d} />
      </header>
      <PriorityLanes d={d} />
      <div className="g-lit-minis">
        <LatestBox
          label={pick("Sen|You")}
          paper={d.own.at(-1)}
          empty={pick("Henüz yayının yok|No paper yet")}
        />
        <LatestBox
          label={pick("Dünya · bilinen|The world · known")}
          paper={d.world.at(-1)}
          empty={pick(
            "Bu konuda kuruma ulaşan yayın yok|No paper on this topic has reached the institute",
          )}
        />
      </div>
      <p className="g-lit-reading">{reading(topicReading(d))}</p>
      <footer>
        <span>
          {d.unseen.length} {pick("yeni yayın|new papers")} ·{" "}
          {pick("takipte|following")}
        </span>
        <span className="g-lit-actions">
          {read && (
            <button
              type="button"
              className="g-lit-btn"
              disabled={isBusy}
              onClick={() => send(read)}
            >
              {pick("Okundu işaretle|Mark as read")}
            </button>
          )}
          <FollowButton q={d.q} />
          {project ? (
            <Link className="g-lit-btn g-lit-primary" to={"/research/" + d.q}>
              {pick("Projeyi aç|Open project")}
            </Link>
          ) : (
            v.available.includes(d.q) && (
              <Link
                className="g-lit-btn g-lit-primary"
                to={"/research/new/" + d.q}
              >
                {pick("Projeyi planla|Plan project")}
              </Link>
            )
          )}
        </span>
      </footer>
    </article>
  );
}
