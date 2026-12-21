import { useState } from "react";
import { useView } from "../../game/client";
import { paperLevel, projectLevel } from "../../game/selectors";
import { useI18n } from "../../i18n";
import { Link } from "../../router";
import { EvidenceChip } from "../../components/ui";
import { ResearchTiming } from "../../components/ResearchTiming";
import { ProjectStatus, ReadingsChart, useNames } from "../../screens/common";
import { active } from "../../../../../packages/engine";
import { Portrait } from "./ResearchBoard";

const PROPOSALS_SHOWN = 8;
/** Archive spines follow the field; the palette repeats for rarer fields. */
const SPINES = ["#1f4e79", "#2f6b3a", "#8a5a12", "#6a3d8f", "#9b2c2c", "#20666a", "#5b5346"];

/**
 * Research centre as one desk: experiments on the bench, submissions on the
 * referee shelf, proposals pinned to the cork board and the published archive.
 */
export function ResearchDesk() {
  const { view: v } = useView();
  const { t, pick, day } = useI18n();
  const names = useNames();
  const running = v.lab.projects.filter(active);
  const shelf = v.lab.projects.filter(
    (p) => p.status === "review" || p.status === "revision",
  );
  const proposals = v.available.filter(
    (q) => !v.lab.projects.some((p) => p.q === q),
  );
  const papers = [...v.papers].sort((a, z) => z.t - a.t);
  const fields = [...new Set(papers.map((p) => names.field(p.q)))];
  const [field, setField] = useState<string | null>(null);
  const shown = field === null ? papers : papers.filter((p) => names.field(p.q) === field);
  const spine = (f: string) => SPINES[Math.max(0, fields.indexOf(f)) % SPINES.length];
  return (
    <div className="g-lab-desk">
      <section className="g-bench" aria-labelledby="g-bench-title">
        <h2 id="g-bench-title" className="g-plate">
          {pick("Deney masası · aktif|Lab bench · active")}
          <b className="mono">{running.length}</b>
        </h2>
        {running.length ? (
          running.map((p) => (
            <article key={p.q} className="g-experiment">
              <div className="g-experiment-head">
                <span className="g-experiment-face">
                  <Portrait id={p.team[0]} />
                </span>
                <div>
                  <h3>
                    <Link to={"/research/" + p.q}>{names.topic(p.q)}</Link>
                  </h3>
                  <p>
                    {p.team.map((i) => names.person(i)).join(", ")} · {names.method(p.q, p.m)}
                    {p.d >= 0 ? " · " + names.device(p.d) : ""}
                  </p>
                  <ProjectStatus p={p} />
                </div>
                <span className="g-evidence-stamp">
                  <EvidenceChip level={projectLevel(v, p)} />
                </span>
              </div>
              <ReadingsChart p={p} />
              <ResearchTiming q={p.q} m={p.m} d={p.d} project={p} compact />
              <span className="g-open-cta" aria-hidden>
                {pick("Deneyi aç|Open experiment")} →
              </span>
            </article>
          ))
        ) : (
          <p className="g-empty">
            {pick("Masada süren deney yok.|No experiment is running.")}{" "}
            <Link to="/research/new">{t("nav.newResearch")} →</Link>
          </p>
        )}
      </section>

      <section className="g-shelf" aria-labelledby="g-shelf-title">
        <h2 id="g-shelf-title" className="g-plate">
          {pick("Hakem rafı|Referee shelf")}
          <b className="mono">{shelf.length}</b>
        </h2>
        {shelf.length ? (
          <ul>
            {shelf.map((p) => (
              <li key={p.q}>
                <Link to={"/research/" + p.q}>{names.topic(p.q)}</Link>
                <span>
                  {names.journal(p.j)} ·{" "}
                  {p.status === "review"
                    ? t("pub.decisionOn", { date: day(p.due) })
                    : t("pub.revisionNeeded")}
                </span>
                <ProjectStatus p={p} />
                <span className="g-open-cta" aria-hidden>
                  {pick("Makaleyi aç|Open paper")} →
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="g-empty-tray">
            <svg width="160" height="56" viewBox="0 0 160 56" aria-hidden>
              <path d="M6 6l14 40h120l14-40M20 46h120" />
            </svg>
            <p>{pick("Değerlendirmede makale yok|No paper under review")}</p>
            <small>
              {pick(
                "Gönderilen makaleler hakem kararına kadar burada bekler|Submitted papers wait here until the referees decide",
              )}
            </small>
          </div>
        )}
      </section>

      <section className="g-cork" aria-labelledby="g-cork-title">
        <h2 id="g-cork-title" className="g-plate">
          {t("nav.proposals")} · {proposals.length}
          <Link to="/research/proposals">{pick("Tümünü aç|Open all")}</Link>
        </h2>
        {proposals.length ? (
          <ul>
            {proposals.slice(0, PROPOSALS_SHOWN).map((q, k) => (
              <li key={q} style={{ rotate: (k % 3) - 1 + "deg" }}>
                <Link to={"/research/new/" + q}>
                  <strong>{names.topic(q)}</strong>
                  <small>{names.field(q)}</small>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="g-empty">{t("proposal.emptyTitle")}</p>
        )}
      </section>

      <section className="g-archive" aria-labelledby="g-archive-title">
        <h2 id="g-archive-title" className="g-plate">
          {pick("Yayın arşivi · yayımlanan|Publication archive · published")}
          <b className="mono">{papers.length}</b>
        </h2>
        {fields.length > 1 && (
          <div className="g-archive-filters" role="group" aria-label={t("research.field")}>
            <button type="button" aria-pressed={field === null} onClick={() => setField(null)}>
              {t("inbox.all")}
            </button>
            {fields.map((f) => (
              <button key={f} type="button" aria-pressed={field === f} onClick={() => setField(f)}>
                {f}
              </button>
            ))}
          </div>
        )}
        {shown.length ? (
          <ul className="g-archive-list">
            {shown.map((p) => (
              <li key={p.a + "-" + p.q} style={{ borderLeftColor: spine(names.field(p.q)) }}>
                <strong>{names.topic(p.q)}</strong>
                <span>
                  {names.lab(p.a)} · {names.journal(p.j)} · {day(p.t)}
                </span>
                <EvidenceChip level={paperLevel(p)} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="g-empty">{t("pub.none")}</p>
        )}
        {shown.length > 0 && (
          <p className="g-archive-count">
            {shown.length} / {papers.length}
          </p>
        )}
      </section>
    </div>
  );
}
