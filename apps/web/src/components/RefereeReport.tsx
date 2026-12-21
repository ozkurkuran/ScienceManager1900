// Referee report for a paper sent back for revision or rejected. Built from
// the review criteria the engine applies; outcomes stay qualitative.
import { b } from "../../../../packages/content";
import type { ReactNode } from "react";
import type { Project } from "../../../../packages/contracts";
import { useI18n } from "../i18n";
import { useView } from "../game/client";
import { AdviceList, useResearchAdvice } from "./ResearchAdvice";
import { useNames } from "../screens/common";
import { Card, Chip } from "./ui";

export function RefereeReport({ p, children }: { p: Project; children: ReactNode }) {
  const { view: v, acts } = useView();
  const researchAdvice = useResearchAdvice();
  const { pick, day, t } = useI18n();
  const names = useNames();
  if (p.status !== "revision" || p.j < 0) return null;
  const assessment = researchAdvice.journal(p, p.j);
  const { criteria: r, groups } = assessment;
  const rejected = p.rejectedAt !== undefined;
  const decided = v.lab.inbox
    .filter((n) => n.q === p.q && n.source === v.lab.id && (n.kind === "rejected" || n.kind === "revision"))
    .reduce((t, n) => Math.max(t, n.arrival), -1);
  const rows = [
    [
      "count",
      pick("Ölçüm sayısı|Number of readings"),
      r.missing ? "warning" : "success",
      r.missing
        ? pick("{n} ölçüm eksik (hedef {t}).|{n} readings short (target {t}).")
            .replace("{n}", String(r.missing))
            .replace("{t}", String(r.target))
        : pick("Dergi hedefi karşılanıyor ({t}).|Meets the journal's target ({t}).").replace("{t}", String(r.target)),
    ],
    [
      "strength",
      pick("Kanıt gücü|Strength of evidence"),
      r.weak ? "warning" : "success",
      r.weak
        ? pick("Bu dergi güçlü kanıt arıyor.|This journal expects strong evidence.")
        : pick("Dergi için yeterli.|Sufficient for this journal."),
    ],
    [
      "groups",
      pick("Bağımsız ölçüm grupları|Independent reading groups"),
      groups >= 2 ? "success" : r.weak ? "warning" : "info",
      groups >= 2
        ? pick("Sonuç birden fazla cihaz veya düzenekle elde edilmiş.|Results come from more than one instrument or set-up.")
        : pick("Tek bir düzenekten gelen ölçümler sistematik hataya açık.|Readings from a single set-up are open to systematic error."),
    ],
  ] as const;
  const canResume = acts.some((c) => c.type === "resume" && c.q === p.q);
  return (
    <Card
      className={`referee-report${rejected ? " referee-rejected" : ""}`}
      labelledBy="referee-report"
      title={t("research.refereeRequests")}
      action={
        <Chip tone={rejected ? "danger" : "warning"}>
          {pick(rejected ? "Ret|Rejected" : "Revizyon|Revise")}
        </Chip>
      }
    >
      <p className="referee-journal">
        {names.journal(p.j)}
        {decided >= 0 && " · " + day(decided)}
      </p>
      <ul className="plain referee-checks">
        {rows.map(([id, title, tone, text]) => {
          const status = (
            <Chip tone={tone}>
              {tone === "info" ? t("research.reviewAdvice") : pick(tone === "success" ? "Uygun|Met" : "Eksik|Not met")}
            </Chip>
          );
          return (
            <li key={id} className={`referee-check referee-check-${tone}`}>
              {id === "strength" ? (
                <details className="referee-advice">
                  <summary>
                    <span className="referee-advice-heading">
                      <strong>{title}</strong>
                      {status}
                      <span className="referee-advice-label">{pick("Dr. Bilge’ye sor|Ask Dr. Sage")}</span>
                    </span>
                    <span className="referee-advice-description">{text}</span>
                  </summary>
                  <div className="referee-advisor">
                    <strong>{pick("Dr. Bilge|Dr. Sage")}</strong>
                    <p>{assessment.result}</p>
                    <AdviceList reasons={[...assessment.conditions, ...assessment.factorsText]} />
                    {canResume && (
                      <p>{pick("“Ek veri topla” ile projeyi yeniden aç. Önceki ölçümler korunur.|Use Collect more data to reopen the project. Your existing readings are kept.")}</p>
                    )}
                    {canResume && groups === 1 && !p.data.some((reading) => reading.g === "common") && v.lab.cash >= b.shared && (
                      <p>{pick("İkinci bir düzenekten veri almak için proje yeniden açılınca kendi ölçümünün yanına bir ortak ölçüm ekle.|Once the project is active again, add a shared reading alongside your own to get data from a second set-up.")}</p>
                    )}
                    {canResume && assessment.lighter && <p>{assessment.lighter}</p>}
                    {rejected && (
                      <p>{pick("Retten sonra yeniden gönderebilmek için en az bir yeni ölçüm al. Rapor, hakemin hangi risk etkeni yüzünden reddettiğini bildirmiyor.|After rejection, take at least one new reading before resubmitting. The report does not identify a particular risk factor as the reason for rejection.")}</p>
                    )}
                  </div>
                </details>
              ) : (
                <>
                  <div><strong>{title}</strong>{status}</div>
                  <p>{text}</p>
                </>
              )}
            </li>
          );
        })}
      </ul>
      {rejected && (
        <p>
          {pick(
              "Editör makaleyi bu haliyle reddetti. Yeni ölçümlerle aynı ya da başka bir dergiye yeniden gönderebilirsiniz.|The editor rejected the paper as it stands. With new readings you can resubmit to the same or another journal.",
          )}
        </p>
      )}
      {children}
    </Card>
  );
}
