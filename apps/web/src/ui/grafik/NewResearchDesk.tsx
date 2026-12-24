import { ResearchRequirements } from "../../components/ResearchRequirements";
import "./newResearch.css";
import { pilot } from "../../../../../packages/content";
import {
  focused,
  kinshipNoise,
  kinshipSpeed,
  researchRate,
  scatter,
  unlockYear,
} from "../../../../../packages/engine";
import { workRate } from "../../../../../packages/engine/planning";
import { BlockerList, Chip, EmptyState } from "../../components/ui";
import { forecastWeeks } from "../../components/ResearchTiming";
import { useView } from "../../game/client";
import { installedSigma } from "../../game/comparison";
import { questionsOf } from "../../game/selectors";
import { PaceSpeed } from "../../features/pace";
import { runwayTone } from "../../game/runwayTone";
import { noCircumflex } from "../../game/plainText";
import { format, useI18n } from "../../i18n";
import { Dossier } from "../../screens/Council";
import { ResearchComparison } from "../../screens/Comparison";
import { FollowButton } from "../../screens/Programs";
import { questionText } from "../../screens/Reports";
import { DeviceChip, useNames } from "../../screens/common";
import type { NewResearchModel, ResearchPlan } from "../../screens/newResearch";
import { Instrument } from "./Collection";
import { Portrait } from "./ResearchBoard";
import { StartedTopicGuide } from "../../components/StartedTopic";
import { topicGroups } from "../../game/nextTopics";
import { FictionMark } from "../../features/chapters/FictionMark";

/** Grafik "Yeni araştırma": offer card, method and device cards, control panel. */
export function NewResearchDesk({
  model,
  isMobile,
}: {
  model: NewResearchModel;
  isMobile: boolean;
}) {
  const { t } = useI18n();
  const { q, plan } = model;
  if (q === undefined || !plan)
    return (
      <div className="g-newres g-newres-empty">
        <EmptyState title={t("proposal.emptyTitle")}>{t("proposal.empty")}</EmptyState>
      </div>
    );
  return (
    <div className="g-newres" data-mobile={isMobile || undefined}>
      <OfferCard model={model} q={q} plan={plan} />
      {plan.started ? (
        <section className="g-newres-started" aria-label={t("new.started")}>
          <StartedTopicGuide q={q} onSelect={model.selectTopic} />
        </section>
      ) : (
        <>
          <section className="g-newres-setup" aria-label={t("new.method") + " · " + t("new.device")}>
            <MethodCards model={model} q={q} plan={plan} />
            <DeviceCards model={model} q={q} plan={plan} />
          </section>
          <ControlPanel model={model} q={q} plan={plan} />
        </>
      )}
    </div>
  );
}

type Part = { model: NewResearchModel; q: number; plan: ResearchPlan };

