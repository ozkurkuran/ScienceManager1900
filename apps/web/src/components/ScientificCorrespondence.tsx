import { useMemo } from "react";
import {
  scientificCorrespondences,
  type CorrespondenceChoice,
  type CorrespondenceOutcome,
} from "../../../../packages/engine";
import { useView } from "../game/client";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { useNames } from "../screens/common";
import { Card, Chip } from "./ui";

const CHOICE_LABELS: Record<CorrespondenceChoice, [string, string]> = {
  share_data: [
    "Mevcut veriyi paylaş|Share existing data",
    "Ortak ölçümler yeni bağımsız hata grubu oluşturmaz.|Shared measurements do not create a new independent error group.",
  ],
  propose_joint: [
    "Ortak çalışma öner|Propose joint study",
    "Karşı taraf kabul etmeden ortak başarı kaydedilmez.|No joint success is recorded before the counterpart accepts.",
  ],
  reexamine: [
    "Kendi ekibinle yeniden incele|Re-examine with own team",
    "Aynı hata kaynağı sürüyorsa yeni bağımsız hata grubu gerekir.|The same error source may persist unless a new independent error group is added.",
  ],
  defer: [
    "Şimdilik yanıt verme|Defer response",
    "Otomatik bilimsel yanlışlık veya itibar kaybı üretmez.|Produces no automatic scientific fault or reputation loss.",
  ],
};

const OUTCOME_CHIP: Record<
  CorrespondenceOutcome,
  [string, "info" | "success" | "warning" | "neutral"]
> = {
  open: ["Yanıt bekliyor|Awaiting response", "info"],
  resolved: ["Çözüldü|Resolved", "success"],
  dispute_continues: ["Uyuşmazlık sürüyor|Dispute continues", "warning"],
  insufficient_evidence: ["Kanıt yetersiz|Insufficient evidence", "neutral"],
};

/**
 * Scientific correspondence cards for conflicting published findings (Phase C · Section 6).
 * Only shown in campaign careers when at least one visible independent conflict exists.
 */
export function ScientificCorrespondence() {
  const { view: v, send, isBusy } = useView();
  const { pick, day, money } = useI18n();
  const names = useNames();
  const items = useMemo(() => scientificCorrespondences(v), [v]);
  if (!v.campaign || !items.length) return null;

  return (
    <Card title={pick("Bilimsel yazışmalar · Çelişkili sonuçlar|Scientific correspondence · Conflicting findings")}>
      <p className="hint">
        {pick(
          "Aynı konuda bağımsız bir kurumun farklı sonuç bildirdiği çalışmalar. Yanıtlar son günün sonuna kadar kabul edilir.|Studies where an independent institute reported a different result on the same question. Responses are accepted through the end of the deadline day.",
        )}
      </p>
      <div className="stack">
        {items.map((item) => {
          const { record, expired, outcome, resolutionPaperKey, options } = item;
          const [outLabel, outTone] = OUTCOME_CHIP[outcome];
          return (
            <article className="program-option" key={record.id}>
              <div className="row">
                <strong>{names.topic(record.q)}</strong>
                <Chip tone={outTone}>{pick(outLabel)}</Chip>
                {expired && (
                  <Chip tone="neutral">
                    {pick("Süre doldu|Deadline passed")}
                  </Chip>
                )}
              </div>
              <p>
                {pick("İki çalışma|Two studies")}:{" "}
                <Link to={"/literature?paper=" + record.ownKey}>
                  {names.lab(v.lab.id)} (#{record.ownKey})
                </Link>{" "}
                ({record.snapshot.ownGroups} {pick("hata grubu|error groups")}) ·{" "}
                <Link to={"/literature?paper=" + record.rivalKey}>
                  {names.lab(record.rivalLab)} (#{record.rivalKey})
                </Link>{" "}
                ({record.snapshot.rivalGroups} {pick("hata grubu|error groups")})
              </p>
              <p className="hint">
                {pick("Açılış|Opened")}:{" "}
                <span className="mono">{day(record.openedWeek)}</span> ·{" "}
                {pick("Son yanıt günü (dahil)|Deadline (inclusive)")}:{" "}
                <span className="mono">{day(record.dueWeek)}</span>
                {resolutionPaperKey && (
                  <>
                    {" · "}
                    {pick("Dayanak|Basis")}:{" "}
                    <Link to={"/literature?paper=" + resolutionPaperKey}>
                      #{resolutionPaperKey}
                    </Link>
                  </>
                )}
              </p>
              {record.decision ? (
                <p>
                  {pick("Kayıtlı karar|Recorded decision")}:{" "}
                  <b>{pick(CHOICE_LABELS[record.decision.choice][0])}</b> ·{" "}
                  <span className="mono">{day(record.decision.week)}</span>
                  {record.decision.cost > 0 && (
                    <> · {money(record.decision.cost)}</>
                  )}
                </p>
              ) : (
                <div className="stack">
                  {options.map((opt) => (
                    <div key={opt.choice} className="row">
                      <button
                        type="button"
                        className="btn"
                        disabled={!opt.available || isBusy}
                        onClick={() =>
                          send({
                            type: "correspond",
                            q: record.q,
                            i: record.rivalLab,
                            m: opt.index,
                          })
                        }
                      >
                        {pick(CHOICE_LABELS[opt.choice][0])}
                        {opt.cost > 0 ? " · " + money(opt.cost) : ""}
                      </button>
                      <span className="hint">
                        {opt.blockedReason
                          ? pick(opt.blockedReason)
                          : pick(CHOICE_LABELS[opt.choice][1])}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </Card>
  );
}
