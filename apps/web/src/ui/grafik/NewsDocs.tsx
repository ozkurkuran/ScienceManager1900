/**
 * Graphic inbox documents. Each channel looks like the paper it arrived on:
 * telegram slip, posted letter with stamp and postmark, journal page with masthead,
 * internal memo on institute letterhead. Only facts the game already holds are shown.
 */
import type { ReactNode } from "react";
import {
  Building2,
  FlaskConical,
  Gavel,
  Globe2,
  Inbox as InboxIcon,
  Landmark,
  MailOpen,
  Newspaper,
  Wallet,
} from "lucide-react";
import type { Channel } from "../../game/selectors";
import { useI18n } from "../../i18n";
import "./news.css";

export type NewsFace = {
  channel: Channel;
  channelLabel: string;
  source: string;
  field: string;
  title: string;
  urgent: boolean;
  unread?: boolean;
  own: boolean;
  eventDay: string;
  arrivalDay: string;
  lateWeeks: number;
  /** Stable colour seed for stamps and spines (the sender id). */
  seed: number;
  year: number;
};

export type JournalPage = {
  journal: string;
  question: string;
  result: string;
  context: string;
  authors: string[];
  review: number;
  citations: number;
  refs: number;
  groups: number;
};

const INK = ["#7a2a26", "#1f4e79", "#2d5b33", "#8a5a00", "#5a3a6a", "#2f5f6a", "#9b4a1c", "#3a4a5a"];
const ink = (seed: number) => INK[Math.abs(seed) % INK.length];
const initial = (s: string) => s.trim().charAt(0).toLocaleUpperCase() || "·";

/** Icon for each inbox filter. Keeps the g-pile class the desk tests look for. */
export function FilterIcon({ id }: { id: string }) {
  const p = { className: "g-pile", size: 22, strokeWidth: 1.7, "aria-hidden": true } as const;
  switch (id) {
    case "unread":
      return <MailOpen {...p} />;
    case "decision":
      return <Gavel {...p} />;
    case "research":
      return <FlaskConical {...p} />;
    case "funds":
      return <Wallet {...p} />;
    case "rivals":
      return <Newspaper {...p} />;
    case "institute":
      return <Landmark {...p} />;
    case "world":
      return <Globe2 {...p} />;
    default:
      return <InboxIcon {...p} />;
  }
}

/** Small postage stamp with the sender's initial; the colour follows the sender. */
function Stamp({ seed, label, year }: { seed: number; label: string; year: number }) {
  return (
    <span className="nd-stamp" style={{ ["--nd-ink" as string]: ink(seed) }} aria-hidden>
      <b>{initial(label)}</b>
      <small>{year}</small>
    </span>
  );
}

/** Round postmark carrying the arrival date. */
function Postmark({ text }: { text: string }) {
  return (
    <span className="nd-postmark" aria-hidden>
      <span>{text}</span>
    </span>
  );
}

/** One row of the inbox list, drawn as the document it is. */
export function NewsCard({ f }: { f: NewsFace }) {
  const { pick } = useI18n();
  const meta = (
    <span className="nd-meta">
      <span className="nd-from" title={f.source}>
        {f.source}
      </span>
    </span>
  );
  return (
    <span className={`nd-card nd-${f.channel}`} data-urgent={f.urgent || undefined}>
      {f.channel === "telegram" && <span className="nd-band">{pick("TELGRAF|TELEGRAM")}</span>}
      {f.channel === "journal" && (
        <span className="nd-cover" style={{ ["--nd-ink" as string]: ink(f.seed) }} aria-hidden>
          <b>{initial(f.source)}</b>
          <small>{f.year}</small>
        </span>
      )}
      {f.channel === "letter" && <Stamp seed={f.seed} label={f.source} year={f.year} />}
      {f.channel === "internal" && <span className="nd-letterhead" aria-hidden />}
      <span className="nd-text">
        {meta}
        <span className="inbox-title">{f.title}</span>
        <span className="nd-sub">
          {f.channelLabel}
          {f.field ? " · " + f.field : ""}
          {f.urgent && <b className="nd-urgent">{pick("Önemli|Urgent")}</b>}
          {f.lateWeeks > 0 && (
            <b className="nd-late">
              {f.lateWeeks} {pick("hf gecikme|wk late")}
            </b>
          )}
        </span>
      </span>
    </span>
  );
}

