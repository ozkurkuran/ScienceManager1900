import { useMemo, type ReactNode } from "react";
import { disciplines, names as fieldNames } from "../../../../packages/content";
import { fieldOf, type View } from "../../../../packages/engine";
import {
  Card,
  Chip,
  EmptyState,
  EvidenceChip,
  KeyValue,
  PageHeader,
  PriorityChain,
  type Tone,
} from "../components/ui";
import { FoldRow, plainSearch, SectionTabs, useKept, useSection, useSteps } from "../components/Listing";
import { useView } from "../game/client";
import { contradicts, knowledgeStatus, supports, type KnowledgeStatus } from "../game/knowledge";
import { priorityChain, projectLevel } from "../game/selectors";
import { useI18n } from "../i18n";
import type { MessageKey } from "../messages";
import { Link } from "../router";
import { useNames } from "./common";

type Status = KnowledgeStatus | "underReview" | "instituteOnly";
const STATUS: Record<Status, readonly [MessageKey, Tone]> = {
  verified: ["know.verified", "success"],
  public: ["know.public", "info"],
  disputed: ["know.disputed", "warning"],
  refuted: ["know.refuted", "danger"],
  negative: ["know.negative", "neutral"],
  underReview: ["know.underReview", "warning"],
  instituteOnly: ["know.instituteOnly", "neutral"],
};
const HINT: Partial<Record<Status, string>> = {
  disputed: "Kurumlar farklı sonuçlar yayımladı; bağımsız bir tekrar soruyu çözebilir.|Institutes published conflicting results; an independent replication could settle it.",
  refuted: "Sonradan çıkan bağımsız sonuçların çoğu ilk bulguyla çelişiyor.|Most later independent results contradict the first finding.",
  negative: "Yayımlanan sonuçlar hipotezi desteklemiyor.|Published results do not support the hypothesis.",
};
const ROWS = 20;

type Topic = {
  q: number;
  own?: View["lab"]["projects"][number];
  papers: View["papers"];
  status: Status;
  /** Week of the last visible change: paper, notice or own reading. */
  changed: number;
};

function byTopic<T extends { q: number }>(rows: readonly T[]): Map<number, T[]> {
  const groups = new Map<number, T[]>();
  for (const row of rows) {
    const group = groups.get(row.q);
    if (group) group.push(row);
    else groups.set(row.q, [row]);
  }
  return groups;
}

/** Every question this institute knows about, the latest change first. */
function knownTopics(v: View): Topic[] {
  const papers = byTopic(v.papers);
  const notices = byTopic(v.lab.inbox.filter((n) => n.kind === "notice" && n.source !== v.lab.id));
  const projects = new Map(v.lab.projects.map((p) => [p.q, p]));
  return [...new Set([...projects.keys(), ...papers.keys(), ...notices.keys()])]
    .map((q) => {
      const own = projects.get(q);
      const published = papers.get(q) ?? [];
      const heard = notices.get(q) ?? [];
      const status: Status =
        knowledgeStatus({ ...v, papers: published }, q) ??
        ((own && own.status !== "active") || heard.length ? "underReview" : "instituteOnly");
      const weeks = [
        ...published.map((p) => p.t),
        ...heard.map((n) => n.arrival),
        ...(own?.data ?? []).map((r) => r.t),
      ];
      return { q, own, papers: published, status, changed: weeks.length ? Math.max(...weeks) : -1 };
    })
    .sort((a, z) => z.changed - a.changed || a.q - z.q);
}

const SECTIONS = ["all", "mine", "disputed", "verified", "negative"] as const;
type Section = (typeof SECTIONS)[number];
const belongs: Record<Section, (x: Topic) => boolean> = {
  all: () => true,
  mine: (x) => !!x.own,
  disputed: (x) => x.status === "disputed" || x.status === "refuted",
  verified: (x) => x.status === "verified",
  negative: (x) => x.status === "negative",
};

