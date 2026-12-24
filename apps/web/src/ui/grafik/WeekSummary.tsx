import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, ArrowUpRight, Check, Coins, FlaskConical, Hourglass, Mail, NotebookText, Wrench } from "lucide-react";
import { archive, type View } from "../../../../../packages/engine";
import type { Halt } from "../../game/advance";
import { useView } from "../../game/client";
import { runwayTone } from "../../game/runwayTone";
import type { WeeklyProgress } from "../../game/weeklyProgress";
import {
  byDate,
  cashSpan,
  evidenceRose,
  eventful,
  firstAction,
  mergeReports,
  nextExpected,
  eventRoute,
  weekEvents,
  weeklyCash,
  type EventTarget,
  type WeekEvent,
} from "../../game/weekEvents";
import { CareerBar, stops } from "../../components/CareerTools";
import { useI18n } from "../../i18n";
import { navigate, useTutorial } from "../../router";
import { ProjectStatus, useKindLabel, useNames } from "../../screens/common";
import "./weekSummary.css";

const ONLY_EVENTFUL = "sm1900.weekSummary.eventfulOnly";
const MOBILE = "(max-width: 760px)";
const CHART_WEEKS = 12;
const DESKTOP_WIDTH = 420;
const WIDE_WIDTH = 560;

type Summary = {
  report: WeeklyProgress;
  /** View right after the period; kept so later actions do not rewrite it. */
  view: View;
  halt?: Halt;
  /** Critical news that most likely stopped ×4/×16 play. */
  stop?: string;
  speed: number;
};

const readFlag = () => {
  try {
    return localStorage.getItem(ONLY_EVENTFUL) === "1";
  } catch {
    return false;
  }
};

function useMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia?.(MOBILE).matches ?? false);
  useEffect(() => {
    const query = window.matchMedia?.(MOBILE);
    if (!query) return;
    const update = () => setMobile(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return mobile;
}

/** Grafik top-bar button that keeps the last week summary and opens it as a popover. */
export function WeekSummaryButton() {
  const g = useView();
  const { pick } = useI18n();
  const tutorial = useTutorial();
  const button = useRef<HTMLButtonElement>(null);
  const seen = useRef(g.weekReport);
  const pending = useRef<WeeklyProgress[]>([]);
  const pendingSpeed = useRef(0);
  const [summary, setSummary] = useState<Summary | null>(() =>
    g.weekReport ? { report: g.weekReport, view: g.view, halt: g.halt, speed: 0 } : null,
  );
  const [unseen, setUnseen] = useState(!!g.weekReport);
  const [open, setOpen] = useState(false);
  const [onlyEventful, setOnlyEventful] = useState(readFlag);

  const finish = useCallback(
    (reports: WeeklyProgress[]) => {
      const report = mergeReports(reports);
      pending.current = [];
      if (!report) return;
      const last = reports[reports.length - 1];
      const critical = reports.length > 1 || pendingSpeed.current ? last.news.find((n) => n.score >= 90) : undefined;
      const next: Summary = {
        report,
        view: g.view,
        halt: g.halt,
        stop: critical?.kind,
        speed: reports.length > 1 ? pendingSpeed.current : 0,
      };
      pendingSpeed.current = 0;
      setSummary(next);
      setUnseen(true);
      const worth = !readFlag() || !!next.halt || !!next.stop || eventful(weekEvents(report, g.view));
      // A modal event (e.g. paper accepted) takes priority; the dot stays.
      const modal = document.querySelector("dialog[open], dialog[data-event]");
      if (!tutorial && worth && !modal) setOpen(true);
    },
    [g.view, g.halt, tutorial],
  );

  useEffect(() => {
    const report = g.weekReport;
    if (report === seen.current) return;
    seen.current = report;
    if (!report) {
      pending.current = [];
      setSummary(null);
      setUnseen(false);
      setOpen(false);
      return;
    }
    if (g.speed > 0) {
      if (!pending.current.length) pendingSpeed.current = g.speed;
      pending.current.push(report);
      return;
    }
    finish([...pending.current, report]);
  }, [g.weekReport, g.speed, finish]);

  useEffect(() => {
    if (!g.speed && !g.isBusy && pending.current.length) finish(pending.current);
  }, [g.speed, g.isBusy, finish]);

  const close = (focus: boolean) => {
    setOpen(false);
    if (focus) button.current?.focus();
  };

  const label = pick("Hafta özeti|Weekly summary");
  return (
    <>
      <button
        ref={button}
        type="button"
        className="g-week-button"
        data-open={open || undefined}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? "g-week-summary" : undefined}
        aria-label={unseen ? label + " · " + pick("yeni|new") : label}
        disabled={!summary}
        onClick={() => {
          if (open) return close(false);
          setOpen(true);
          setUnseen(false);
        }}
      >
        <NotebookText size={15} aria-hidden />
        <span>{label}</span>
        {unseen && <i className="g-week-dot" aria-hidden />}
      </button>
      {open &&
        summary &&
        createPortal(
          <WeekPopover
            summary={summary}
            anchor={button}
            onlyEventful={onlyEventful}
            setOnlyEventful={(value) => {
              setOnlyEventful(value);
              try {
                localStorage.setItem(ONLY_EVENTFUL, value ? "1" : "0");
              } catch {
                /* Storage full or blocked: keep the choice for this session. */
              }
            }}
            close={close}
            seen={() => setUnseen(false)}
          />,
          document.body,
        )}
    </>
  );
}

function WeekPopover({
  summary,
  anchor,
  onlyEventful,
  setOnlyEventful,
  close,
  seen,
}: {
  summary: Summary;
  anchor: RefObject<HTMLButtonElement | null>;
  onlyEventful: boolean;
  setOnlyEventful: (value: boolean) => void;
  close: (focus: boolean) => void;
  seen: () => void;
}) {
  const g = useView();
  const { pick, t, day, dayShort, money } = useI18n();
  const mobile = useMobile();
  const panel = useRef<HTMLElement>(null);
  const [place, setPlace] = useState<{ top: number; left: number }>({ top: 56, left: 8 });
  const { report, view } = summary;
  const weeks = report.to - report.from + 1;
  const wide = weeks > 1 && !mobile;
  const events = weekEvents(report, view);
  const action = weeks > 1 ? firstAction(events) : undefined;
  const span = cashSpan(view, report);
  const next = nextExpected(g.view);
  const names = useNames();
  const kind = useKindLabel();

  useLayoutEffect(() => {
    const place = () => {
      const rect = anchor.current?.getBoundingClientRect();
      const bar = anchor.current?.closest("header")?.getBoundingClientRect();
      if (!rect) return;
      const width = wide ? WIDE_WIDTH : DESKTOP_WIDTH;
      setPlace({
        top: Math.round(bar?.bottom ?? rect.bottom),
        left: Math.round(Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8))),
      });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [anchor, wide, mobile]);

  useEffect(() => {
    seen();
    if (mobile) panel.current?.querySelector<HTMLElement>("[data-safe]")?.focus();
    const outside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (panel.current?.contains(target) || anchor.current?.contains(target)) return;
      close(false);
    };
    const escape = (e: globalThis.KeyboardEvent) => {
      // Leave Esc to whatever owns focus elsewhere (an event dialog, a drawer).
      const owner = document.activeElement?.closest("dialog, [role=dialog]");
      const elsewhere = owner && owner !== panel.current;
      if (e.key === "Escape" && !elsewhere) {
        e.preventDefault();
        close(true);
      }
    };
    const leave = () => close(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("hashchange", leave);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("hashchange", leave);
    };
    // Mount-only: re-running would steal focus on every new week.
  }, [mobile]);

  const go = (to: string) => {
    close(false);
    navigate(to);
  };
  const trap = (e: KeyboardEvent) => {
    if (!mobile || e.key !== "Tab" || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), input")];
    if (!items.length) return;
    const first = items[0],
      last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const reason = summary.halt
    ? pick(stops[summary.halt])
    : summary.stop
      ? kind.news(summary.stop)
      : null;
  const tone = runwayTone(span.runwayAfter);
  const lowCash = report.cashChange < 0;
  const groups = weeks > 1 ? byDate(events) : [{ week: report.to, events }];
  const career =
    !location.hash.match(/^#\/?$/) &&
    (g.view.lab.life?.invitation || g.view.lab.features?.stories?.pending || report.news.some((n) => n.kind === "historic"));
  const runwayText = (n: number | null) => (n === null ? "—" : String(n));

  return (
    <>
      {mobile && <div className="g-week-scrim" style={{ top: place.top }} aria-hidden />}
      <section
        ref={panel}
        id="g-week-summary"
        className="g-week-pop"
        data-sheet={mobile || undefined}
        data-wide={wide || undefined}
        role="dialog"
        aria-modal={mobile || undefined}
        aria-labelledby="g-week-title"
        style={mobile ? { top: place.top } : { top: place.top, left: place.left }}
        onKeyDown={trap}
      >
        <header className="g-week-head">
          <div>
            <p className="g-week-eyebrow">
              {t("week.summary")} · {t("common.weeks", { n: weeks })}
              {summary.speed > 1 && ` · ×${summary.speed} ${pick("hız|speed")}`}
            </p>
            <h2 id="g-week-title">
              {dayShort(report.from - 1)} – {day(report.to)}
            </h2>
          </div>
          <button type="button" className="g-week-close" aria-label={t("common.close")} onClick={() => close(true)}>
            ×
          </button>
        </header>
        {reason && (
          <p className="g-week-halt" role="status">
            <b>{pick("Zaman durdu:|Time stopped:")}</b> {reason}
          </p>
        )}
        <div className="g-week-money">
          <div className="g-week-cards">
            <div className="g-week-card">
              <span>{pick("Nakit|Cash")}</span>
              <b className="g-week-num">
                {money(span.before)} → {money(span.after)}
              </b>
              <span className="g-week-num" data-tone={lowCash ? "danger" : "ok"}>
                {report.cashChange > 0 ? "+" : ""}
                {money(report.cashChange)}
              </span>
            </div>
            <div className="g-week-card">
              <span>{pick("Nakit ömrü|Cash runway")}</span>
              <b className="g-week-num" data-tone={tone}>
                ≈ {runwayText(span.runwayBefore)} → {runwayText(span.runwayAfter)} {pick("hf|wk")}
              </b>
              <a href="#/finance" onClick={(e) => (e.preventDefault(), go("/finance"))}>
                {pick("gider dökümü|cost breakdown")}
              </a>
            </div>
          </div>
          {weeks > 1 && <CashBars view={view} from={report.from} to={report.to} />}
        </div>
        <div className="g-week-body">
          {!events.length && <p className="g-week-empty">{t("week.noActivity")}</p>}
          <ul className="g-week-events">
            {groups.map(({ week, events: list }) => (
              <li key={week} className="g-week-group">
                {weeks > 1 && <h3>{dayShort(week)}</h3>}
                <ul>
                  {list.map((e) => (
                    <EventRow key={e.key} e={e} go={go} />
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          {career && <CareerBar />}
          {next && (
            <p className="g-week-next">
              {pick("Sıradaki beklenen:|Next expected:")} <b>{names.topic(next.q)}</b> ·{" "}
              {next.kind === "review"
                ? pick("hakem kararı|review decision")
                : next.kind === "analysis"
                  ? pick("analiz sonucu|analysis result")
                  : pick("ölçüm|measurement")}{" "}
              · {t("common.approxWeeks", { n: next.weeks })} {pick("sonra|from now")}
            </p>
          )}
        </div>
        <footer className="g-week-foot">
          <label>
            <input
              type="checkbox"
              checked={onlyEventful}
              onChange={(e) => setOnlyEventful(e.target.checked)}
            />
            {pick("Yalnız olaylı haftalarda aç|Open only after eventful weeks")}
          </label>
          <span>
            <button type="button" className="g-week-secondary" data-safe onClick={() => close(true)}>
              {pick("Tamam|OK")}
            </button>
            {action?.target ? (
              <button type="button" className="g-week-primary" onClick={() => go(routeOf(action))}>
                {primaryLabel(action.target, pick)}
              </button>
            ) : (
              <button
                type="button"
                className="g-week-primary"
                disabled={g.isBusy || g.view.over}
                onClick={() => {
                  close(true);
                  g.endWeek();
                }}
              >
                {mobile ? pick("Sonraki hafta|Next week") : pick("Sonraki haftaya geç|Go to next week")}
              </button>
            )}
          </span>
        </footer>
      </section>
    </>
  );
}

/** Project links open the matching project tab; phones show the notebook as its own tab. */
const routeOf = (e: WeekEvent) =>
  eventRoute(e, window.matchMedia?.("(max-width: 900px)").matches ?? false);

function primaryLabel(target: EventTarget, pick: (s: string) => string) {
  return pick(
    {
      publish: "Yayımla sekmesine git|Go to the Publish tab",
      notebook: "Deftere git|Open the notebook",
      inbox: "Gelen kutusuna git|Open the inbox",
      workshop: "Atölyeye git|Open the workshop",
    }[target],
  );
}

function linkLabel(target: EventTarget, pick: (s: string) => string) {
  return pick(
    {
      publish: "Yayımla|Publish",
      notebook: "Deftere git|Notebook",
      inbox: "Gelen kutusu|Inbox",
      workshop: "Atölye|Workshop",
    }[target],
  );
}

function CashBars({ view, from, to }: { view: View; from: number; to: number }) {
  const { pick, dayShort, money, num } = useI18n();
  const bars = weeklyCash(view, Math.max(from, to - CHART_WEEKS + 1), to);
  const max = Math.max(1, ...bars.map((b) => Math.abs(b.amount)));
  const signed = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "") + num(Math.abs(n) / 100, 1);
  const shown = to - from + 1 > CHART_WEEKS ? pick(" · son 12 hafta| · last 12 weeks") : "";
  const label =
    pick("Haftalık nakit değişimi|Weekly cash change") +
    shown +
    ": " +
    bars.map((b) => dayShort(b.week) + " " + (b.amount > 0 ? "+" : "") + money(b.amount)).join(", ");
  return (
    <figure className="g-week-chart">
      <figcaption>
        {pick("Haftalık nakit değişimi|Weekly cash change")}
        {shown}
      </figcaption>
      <div role="img" aria-label={label}>
        {bars.map((b) => (
          <span key={b.week} className="g-week-bar" data-tone={b.amount < 0 ? "danger" : "ok"}>
            <small>{signed(b.amount)}</small>
            <i style={{ height: Math.max(2, Math.round((Math.abs(b.amount) / max) * 42)) }} />
            <small>{dayShort(b.week)}</small>
          </span>
        ))}
      </div>
    </figure>
  );
}

function EventRow({ e, go }: { e: WeekEvent; go: (to: string) => void }) {
  const g = useView();
  const { pick, t, num, money } = useI18n();
  const names = useNames();
  const kind = useKindLabel();
  let icon: ReactNode = <FlaskConical size={14} />;
  let tone = "info";
  let title: ReactNode;
  let detail: ReactNode;
  switch (e.type) {
    case "readings": {
      const rose = evidenceRose(e);
      const n = e.values.length;
      icon = rose ? <ArrowUpRight size={15} /> : <b>{n > 9 ? "9+" : n}</b>;
      tone = rose ? "ok" : "info";
      title = (
        <>
          {rose
            ? pick("Kanıt düzeyi yükseldi|Evidence level rose")
            : e.prior === 0
              ? e.analysis
                ? pick("İlk analiz sonucu|First analysis result")
                : pick("İlk ölçüm|First measurement")
              : pick("Yeni sonuç|New result")}{" "}
          · {names.topic(e.q)}
        </>
      );
      const values = e.values
        .slice(0, 3)
        .map((r) => num(r.y, 2) + " ± " + num(r.s, 2))
        .join(", ");
      detail = (
        <>
          {t(e.analysis ? "week.analyses" : "week.measurements", { n })}: {values}
          {e.values.length > 3 ? " …" : ""} ·{" "}
          {e.before === e.after
            ? pick("kanıt düzeyi değişmedi|evidence level unchanged") + " (" + t(`evidence.${e.after}`) + ")"
            : t(`evidence.${e.before}`) + " → " + t(`evidence.${e.after}`)}
        </>
      );
      break;
    }
    case "progress":
      title = names.topic(e.q);
      detail = t("research.effort", { n: num(e.from / 1000, 3) + " → " + num(e.to / 1000, 3) });
      tone = "muted";
      break;
    case "stalled":
      icon = e.reason === "broken" ? <Wrench size={14} /> : <Hourglass size={14} />;
      tone = e.reason === "broken" ? "danger" : "muted";
      title = names.topic(e.q);
      detail = e.reason === "broken" ? t("research.deviceBroken") : e.reason === "audit" ? t("week.audit") : t("week.idle");
      break;
    case "review":
      icon = <Hourglass size={14} />;
      tone = "warn";
      title = names.topic(e.q);
      detail = t("week.review", { time: t("common.weeks", { n: e.remaining }) });
      break;
    case "status":
      icon = e.status === "published" ? <Check size={15} /> : <AlertTriangle size={14} />;
      tone = e.status === "published" ? "ok" : e.status === "revision" ? "danger" : "info";
      title = names.topic(e.q);
      detail = <ProjectStatus status={e.status} />;
      break;
    case "news": {
      const item = e.item;
      icon = item.kind === "broken" ? <Wrench size={14} /> : <Mail size={14} />;
      tone = e.action ? "danger" : "brown";
      const pending = g.view.lab.history?.pending;
      title = (
        <>
          {kind.news(item.kind)}
          {item.kind === "historic" && pending?.length ? " · " + archive[pending[0]].label : null}
        </>
      );
      detail = (
        <>
          {item.q >= 0 && names.topic(item.q)}
          {item.q >= 0 && e.action && " · "}
          {e.action && pick("karar bekliyor|needs a decision")}
        </>
      );
      break;
    }
    case "paid":
      icon = <Coins size={14} />;
      tone = "ok";
      title = kind.ledger(e.ledger);
      detail = "+" + money(e.amount);
      break;
  }
  const to = e.target ? routeOf(e) : null;
  return (
    <li className="g-week-event">
      <span className="g-week-icon" data-tone={tone} aria-hidden>
        {icon}
      </span>
      <span className="g-week-text">
        <b>{title}</b>
        {detail && <span>{detail}</span>}
      </span>
      {to && e.target && (
        <a href={"#" + to} onClick={(ev) => (ev.preventDefault(), go(to))}>
          {linkLabel(e.target, pick)} →
        </a>
      )}
    </li>
  );
}
