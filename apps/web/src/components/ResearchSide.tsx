import type { ReactNode } from "react";
import { active, type View } from "../../../../packages/engine";
import type { Project } from "../../../../packages/contracts";
import { ready } from "../game/advance";
import { rankOffers } from "../game/advice";
import { useView } from "../game/client";
import { pendingCall } from "../game/delegation";
import { pendingDecisions, projectLevel, startedAt } from "../game/selectors";
import { useI18n } from "../i18n";
import { Link, useTutorial } from "../router";
import { ProjectStatus, ReadingsChart, useNames } from "../screens/common";
import { questionText, Report } from "../screens/Reports";
import { ProposalCard } from "../screens/Research";
import { FieldArchive } from "./FieldArchive";
import { NextResearchLink } from "./Guide";
import { ResearchTiming } from "./ResearchTiming";
import { Card, EvidenceChip, KeyValue } from "./ui";
import { FictionMark } from "../features/chapters/FictionMark";

/** From this width the research and literature pages have a second column. */
export const WIDE_QUERY = "(min-width: 1101px)";

/** Research that stands still until the player acts, with the page that settles it. */
function useWaiting() {
  const { view: v, acts } = useView();
  const { t, pick } = useI18n();
  if (v.over) return [];
  const call = pendingCall(v.lab)?.q;
  // Repairs the team pays for itself are not on this list, as in the menu badge.
  const broken = pendingDecisions(v, acts).flatMap((d) => (d.kind === "broken" ? [d.device] : []));
  const reason = (p: Project): [text: string, to: string] | null => {
    const page = "/research/" + p.q;
    if (p.status === "revision") return [t("decision.revision.body"), page];
    if (p.status === "paused")
      return [
        pick(
          "Proje duraklatıldı; sürdürene kadar veri gelmez.|The project is paused; no data arrives until you resume it.",
        ),
        page,
      ];
    if (p.q === call)
      return [
        pick(
          "Fon çağrısının koşulları bekliyor.|The terms of the funding call are waiting.",
        ),
        page,
      ];
    if (active(p) && broken.includes(p.d))
      return [t("research.deviceBroken"), "/devices/workshop"];
    if (ready(v, p))
      return [
        pick(
          "Veri hedefi tamam. Makaleyi bir dergiye gönderebilirsin.|The data target is met. You can submit the paper to a journal.",
        ),
        page + "?tab=publish",
      ];
    return null;
  };
  return v.lab.projects.flatMap((p) => {
    const found = reason(p);
    return found ? [{ p, text: found[0], to: found[1] }] : [];
  });
}

/** Right column with nothing chosen: open decisions, the next topic and the archives. */
export function ResearchSummary({ proposals }: { proposals: ReactNode }) {
  const { view: v, acts } = useView();
  const { pick } = useI18n();
  const names = useNames();
  const waiting = useWaiting();
  // The guided first paper asks for its own link here, not for a quick start.
  const lesson = useTutorial();
  const next = lesson || v.over ? undefined : rankOffers(v, acts)[0]?.q;
  return (
    <>
      {!v.over && v.lab.projects.length > 0 && <Card
        labelledBy="research-waiting"
        title={
          pick("Karar bekleyen araştırmalar|Research awaiting your decision") +
          " · " +
          waiting.length
        }
      >
        {waiting.length ? (
          <ul className="wide-waiting">
            {waiting.map(({ p, text, to }) => (
              <li key={p.q}>
                <Link to={to}>{names.topic(p.q)}</Link> <FictionMark q={p.q} />
                <ProjectStatus p={p} />
                <p>{text}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">
            {pick(
              "Şu anda karar bekleyen araştırma yok.|No research needs a decision right now.",
            )}
          </p>
        )}
      </Card>}
      {!v.over && (next !== undefined || !v.lab.projects.length) && (
        <Card labelledBy="research-next" title={pick("Sıradaki konu|Next topic")}>
          {next === undefined ? (
            <NextResearchLink className="btn lesson-topic" />
          ) : (
            <ProposalCard q={next} />
          )}
        </Card>
      )}
      {proposals}
      {v.science && <FieldArchive />}
    </>
  );
}

const PROPOSALS_SHOWN = 8;

/** Open proposals as plain links; the graphic desk pins the same ones to its cork board. */
export function ProposalLinks({ open }: { open: number[] }) {
  const { t, pick } = useI18n();
  const names = useNames();
  if (!open.length) return null;
  return (
    <Card
      title={t("nav.proposals") + " · " + open.length}
      action={
        <Link to="/research/proposals">{pick("Tümünü aç|Open all")}</Link>
      }
    >
      <ul className="wide-proposals">
        {open.slice(0, PROPOSALS_SHOWN).map((q) => (
          <li key={q}>
            <Link to={"/research/new/" + q}>{names.topic(q)}</Link> <FictionMark q={q} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

const lastPaper = (v: View, q: number) =>
  v.papers
    .filter((r) => r.a === v.lab.id && r.q === q)
    .sort((a, z) => z.t - a.t)[0];

/** Right column of the text interface: the record of the chosen project. */
export function ProjectSummary({
  p,
  close,
}: {
  p: Project;
  close: () => void;
}) {
  const { view: v } = useView();
  const { t, pick, day } = useI18n();
  const names = useNames();
  const started = startedAt(v, p.q);
  const paper = lastPaper(v, p.q);
  const rows: [string, ReactNode][] = [
    [t("research.field"), names.field(p.q)],
    [
      t("research.lead"),
      p.team.map((i, k) => names.person(i, p.authors?.[k])).join(", "),
    ],
    [t("new.method"), names.method(p.q, p.m)],
    [t("new.device"), names.device(p.d)],
    [t("research.data"), <span className="mono">{p.data.length}</span>],
    ...(started === null
      ? []
      : [
          [
            t("research.elapsed"),
            <span className="mono">
              {t("common.weeksShort", { n: v.t - started })} · {day(started)}
            </span>,
          ] as [string, ReactNode],
        ]),
  ];
  return (
    <Card
      labelledBy="research-chosen"
      title={pick("Seçili araştırma|Selected research")}
      action={
        <button type="button" className="btn" onClick={close}>
          {pick("Kapat|Close")}
        </button>
      }
    >
      <h3 className="wide-topic">{names.topic(p.q)} <FictionMark q={p.q} /></h3>
      <div className="row">
        <ProjectStatus p={p} />
        <EvidenceChip level={projectLevel(v, p)} />
      </div>
      {!paper && <p>{pick(questionText(v.science, p.q))}</p>}
      {active(p) && <ResearchTiming q={p.q} m={p.m} d={p.d} project={p} compact />}
      {p.data.length > 0 && <ReadingsChart p={p} />}
      <KeyValue rows={rows} />
      {paper && <Report paper={paper} />}
      <Link className="btn btn-primary" to={"/research/" + p.q}>
        {pick("Projeyi aç|Open project")}
      </Link>
    </Card>
  );
}
