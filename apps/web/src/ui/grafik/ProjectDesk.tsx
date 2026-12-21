/** Right-hand decision desk of the Grafik project page: Yayımla, Güçlendir, Kararlar. */
import type { ReactNode } from "react";
import {
  active,
  burn,
  callAmount,
  deviceCost,
  journalFor,
  journalPoints,
  journalPolicy,
  paperPay,
  programFees,
  serviceFee,
  yearAt,
  type Program,
} from "../../../../../packages/engine";
import { b } from "../../../../../packages/content";
import type { Command, Project } from "../../../../../packages/contracts";
import { useView } from "../../game/client";
import { reviewTime, runway } from "../../game/selectors";
import { useI18n } from "../../i18n";
import { Link } from "../../router";
import { AdviceList, ResumeAdvice, useResearchAdvice } from "../../components/ResearchAdvice";
import { programOptions, useProgramUnavailable } from "../../screens/Programs";
import { RunwayChange, usePlainNames } from "./ProjectParts";
import { journalGate } from "./projectModel";

function useRunway() {
  const { view: v } = useView();
  const weekly = burn(v.lab);
  return {
    before: runway(v.lab.cash, weekly),
    after: (cost: number, weeklyChange = 0) => runway(v.lab.cash - cost, weekly + weeklyChange),
  };
}

function useSend() {
  const g = useView();
  return {
    disabled: g.isBusy || g.view.over || g.isReady,
    send: (c: Command) => g.send(c),
  };
}

