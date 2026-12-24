import { b } from "../../../../packages/content";
import { active } from "../../../../packages/engine";
import { useView } from "../game/client";
import { projectLevel, runningProjects, startedAt } from "../game/selectors";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { ProjectStatus, useNames } from "../screens/common";
import { EvidenceChip } from "./ui";
import { FictionMark } from "../features/chapters/FictionMark";

const LISTED_PROJECTS = 6;

/** Overview table: running work first, then the newest; the research page lists every project. */
export function ProjectTable() {
  const { view: v } = useView();
  const { t, money, pick } = useI18n();
  const names = useNames();
  const running = runningProjects(v);
  const listed = [...running, ...v.lab.projects.filter((p) => !running.includes(p)).reverse()].slice(0, LISTED_PROJECTS);
  const elapsed = (q: number) => {
    const s = startedAt(v, q);
    return s === null ? "—" : t("common.weeksShort", { n: v.t - s });
  };
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">{t("research.project")}</th>
            <th scope="col">{t("research.field")}</th>
            <th scope="col">{t("research.status")}</th>
            <th scope="col">{t("evidence.title")}</th>
            <th scope="col" className="num">
              {t("research.data")}
            </th>
            <th scope="col" className="num">
              {t("research.elapsed")}
            </th>
            <th scope="col" className="num">
              {pick("Haftalık|Weekly")}
            </th>
          </tr>
        </thead>
        <tbody>
          {listed.map((p) => (
            <tr key={p.q}>
              <th scope="row">
                <Link to={"/research/" + p.q}>
                  {names.topic(p.q)} <FictionMark q={p.q} />
                </Link>
              </th>
              <td>{names.field(p.q)}</td>
              <td>
                <ProjectStatus p={p} />
              </td>
              <td>
                <EvidenceChip level={projectLevel(v, p)} />
              </td>
              <td className="num mono">
                {t("research.readings", { n: p.data.length })}
              </td>
              <td className="num mono">
                {elapsed(p.q)}
              </td>
              <td className="num mono">
                {active(p) ? money(b.run) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {v.lab.projects.length > listed.length && (
        <p>
          <Link to="/research">
            {pick("Diğer projeler|Other projects")} · {v.lab.projects.length - listed.length}
          </Link>
        </p>
      )}
    </div>
  );
}
