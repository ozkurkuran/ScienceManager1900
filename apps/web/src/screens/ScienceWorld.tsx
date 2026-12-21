import {PhysicsArchive, SourceUpdates} from "./Council";
import { Fragment, useMemo, useState } from "react";
import { citationIndex, paperKey, failedRepeat } from "../game/citationIndex";
import { rivalHistory, type RivalPlayerRelation } from "../game/rivalHistory";
import { Report, Chronicle } from "./Reports";
import { useMedia } from "../settings";
import { places, standings } from "../../../../packages/engine";
import { b, demo } from "../../../../packages/content";
import { useI18n } from "../i18n";
import { Link, useRouteParam } from "../router";
import { NextResearchLink } from "../components/Guide";
import type { MessageKey } from "../messages";
import type { Tone } from "../components/ui";
import { contradicts, knowledgeStatus, supports, type KnowledgeStatus } from "../game/knowledge";
import { useView } from "../game/client";
import {
  citations,
  ownPapers,
  paperLevel,
  priorityChain,
  projectLevel,
  rivals,
  reviewTime,
} from "../game/selectors";
import {
  Card,
  Chip,
  EmptyState,
  EvidenceChip,
  KeyValue,
  PageHeader,
  PriorityChain,
  StatTile,
} from "../components/ui";
import { ProjectStatus, useNames } from "./common";
import type { View } from "../../../../packages/engine";

import { FollowButton, WatchList } from "./Programs";
import { useInterface } from "../components/Interface";
import { LiteratureDesk } from "../ui/grafik/literature/LiteratureDesk";
export function PaperActions({ paper }: { paper: View["papers"][number] }) {
  const { view: v } = useView();
  const { pick } = useI18n();
  const q = paper.q;
  const own = v.lab.projects.find((p) => p.q === q);
  return (
    <div className="actions-inline">
      {paper.openAccess && (
        <Chip tone="success">{pick("Açık erişim|Open access")}</Chip>
      )}
      <FollowButton q={q} />
      {own ? (
        <Link className="btn" to={"/research/" + q}>
          {pick("Projemi incele|Inspect my project")}
        </Link>
      ) : (
        v.available.includes(q) && (
          <Link className="btn" to={"/research/new/" + q}>
            {pick("Yeniden sınamayı planla|Plan a replication")}
          </Link>
        )
      )}
    </div>
  );
}
export function CitationTrail({
  paper,
  index,
}: {
  paper: View["papers"][number];
  index: ReturnType<typeof citationIndex>;
}) {
  const { pick, day } = useI18n();
  const names = useNames();
  const [path, setPath] = useState<string[]>([]);
  const current =
    index.get(path.at(-1) ?? paperKey(paper)) ?? index.get(paperKey(paper))!;
  const label = (p: typeof paper) =>
    [names.topic(p.q), names.lab(p.a), names.journal(p.j), day(p.t)].join(
      " · ",
    );
  const root = index.get(paperKey(paper))!;
  if (!root.sources.length && !root.citing.length) return null;
  function group(title: string, rows: (typeof paper)[]) {
    return (
      <section>
        <b>
          {title} · {rows.length}
        </b>
        <div className="stack">
          {rows.map((p) => (
            <button
              className="btn"
              type="button"
              key={paperKey(p)}
              onClick={() => setPath([...path, paperKey(p)])}
            >
              {label(p)}
            </button>
          ))}
        </div>
      </section>
    );
  }
  return (
    <details className="profile citation-trail">
      <summary>
        {pick("Atıf dizini|Citation index")} · {root.sources.length} /{" "}
        {root.citing.length}
      </summary>
      <div className="stack">
        {path.length > 0 && (
          <div>
            <button
              className="btn"
              type="button"
              onClick={() => setPath(path.slice(0, -1))}
            >
              {pick("Önceki yayına dön|Back to previous paper")}
            </button>
            <button className="btn" type="button" onClick={() => setPath([])}>
              {pick("İlk yayına dön|Return to first paper")}
            </button>
          </div>
        )}
        <strong>{label(current.paper)}</strong>
        {path.length > 0 && <PaperActions paper={current.paper} />}
        {path.length > 0 && <Report paper={current.paper} />}
        {group(
          pick("Bu yayının kaynakları|References in this paper"),
          current.sources,
        )}
        {group(pick("Bu yayına atıf yapanlar|Cited by"), current.citing)}
      </div>
    </details>
  );
}

