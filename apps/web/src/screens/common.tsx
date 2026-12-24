import { featureLabels } from "../features/text";
import {decisionLabels} from "../game/councilLabels";
import { equipment } from "../../../../packages/content/equipment";
import { deviceName } from "../../../../packages/content/instruments";
import {archive,journalFor} from "../../../../packages/engine";
import { labName, personName } from "../game/identity";
import { names as fieldNames } from "../../../../packages/content";
import { deviceField, deviceKind, fieldOf, versatile } from "../../../../packages/engine";
import { member } from "../../../../packages/engine";
import { demo } from "../../../../packages/content";
import type { News, Project } from "../../../../packages/contracts";
import { useI18n } from "../i18n";
import type { MessageKey } from "../messages";
import { useView } from "../game/client";
import {
  channelOf,
  questionsOf,
  deviceState,
  type DeviceState,
  URGENT_SCORE,
} from "../game/selectors";
import { Chip, type Tone } from "../components/ui";

const FIELD_KEYS: Record<number, MessageKey> = {
  0: "field.optics",
  1: "field.electric",
  2: "field.analysis",
};

/** What a device model measures: optics, electricity, or its own field's work. */
export function useDeviceKind() {
  const { pick, t } = useI18n();
  return {
    label: (model: number) => {
      const e = equipment[model];
      if (e) return e.modes === "01" ? t("field.optics") + " · " + t("field.electric") : t(FIELD_KEYS[deviceKind(model)]);
      const field = deviceField(model);
      const kind = deviceKind(model);
      const area = field && pick(fieldNames[field]);
      if (kind === 2) return area;
      const method = t(kind ? "field.electric" : "field.optics");
      return area ? area + " · " + method : method;
    },
    methods: (model: number) =>
      t(
        deviceKind(model) === 2 && !equipment[model]
          ? "market.fieldOnly"
          : versatile(model)
            ? "market.bothMethods"
            : "market.directOnly",
      ),
  };
}

/** Names for questions, devices, staff and methods, in the current language. */
export function useNames() {
  const { pick, t } = useI18n();
  const { view: v } = useView();
  const questions = questionsOf(v);
  return {
    topic: (q: number) =>
      pick(questions[q].material) + " · " + pick(questions[q].property),
    variable: (q: number) => pick(questions[q].variable),
    field: (q: number) =>
      v.science
        ? pick(questions[q].material)
        : t(FIELD_KEYS[questions[q].mode] ?? "field.analysis"),
    device: (d: number) =>
      d === -1
        ? t("device.none")
        : d + 1 + ". " + pick(deviceName(v.lab.devices[d].model)),
    model: (m: number) => pick(deviceName(m)),
    person: (i: number, author?: number) =>
      personName(
        v,
        author ?? (v.lab.institute ? member(v.lab.institute, i).id : i),
      ),
    method: (q: number, m: number) =>
      m >= 2
        ? pick(
            [
              [
                "Hızlı spektrum taraması|Rapid spectrum scan",
                "Hassas sinyal ölçümü|Precision signal measurement",
              ],
              [
                "Örnek taraması|Sample screening",
                "Hassas örnek karşılaştırması|Precision sample comparison",
              ],
              [
                "Hızlı seri taraması|Rapid series screening",
                "Hassas seri ölçümü|Precision series measurement",
              ],
              [
                "Kayıt taraması|Record screening",
                "Hassas kayıt analizi|Precision record analysis",
              ],
              [
                "Hızlı örüntü taraması|Rapid pattern scan",
                "Hassas model uyumu|Precision model fit",
              ],
            ][fieldOf(q, v.science)]?.[m - 2] ??
              (m === 2 ? "Hızlı tarama|Rapid screening" : "Hassas ölçüm|Precision measurement"),
          )
        : questions[q].mode === 2
          ? t("method.analysis")
          : m
            ? t("method.comparative")
            : t("method.direct"),
    lab: (a: number) => (a === v.lab.id ? t("common.you") : labName(v, a)),
    journal: (j: number) => archive[journalFor(v.lab,j)??-1]?.label??demo.journals[j],
  };
}

const STATUS: Record<string, [MessageKey, Tone]> = {
  active: ["status.active", "info"],
  review: ["status.review", "warning"],
  revision: ["status.revision", "danger"],
  published: ["status.published", "success"],
  paused: ["status.paused", "neutral"],
};
export function ProjectStatus(props: { p: Project } | { status: string }) {
  const { t } = useI18n();
  const status = "p" in props ? props.p.status : props.status;
  const [key, tone] = STATUS[status] ?? ["status.active", "info"];
  return <Chip tone={tone}>{t(key)}</Chip>;
}

