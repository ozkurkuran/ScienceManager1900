import { useState, type UIEvent } from "react";
import { useView } from "../../game/client";
import { runway } from "../../game/selectors";
import { runwayAfter } from "../../game/runwayAfter";
import { RunwayChange } from "./RunwayChange";
import { rating, type Part } from "../../game/ratings";
import { useI18n } from "../../i18n";
import { EmptyState } from "../../components/ui";
import { characterParts, researchParts, TRAIT_NOTES } from "../../screens/Profiles";
import { useNames } from "../../screens/common";
import {
  burn,
  fieldBonus,
  fieldPoints,
  fieldWeeks,
  idleSurcharge,
  initialSpecialty,
  learningRate,
  member,
  rank,
  ranks,
  specialties,
  specializationPoints,
  staffPower,
  traits,
  weeksToSpecialize,
} from "../../../../../packages/engine";
import { b, disciplines, fields, names as fieldNames } from "../../../../../packages/content";
import { Portrait } from "./ResearchBoard";
import { SkillMeter } from "./SkillMeter";
import { skill } from "./StaffDesk";

/** Weeks of salary shown as the first quarter of a new hire's cost. */
const FIRST_QUARTER = 13;

/** Applications as cards side by side; "Details" opens every game value below. */
export function StaffApplicants({ applicants }: { applicants: number[] }) {
  const g = useView(),
    v = g.view,
    l = v.lab;
  const { pick, money, t } = useI18n();
  const names = useNames();
  // The first application starts open, as the comparison reads best with values below.
  const [open, setOpen] = useState<number | null | undefined>(undefined);
  const [at, setAt] = useState(0);
  const before = runway(l.cash, burn(l));
  const disabled = g.isBusy || v.over || g.isReady;
  const shown = open === undefined ? (applicants[0] ?? null) : applicants.includes(open ?? -1) ? open : null;
  const follow = (e: UIEvent<HTMLDivElement>) => {
    const row = e.currentTarget;
    const width = row.firstElementChild?.clientWidth ?? row.clientWidth;
    const next = Math.min(applicants.length - 1, Math.round(row.scrollLeft / Math.max(1, width)));
    setAt(next);
    // On a phone the swiped card is the one whose values show below.
    if (row.scrollWidth > row.clientWidth + 4 && width >= row.clientWidth - 4) setOpen(applicants[next]);
  };
  const current = applicants[Math.min(at, applicants.length - 1)];
  const costOf = (i: number) => b.salary[i - 1] * b.hireWeeks;
  return (
    <div className="g-applicants">
      <header className="g-staff-head">
        <h2>
          {pick("Başvurular|Applications")} · {applicants.length}
        </h2>
        <p>
          {pick(
            "Başvurular birkaç hafta sonra düşer. Kartlar yan yana karşılaştırma içindir.|Applications lapse after a few weeks. Cards sit side by side for comparison.",
          )}
          <span className="g-applicants-at mono">
            {" "}
            · {Math.min(at + 1, applicants.length)}/{applicants.length}
          </span>
        </p>
      </header>
      {applicants.length ? (
        <div className="g-applicant-row" onScroll={follow}>
          {applicants.map((i) => {
            const p = l.institute ? member(l.institute, i) : undefined;
            const hire = g.acts.find((c) => c.type === "hire" && c.i === i);
            const cost = costOf(i);
            const after = runwayAfter(l, { cost, hire: i });
            return (
              <article
                key={i}
                className="g-applicant"
                data-open={shown === i || undefined}
                aria-label={names.person(i)}
              >
                <span className="g-applicant-face">
                  <Portrait id={i} />
                </span>
                <div className="g-applicant-body">
                  <div className="g-applicant-title">
                    <div>
                      <h3>{names.person(i)}</h3>
                      {p && (
                        <span className="g-chips">
                          {specialties(p).map((f) => (
                            <span key={f} className="g-chip">
                              {pick(fieldNames[f])}
                            </span>
                          ))}
                        </span>
                      )}
                    </div>
                    <p className="g-score">
                      <b className="mono">{p ? rating(researchParts(i, p)) : skill(i)}</b>
                      <small>{pick("araştırmacı puanı / 100|researcher score / 100")}</small>
                    </p>
                  </div>
                  <p className="g-applicant-cost">
                    <span>
                      {pick("Maaş|Salary")}{" "}
                      <b className="mono">
                        {money(b.salary[i - 1])}
                        {pick("/hf|/wk")}
                      </b>
                    </span>
                    <span>
                      {pick("Giriş|Signing")} <b className="mono">{money(cost)}</b>
                    </span>
                  </p>
                  {p && <SkillMeter value={p.skill} label={t("staff.skill")} />}
                  <div className="g-applicant-actions">
                    <RunwayChange before={before} after={after} />
                    {p && (
                      <button
                        type="button"
                        className="btn"
                        aria-expanded={shown === i}
                        aria-controls="g-applicant-detail"
                        onClick={() => setOpen(shown === i ? null : i)}
                      >
                        {shown === i ? pick("Ayrıntı açık|Details open") : pick("Ayrıntı|Details")}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={disabled || !hire}
                      onClick={() => hire && g.send(hire)}
                    >
                      {t("staff.hire")}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState title={t("staff.noCandidates")} />
      )}
      {applicants.length > 1 && (
        <p className="g-swipe-dots" aria-hidden>
          {applicants.map((i, k) => (
            <i key={i} data-on={k === at || undefined} />
          ))}
          <span>
            {pick("Diğer başvurular için kaydır|Swipe for the other applications")}
            {applicants
              .filter((_, k) => k !== at)
              .slice(0, 3)
              .map((i) => " · " + names.person(i))
              .join("")}
          </span>
        </p>
      )}
      {shown !== null && l.institute && <ApplicantDetail key={shown} i={shown} />}
      {l.management && (
        <p className="g-history-note">
          {pick(
            "Projede çalışmayan her yeni araştırmacı için maaşa ek haftalık gider|Extra weekly cost per idle hire, on top of salary",
          )}{" "}
          {money(idleSurcharge(l, "staff"))}.
        </p>
      )}
      {current !== undefined && (
        <HireBar
          i={current}
          before={before}
          after={runwayAfter(l, { cost: costOf(current), hire: current })}
          disabled={disabled}
        />
      )}
    </div>
  );
}

/** Phone: the swiped applicant's hire button stays pinned above the tab bar. */
function HireBar({
  i,
  before,
  after,
  disabled,
}: {
  i: number;
  before: number | null;
  after: number | null;
  disabled: boolean;
}) {
  const g = useView();
  const { t } = useI18n();
  const names = useNames();
  const hire = g.acts.find((c) => c.type === "hire" && c.i === i);
  return (
    <div className="g-hire-bar">
      <p>
        <strong>
          {t("staff.hire")} · {names.person(i)}
        </strong>
        <RunwayChange before={before} after={after} label />
      </p>
      <button
        type="button"
        className="btn btn-primary"
        aria-label={t("staff.hire") + " · " + names.person(i)}
        disabled={disabled || !hire}
        onClick={() => hire && g.send(hire)}
      >
        {t("staff.hire")}
      </button>
    </div>
  );
}

function Bars({ title, parts }: { title: string; parts: Part[] }) {
  const { pick } = useI18n();
  return (
    <section className="g-bars">
      <h4>
        {title} {rating(parts)}
      </h4>
      {parts.map(([label, weight, value]) => {
        const score = Math.round(weight * Math.min(1, Math.max(0, value)));
        return (
          <div key={label}>
            <span>{pick(label)}</span>
            <meter aria-label={pick(label)} min={0} max={weight} value={score} />
            <b className="mono">
              {score}/{weight}
            </b>
          </div>
        );
      })}
    </section>
  );
}

/** Every game value of one applicant: work values, field experience and scores. */
function ApplicantDetail({ i }: { i: number }) {
  const { view: v } = useView();
  const { pick, money, num, t } = useI18n();
  const names = useNames();
  const l = v.lab;
  const p = member(l.institute, i);
  const cost = b.salary[i - 1] * b.hireWeeks;
  const before = runway(l.cash, burn(l));
  const after = runwayAfter(l, { cost, hire: i });
  const rows: [string, string][] = [
    [pick("Temel iş gücü|Base productivity"), num(staffPower([i]), 3)],
    [pick("Alan uyumu|Field match"), "+9 · " + t("common.weeks", { n: p.weeks })],
    [t("personal"), String(p.fame)],
    [pick("Yayın · atıf · ödül|Papers · citations · awards"), p.papers + " · " + p.citations + " · " + p.awards],
    [pick("Haftalık maaş|Weekly salary"), money(b.salary[i - 1])],
    [pick("İşe giriş|Signing"), money(cost)],
    [
      pick("İşe alım ve ilk 13 hafta|Hiring plus first 13 weeks"),
      money(b.salary[i - 1] * (b.hireWeeks + FIRST_QUARTER)),
    ],
  ];
  const shownFields = disciplines
    .map((f, index) => ({ f, index }))
    .filter(({ index }) => index < fields.length || l.openFields?.includes(index) || initialSpecialty(p, index));
  return (
    <section id="g-applicant-detail" className="g-applicant-detail" aria-label={names.person(i)}>
      <div className="g-detail-work">
        <h4>
          {names.person(i)} · {pick("Çalışma|Work")}
        </h4>
        <p className="g-chips">
          <span className="g-chip g-chip-plain">{pick(ranks[rank(p)])}</span>
          <span className="g-chip g-chip-plain">{pick(traits[p.trait])}</span>
        </p>
        <p className="hint">{pick(TRAIT_NOTES[p.trait])}</p>
        <dl className="g-ledger">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd className="mono">{value}</dd>
            </div>
          ))}
          <div>
            <dt>{pick("Nakit ömrü|Cash runway")}</dt>
            <dd>
              <RunwayChange before={before} after={after} />
            </dd>
          </div>
        </dl>
      </div>
      <div className="g-detail-fields">
        <h4>{pick("Alan deneyimi|Field experience")}</h4>
        <div className="g-field-boxes">
          {shownFields.map(({ f, index }) => {
            const points = fieldPoints(p, index);
            const remaining = weeksToSpecialize(p, index);
            const bonus = fieldBonus(p, index);
            const expert = remaining === 0;
            const initial = initialSpecialty(p, index);
            return (
              <div key={f} className="g-field-box" data-expert={expert || undefined}>
                <svg viewBox="0 0 40 40" aria-hidden>
                  <circle cx="20" cy="20" r="16" />
                  <circle
                    cx="20"
                    cy="20"
                    r="16"
                    pathLength={specializationPoints}
                    strokeDasharray={points + " " + specializationPoints}
                    transform="rotate(-90 20 20)"
                  />
                </svg>
                <strong>{pick(fieldNames[f])}</strong>
                <span>
                  {expert
                    ? pick("Uzman|Specialist")
                    : bonus > 0
                      ? pick("Yarı yolda|Halfway")
                      : pick("Yeni|New")}
                </span>
                {expert ? (
                  <>
                    <small className="mono">
                      +{bonus} {pick("verim|output")}
                    </small>
                    <small>
                      {initial
                        ? pick("başlangıçtan|from the start")
                        : pick("kazanıldı|earned") + " · " + t("common.weeks", { n: fieldWeeks(p, index) })}
                    </small>
                  </>
                ) : (
                  <>
                    <small className="mono">
                      {points}/{specializationPoints} · +{learningRate(p, index)}
                      {pick("/hf|/wk")}
                    </small>
                    <small>≈ {t("common.weeks", { n: remaining })}</small>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <p className="hint">
          {pick(
            "Bir dalda uzmanlık 2600 öğrenme puanıdır. Ustalık, çalışma tarzı ve eğitim modeli haftalık puanı belirler. Yarı yolda +4, uzmanlıkta +9 verim kazanılır. Süreler bu dalda kesintisiz çalışmayı varsayar.|Specializing takes 2,600 learning points. Skill, working style and training set the weekly rate. Productivity rises by 4 halfway and by 9 at specialization. Times assume continuous work in this field.",
          )}
        </p>
        <div className="g-detail-scores">
          <Bars title={pick("Araştırmacı puanı|Researcher score")} parts={researchParts(i, p)} />
          <Bars title={pick("Karakter puanı|Character score")} parts={characterParts(p)} />
        </div>
        <p className="hint">
          {pick(
            "Puanlar karşılaştırma içindir. Alan ve özellik katkıları ekipte ortalanır.|Scores help compare profiles. Field and analytical bonuses are averaged over the team.",
          )}
        </p>
      </div>
    </section>
  );
}