/** Three journal covers with Gönder; disabled with a visible reason until submission opens. */
export function JournalCovers({ p }: { p: Project }) {
  const { view: v, acts } = useView();
  const { t, pick, money } = useI18n();
  const names = usePlainNames();
  const advice = useResearchAdvice();
  const { disabled, send } = useSend();
  const submit = acts.filter((c) => c.type === "submit" && c.q === p.q);
  const gate = journalGate({ status: p.status, readings: p.data.length, canSubmit: submit.length > 0 });
  const journals: { j: number; c?: Command }[] = submit.length
    ? submit.map((c) => ({ j: c.i!, c }))
    : [0, 1, 2].map((j) => ({ j }));
  const reason =
    gate === "noReadings"
      ? pick(
          "İlk ölçüm gelmeden dergiye gönderilemez.|No journal accepts a file before the first reading.",
        )
      : gate === "inactive"
        ? pick("Dergiye göndermek için projeyi sürdür.|Resume the project before submitting.")
        : pick("Gönderim şu an kapalı.|Submission is closed for now.");
  return (
    <section className="journal-options pj-journals" aria-labelledby="journal-options" data-tour="journals">
      <h2 id="journal-options" tabIndex={-1} className="sr-only">
        {pick("Makale gönderimi · Dergi seçenekleri|Submit a paper · Journal options")}
      </h2>
      <div className="pj-covers">
        {journals.map(({ j, c }) => {
          const journal = names.journal(j);
          const historic = journalFor(v.lab, j);
          const assessment = advice.journal(p, j);
          const { criteria: r, high } = assessment;
          const award = paperPay(p, j, !!v.campaign, v.edition === 2, yearAt(v.t), v.lab);
          const impact = j === 2 ? "high" : j === 1 ? "medium" : "low";
          return (
            <article className="journal-choice pj-cover" data-impact={impact} key={j} aria-labelledby={`journal-${j}`}>
              <h3 id={`journal-${j}`} className="pj-cover-title">
                {journal}
              </h3>
              <dl className="pj-cover-lines">
                <div>
                  <dt>{pick("Süre|Review")}</dt>
                  <dd className="mono">{t("common.weeks", { n: reviewTime(v, j) })}</dd>
                </div>
                <div>
                  <dt>{t("research.awardLabel")}</dt>
                  <dd className="mono">{money(award)}</dd>
                </div>
                <div>
                  <dt>{t(j === 2 ? "research.impactHigh" : j === 1 ? "research.impactMedium" : "research.impactLow")}</dt>
                  <dd className="mono" title={t("research.journalPoints")}>
                    +{journalPoints(j) + (historic === undefined ? 0 : journalPolicy(historic).prestige)}{" "}
                    {pick("itibar|rep.")}
                  </dd>
                </div>
              </dl>
              <details className="journal-advice">
                <summary className="journal-advice-toggle">
                  <span className={r.requiresRevision ? "journal-checks journal-checks-missing" : "journal-checks"}>
                    <span className="journal-progress">
                      <span>{t("research.readingTarget")}</span>
                      <strong>
                        {p.data.length} / {r.target}
                      </strong>
                    </span>
                    {r.requiresRevision ? (
                      <span className="journal-check-lines">
                        {r.missing > 0 && <span>{t("research.reviewMissing", { n: r.missing })}</span>}
                        {r.weak && <span>{t("research.reviewWeak")}</span>}
                      </span>
                    ) : (
                      <span>{t("research.reviewOK")}</span>
                    )}
                  </span>
                  <span className="journal-advice-trigger">
                    {v.campaign && (
                      <span className={"pj-risk" + (r.requiresRevision || high ? " pj-risk-high" : "")}>
                        {r.requiresRevision
                          ? pick("Önce revizyon gerekir|Revision required first")
                          : t(high ? "research.risky" : "research.safer")}
                      </span>
                    )}
                    <span className="pj-ask">{pick("Dr. Bilge’ye sor|Ask Dr. Sage")}</span>
                  </span>
                </summary>
                <div className="referee-advisor journal-advice-body">
                  <strong>{pick("Dr. Bilge|Dr. Sage")}</strong>
                  <p>{assessment.result}</p>
                  {assessment.expectedRevision && (
                    <p>
                      {pick(
                        "Bu dosyayı şimdi gönderirsen ilk inceleme revizyonla sonuçlanır.|If you submit this file now, the first review will request a revision.",
                      )}
                    </p>
                  )}
                  <AdviceList reasons={[...assessment.conditions, ...assessment.factorsText]} />
                  {v.campaign && (
                    <p>
                      {pick(
                        "Hakem koşulları sağlandığında da kabul olasılığa bağlıdır.|Acceptance remains uncertain once the requirements are met.",
                      )}
                    </p>
                  )}
                  {assessment.strengthen.map((step) => (
                    <p key={step}>{step}</p>
                  ))}
                  {assessment.lighter && <p>{assessment.lighter}</p>}
                </div>
              </details>
              <button
                type="button"
                data-journal={c ? j : undefined}
                className="btn btn-primary journal-submit"
                aria-label={t("research.submitTo", { journal })}
                aria-describedby={c ? undefined : "pj-submit-reason"}
                disabled={!c || disabled}
                onClick={() => c && send(c)}
              >
                {t("research.submit")}
              </button>
            </article>
          );
        })}
      </div>
      {gate ? (
        <div className="pj-gate" id="pj-submit-reason" role="note">
          <strong>{reason}</strong>
          {gate === "blocked" && <AdviceList reasons={advice.submission(p)} />}
        </div>
      ) : (
        <p className="hint">
          {pick(
            "Koşullar sağlansa bile hakem reddedebilir. Bağımsız kanıt riski düşürür. Gönder’e basınca ölçümler durur ve hakem incelemesi başlar.|Referees may still reject a paper that meets the requirements. Independent evidence lowers the risk. Submitting stops readings and starts peer review.",
          )}{" "}
          {t("research.unmetReview")}
        </p>
      )}
    </section>
  );
}

function Card3({
  c,
  title,
  runwayLine,
  hint,
  primary,
}: {
  c: Command;
  title: string;
  runwayLine?: ReactNode;
  hint: string;
  primary?: boolean;
}) {
  const { disabled, send } = useSend();
  return (
    <button
      type="button"
      className={"pj-card-action" + (primary ? " pj-card-primary" : "")}
      data-research-action={c.type}
      disabled={disabled}
      onClick={() => send(c)}
    >
      <b>{title}</b>
      {runwayLine}
      <span className="pj-card-hint">{hint}</span>
    </button>
  );
}

