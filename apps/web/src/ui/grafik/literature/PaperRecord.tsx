import { useMemo } from "react";
import { useI18n } from "../../../i18n";
import { useView } from "../../../game/client";
import { Link } from "../../../router";
import { useNames } from "../../../screens/common";
import { FollowButton } from "../../../screens/Programs";
import { paperBrief } from "../../../screens/Reports";
import { CitationTrail } from "../../../screens/ScienceWorld";
import { EvidenceChip } from "../../../components/ui";
import { PaperHistoryBlock } from "../../../components/PaperHistory";
import { paperLevel } from "../../../game/selectors";
import { citationIndex, paperKey } from "../../../game/citationIndex";
import { contradicts, supports } from "../../../game/knowledge";
import type { Paper } from "../../../../../../packages/contracts";
import { journalColor } from "./model";
import { FictionMark } from "../../../features/chapters/FictionMark";

/** "BU KONUDA": how this paper sits among the other known papers on its question. */
function OnTopic({ paper }: { paper: Paper }) {
  const { view: v } = useView();
  const { pick, dayShort, year } = useI18n();
  const names = useNames();
  const all = v.papers.filter((p) => p.q === paper.q).sort((a, z) => a.t - z.t);
  const others = all.filter((p) => paperKey(p) !== paperKey(paper));
  if (!others.length)
    return (
      <p className="g-lit-ontopic">
        {pick(
          "Bu konuda kuruma ulaşan başka yayın yok.|No other paper on this question has reached the institute.",
        )}
      </p>
    );
  const first = all[0];
  const rank = all.findIndex((p) => paperKey(p) === paperKey(paper)) + 1;
  const sameWay = (p: Paper) =>
    supports(p) === supports(paper) && contradicts(p) === contradicts(paper)
      ? pick("aynı yönde|same direction")
      : pick("farklı yönde|different direction");
  return (
    <div className="g-lit-ontopic">
      <p>
        {first.a === v.lab.id && paperKey(first) !== paperKey(paper)
          ? pick(
              "Öncelik sende ({date}). Bu yayın {n}. bilinen sonuç.|Priority is yours ({date}). This paper is known result no. {n}.",
            )
              .replace("{date}", dayShort(first.t) + " " + year(first.t))
              .replace("{n}", String(rank))
          : paperKey(first) === paperKey(paper)
            ? pick(
                "Bu konudaki ilk bilinen yayın bu; öncelik bu yayında.|This is the first known paper on the question; priority rests with it.",
              )
            : pick(
                "Öncelik {lab} yayınında ({date}). Bu yayın {n}. bilinen sonuç.|Priority rests with {lab} ({date}). This paper is known result no. {n}.",
              )
                .replace("{lab}", names.lab(first.a))
                .replace("{date}", dayShort(first.t) + " " + year(first.t))
                .replace("{n}", String(rank))}
      </p>
      <ul>
        {others.slice(-4).map((p) => (
          <li key={paperKey(p)}>
            <span className="mono">
              {dayShort(p.t)} {year(p.t)}
            </span>{" "}
            · {names.lab(p.a)} · {names.journal(p.j)} · {sameWay(p)}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Publication record (yayın künyesi) of one paper, styled as a journal page. */
export function PaperRecord({
  paper,
  onBack,
}: {
  paper: Paper;
  onBack?: () => void;
}) {
  const { view: v } = useView();
  const { pick, day, t } = useI18n();
  const names = useNames();
  const index = useMemo(() => citationIndex(v.papers), [v.papers]);
  const brief = paperBrief(v, paper, pick);
  const own = paper.a === v.lab.id;
  const project = v.lab.projects.find((p) => p.q === paper.q);
  const tiles: [string, string | number][] = [
    [pick("Hakem|Review"), t("common.weeksShort", { n: brief.review })],
    [pick("Atıf|Citations"), brief.citations],
    [pick("Hata grubu|Error groups"), paper.groups],
    [pick("Kaynak|References"), paper.refs.length],
  ];
  return (
    <section className="g-lit-record" aria-labelledby="g-lit-record-title">
      <header style={{ background: journalColor(paper.j) }}>
        {onBack && (
          <button type="button" className="g-lit-back" onClick={onBack}>
            ‹ {pick("Yayınlara dön|Back to papers")}
          </button>
        )}
        <b>{brief.journal.toUpperCase()}</b>
        <span className="mono">{day(paper.t)}</span>
      </header>
      <div className="g-lit-record-body">
        <div className="g-lit-chips">
          <EvidenceChip level={paperLevel(paper)} />
          {paper.verification && (
            <span className="chip chip-success">{t("pub.verification")}</span>
          )}
          {paper.openAccess && (
            <span className="chip chip-success">
              {pick("Açık erişim|Open access")}
            </span>
          )}
          {own && (
            <span className="chip chip-info">
              {pick("Senin yayının|Your paper")}
            </span>
          )}
        </div>
        <p className="g-lit-field">{names.topic(paper.q)} <FictionMark q={paper.q} /></p>
        <h2 id="g-lit-record-title">{brief.question}</h2>
        <p className="g-lit-summary">
          {brief.result} {brief.context}
        </p>
        <p className="g-lit-byline">
          {brief.authors.length ? brief.authors.join(", ") + " · " : ""}
          {names.lab(paper.a)}
        </p>
        <dl className="g-lit-tiles">
          {tiles.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd className="mono">{value}</dd>
            </div>
          ))}
        </dl>
        {brief.related && (
          <p className="g-lit-related">
            {pick(
              "Aynı konuda atıf yapılan çalışma|Cited study on the same question",
            )}{" "}
            · {names.lab(brief.related.a)} ({day(brief.related.t)})
          </p>
        )}
        <h3 className="g-lit-kicker">{pick("Bu konuda|On this question")}</h3>
        <OnTopic paper={paper} />
        <PaperHistoryBlock paper={paper} />
        {brief.feature && (
          <details className="g-lit-news-link">
            <summary>
              {pick("Dönem haberi · Kurgu|Period news · Fiction")} ·{" "}
              {brief.feature.title}
            </summary>
            <b>{brief.feature.headline}</b>
            <p>{brief.feature.body}</p>
          </details>
        )}
        <CitationTrail paper={paper} index={index} />
      </div>
      <footer className="g-lit-record-actions">
        <FollowButton q={paper.q} />
        {project ? (
          <Link className="g-lit-btn g-lit-primary" to={"/research/" + paper.q}>
            {pick("Projemi incele|Inspect my project")}
          </Link>
        ) : (
          v.available.includes(paper.q) && (
            <Link
              className="g-lit-btn g-lit-primary"
              to={"/research/new/" + paper.q}
            >
              {pick("Yeniden sınamayı planla|Plan a replication")}
            </Link>
          )
        )}
      </footer>
    </section>
  );
}
