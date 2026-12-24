import {
  type CorrespondenceChoice,
  type CorrespondenceItem,
  type CorrespondenceOutcome,
} from "../../../../packages/engine";
import { useView } from "../game/client";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { useNames } from "../screens/common";
import { FoldRow, useKept, useSteps } from "./Listing";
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

type Letters = { waiting: CorrespondenceItem[]; past: CorrespondenceItem[] };
const WAITING_ROWS = 4;
const PAST_ROWS = 15;

/** Letters that can still be answered (nearest deadline first) and the rest, newest first. */
export function sortCorrespondence(items: CorrespondenceItem[]): Letters {
  const waiting = (x: CorrespondenceItem) => !x.record.decision && !x.expired;
  return {
    waiting: items.filter(waiting).sort((a, z) => a.record.dueWeek - z.record.dueWeek),
    past: items.filter((x) => !waiting(x)).sort((a, z) => z.record.openedWeek - a.record.openedWeek),
  };
}

function Letter({ item }: { item: CorrespondenceItem }) {
  const { view: v, send, isBusy } = useView();
  const { pick, day, money } = useI18n();
  const names = useNames();
  const { record, resolutionPaperKey, options } = item;
  return (
    <>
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
    </>
  );
}

function Status({ item }: { item: CorrespondenceItem }) {
  const { pick } = useI18n();
  const [label, tone] = OUTCOME_CHIP[item.outcome];
  return <Chip tone={tone}>{pick(label)}</Chip>;
}

/**
 * Scientific correspondence for conflicting published findings (Phase C · Section 6):
 * open letters in full, answered and expired ones as rows.
 */
export function ScientificCorrespondence({ waiting, past }: Letters) {
  const { pick, day } = useI18n();
  const names = useNames();
  const [kept, keep] = useKept("letters.outcome");
  const outcomes = (Object.keys(OUTCOME_CHIP) as CorrespondenceOutcome[]).filter((o) =>
    past.some((x) => x.outcome === o),
  );
  const outcome = outcomes.find((o) => o === kept) ?? "";
  const open = useSteps(waiting, WAITING_ROWS);
  const rows = outcome ? past.filter((x) => x.outcome === outcome) : past;
  const closed = useSteps(rows, PAST_ROWS, outcome);
  return (
    <>
      <Card title={pick("Bilimsel yazışmalar · Çelişkili sonuçlar|Scientific correspondence · Conflicting findings")}>
        <p className="hint">
          {pick(
            "Aynı konuda bağımsız bir kurumun farklı sonuç bildirdiği çalışmalar. Yanıtlar son günün sonuna kadar kabul edilir.|Studies where an independent institute reported a different result on the same question. Responses are accepted through the end of the deadline day.",
          )}
        </p>
        <div className="stack">
          {open.shown.map((item) => (
            <article className="program-option" key={item.record.id}>
              <div className="row">
                <strong>{names.topic(item.record.q)}</strong>
                <Status item={item} />
              </div>
              <Letter item={item} />
            </article>
          ))}
          {!waiting.length && (
            <p>{pick("Şu an yanıt bekleyen yazışma yok.|No letter is waiting for an answer now.")}</p>
          )}
        </div>
        {open.more}
      </Card>
      {past.length > 0 && (
        <Card title={pick("Geçmiş yazışmalar|Past letters") + " · " + past.length}>
          {outcomes.length > 1 && (
            <div className="list-filters">
              <label className="field">
                <span>{pick("Sonuç|Result")}</span>
                <select value={outcome} onChange={(e) => keep(e.target.value)}>
                  <option value="">{pick("Bütün sonuçlar|All results")}</option>
                  {outcomes.map((o) => (
                    <option key={o} value={o}>
                      {pick(OUTCOME_CHIP[o][0])}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          <div className="fold-list">
            {closed.shown.map((item) => (
              <FoldRow
                key={item.record.id}
                title={names.topic(item.record.q)}
                meta={
                  <>
                    {day(item.record.openedWeek)} · {names.lab(item.record.rivalLab)} ·{" "}
                    {item.record.decision
                      ? pick(CHOICE_LABELS[item.record.decision.choice][0])
                      : pick("Süre doldu|Deadline passed")}
                  </>
                }
                chip={<Status item={item} />}
              >
                <Letter item={item} />
              </FoldRow>
            ))}
          </div>
          {closed.more}
        </Card>
      )}
    </>
  );
}