/** Güçlendir: pause or resume, shared reading, calibration — each with its runway change. */
export function Strengthen({ p, status }: { p: Project; status: ReactNode }) {
  const { view: v, acts } = useView();
  const { t, pick } = useI18n();
  const r = useRunway();
  const find = (type: string) => acts.find((c) => c.type === type && c.q === p.q);
  const device = p.d >= 0 ? v.lab.devices[p.d] : null;
  const calibrate = device && acts.find((c) => c.type === "calibrate" && c.d === p.d);
  const pause = find("pause");
  const resume = find("resume");
  const shared = find("shared");
  const heading = (
    <h2 id="research-strengthen" tabIndex={-1} className="sr-only">
      {t("research.strengthen")}
    </h2>
  );
  if (p.status === "paused")
    return (
      <>
        {heading}
        <p className="pj-callout">{t("ops.pausedNote")}</p>
        {!resume && <ResumeAdvice project={p} />}
        <div className="pj-cards">
          {resume && (
            <Card3
              c={resume}
              primary
              title={t("ops.resume")}
              runwayLine={<RunwayChange before={r.before} after={r.after(0, b.run)} />}
              hint={pick("Haftalık deney gideri yeniden başlar.|The weekly run cost starts again.")}
            />
          )}
        </div>
      </>
    );
  if (!active(p) && p.status !== "revision")
    return (
      <>
        {heading}
        {status}
      </>
    );
  return (
    <>
      {heading}
      <div className="pj-cards">
        {pause && (
          <Card3
            c={pause}
            title={t("ops.pause")}
            runwayLine={<RunwayChange before={r.before} after={r.after(0, -b.run)} />}
            hint={t("ops.pauseHint")}
          />
        )}
        {shared && (
          <Card3
            c={shared}
            title={t("research.shared")}
            runwayLine={<RunwayChange cost={b.shared} before={r.before} after={r.after(b.shared)} />}
            hint={pick(
              "Turuncu nokta olarak gelir, bağımsız kanıt sayılır.|Arrives as an orange point and counts as independent evidence.",
            )}
          />
        )}
        {calibrate ? (
          <Card3
            c={calibrate}
            title={t("research.calibrate")}
            runwayLine={
              <RunwayChange
                cost={serviceFee(device, v.t)}
                before={r.before}
                after={r.after(serviceFee(device, v.t))}
              />
            }
            hint={t("research.calibrateHint")}
          />
        ) : (
          p.d >= 0 && (
            <Link className="pj-card-action" to="/devices/workshop">
              <b>{t("research.calibrate")}</b>
              <span className="pj-card-hint">
                {t("research.calibrateHint")} · {pick("Atölyede yapılır|Done in the workshop")} →
              </span>
            </Link>
          )
        )}
      </div>
      {!pause && !shared && !calibrate && p.d < 0 && (
        <p className="hint">{pick("Şu an güçlendirme seçeneği yok.|No strengthening option right now.")}</p>
      )}
    </>
  );
}

const PROGRAMS = [
  "blind",
  "preprint",
  "openAccess",
  "scholarship",
  "basicCall",
  "facilityCall",
  "declaration",
  "facilityBooking",
  "withdrawCall",
] as const;

type Row = {
  key: string;
  title: string;
  text?: string;
  c?: Command;
  cost: number;
  gain: number;
  reason?: string;
};

/** Research decisions as rows; also counts the ones the player can take now. */
export function useDecisionRows(p: Project): { rows: Row[]; enabled: number; shown: boolean } {
  const { view: v, acts } = useView();
  const { pick, money } = useI18n();
  const unavailable = useProgramUnavailable(p, true);
  const l = v.lab;
  if (v.edition !== 2 || l.id !== 0) return { rows: [], enabled: 0, shown: false };
  const rows: Row[] = [];
  const follow = acts.find((c) => c.q === p.q && (c.type === "follow" || c.type === "unfollow"));
  if (follow)
    rows.push({
      key: "follow",
      title: follow.type === "follow" ? pick("Konuyu takip et|Follow topic") : pick("Takibi bırak|Unfollow topic"),
      c: follow,
      cost: 0,
      gain: 0,
    });
  for (const type of PROGRAMS) {
    const c = acts.find((k) => k.type === type && k.q === p.q);
    const reason = unavailable[type as Program];
    if (!c && !reason) continue;
    const cost = type === "scholarship" ? (p.royalty ?? 0) : programFees[type];
    const gain = type === "basicCall" || type === "facilityCall" ? callAmount[type] : 0;
    let text = pick(programOptions[type][1]);
    if (type === "facilityBooking" && l.devices[p.d])
      text += " " + pick("Cihaz satın alma bedeli|Device purchase price") + " · " + money(deviceCostOf(v, p));
    rows.push({ key: type, title: pick(programOptions[type][0]), text, c, cost, gain, reason: c ? undefined : reason });
  }
  return { rows, enabled: rows.filter((r) => r.c).length, shown: true };
}

