import "./PaperHistory.css";
import { useMemo } from "react";
import type { Paper } from "../../../../packages/contracts";
import { useView } from "../game/client";
import {
  paperHistory,
  type AssessmentStatus,
  type ReputationEvent,
  type SubsequentEvent,
} from "../game/paperHistory";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { Chip, EvidenceChip } from "./ui";

const ASSESSMENT: Record<
  AssessmentStatus,
  [string, "neutral" | "success" | "warning" | "danger"]
> = {
  untested: ["Değerlendirme yok|No independent assessment yet", "neutral"],
  verified: ["Bağımsız doğrulandı|Independently verified", "success"],
  conflicted: ["Çelişkili tekrar var|Conflicting repeat reported", "warning"],
  mixed: ["Karma bağımsız sonuçlar|Mixed independent results", "warning"],
};

function describeSubsequent(
  ev: SubsequentEvent,
  pick: (s: string) => string,
  money: (n: number) => string,
) {
  switch (ev.kind) {
    case "independent_verification":
      return pick(
        "Bağımsız doğrulama ({lab}, {journal})|Independent verification ({lab}, {journal})",
      )
        .replace("{lab}", ev.sourceLabName ?? "")
        .replace("{journal}", ev.journal ?? "");
    case "unlinked_verification":
      return pick(
        "Aynı konuda bağımsız doğrulama ({lab}, doğrudan atıfsız)|Independent verification on same question ({lab}, without direct citation)",
      ).replace("{lab}", ev.sourceLabName ?? "");
    case "conflicting_repeat":
      return pick(
        "Çelişkili tekrar ({lab}, {journal})|Conflicting repeat ({lab}, {journal})",
      )
        .replace("{lab}", ev.sourceLabName ?? "")
        .replace("{journal}", ev.journal ?? "");
    case "reused_study":
      return pick(
        "Ortak veri/yazılım kullanan çalışma ({lab}, bağımsız doğrulama sayılmaz)|Study reusing shared data/software ({lab}, not counted as independent verification)",
      ).replace("{lab}", ev.sourceLabName ?? "");
    case "independent_citation":
      return pick(
        "Bağımsız atıf ({lab}, {journal})|Independent citation ({lab}, {journal})",
      )
        .replace("{lab}", ev.sourceLabName ?? "")
        .replace("{journal}", ev.journal ?? "");
    case "self_citation":
      return pick(
        "Öz atıf ({lab}, {journal})|Self-citation ({lab}, {journal})",
      )
        .replace("{lab}", ev.sourceLabName ?? "")
        .replace("{journal}", ev.journal ?? "");
    case "prize":
      return (
        pick("Bilimsel ödül|Science prize") +
        (ev.prizeAuthorName ? " · " + ev.prizeAuthorName : "") +
        (ev.prizeMoney ? " · " + money(ev.prizeMoney) : "")
      );
  }
}

function describeRepRule(ev: ReputationEvent, pick: (s: string) => string) {
  switch (ev.rule) {
    case "publication":
      return pick("Dergi yayını|Journal publication");
    case "verification":
      return pick("Bağımsız doğrulama katkısı|Independent verification credit");
    case "priority":
      return pick("İlk olumlu bulgu önceliği|First positive finding priority");
    case "citation":
      return pick("Atıf ({lab})|Citation ({lab})").replace(
        "{lab}",
        ev.sourceLabName ?? "",
      );
    case "data_reuse":
      return pick("Açık veri/yazılım kullanımı ({lab})|Open data/software reuse ({lab})").replace(
        "{lab}",
        ev.sourceLabName ?? "",
      );
    case "prize":
      return pick("Bilimsel ödül|Science prize");
    case "scientific_support_only":
      return pick(
        "İtibar artışı olmadan bilimsel destek ({lab})|Scientific support without reputation change ({lab})",
      ).replace("{lab}", ev.sourceLabName ?? "");
  }
}

/**
 * Chronological evidence and reputation history of a single paper.
 * Keeps publication-day evidence strictly separate from subsequent developments.
 */