/** The opened document on the right. h2 stays the title (desk tests read it). */
export function NewsDocument({
  f,
  page,
  urgentChip,
  actions,
}: {
  f: NewsFace;
  page?: JournalPage;
  urgentChip?: ReactNode;
  actions: ReactNode;
}) {
  const { pick } = useI18n();
  const dates = (
    <dl className="nd-dates">
      <div>
        <dt>{pick("Olay tarihi|Event date")}</dt>
        <dd className="mono">{f.eventDay}</dd>
      </div>
      <div>
        <dt>{pick("Kuruma ulaştı|Reached the institute")}</dt>
        <dd className="mono">{f.arrivalDay}</dd>
      </div>
      {f.lateWeeks > 0 && (
        <div className="nd-dates-late">
          <dt>{pick("Gecikme|Delay")}</dt>
          <dd className="mono">
            {f.lateWeeks} {pick("hafta|weeks")}
          </dd>
        </div>
      )}
    </dl>
  );
  const from = (
    <p className="g-letter-source">
      {pick("Kaynak|Source")}: {f.source} · {pick("kanal|channel")}: {f.channelLabel.toLocaleLowerCase()}
    </p>
  );

  if (f.channel === "journal")
    return (
      <article className="g-letter nd-doc nd-doc-journal" aria-labelledby="g-letter-title">
        <header className="nd-masthead" style={{ ["--nd-ink" as string]: ink(f.seed) }}>
          <span className="nd-mast-name">{page?.journal ?? f.channelLabel}</span>
          <span className="nd-mast-issue mono">{f.year}</span>
        </header>
        <p className="nd-kicker">
          {f.field || f.channelLabel}
          {urgentChip}
        </p>
        <h2 id="g-letter-title">{f.title}</h2>
        <p className="nd-byline">
          {page?.authors.length ? page.authors.join(", ") + " · " : ""}
          {f.source}
        </p>
        {page && (
          <div className="nd-abstract">
            <h3>{pick("Özet|Abstract")}</h3>
            <p>
              <b>{page.question}</b> {page.result} {page.context}
            </p>
          </div>
        )}
        {page && (
          <ul className="nd-figures" aria-label={pick("Yayın bilgileri|Paper facts")}>
            <li>
              <b className="mono">{page.review}</b>
              <span>{pick("hafta hakem süresi|weeks in review")}</span>
            </li>
            <li>
              <b className="mono">{page.citations}</b>
              <span>{pick("atıf|citations")}</span>
            </li>
            <li>
              <b className="mono">{page.refs}</b>
              <span>{pick("kaynak|references")}</span>
            </li>
            <li>
              <b className="mono">{page.groups}</b>
              <span>{pick("hata grubu|error groups")}</span>
            </li>
          </ul>
        )}
        {dates}
        <div className="g-letter-body">{actions}</div>
      </article>
    );

  if (f.channel === "telegram")
    return (
      <article className="g-letter nd-doc nd-doc-telegram" aria-labelledby="g-letter-title">
        <header className="nd-tg-head">
          <span>{pick("TELGRAF|TELEGRAM")}</span>
          <span className="mono">{f.arrivalDay}</span>
        </header>
        <p className="nd-tg-route mono">
          {pick("GÖNDEREN|FROM")}: {f.source.toLocaleUpperCase()}
        </p>
        {urgentChip && <p className="chips">{urgentChip}</p>}
        <h2 id="g-letter-title" className="nd-tg-text">
          {f.title.toLocaleUpperCase()} <span className="nd-stop">STOP</span>
        </h2>
        {f.field && <p className="nd-tg-route mono">{f.field.toLocaleUpperCase()}</p>}
        {dates}
        <div className="g-letter-body">{actions}</div>
      </article>
    );

  if (f.channel === "internal")
    return (
      <article className="g-letter nd-doc nd-doc-memo" aria-labelledby="g-letter-title">
        <header className="nd-memo-head">
          <span className="g-seal" aria-hidden>
            {initial(f.source)}
          </span>
          <div>
            <p className="g-letter-channel">{f.channelLabel}</p>
            <p className="g-letter-from">
              {f.source}
              {f.field ? " · " + f.field : ""}
            </p>
          </div>
        </header>
        {urgentChip && <p className="chips">{urgentChip}</p>}
        <h2 id="g-letter-title">{f.title}</h2>
        {from}
        {dates}
        <div className="g-letter-body">{actions}</div>
      </article>
    );

  return (
    <article className="g-letter nd-doc nd-doc-letter" aria-labelledby="g-letter-title">
      <header className="nd-envelope">
        <div>
          <p className="g-letter-channel">{f.channelLabel}</p>
          <p className="g-letter-from">
            {f.source}
            {f.field ? " · " + f.field : ""}
          </p>
        </div>
        <Postmark text={f.arrivalDay} />
        <Stamp seed={f.seed} label={f.source} year={f.year} />
      </header>
      {urgentChip && <p className="chips">{urgentChip}</p>}
      <h2 id="g-letter-title">{f.title}</h2>
      {from}
      {dates}
      <div className="g-letter-body">{actions}</div>
    </article>
  );
}