const DEVICE: Record<DeviceState, [MessageKey, Tone]> = {
  ready: ["device.ready", "success"],
  inUse: ["device.inUse", "info"],
  broken: ["device.broken", "danger"],
};
export function DeviceChip({ d }: { d: number }) {
  const { t } = useI18n();
  const { view } = useView();
  const [key, tone] = DEVICE[deviceState(view, d)];
  return <Chip tone={tone}>{t(key)}</Chip>;
}

const NEWS_KIND: Record<string, MessageKey> = {
  trained: "trained",
  accepted: "accepted",
  declined: "declined",
  presented: "presented",
  attended: "attended",
  succession: "succession",
  prize: "prize",
  expanded: "expanded",
  rejected: "rejected",
  tight: "tight",
  recovery: "recovery",
  setup: "news.setup",
  welcome: "news.welcome",
  resumed: "news.resumed",
  opened: "news.opened",
  reading: "news.reading",
  notice: "news.notice",
  revision: "news.revision",
  review: "news.review",
  published: "news.published",
  cited: "news.cited",
  joint: "news.joint",
  priority: "news.priority",
  low: "news.low",
  bankrupt: "news.bankrupt",
  funded: "news.funded",
  denied: "news.denied",
  installed: "news.installed",
  sold: "news.sold",
  broken: "news.broken",
  era: "news.era",
  discovery: "news.discovery",
  insight: "news.insight",
  setback: "news.setback",
  paused: "news.paused",
  left: "news.left",
  offer: "news.offer",
  contract: "news.contract",
  renewed: "news.renewed",
  countered: "news.countered",
  retooled: "news.retooled",
};
const LEDGER_KIND: Record<string, MessageKey> = {
  renew: "ledger.renew",
  counter: "ledger.counter",
  preprint: "ledger.preprint",
  openAccess: "ledger.openAccess",
  basicCall: "ledger.basicCall",
  facilityCall: "ledger.facilityCall",
  audit: "ledger.audit",
  outreach: "ledger.outreach",
  facilityBooking: "ledger.facilityBooking",
  scholarship: "ledger.scholarship",
  upkeep: "ledger.upkeep",
  expand: "ledger.expand",
  train: "ledger.train",
  paidWork: "ledger.paidWork",
  conference: "ledger.conference",
  write: "ledger.write",
  prize: "ledger.prize",
  opening: "ledger.opening",
  overhead: "ledger.overhead",
  pay: "ledger.pay",
  run: "ledger.run",
  grant: "ledger.grant",
  sell: "ledger.sell",
  hire: "ledger.hire",
  buy: "ledger.buy",
  prototype: "ledger.prototype",
  shared: "ledger.shared",
  calibrate: "ledger.calibrate",
  repair: "ledger.repair",
  royalty: "ledger.royalty",
  priority: "ledger.priority",
  stipend: "ledger.stipend",
  setup: "ledger.setup",
  reserve: "ledger.reserve",
};
const lifeLabels:Record<string,string>={
  ...featureLabels,
  retrofit:"Cihaz modernizasyonu|Instrument retrofit",
  coordination:"Grup eşgüdüm gideri|Group coordination overhead",
  historic:"Tarih gündemi|Historical agenda",licence:"Lisans geliri|Licence income",
  flood:"Arşivi su bastı · Kurum günlüğü|Flood in the archive · Institute journal",
  salvage:"Arşiv kurtarma|Archive recovery",
  salvaged:"Arşivi ekip kurtardı|Team rescued the archive",
  invitation:"Yeni davet · Kurum günlüğü|New invitation · Institute journal",
  raceWin:"Yayın yarışını kazandın|You won the publication race",
  raceDraw:"Yayın yarışı berabere bitti|Publication race tied",
  raceLoss:"Rakip daha çok yayın yaptı|Your rival published more",
  debt:"Borç taksiti|Debt payment", refund:"Yatırımcıya iade|Investor refund",
  visit:"Davet geliri|Invitation income",race:"Yayın yarışı ödülü|Publication race reward",
};
export function useKindLabel() {
  const { t,pick } = useI18n();
  return {
    news: (k: string) => (NEWS_KIND[k] ? t(NEWS_KIND[k]) : lifeLabels[k] ? pick(lifeLabels[k]) : k),
    ledger: (k: string) => (LEDGER_KIND[k] ? t(LEDGER_KIND[k]) : lifeLabels[k] ? pick(lifeLabels[k]) : decisionLabels[k] ? pick(decisionLabels[k]) : k),
  };
}