export function PaperHistoryBlock({
  paper,
  compact = false,
}: {
  paper: Paper;
  compact?: boolean;
}) {
  const { view: v } = useView();
  const { pick, day, money } = useI18n();
  const h = useMemo(() => paperHistory(v, paper), [v, paper]);
  const [statusLabel, statusTone] = ASSESSMENT[h.assessmentStatus];

  return (
    <section
      className={compact ? "paper-history paper-history-compact" : "paper-history"}
      aria-label={pick("Kanıt ve itibar geçmişi|Evidence and reputation history")}
    >
      <div className="paper-history-head">
        <h4>
          {pick("Kanıt ve itibar geçmişi|Evidence and reputation history")}
        </h4>
        <Chip tone={statusTone}>{pick(statusLabel)}</Chip>
      </div>

      <div className="paper-history-block">
        <p className="paper-history-sub">
          <b>{pick("Yayın anındaki kanıt|Evidence at publication")}</b> ·{" "}
          <span className="mono">{day(h.publication.week)}</span> ·{" "}
          <span className="mono">#{h.id}</span>
        </p>
        <p className="paper-history-meta">
          <EvidenceChip level={h.publication.level} />{" "}
          <span>
            {pick("Ölçüm|Readings")}:{" "}
            <strong className="mono">
              {h.publication.readings === null
                ? pick("Kayıt bulunmuyor|Not recorded")
                : h.publication.readings}
            </strong>
          </span>
          {h.publication.sharedReadings !== null &&
            h.publication.sharedReadings > 0 && (
              <span>
                {" "}
                ({pick("ortak|shared")}:{" "}
                <span className="mono">{h.publication.sharedReadings}</span>)
              </span>
            )}
          {" · "}
          <span>
            {pick("Hata grubu|Error groups")}:{" "}
            <strong className="mono">{h.publication.groups}</strong>
          </span>
          {" · "}
          <span>
            {h.publication.journal} ({h.publication.reviewWeeks}{" "}
            {pick("hf|wk")})
          </span>
        </p>
      </div>

      <div className="paper-history-block">
        <p className="paper-history-sub">
          <b>{pick("Sonradan gelen gelişmeler|Subsequent developments")}</b> ·{" "}
          <span className="mono">
            {h.totals.independentVerifications}{" "}
            {pick("doğrulama|verifications")} · {h.totals.independentCitations}{" "}
            {pick("bağımsız atıf|independent citations")}
            {h.totals.selfCitations > 0 &&
              ` · ${h.totals.selfCitations} ${pick("öz atıf|self-citations")}`}
          </span>
        </p>
        {h.subsequent.length ? (
          <ol className="paper-history-list">
            {h.subsequent.map((ev, idx) => (
              <li key={ev.kind + "-" + ev.week + "-" + (ev.sourceKey ?? idx)}>
                <span className="mono">{day(ev.week)}</span> ·{" "}
                {describeSubsequent(ev, pick, money)}
                {ev.sourceKey && (
                  <>
                    {" "}
                    <Link to={"/literature?paper=" + ev.sourceKey}>
                      #{ev.sourceKey}
                    </Link>
                  </>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <p className="hint">
            {pick(
              "Yayın sonrası bağımsız değerlendirme veya atıf henüz ulaşmadı.|No post-publication independent assessment or citation has arrived yet.",
            )}
          </p>
        )}
      </div>

      <details className="paper-history-rep">
        <summary>
          {pick("İtibar hareketi|Reputation log")} ·{" "}
          <span className="mono">
            {h.totals.labRep >= 0 ? "+" : ""}
            {h.totals.labRep} {pick("kurum itibarı|institute rep")}
          </span>
        </summary>
        <ul className="paper-history-list">
          {h.reputationEvents.map((ev, idx) => (
            <li key={ev.rule + "-" + ev.week + "-" + (ev.sourceKey ?? idx)}>
              <span className="mono">{day(ev.week)}</span> ·{" "}
              {describeRepRule(ev, pick)} ·{" "}
              <strong className="mono">
                {ev.labDelta > 0 ? "+" + ev.labDelta : ev.labDelta}{" "}
                {pick("kurum|institute")}
              </strong>
              {ev.authorDelta !== null && ev.authors.length > 0 && (
                <span>
                  {" "}
                  ·{" "}
                  <span className="mono">
                    {ev.authorDelta > 0 ? "+" + ev.authorDelta : ev.authorDelta}{" "}
                    {pick("yazar|author")}
                  </span>{" "}
                  ({ev.authors.join(", ")})
                </span>
              )}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