function PaperTable({ papers }: { papers: View["papers"] }) {
  const { view: v } = useView();
  const { t, day, pick } = useI18n();
  const names = useNames();
  const [count, more] = useState(20);
  const small = useMedia("(max-width: 850px)");
  const index = useMemo(() => citationIndex(v.papers), [v.papers]);
  const [failed, setFailed] = useState(false);
  const filtered = failed
    ? papers.filter((p) => failedRepeat(p, index))
    : papers;
  const [ranked, setRanked] = useState(false);
  const total = (p: (typeof papers)[number]) =>
    index.get(paperKey(p))!.citing.length;
  const list = (
    ranked ? [...filtered].sort((a, b) => total(b) - total(a)) : filtered
  ).slice(0, count);
  const order = (
    <>
      <div className="actions-inline">
        <button
          type="button"
          className="btn"
          aria-pressed={failed}
          onClick={() => setFailed(!failed)}
        >
          {pick("Doğrulanamayan sonuçlar|Failed replications")}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => setRanked(!ranked)}
        >
          {ranked
            ? pick("Tarihe göre sırala|Sort by date")
            : pick("En çok atıf alanlar|Most cited")}
        </button>
      </div>
      {failed && (
        <p role="status">
          {filtered.length} ·{" "}
          {pick(
            "Başka bir kurumun daha önce bildirdiği olumlu bulguyu desteklemeyen tekrarlar. Tek bir tekrar ilk bulguyu çürütmez.|Repeats that did not support an earlier positive finding from another institute. One repeat does not disprove the finding.",
          )}
        </p>
      )}
    </>
  );
  const next = count < filtered.length && (
    <button type="button" className="btn" onClick={() => more(count + 20)}>
      {pick("Daha fazla yayın|More papers")} · {filtered.length - count}
    </button>
  );
  if (small)
    return (
      <div className="stack">
        {order}
        {list.map((r) => (
          <details key={r.a + "-" + r.q} className="paper-story">
            <summary>
              <b>{names.topic(r.q)}</b> · {names.lab(r.a)} · {day(r.t)}{" "}
              <EvidenceChip level={paperLevel(r)} />
            </summary>
            <Report paper={r} />
            <p>
              {names.journal(r.j)} · {t("pub.refs")} {r.refs.length} ·{" "}
              {t("pub.citations")} {total(r)}
            </p>
            <CitationTrail paper={r} index={index} />
            <PaperActions paper={r} />
          </details>
        ))}
        {next}
      </div>
    );
  return (
    <div className="table-wrap">
      {order}
      <table>
        <thead>
          <tr>
            <th scope="col">{t("common.date")}</th>
            <th scope="col">{t("pub.title")}</th>
            <th scope="col">{t("pub.journal")}</th>
            <th scope="col">{t("pub.institute")}</th>
            <th scope="col">{t("evidence.title")}</th>
            <th scope="col" className="num">
              {t("pub.refs")}
            </th>
            <th scope="col" className="num">
              {t("pub.citations")}
            </th>
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <Fragment key={r.a + "-" + r.q}>
              <tr>
                <td className="mono">{day(r.t)}</td>
                <th scope="row">
                  {names.topic(r.q)}
                  {r.verification && (
                    <>
                      {" "}
                      <Chip tone="success">{t("pub.verification")}</Chip>
                    </>
                  )}
                </th>
                <td>{names.journal(r.j)}</td>
                <td>{names.lab(r.a)}</td>
                <td>
                  <EvidenceChip level={paperLevel(r)} />
                </td>
                <td className="num mono">{r.refs.length}</td>
                <td className="num mono">{total(r)}</td>
              </tr>
              <tr>
                <td colSpan={7}>
                  <Report paper={r} />
                  <CitationTrail paper={r} index={index} />
                  <PaperActions paper={r} />
                </td>
              </tr>
            </Fragment>
          ))}
        </tbody>
      </table>
      {next}
    </div>
  );
}