const CHANNEL: Record<ReturnType<typeof channelOf>, MessageKey> = {
  internal: "channel.internal",
  journal: "channel.journal",
  letter: "channel.letter",
  telegram: "channel.telegram",
};
export function useChannel() {
  const { t } = useI18n();
  const { view } = useView();
  return (n: News) => t(CHANNEL[channelOf(view, n)]);
}

/** Rule 4: every news item shows event date, arrival date and channel. */
export function NewsMeta({ n }: { n: News }) {
  const { t, day } = useI18n();
  const channel = useChannel();
  return (
    <span className="news-meta">
      {channel(n)} · {t("news.event", { date: day(n.t) })} ·{" "}
      {t("news.arrived", { date: day(n.arrival) })}
    </span>
  );
}

/** Accessible name of an inbox row: the same words however the interface draws it. */
export function useNewsName() {
  const { t, day, pick } = useI18n();
  const channel = useChannel();
  const kind = useKindLabel();
  const names = useNames();
  return (n: News, isUnread: boolean) => {
    const weeks = n.arrival - n.t;
    return [
      names.lab(n.source),
      kind.news(n.kind),
      n.q >= 0 && names.topic(n.q),
      channel(n),
      t("news.event", { date: day(n.t) }),
      t("news.arrived", { date: day(n.arrival) }),
      weeks > 0 && weeks + " " + pick("hafta gecikmeli|weeks late"),
      n.score >= URGENT_SCORE && t("news.urgent"),
      isUnread && t("inbox.unread"),
    ]
      .filter(Boolean)
      .join(" · ");
  };
}

export function NewsItem({
  n,
  compact = false,
}: {
  n: News;
  compact?: boolean;
}) {
  const kind = useKindLabel();
  const names = useNames();
  const { t } = useI18n();
  const { view } = useView();
  return (
    <article className={"news" + (compact ? " news-compact" : "")}>
      <p className="news-tags">
        <Chip tone={n.source === view.lab.id ? "neutral" : "info"}>
          {names.lab(n.source)}
        </Chip>
        {n.score >= URGENT_SCORE && (
          <Chip tone="danger">{t("news.urgent")}</Chip>
        )}
      </p>
      <h3 className="news-title">
        {kind.news(n.kind)}
        {n.q >= 0 ? " · " + names.topic(n.q) : ""}
      </h3>
      <NewsMeta n={n} />
    </article>
  );
}

/** Readings ± σ against the H0/H1 reference lines. Not an outcome %. */
export function ReadingsChart({
  p,
  dates = false,
}: {
  p: Project;
  dates?: boolean;
}) {
  const { t, dayShort, num } = useI18n();
  const data = p.data.slice(-24);
  const range = Math.max(2, ...data.map((x) => Math.abs(x.y) + x.s));
  const y = (x: number) => 60 - (50 * x) / range;
  return (
    <figure className="chart">
      <svg
        viewBox="0 0 360 120"
        role="img"
        aria-label={t("research.chartLabel")}
      >
        {[0, 1].map((n) => (
          <g key={n}>
            <text y={y(n) - 3} x="2" fontSize="10" fill="currentColor">
              H{n}
            </text>
            <path
              d={"M24 " + y(n) + "h335"}
              stroke="#9aa6b4"
              strokeDasharray="4 4"
            />
          </g>
        ))}
        {data.map((r, i) => (
          <g
            key={i}
            transform={
              "translate(" +
              (44 + (i * 288) / Math.max(1, data.length - 1)) +
              " 0)"
            }
          >
            <title>
              {dayShort(r.t)} · {num(r.y, 2)} ± {num(r.s, 2)}
            </title>
            <path
              stroke="#1f4e79"
              strokeWidth="1.5"
              d={"M0 " + y(r.y - r.s) + "V" + y(r.y + r.s)}
            />
            <circle
              cy={y(r.y)}
              r="4"
              fill={r.g === "common" ? "#b4532a" : "#1f4e79"}
            />
            {dates &&
              (data.length <= 5 || i === 0 || i === data.length - 1) && (
                <text
                  y="119"
                  textAnchor="middle"
                  fontSize="10"
                  fill="currentColor"
                >
                  {dayShort(r.t)}
                </text>
              )}
          </g>
        ))}
      </svg>
      <figcaption className="hint">{t("research.chartCaption")}</figcaption>
    </figure>
  );
}
