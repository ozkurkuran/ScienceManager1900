import type { ReactNode } from "react";
import { demo } from "../../../../packages/content";
import { useI18n } from "../i18n";
import type { MessageKey } from "../messages";
import { Link } from "../router";
import {
  EVIDENCE_LADDER,
  type EvidenceLevel,
  type Issue,
  type Likelihood,
  type PriorityStep,
} from "../game/selectors";

export type Tone = "danger" | "warning" | "success" | "info" | "neutral";

/** A chip always contains text; colour is never the only signal. */
export function Chip({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={"chip chip-" + tone}>{children}</span>;
}

export function Card({
  title,
  action,
  children,
  className = "",
  labelledBy,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
}) {
  return (
    <section className={"card " + className} aria-labelledby={labelledBy}>
      {(title || action) && (
        <div className="card-head">
          {title && <h2 id={labelledBy}>{title}</h2>}
          {action && <div className="card-action">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageHeader({
  label,
  title,
  purpose,
  actions,
  chips,
}: {
  label: string;
  title: ReactNode;
  purpose?: string;
  actions?: ReactNode;
  chips?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div>
        {chips && <div className="chips">{chips}</div>}
        <p className="eyebrow">{label}</p>
        <h1>{title}</h1>
        {purpose && <p className="purpose">{purpose}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

export function StatTile({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  tone?: Tone;
}) {
  return (
    <div className="stat">
      <p className="label">{label}</p>
      <p className="stat-value mono">{value}</p>
      {note && <p className={"stat-note " + (tone ? "tone-" + tone : "")}>{note}</p>}
    </div>
  );
}

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty" role="status">
      <p className="empty-title">{title}</p>
      {children && <div className="empty-body">{children}</div>}
    </div>
  );
}

export function KeyValue({
  rows,
}: {
  rows: [ReactNode, ReactNode, Tone?][];
}) {
  return (
    <dl className="kv">
      {rows.map(([k, v, tone], i) => (
        <div key={i}>
          <dt>{k}</dt>
          <dd className={tone ? "tone-" + tone : ""}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

const EVIDENCE_KEY: Record<EvidenceLevel, MessageKey> = {
  insufficient: "evidence.insufficient",
  inconclusive: "evidence.inconclusive",
  preliminary: "evidence.preliminary",
  strong: "evidence.strong",
  reproducible: "evidence.reproducible",
  verified: "evidence.verified",
  contradicts: "evidence.contradicts",
};
const EVIDENCE_TONE: Record<EvidenceLevel, Tone> = {
  insufficient: "neutral",
  inconclusive: "info",
  preliminary: "warning",
  strong: "success",
  reproducible: "success",
  verified: "success",
  contradicts: "danger",
};

export function EvidenceChip({ level }: { level: EvidenceLevel }) {
  const { t } = useI18n();
  return <Chip tone={EVIDENCE_TONE[level]}>{t(EVIDENCE_KEY[level])}</Chip>;
}

export const useEvidenceLabel = () => {
  const { t } = useI18n();
  return (level: EvidenceLevel) => t(EVIDENCE_KEY[level]);
};

/** Rule 1: a ladder of qualitative steps, never a percentage. */
export function EvidenceLadder({
  level,
  compact = false,
}: {
  level: EvidenceLevel;
  compact?: boolean;
}) {
  const { t, pick } = useI18n();
  return (
    <div className="ladder-wrap">
      <ol className="ladder" aria-label={t("evidence.title")}>
        {EVIDENCE_LADDER.map((step) => (
          <li
            key={step}
            className={step === level ? "on" : ""}
            aria-current={step === level ? "step" : undefined}
          >
            {t(EVIDENCE_KEY[step])}
          </li>
        ))}
      </ol>
      {level === "contradicts" && (
        <p className="ladder-side">
          <Chip tone="danger">{t("evidence.contradicts")}</Chip>
        </p>
      )}
      <p className="hint">
        {compact
          ? pick(
              "İlerleme değildir · yeni veriyle düşebilir|Evidence can fall as new data arrives",
            )
          : t("evidence.note")}
      </p>
    </div>
  );
}

const PRIORITY_STEPS = [
  ["observation", "priority.observation"],
  ["report", "priority.report"],
  ["publication", "priority.publication"],
  ["verification", "priority.verification"],
] as const;

export function PriorityChain({
  chain,
  self,
}: {
  chain: Record<(typeof PRIORITY_STEPS)[number][0], PriorityStep>;
  self: number;
}) {
  const { t, day } = useI18n();
  return (
    <ol className="priority">
      {PRIORITY_STEPS.map(([k, label]) => {
        const s = chain[k];
        return (
          <li key={k} className={s ? "known" : ""}>
            <span className="label">{t(label)}</span>
            {s ? (
              <>
                <span className="mono">{day(s.week)}</span>
                <span>
                  {s.holders
                    .map((a) => (a === self ? t("common.you") : demo.labs[a]))
                    .join(" + ")}
                  {s.holders.length > 1 && " · " + t("priority.shared")}
                </span>
              </>
            ) : (
              <span className="unknown">{t("common.unknown")}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

const ISSUE_KEY: Record<Issue["reason"], MessageKey> = {
  alreadyStarted: "issue.alreadyStarted",
  noFreeStaff: "issue.noFreeStaff",
  noCash: "issue.noCash",
  noDevice: "issue.noDevice",
  deviceIncompatible: "issue.deviceIncompatible",
  deviceBroken: "issue.deviceBroken",
  deviceBusy: "issue.deviceBusy",
  comparativeNeedsDevice: "issue.comparativeNeedsDevice",
  noise: "issue.noise",
  comparativeSlower: "issue.comparativeSlower",
};
const FIX: Record<NonNullable<Issue["fix"]>, [MessageKey, string]> = {
  hire: ["fix.hire", "/staff"],
  funds: ["fix.funds", "/finance/funds"],
  buyDevice: ["fix.buyDevice", "/devices/market"],
  repairDevice: ["fix.repairDevice", "/labs"],
  freeDevice: ["fix.freeDevice", "/research"],
  openProject: ["fix.openProject", "/research"],
};

/** Rule 6: blockers and warnings, each with a reason and a fix action. */
export function BlockerList({ issues }: { issues: Issue[] }) {
  const { t } = useI18n();
  if (!issues.length)
    return (
      <p className="ready-line">
        <Chip tone="success">{t("issue.none")}</Chip>
      </p>
    );
  return (
    <ul className="issues">
      {issues.map((x, i) => (
        <li key={i} className={"issue issue-" + x.kind}>
          <Chip tone={x.kind === "blocker" ? "danger" : "warning"}>
            {t(x.kind === "blocker" ? "issue.blocker" : "issue.warning")}
          </Chip>
          <span>
            {t(ISSUE_KEY[x.reason], {
              device: x.device !== undefined ? x.device + 1 : "",
            })}
          </span>
          {x.fix && (
            <Link className="fix" to={FIX[x.fix][1]}>
              {t(FIX[x.fix][0])} →
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

const LIKELIHOOD_KEY: Record<Likelihood, MessageKey> = {
  likely: "likelihood.likely",
  uncertain: "likelihood.uncertain",
  unlikely: "likelihood.unlikely",
};
export const useLikelihood = () => {
  const { t } = useI18n();
  return (l: Likelihood) => t(LIKELIHOOD_KEY[l]);
};

/** Rule 7: money, time and runway before confirming ("31 → 29 hf"). */
export function ConsequenceLine({
  cost,
  runwayBefore,
  runwayAfter,
  weeks,
  likelihood,
  weekly,
}: {
  weekly?: number;
  cost?: number;
  runwayBefore?: number | null;
  runwayAfter?: number | null;
  weeks?: number;
  likelihood?: Likelihood;
}) {
  const { t, money } = useI18n();
  const label = useLikelihood();
  const fmt = (n: number | null | undefined) =>
    n === null || n === undefined ? "—" : String(n);
  const parts: string[] = [];
  if (cost) parts.push(t("consequence.cost", { money: money(cost) }));
  if (weekly) parts.push(t("consequence.weekly", { money: money(weekly) }));
  if (weeks) parts.push(t("consequence.weeks", { weeks }));
  if (likelihood) parts.push(t("consequence.likelihood", { value: label(likelihood) }));
  if (runwayBefore !== undefined && runwayAfter !== undefined)
    parts.push(
      t("consequence.runway", { from: fmt(runwayBefore), to: fmt(runwayAfter) }),
    );
  if (!parts.length) return null;
  return <span className="consequence">{parts.join(" · ")}</span>;
}

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button
          type="button"
          key={String(v)}
          aria-pressed={v === value}
          onClick={() => onChange(v)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <div className="toggle-row">
      <div>
        <p className="toggle-label">{label}</p>
        {hint && <p className="hint">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className="toggle"
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  );
}

export function BottomSheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="sheet" role="dialog" aria-label={title}>
      <div className="sheet-handle" />
      <div className="sheet-head">
        <h2>{title}</h2>
        <button type="button" className="icon-btn" aria-label={t("common.close")} onClick={onClose}>
          ×
        </button>
      </div>
      {children}
    </div>
  );
}
