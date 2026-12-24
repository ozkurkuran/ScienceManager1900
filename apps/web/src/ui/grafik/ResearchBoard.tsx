import { StaffTasks } from "./StaffTasks";
import { useState } from "react";
import { Mail, MailOpen, BookOpenText, FlaskConical } from "lucide-react";
import { useView } from "../../game/client";
import { projectLevel, runningProjects } from "../../game/selectors";
import { useI18n } from "../../i18n";
import { Link } from "../../router";
import { EvidenceChip } from "../../components/ui";
import { ProjectStatus, ReadingsChart, useNames } from "../../screens/common";
import { ResearchTiming } from "../../components/ResearchTiming";
import { active, member, profileFor } from "../../../../../packages/engine";
import { v4StaffBust } from "./v4/assets";
import { ArchiveFace } from "./ArchiveFace";
import type { Board } from "./routes";
import { FictionMark } from "../../features/chapters/FictionMark";

export function Portrait({ id }: { id: number }) {
  const { view: v } = useView();
  const historical = profileFor(v.lab.institute ? member(v.lab.institute, id).id : id);
  // Real scientists get the archive card, never a drawn portrait (rule 9).
  if (historical) return <ArchiveFace name={historical.name} compact />;
  // Fictional staff use the same 3D bust as in the lab diorama.
  return <img className="ux-bust" src={v4StaffBust(id)} alt="" aria-hidden />;
}
export function ResearchBoard({ board }: { board: Board }) {
  const { view: v } = useView(),
    { t, pick } = useI18n(),
    names = useNames();
  const [selected, set] = useState<number | null>(null);
  const running = runningProjects(v);
  if (board === "Personel") {
    const member = v.lab.staff.find((i) => i === selected) ?? v.lab.staff[0];
    return (
      <>
        <h2>{t("staff.current")}</h2>
        <div className="g-roster">
          {v.lab.staff.map((i) => (
            <button key={i} aria-pressed={member === i} onClick={() => set(i)}>
              <Portrait id={i} />
              {names.person(i)}
            </button>
          ))}
        </div>
        {member !== undefined && <StaffTasks key={member} slot={member} />}
      </>
    );
  }
  const project = running.find((p) => p.q === selected) ?? running[0];
  return (
    <>
      <h2>
        <BookOpenText aria-hidden /> {t("nav.research")}
      </h2>
      {running.length > 1 &&
        running.map((p) => (
          <button
            className="g-bookmark"
            key={p.q}
            onClick={() => set(p.q)}
            aria-pressed={project === p}
          >
            {names.topic(p.q)} <FictionMark q={p.q} />
          </button>
        ))}
      {project && (
        <div className="g-note">
          <Link to={"/research/" + project.q}>{names.topic(project.q)}</Link> <FictionMark q={project.q} />
          <p>{project.team.map((i) => names.person(i)).join(", ")}</p>
          <ProjectStatus p={project} />
          {active(project) && <ResearchTiming q={project.q} m={project.m} d={project.d} project={project} />}
          <ReadingsChart p={project} />
          <h3>{pick("Kanıt dosyası|Evidence file")}</h3>
          <EvidenceChip level={projectLevel(v, project)} />
        </div>
      )}
      <h3>{t("nav.proposals")}</h3>
      {v.available
        .filter((q) => !v.lab.projects.some((p) => p.q === q))
        .slice(0, 5)
        .map((q) => (
          <Link className="g-slip" key={q} to={"/research/new/" + q}>
            <FlaskConical aria-hidden size={20} />
            <span>
              {names.topic(q)} <FictionMark q={q} />
              <small>{names.field(q)}</small>
            </span>
          </Link>
        ))}
    </>
  );
}
export function Envelope({ open }: { open: boolean }) {
  return open ? (
    <MailOpen className="g-stamp" aria-hidden />
  ) : (
    <Mail className="g-stamp" aria-hidden />
  );
}
