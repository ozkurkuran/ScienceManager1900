import { useI18n } from "../../../i18n";
import { useView } from "../../../game/client";
import { Link } from "../../../router";
import { useNames } from "../../../screens/common";
import { EvidenceChip } from "../../../components/ui";
import { paperLevel, projectLevel, reviewTime } from "../../../game/selectors";
import { paperKey } from "../../../game/citationIndex";
import { b } from "../../../../../../packages/content";
import {
  active,
  journalFor,
  journalPoints,
  journalPolicy,
  paperPay,
  yearAt,
} from "../../../../../../packages/engine";
import type { Project } from "../../../../../../packages/contracts";
import { journalColor, readiness, yearOfWeek, type Readiness } from "./model";

const CHARACTER = [
  "En kısa değerlendirme süresi.|Fastest review.",
  "Kabul edilen makale kuruma iki itibar puanı getirir.|An accepted paper earns two reputation points.",
  "İki ek ölçüm ve güçlü kanıt arar. Üç itibar puanı getirir.|Seeks two extra readings and strong evidence. Earns three reputation points.",
];
const WANTS = [
  "Konunun temel ölçüm hedefi|The topic's base reading target",
  "Temel hedef + 1 ölçüm|Base target + 1 reading",
  "Temel hedef + 2 ölçüm · güçlü kanıt|Base target + 2 readings · strong evidence",
];

export function useReadinessText() {
  const { pick } = useI18n();
  return (r: Readiness) =>
    r.state === "ready"
      ? pick("Hazır|Ready")
      : r.state === "strength"
        ? pick("Güçlü kanıt eksik|Needs strong evidence")
        : (r.state === "both"
            ? pick(
                "{n} ölçüm + güçlü kanıt eksik|{n} readings + strong evidence short",
              )
            : pick("{n} ölçüm eksik|{n} readings short")
          ).replace("{n}", String(r.missing));
}

function JournalCover({
  j,
  project,
  showReady,
}: {
  j: number;
  project?: Project;
  showReady: boolean;
}) {
  const { view: v } = useView();
  const { pick, t, money, year } = useI18n();
  const names = useNames();
  const readyText = useReadinessText();
  const thisYear = year(v.t);
  const issue = v.papers
    .filter((p) => p.j === j && yearOfWeek(p.t) === thisYear)
    .sort((a, z) => z.t - a.t);
  const historic = journalFor(v.lab, j);
  const points =
    journalPoints(j) +
    (historic === undefined ? 0 : journalPolicy(historic).prestige);
  const award = project
    ? paperPay(project, j, !!v.campaign, v.edition === 2, yearAt(v.t), v.lab)
    : null;
  const ready = showReady && project ? readiness(v.science, project, j) : null;
  return (
    <article className="g-lit-journal" aria-labelledby={`journal-${j}`}>
      <header style={{ background: journalColor(j) }}>
        <small className="mono">
          {pick("CİLT|VOLUME")} {thisYear} · {issue.length}{" "}
          {pick("YAYIN|PAPERS")}
        </small>
        <h3 id={`journal-${j}`}>{names.journal(j).toUpperCase()}</h3>
        <p>{pick(CHARACTER[j])}</p>
      </header>
      <dl className="g-lit-journal-stats">
        <div>
          <dt>{pick("Hakem|Review")}</dt>
          <dd className="mono">
            {t("common.weeksShort", { n: reviewTime(v, j) })}
          </dd>
        </div>
        <div>
          <dt>{pick("İtibar|Reputation")}</dt>
          <dd className="mono">+{points}</dd>
        </div>
        <div>
          <dt>{t("research.awardLabel")}</dt>
          <dd className="mono">{award === null ? "—" : money(award)}</dd>
        </div>
      </dl>
      <div className="g-lit-journal-body">
        <p>
          <span>{pick("İstediği|Expects")}</span>
          <b>{pick(WANTS[j])}</b>
        </p>
        {ready && project && (
          <Link
            className="g-lit-ready-line"
            data-state={ready.state}
            to={"/research/" + project.q}
          >
            {names.topic(project.q)} · {readyText(ready)} ·{" "}
            <span className="mono">
              {ready.have}/{ready.target}
            </span>
          </Link>
        )}
        <h4>{pick("Son sayıdan|Latest issue")}</h4>
        {issue.length ? (
          <ul>
            {issue.slice(0, 3).map((p) => (
              <li key={paperKey(p)}>
                <span>
                  <b>{names.topic(p.q)}</b>
                  <small>
                    {p.a === v.lab.id ? pick("Sen|You") : names.lab(p.a)}
                  </small>
                </span>
                <EvidenceChip level={paperLevel(p)} />
              </li>
            ))}
          </ul>
        ) : (
          <i>
            {pick(
              "Bu yıl kuruma ulaşan sayısında yayın yok|No paper from this year's issues has reached the institute",
            )}
          </i>
        )}
      </div>
    </article>
  );
}