const deviceCostOf = (v: ReturnType<typeof useView>["view"], p: Project) =>
  deviceCost(v.lab.devices[p.d].model, v.lab, yearAt(v.t));

/** Kararlar: six research decisions; unavailable ones stay disabled and say why. */
export function Decisions({ p, children }: { p: Project; children?: ReactNode }) {
  const { view: v } = useView();
  const { pick, day, money } = useI18n();
  const { disabled, send } = useSend();
  const r = useRunway();
  const { rows, shown } = useDecisionRows(p);
  const l = v.lab;
  const call = l.call?.q === p.q ? l.call : null;
  const flags = [
    p.blind && pick("Kör sınama etkin|Blind testing active"),
    l.preprints?.includes(p.q) && pick("Ön baskı paylaşıldı|Preprint shared"),
    p.openAccess && pick("Açık erişim ödendi|Open access paid"),
    p.scholarship !== undefined && pick("Telif bursa aktarıldı|Scholarship funded"),
    p.reservedUntil !== undefined && pick("Ortak merkez teslimi|Facility delivery") + " · " + day(p.reservedUntil),
    l.fundedTopics?.includes(p.q) && pick("Çağrı desteği ödendi|Call funding received"),
  ].filter(Boolean) as string[];
  return (
    <section className="program project-program pj-decisions" aria-labelledby="research-decisions">
      <h2 id="research-decisions" tabIndex={-1} className="pj-panel-title">
        {pick("Araştırma kararları|Research decisions")}
        {call ? " · " + pick(programOptions[call.type][0]) : ""}
      </h2>
      {!shown && (
        <p className="hint">
          {pick("Bu kariyerde araştırma kararı yok.|This career has no research decisions.")}
        </p>
      )}
      {flags.length > 0 && (
        <ul className="pj-flags">
          {flags.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      {call && (
        <div role="status" className="pj-callout">
          <p>{pick(programOptions[call.type][1])}</p>
          <p>
            {call.approval === undefined
              ? pick("Etik beyan bekleniyor|Awaiting declaration")
              : call.approval > v.t
                ? pick("Etik kurul kararı|Ethics review") + " · " + day(call.approval)
                : pick("Etik onay verildi|Ethics approved")}
          </p>
          <p>
            {pick(
              "Fon ödenene kadar dergiye gönderim bekler. Projeyi iptal etmek başvuruyu da siler.|Journal submission waits for funding. Cancelling the project also removes the application.",
            )}
          </p>
        </div>
      )}
      {rows.map((row) => (
        <div className="program-option pj-row" key={row.key} data-unavailable={row.c ? undefined : true}>
          <b className="pj-row-title">{row.title}</b>
          <span className="pj-row-act">
            {row.cost > 0 && <b className="mono">{money(row.cost)}</b>}
            {row.gain > 0 && <b className="mono pj-gain">+{money(row.gain)}</b>}
            <button
              type="button"
              className="btn"
              aria-label={row.title + (row.cost > 0 ? " · " + money(row.cost) : "")}
              aria-describedby={row.reason ? "pj-why-" + row.key : undefined}
              disabled={!row.c || disabled}
              onClick={() => row.c && send(row.c)}
            >
              {pick("Seç|Choose")}
            </button>
          </span>
          {row.text && <span className="pj-row-text">{row.text}</span>}
          {row.c && row.cost > 0 && (
            <span className="pj-row-text">
              <RunwayChange before={r.before} after={r.after(row.cost)} />
            </span>
          )}
          {row.reason && (
            <span className="pj-row-text program-unavailable" id={"pj-why-" + row.key}>
              {pick("Seçilemez|Unavailable")} · {row.reason}
            </span>
          )}
        </div>
      ))}
      {children}
    </section>
  );
}
