import { useState } from "react";
import { FeatureHome } from "../../features";
import { ProposalCard } from "../../screens/Research";
import { Guide, JournalButton } from "../../components/Guide";
import { useInterface } from "../../components/Interface";
import { InstitutionProfile } from "../../screens/Profiles";
import { WatchList, ProgramOffice } from "../../screens/Programs";
import { CouncilLink } from "../../screens/Council";
import { CampaignCard } from "../../screens/Campaign";
import { UpcomingCard } from "../../components/DesignCards";
import { grid, yearAt } from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { labName } from "../../game/identity";
import { projectLevel, runningProjects } from "../../game/selectors";
import { LAST_STAGE } from "../../game/stageRules";
import { useStages } from "../../game/stages";
import { useI18n } from "../../i18n";
import { Link } from "../../router";
import { DioramaLab } from "./v4/DioramaLab";
import { Card, EvidenceChip } from "../../components/ui";
import { DevicePanel } from "../../screens/Labs";
import { ProjectStatus, useNames } from "../../screens/common";

import { DecisionList } from "../../screens/Desk";
import { ReadingsChart } from "../../screens/common";
import { spriteStates, type Decision } from "../../game/selectors";
import { FictionMark } from "../../features/chapters/FictionMark";
export function Main({
  decisions,
  open,
  hideGuide,
  dismiss,
}: {
  decisions: Decision[];
  open: (i: number) => void;
  hideGuide: boolean;
  dismiss: () => void;
}) {
  const g = useView();
  const { view: v } = g;
  const { lab } = v;
  const { t, pick } = useI18n();
  const names = useNames();
  const { stage, shows } = useStages();

  const size = grid(lab);
  const running = runningProjects(v);
  const offer = v.available.find(
    (q) =>
      !lab.projects.some((p) => p.q === q) &&
      g.acts.some((a) => a.type === "open" && a.q === q),
  );
  const [person, setPerson] = useState<number | null>(null);
  const { pin: selected, selectPin: select } = useInterface();
  const current = selected !== null && lab.devices[selected] ? selected : null;
  return (
    <div className="scene-desk">
      <section className="observatory" aria-label={t("overview.lab")}>
        <header>
          <div>
            <h1>{labName(v, lab.id)}</h1>
            <span>
              {t("overview.lab")} · {size}×{size} · {t("lab.devices")}{" "}
              {lab.devices.length} · {t("lab.staff")} {lab.staff.length}
            </span>
          </div>
          {shows("/devices/market") && (
            <Link className="link-brass" to="/devices/market">
              {t("nav.market")}
            </Link>
          )}
        </header>
        <Guide route="/" hidden={hideGuide} toggle={dismiss} tip />
        <DioramaLab
          lab={lab}
          year={yearAt(v.t)}
          states={spriteStates(v)}
          selectedDevice={current}
          selectedPerson={person}
          deviceLabel={names.device}
          personLabel={names.person}
          labTitle={labName(v, lab.id)}
          onSelectDevice={(d) => {
            setPerson(null);
            select(d === current ? null : d);
          }}
          onSelectPerson={(i) => {
            select(null);
            setPerson(i === person ? null : i);
          }}
        />
        <footer>
          <span>
            {person !== null
              ? pick("Hedef seçin.|Select a target.")
              : current === null
                ? pick(
                    "Bir araştırmacı veya cihaz seçin.|Select a researcher or an instrument.",
                  )
                : t("device.moveHint")}
          </span>
          <Link className="link-brass" to="/labs">
            {t("lab.inventory")}
          </Link>
        </footer>
      </section>
      <div className="scene-journal">
        <FeatureHome />
        {current !== null && (
          <Card
            key={current}
            title={t("device.name")}
            action={
              <button className="btn" onClick={() => select(null)}>
                {pick("Kapat|Close")}
              </button>
            }
          >
            <DevicePanel d={current} />
          </Card>
        )}
        <Card title={t("overview.thisWeek")}>
          {running.map((p) => (
            <div key={p.q} className="scene-project">
              {person !== null &&
              g.acts.some(
                (a) => a.type === "assign" && a.i === person && a.q === p.q,
              ) ? (
                <button
                  className="btn btn-primary"
                  disabled={g.isBusy || g.isReady || v.over}
                  onClick={() => g.send({ type: "assign", i: person, q: p.q })}
                >
                  {pick("Katıl|Join")} · {names.topic(p.q)}
                </button>
              ) : (
                <Link to={"/research/" + p.q}>{names.topic(p.q)} <FictionMark q={p.q} /></Link>
              )}
              {g.acts.some((a) => a.type === "submit" && a.q === p.q) && (
                <JournalButton q={p.q} />
              )}
              <ReadingsChart p={p} />
              <strong>{pick("Kanıt dosyası|Evidence file")}</strong>
              <span>{p.team.map(names.person).join(", ")}</span>
              <div className="row">
                <ProjectStatus p={p} />
                <EvidenceChip level={projectLevel(v, p)} />
              </div>
            </div>
          ))}
          <Link className="btn btn-primary btn-block" to="/research/new">
            {t("nav.newResearch")}
          </Link>
          <Link className="btn btn-block" to="/research/proposals">
            {pick("Araştırma teklifleri|Research proposals")}
          </Link>
        </Card>
        <Card title={t("desk.decisionsTitle", { n: decisions.length })}>
          <DecisionList decisions={decisions} onOpen={open} />
        </Card>
        {offer !== undefined && (
          <details className="g-proposal">
            <summary>
              {t("nav.proposals")} · {names.topic(offer)}
            </summary>
            <ProposalCard q={offer} />
          </details>
        )}
        <UpcomingCard limit={3} />
        {stage > 0 && <InstitutionProfile />}
        <WatchList alerts />
        {stage === LAST_STAGE && (
          <>
            <CouncilLink />
            <ProgramOffice />
            <CampaignCard />
          </>
        )}
      </div>
    </div>
  );
}