export function Publications() {
  const { view: v } = useView();
  const { t, day } = useI18n();
  const names = useNames();
  const own = ownPapers(v);
  const inProgress = v.lab.projects.filter(
    (p) => p.status === "review" || p.status === "revision",
  );
  const cites = own.reduce((s, r) => s + citations(v, r.a, r.q), 0);
  return (
    <>
      <PageHeader
        label={t("nav.world")}
        title={t("nav.publications")}
        purpose={t("pub.purpose")}
        actions={own.length > 0 && !v.over && <NextResearchLink className="btn btn-primary" />}
      />
      <div className="stats">
        <StatTile label={t("pub.published")} value={own.length} />
        <StatTile label={t("pub.citations")} value={cites} />
        <StatTile label={t("pub.inReview")} value={inProgress.length} />
      </div>
      <Card title={t("pub.pipeline")}>
        {inProgress.length ? (
          <ul className="rows">
            {inProgress.map((p) => (
              <li key={p.q}>
                <Link to={"/research/" + p.q}>{names.topic(p.q)}</Link>
                <span className="muted">
                  {names.journal(p.j)} ·{" "}
                  {p.status === "review"
                    ? t("pub.decisionOn", { date: day(p.due) })
                    : t("pub.revisionNeeded")}
                </span>
                <ProjectStatus p={p} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title={t("pub.noPipeline")}>
            {t("pub.noPipelineHint")}
          </EmptyState>
        )}
      </Card>
      <Card title={t("pub.journals")}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("pub.journal")}</th>
                <th scope="col" className="num">
                  {t("pub.reviewTime")}
                </th>
                <th scope="col">{t("pub.expects")}</th>
              </tr>
            </thead>
            <tbody>
              {b.review.map((_, j) => (
                <tr key={j}>
                  <th scope="row">{names.journal(j)}</th>
                  <td className="num mono">
                    {t("common.weeksShort", { n: reviewTime(v, j) })}
                  </td>
                  <td>
                    {t(j === 2 ? "pub.expectsStrong" : "pub.expectsData", {
                      n: j + 2,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title={t("pub.index")}>
        {own.length ? (
          <PaperTable papers={[...own].reverse()} />
        ) : (
          <EmptyState title={t("pub.none")} />
        )}
      </Card>
    </>
  );
}

export function Literature() {
  const { mode } = useInterface();
  return mode === "graphic" ? <LiteratureDesk /> : <LiteratureText />;
}
function LiteratureText() {
  const { view: v } = useView();
  const { t, pick } = useI18n();
  const labels = useNames();
  const requested = useRouteParam("paper");
  const papers = [...v.papers].sort((a, z) => z.t - a.t);
  const focused = requested
    ? papers.find((p) => paperKey(p) === requested)
    : undefined;
  return (
    <>
      <PageHeader
        label={t("nav.world")}
        title={t("nav.literature")}
        purpose={t("lit.purpose")}
      />
      {focused && (
        <Card
          title={
            pick("Seçili yayın künyesi|Selected publication record") +
            " · #" +
            paperKey(focused)
          }
        >
          <Report paper={focused} />
          <PaperActions paper={focused} />
        </Card>
      )}
      <WatchList />
      {v.science && <><PhysicsArchive /><SourceUpdates /></>}
      {!!v.lab.preprints?.length && (
        <Card title={pick("Ön baskılarım|My preprints")}>
          <p>
            {pick(
              "Ön baskılar hakemli yayın ve atıf toplamına girmez.|Preprints are excluded from peer-reviewed publication and citation totals.",
            )}
          </p>
          {v.lab.preprints.map((q) => (
            <p key={q}>
              {labels.topic(q)} ·{" "}
              {v.papers.some((p) => p.q === q && p.a === v.lab.id)
                ? pick("Makaleye dönüştü|Published")
                : pick("Hakemli yayın yok|No peer-reviewed paper")}
            </p>
          ))}
        </Card>
      )}
      <Chronicle />
      <Card
        title={pick("Dergi rehberi · Simülasyon|Journal guide · Simulation")}
      >
        {demo.journals.map((name, j) => {
          const list = papers.filter((p) => p.j === j);
          return (
            <details className="profile" key={name}>
              <summary>
                {name} · {t("common.weeks", { n: reviewTime(v, j) })} ·{" "}
                {list.length} {pick("yayın|papers")}
              </summary>
              <p>
                {pick(
                  [
                    "En kısa değerlendirme süresi. Konunun temel ölçüm hedefini kullanır.|Fastest review. Uses the base reading target for the topic.",
                    "Temel hedefe bir ölçüm ekler. Kabul edilen makale kuruma iki itibar puanı getirir.|Requires one extra reading. An accepted paper earns two reputation points.",
                    "İki ek ölçüm ve güçlü kanıt arar. Kabul edilen makale kuruma üç itibar puanı getirir.|Seeks two extra readings and strong evidence. An accepted paper earns three reputation points.",
                  ][j],
                )}
              </p>
              {list.length > 0 && (
                <>
                  <b>{pick("Son sayıdan|Latest paper")}</b>
                  <p>
                    {labels.topic(list[0].q)} · {labels.lab(list[0].a)}
                  </p>
                </>
              )}
            </details>
          );
        })}
      </Card>
      <Card>
        {papers.length ? (
          <PaperTable papers={papers} />
        ) : (
          <EmptyState title={t("lit.none")}>{t("lit.noneHint")}</EmptyState>
        )}
      </Card>
    </>
  );
}

/** Knowledge records: what this institute knows, with its status. */
const KNOWLEDGE: Record<KnowledgeStatus, readonly [MessageKey, Tone]> = {
  verified: ["know.verified", "success"],
  public: ["know.public", "info"],
  disputed: ["know.disputed", "warning"],
  refuted: ["know.refuted", "danger"],
  negative: ["know.negative", "neutral"],
};
const KNOWLEDGE_HINT: Record<"disputed" | "refuted" | "negative", string> = {
  disputed: "Kurumlar farklı sonuçlar yayımladı; bağımsız bir tekrar soruyu çözebilir.|Institutes published conflicting results; an independent replication could settle it.",
  refuted: "Sonradan çıkan bağımsız sonuçların çoğu ilk bulguyla çelişiyor.|Most later independent results contradict the first finding.",
  negative: "Yayımlanan sonuçlar hipotezi desteklemiyor.|Published results do not support the hypothesis.",
};

export function Knowledge() {
  const { view: v } = useView();
  const { t, pick } = useI18n();
  const names = useNames();
  const topics = [
    ...new Set([
      ...v.lab.projects.map((p) => p.q),
      ...v.papers.map((p) => p.q),
      ...v.lab.inbox
        .filter((n) => n.kind === "notice" && n.source !== v.lab.id)
        .map((n) => n.q),
    ]),
  ];
  return (
    <>
      <PageHeader
        label={t("nav.world")}
        title={t("nav.knowledge")}
        purpose={t("know.purpose")}
      />
      {topics.length ? (
        <div className="grid-cards">
          {topics.map((q) => {
            const own = v.lab.projects.find((p) => p.q === q);
            const published = v.papers.filter((p) => p.q === q);
            const record = knowledgeStatus(v, q);
            const status = record
              ? KNOWLEDGE[record]
              : (own && own.status !== "active") ||
                    v.lab.inbox.some(
                      (n) =>
                        n.q === q &&
                        n.kind === "notice" &&
                        n.source !== v.lab.id,
                    )
                  ? (["know.underReview", "warning"] as const)
                  : (["know.instituteOnly", "neutral"] as const);
            return (
              <Card
                key={q}
                title={names.topic(q)}
                action={<Chip tone={status[1]}>{t(status[0])}</Chip>}
              >
                <KeyValue
                  rows={[
                    [t("research.field"), names.field(q)],
                    [
                      t("know.ownWork"),
                      own ? (
                        <Link to={"/research/" + q}>
                          <EvidenceChip level={projectLevel(v, own)} />
                        </Link>
                      ) : (
                        "—"
                      ),
                    ],
                    [
                      t("know.papers"),
                      <span className="mono">{published.length}</span>,
                    ],
                    ...(published.length
                      ? [
                          [
                            pick("Destekleyen / karşı çıkan|Supporting / against"),
                            <span className="mono">
                              {published.filter(supports).length} / {published.filter(contradicts).length}
                            </span>,
                          ] as [string, React.ReactNode],
                        ]
                      : []),
                  ]}
                />
                {record && record !== "public" && record !== "verified" && (
                  <p className="hint">{pick(KNOWLEDGE_HINT[record])}</p>
                )}
                <PriorityChain chain={priorityChain(v, q)} self={v.lab.id} />
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <EmptyState title={t("know.none")}>{t("know.noneHint")}</EmptyState>
        </Card>
      )}
    </>
  );
}

/** Rule 3: public information only; unknown values are shown as unknown. */
export function Rivals() {
  const { view: v } = useView();
  const { t, day } = useI18n();
  const names = useNames();
  const { pick } = useI18n();
  const board = standings(v.papers);
  const unknown = <span className="unknown">{t("common.unknown")}</span>;
  const relationLabel = (rel: RivalPlayerRelation) => {
    switch (rel) {
      case "independent_verification":
        return pick("Bağımsız doğrulama|Independent verification");
      case "conflicting_repeat":
        return pick("Çelişkili tekrar|Conflicting repeat");
      case "direct_citation":
        return pick("Makaleniz kaynak gösterildi|Cited your paper");
      case "subsequent_same_topic":
        return pick(
          "Yayınınızdan sonra aynı konuda (doğrudan atıf yok)|Later on same topic (no direct citation)",
        );
      case "unrelated":
        return null;
    }
  };
  return (
    <>
      <PageHeader
        label={t("nav.world")}
        title={t("nav.rivals")}
        purpose={t("rivals.purpose")}
      />
      <div className="grid-cards">
        {rivals(v).map((r) => {
          const hist = rivalHistory(v, r.id);
          return (
          <Card key={r.id} title={r.name}>
            {r.overlap.length > 0 && (
              <p className="callout callout-warning" role="note">
                {pick("Konu çakışması|Topic overlap")}:{" "}
                {r.overlap.map((q, i) => (
                  <span key={q}>
                    {i > 0 && ", "}
                    <Link to={"/research/" + q}>{names.topic(q)}</Link>
                  </span>
                ))}
                {" · "}
                {pick(
                  "Bu kurum aynı soruda duyuru veya yayın yaptı; öncelik riski var.|This institute has announced or published on the same question; priority is at risk.",
                )}
              </p>
            )}
            <p>
              {pick(places[r.id])} · {pick("Yayın puanı|Publication score")}{" "}
              {board.find((row) => row.lab === r.id)?.points}
            </p>
            {v.protocols && (
              <p className="hint">
                {pick(
                  [
                    "",
                    "Dört yılda bir yeni bir alana ağırlık verir.|Shifts its field emphasis every four years.",
                    "Henüz doğrulanmamış bulguları sınamaya öncelik verir.|Favours testing findings that still await replication.",
                    "Henüz yayın çıkmamış konulara yönelir.|Favours questions with no published results.",
                  ][r.id],
                )}
              </p>
            )}
            <KeyValue
              rows={[
                [
                  t("rivals.papers"),
                  <span className="mono">{r.papers.length}</span>,
                ],
                [
                  t("rivals.verifications"),
                  <span className="mono">{r.verifications}</span>,
                ],
                [
                  pick("Makalenize doğrudan atıf|Direct citations of your work"),
                  <span className="mono">{hist.directCitationsOfPlayer.length}</span>,
                ],
                [
                  pick(
                    "Yayınınızdan sonra aynı konuda (atıfsız)|Later on same topic (uncited)",
                  ),
                  <span className="mono">
                    {hist.subsequentSameTopicWithoutCitation.length}
                  </span>,
                ],
                [
                  t("rivals.notices"),
                  <span className="mono">{r.notices.length}</span>,
                ],
                [
                  t("rivals.lastSeen"),
                  r.lastSeen < 0 ? unknown : day(r.lastSeen),
                ],
                [t("stat.cash"), unknown],
                [t("rivals.staff"), unknown],
                [t("rivals.devices"), unknown],
                [t("rivals.current"), unknown],
              ]}
            />
            {hist.traces.length > 0 && (
              <details className="profile">
                <summary>
                  {pick("Görünür yayın ve erişim geçmişi|Observable publication history")} ·{" "}
                  {hist.traces.length}
                </summary>
                <ul className="plain">
                  {hist.traces.map((tr) => {
                    const rel = relationLabel(tr.relationToPlayer);
                    return (
                      <li key={tr.key}>
                        <Link to={"/literature?paper=" + tr.key}>
                          {names.topic(tr.paper.q)}
                        </Link>{" "}
                        <span className="muted mono">
                          · {pick("yayın|pub")} {day(tr.publishedWeek)}
                          {tr.knownWeek > tr.publishedWeek &&
                            ` · ${pick("ulaşım|arrived")} ${day(tr.knownWeek)}`}
                          {tr.noticeWeek !== null &&
                            ` · ${pick("ön bildirim|notice")} ${day(tr.noticeWeek)}`}
                        </span>
                        {rel && (
                          <>
                            {" "}
                            <Chip
                              tone={
                                tr.relationToPlayer === "independent_verification"
                                  ? "success"
                                  : tr.relationToPlayer === "conflicting_repeat"
                                    ? "warning"
                                    : "neutral"
                              }
                            >
                              {rel}
                            </Chip>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </details>
            )}
            {hist.fieldShifts.length > 0 && (
              <details className="profile">
                <summary>
                  {pick("Zaman içindeki alan dağılımı|Field focus over time")}
                </summary>
                <ul className="plain">
                  {hist.fieldShifts.map((win) => (
                    <li key={win.fromYear}>
                      <span className="mono">
                        {win.fromYear}–{win.toYear}
                      </span>
                      :{" "}
                      {win.fields
                        .map((f) => `${f.code} (${f.count})`)
                        .join(", ")}
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {(hist.interlabComparisons > 0 ||
              hist.exchanges.length > 0 ||
              hist.prizes.length > 0) && (
              <p className="hint">
                {pick("Görünür temaslar|Visible ties")}:{" "}
                {hist.interlabComparisons > 0 &&
                  `${pick("karşılaştırma|interlab")} ${hist.interlabComparisons} · `}
                {hist.exchanges.length > 0 &&
                  `${pick("yazışma/toplantı|exchanges")} ${hist.exchanges.length} · `}
                {pick("ödül|prizes")} {hist.prizes.length}
              </p>
            )}
          </Card>
          );
        })}
      </div>
      <p className="hint">{t("rivals.note")}</p>
    </>
  );
}