function TopicRecord({ x }: { x: Topic }) {
  const { view: v } = useView();
  const { t, pick } = useI18n();
  const names = useNames();
  const hint = HINT[x.status];
  const rows: [ReactNode, ReactNode][] = [
    [t("research.field"), names.field(x.q)],
    [
      t("know.ownWork"),
      x.own ? (
        <Link to={"/research/" + x.q}>
          <EvidenceChip level={projectLevel(v, x.own)} />
        </Link>
      ) : (
        "—"
      ),
    ],
    [t("know.papers"), <span className="mono">{x.papers.length}</span>],
  ];
  if (x.papers.length)
    rows.push([
      pick("Destekleyen / karşı çıkan|Supporting / against"),
      <span className="mono">
        {x.papers.filter(supports).length} / {x.papers.filter(contradicts).length}
      </span>,
    ]);
  return (
    <>
      <KeyValue rows={rows} />
      {hint && <p className="hint">{pick(hint)}</p>}
      <PriorityChain chain={priorityChain(v, x.q)} self={v.lab.id} />
    </>
  );
}

/** Knowledge records: what this institute knows, with its status. */
export function Knowledge() {
  const { view: v } = useView();
  const { t, pick, day } = useI18n();
  const names = useNames();
  const section = useSection(SECTIONS);
  const [query, setQuery] = useKept("knowledge.query");
  const [keptField, setField] = useKept("knowledge.field");
  const topics = useMemo(() => knownTopics(v), [v]);
  const fields = v.science
    ? [...new Set(topics.map((x) => fieldOf(x.q, v.science)))].sort((a, z) => a - z)
    : [];
  const field = fields.includes(Number(keptField)) && keptField !== "" ? keptField : "";
  const terms = plainSearch(query).split(/\s+/).filter(Boolean);
  const rows = topics.filter(
    (x) =>
      belongs[section](x) &&
      (field === "" || fieldOf(x.q, v.science) === Number(field)) &&
      (!terms.length || terms.every((w) => plainSearch(names.topic(x.q)).includes(w))),
  );
  const { shown, more } = useSteps(rows, ROWS, [section, field, query].join("|"));
  const labels: Record<Section, string> = {
    all: pick("Tüm konular|All questions"),
    mine: pick("Çalıştıklarımız|Our questions"),
    disputed: pick("Çelişkili|Conflicting"),
    verified: t("know.verified"),
    negative: t("know.negative"),
  };
  return (
    <>
      <PageHeader label={t("nav.world")} title={t("nav.knowledge")} purpose={t("know.purpose")} />
      {topics.length ? (
        <>
          <SectionTabs
            path="/knowledge"
            label={t("nav.knowledge")}
            current={section}
            tabs={SECTIONS.map((id) => ({ id, label: labels[id], count: topics.filter(belongs[id]).length }))}
          />
          <Card title={labels[section]}>
            <div className="list-filters">
              <label className="field">
                <span>{pick("Konu ara|Find a question")}</span>
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
              </label>
              {fields.length > 1 && (
                <label className="field">
                  <span>{t("research.field")}</span>
                  <select value={field} onChange={(e) => setField(e.target.value)}>
                    <option value="">{pick("Tüm dallar|All disciplines")}</option>
                    {fields.map((f) => (
                      <option key={f} value={f}>
                        {pick(fieldNames[disciplines[f]])}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <p className="hint" role="status">
              {rows.length
                ? pick("{n} konu · en son değişen üstte|{n} questions · latest change first").replace("{n}", String(rows.length))
                : pick("Bu süzgece uyan konu yok.|No question matches these filters.")}
            </p>
            <div className="fold-list">
              {shown.map((x) => (
                <FoldRow
                  key={x.q}
                  title={names.topic(x.q)}
                  meta={
                    <>
                      {x.changed >= 0 && day(x.changed) + " · "}
                      {t("know.papers")} {x.papers.length}
                      {x.own && section !== "mine" && " · " + t("know.ownWork")}
                    </>
                  }
                  chip={<Chip tone={STATUS[x.status][1]}>{t(STATUS[x.status][0])}</Chip>}
                >
                  <TopicRecord x={x} />
                </FoldRow>
              ))}
            </div>
            {more}
          </Card>
        </>
      ) : (
        <Card>
          <EmptyState title={t("know.none")}>{t("know.noneHint")}</EmptyState>
        </Card>
      )}
    </>
  );
}