function OfferCard({ model, q, plan }: Part) {
  const { view: v } = useView();
  const { t, pick } = useI18n();
  const names = useNames();
  const question = questionsOf(v)[q];
  return (
    <section className="g-newres-offer" aria-labelledby="g-newres-title">
      <p className="g-eyebrow">
        {pick("Teklif|Proposal")} · {names.field(q)} <FictionMark q={q} />
      </p>
      {v.lab.multidisciplinary && (
        <label className="g-newres-select">
          <span>{pick("Bilim dalı|Discipline")}</span>
          <select
            id="research-field"
            value={model.field}
            onChange={(e) => model.chooseField(e.target.value)}
          >
            <option value="">{pick("Tüm dallar|All disciplines")}</option>
            {[
              ...new Map(v.available.map((i) => [pilot[i].key.slice(0, 3), names.field(i)])),
            ].map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="g-newres-select">
        <span>{t("new.question")}</span>
        <select id="new-q" value={q} onChange={(e) => model.selectTopic(+e.target.value)}>
          {topicGroups(v, model.field).map(([started, list]) =>
            list.length ? (
              <optgroup
                key={String(started)}
                label={started ? t("new.started") : pick("Başlatılabilir|Can be started")}
              >
                {list.map((i) => (
                  <option key={i} value={i}>
                    {noCircumflex(names.topic(i) + " · " + names.variable(i))}
                    {v.campaign && " · " + unlockYear(i, v.edition === 2)}
                  </option>
                ))}
              </optgroup>
            ) : null,
          )}
        </select>
      </label>
      <h1 id="g-newres-title">{noCircumflex(pick(question.property))}</h1>
      <p className="g-newres-hypothesis">
        <span className="sr-only">{t("research.hypothesis")}: </span>
        {pick(questionText(v.science, q))}
      </p>
      <p className="g-newres-h0">
        H0: {pick("etkisi yoktur|there is no effect")} · {t("research.variable")}:{" "}
        {names.variable(q)}
      </p>
      <ResearchRequirements q={q} />
      <Productivity q={q} />
      {v.science && (
        <p className="g-newres-pilot">
          {t("new.pilotNote", { review: pilot[q].review })}
          {plan.mode === 2 && plan.device === -1 && !plan.shared && " " + t("new.syntheticNote")}
        </p>
      )}
      <div className="g-newres-offer-tools">
        <FollowButton q={q} />
        <Dossier q={q} />
      </div>
    </section>
  );
}

/** Research efficiency card ("Araştırma verimi"), same values as the Metin Factors. */
function Productivity({ q }: { q: number }) {
  const { view: v } = useView();
  const { t, num, pick } = useI18n();
  if (!v.campaign) return null;
  const r = researchRate(v.lab, q, v.papers);
  return (
    <div className="g-newres-yield">
      <p className="g-eyebrow">{t("campaign.efficiency")}</p>
      <p className="g-newres-yield-value mono">×{num(r.percent / 100, 2)}</p>
      {v.lab.openFields && (
        <p>
          {pick(
            focused(v.lab, q)
              ? "Tek dal odağı|Single-field focus"
              : r.kinship >= 0.5
                ? "Yakın dallarda çalışıyorsun|Working in nearby fields"
                : r.kinship >= 0.25
                  ? "İlgili dallara yayıldın|Spread over related fields"
                  : "Uzak dallara dağıldın|Scattered over distant fields",
          )}{" "}
          · {pick("hız|speed")} ×{num(kinshipSpeed(r.kinship), 2)} ·{" "}
          {pick("ölçüm belirsizliği|measurement uncertainty")} ×{num(kinshipNoise(r.kinship), 2)}
          {r.related > 0 &&
            " · " + pick("Komşu dallardan deneyim|Experience from nearby fields") + " +" + r.related}
        </p>
      )}
      <p>
        {t("campaign.expertise", { n: r.experience })} · {r.partner ?? t("campaign.prior")} +
        {r.transfer}
      </p>
      <PaceSpeed />
      {r.foundation ? (
        <Chip tone="success">{t("campaign.foundation")}</Chip>
      ) : (
        <Chip tone="warning">{t("campaign.noFoundation")}</Chip>
      )}
    </div>
  );
}

function MethodCards({ model, q, plan }: Part) {
  const { t, num, pick } = useI18n();
  const names = useNames();
  const hint = (i: number) =>
    i === 0
      ? t(plan.mode === 2 ? "method.analysisHint" : "method.directHint")
      : i === 1
        ? t("method.comparativeHint")
        : null;
  return (
    <fieldset className="g-newres-methods">
      <legend className="g-eyebrow">{t("new.method")}</legend>
      <div className="g-newres-grid">
        {plan.methods.map((i) => (
          <label key={i} className="g-newres-card" data-on={model.m === i || undefined}>
            <span className="g-newres-card-head">
              <input
                type="radio"
                name="method"
                checked={model.m === i}
                onChange={() => model.setMethod(i)}
              />
              <b>{noCircumflex(names.method(q, i))}</b>
            </span>
            {hint(i) && <span className="g-newres-muted">{hint(i)}</span>}
            <span className="mono g-newres-factor">
              {pick("İş hızı|Work rate")} ×{num(workRate(i), 2)} · {pick("saçılım|scatter")} ×
              {num(scatter(i), 2)}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function DeviceCards({ model, q, plan }: Part) {
  const { view: v } = useView();
  const { t, num, pick } = useI18n();
  const names = useNames();
  const { devices, device } = plan;
  return (
    <fieldset className="g-newres-devices">
      <legend className="g-eyebrow">{t("new.device")}</legend>
      {devices.length === 1 && devices[0] === -1 ? (
        <p>{(plan.shared ? pick("Ortak tesis erişimi|Shared facility access") : t("device.none"))}</p>
      ) : devices.length ? (
        <div className="g-newres-list">
          {devices.map((x) => (
            <label key={x} className="g-newres-card g-newres-device" data-on={device === x || undefined}>
              <input
                type="radio"
                name="device"
                checked={device === x}
                onChange={() => model.setDevice(x)}
              />
              <span className="g-newres-sprite" aria-hidden>
                {x >= 0 && <Instrument model={v.lab.devices[x].model} maxScale={1} inline />}
              </span>
              <span className="g-newres-device-text">
                <b>{noCircumflex(x < 0 ? (plan.shared ? pick("Ortak tesis erişimi|Shared facility access") : t("device.without")) : names.device(x))}</b>
                <span>
                  {x >= 0 && <DeviceChip d={x} />}{" "}
                  <span className="mono">σ {num(scatter(model.m) * installedSigma(v, x), 2)}</span>
                </span>
              </span>
            </label>
          ))}
        </div>
      ) : (
        <p className="g-newres-muted">{t("new.noDevices")}</p>
      )}
      <ResearchComparison q={q} m={model.m} />
    </fieldset>
  );
}

function ControlPanel({ model, q, plan }: Part) {
  const { t, money, pick } = useI18n();
  const names = useNames();
  const weeks = (n: number | null) => (n === null ? "∞" : String(n));
  const unit = pick("hf|wk");
  const runwayText = `${weeks(plan.before)} → ${weeks(plan.after)} ${unit}`;
  const timing = useForecast(q, model.m, plan);
  const ready = !!plan.command;
  const note = format(
    pick(
      "{cost} öder ve haftalık deney giderini başlatırsın. Nakit ömrü {from} haftadan {to} haftaya iner.|You pay {cost} and start the weekly running cost. Cash runway goes from {from} to {to} weeks.",
    ),
    { cost: money(plan.setup), from: weeks(plan.before), to: weeks(plan.after) },
  );
  return (
    <section className="g-newres-control" aria-labelledby="g-newres-check">
      <header>
        <h2 id="g-newres-check">{t("new.check")}</h2>
        {ready ? (
          <Chip tone="success">{t("issue.none")}</Chip>
        ) : (
          <Chip tone="warning">{t("research.waitingRequirements")}</Chip>
        )}
      </header>
      <div className="g-newres-lead">
        {plan.lead !== undefined && (
          <span className="g-newres-portrait" aria-hidden>
            <Portrait id={plan.lead} />
          </span>
        )}
        <span>
          <span className="g-newres-muted">{t("new.team")}</span>
          <br />
          <b>{plan.lead !== undefined ? names.person(plan.lead) : "—"}</b>
        </span>
      </div>
      <dl className="g-newres-rows">
        <div>
          <dt>{t("new.setupCost")}</dt>
          <dd className="mono">{money(plan.setup)}</dd>
        </div>
        <div>
          <dt>{t("new.weeklyCost")}</dt>
          <dd className="mono">{money(plan.weekly)}</dd>
        </div>
        {timing ? (
          <>
            <div>
              <dt>
                {plan.mode === 2
                  ? pick("İlk analiz|First analysis")
                  : pick("İlk ölçüm|First measurement")}
              </dt>
              <dd className="mono">
                ≈ {timing.first} {unit}
              </dd>
            </div>
            <div>
              <dt>
                {format(pick("Veri hedefi · {n} sonuç|Data target · {n} results"), {
                  n: timing.target,
                })}
              </dt>
              <dd className="mono">
                ≈ {timing.goal} {unit}
              </dd>
            </div>
          </>
        ) : (
          <div>
            <dt>{pick("Süre tahmini|Time estimate")}</dt>
            <dd>{t("research.forecastNeedsLead")}</dd>
          </div>
        )}
        <div>
          <dt>{pick("Nakit ömrü|Cash runway")}</dt>
          <dd className="mono g-runway" data-tone={runwayTone(plan.after)}>
            {runwayText}
          </dd>
        </div>
      </dl>
      <p className="g-newres-muted">{t("new.costNote", { entry: money(plan.entry) })}</p>
      {plan.issues.length > 0 && <BlockerList issues={plan.issues} />}
      <div className="g-newres-actions">
        <p className="g-newres-start-runway">
          {pick("Nakit ömrü|Cash runway")}{" "}
          <b className="mono" data-tone={runwayTone(plan.after)}>
            {runwayText}
          </b>
        </p>
        <div className="g-newres-buttons">
          <button
            type="button"
            className="g-newres-start"
            data-lesson-start=""
            data-tour-note={note}
            disabled={model.blocked || !ready}
            onClick={model.start}
          >
            {t("proposal.start")}
          </button>
          {!plan.started && (
            <button
              type="button"
              className="g-newres-draft"
              disabled={model.blocked}
              onClick={model.saveDraft}
            >
              {t("proposal.saveDraft")}
            </button>
          )}
        </div>
        {!plan.started && <p className="g-newres-muted">{t("proposal.draftNote")}</p>}
      </div>
    </section>
  );
}

/** Weeks to the first reading and to the first journal's data target. */
function useForecast(q: number, m: number, plan: ResearchPlan) {
  const { view: v } = useView();
  const lead = plan.command?.i ?? plan.lead;
  if (lead === undefined) return null;
  const team = [lead];
  const d = plan.device ?? undefined;
  const target = v.science ? pilot[q].review : 2;
  return {
    first: forecastWeeks(v, { q, m, d, team }, 1),
    goal: forecastWeeks(v, { q, m, d, team }, target),
    target,
  };
}