function ReadinessTable({ projects }: { projects: Project[] }) {
  const { view: v } = useView();
  const { pick } = useI18n();
  const names = useNames();
  const readyText = useReadinessText();
  const level = (p: Project) => projectLevel(v, p);
  return (
    <section className="g-lit-readiness" aria-labelledby="g-lit-readiness">
      <div className="g-lit-colhead">
        <h3 id="g-lit-readiness">
          {pick(
            "Gönderime hazırlık · süren projeler|Submission readiness · active projects",
          )}
        </h3>
        <span>
          {pick(
            "Hakem koşullar sağlansa bile reddedebilir|Referees may reject even when the criteria are met",
          )}
        </span>
      </div>
      {projects.length ? (
        <table>
          <thead>
            <tr>
              <th scope="col">{pick("Proje|Project")}</th>
              {b.review.map((_, j) => (
                <th scope="col" key={j}>
                  {names.journal(j)}
                </th>
              ))}
              <th scope="col">
                <span className="sr-only">{pick("Eylem|Action")}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.q}>
                <th scope="row">
                  <b>
                    R-{String(p.q + 1).padStart(2, "0")} · {names.topic(p.q)}
                  </b>
                  <small>
                    {p.data.length} {pick("ölçüm|readings")} ·{" "}
                    <EvidenceChip level={level(p)} />
                  </small>
                </th>
                {b.review.map((_, j) => {
                  const r = readiness(v.science, p, j);
                  return (
                    <td key={j} data-state={r.state}>
                      <b>{readyText(r)}</b>
                      <small className="mono">
                        {r.have}/{r.target} {pick("ölçüm|readings")}
                      </small>
                    </td>
                  );
                })}
                <td>
                  <Link
                    className="g-lit-btn g-lit-primary"
                    to={"/research/" + p.q}
                  >
                    {pick("Yayımla sekmesine git|Go to the Publish tab")}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="g-lit-empty">
          {pick(
            "Süren proje yok. Bir proje başladığında hangi derginin hazır olduğu burada görünür.|No active project. Once one starts, journal readiness appears here.",
          )}
        </p>
      )}
    </section>
  );
}

/** The three covers on their own, for the topic board while no paper is known. */
export function JournalCovers() {
  const { view: v } = useView();
  const { pick } = useI18n();
  const project = v.lab.projects.find((p) => active(p));
  return (
    <section className="g-lit-covers" aria-labelledby="g-lit-covers">
      <div className="g-lit-colhead g-lit-dark">
        <h2 id="g-lit-covers">{pick("Dergi rehberi|Journal guide")}</h2>
      </div>
      {b.review.map((_, j) => (
        <JournalCover key={j} j={j} project={project} showReady />
      ))}
    </section>
  );
}

/** 7.2 Dergi rehberi: three covers and readiness per active project. */
export function JournalGuide({ small }: { small: boolean }) {
  const { view: v } = useView();
  const { pick } = useI18n();
  const projects = v.lab.projects.filter((p) => active(p));
  return (
    <div className="g-lit-guide">
      <div className="g-lit-colhead g-lit-dark">
        <h2>{pick("Dergi rehberi|Journal guide")}</h2>
        <span>
          {pick(
            "Hangi dergi hangi kanıtı ister · süren projelerin için hazırlık|What each journal expects · readiness of your active projects",
          )}
        </span>
      </div>
      <div className="g-lit-journals">
        {b.review.map((_, j) => (
          <JournalCover key={j} j={j} project={projects[0]} showReady={small} />
        ))}
      </div>
      {!small && <ReadinessTable projects={projects} />}
      <p className="g-lit-tradeoff">
        {pick(
          "Kısa yol hızlı ama az itibar getirir; Annales Polaris yavaş, ama itibar ve ödül en yüksek. Göndermek proje ekranındaki Yayımla sekmesinden yapılır.|The short path is fast but earns little reputation; Annales Polaris is slow, with the highest reputation and reward. Submission happens from the project's Publish tab.",
        )}
      </p>
    </div>
  );
}
