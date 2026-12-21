import { splitRoute } from "../../routeQuery";
import { NextStep } from "../../components/NextStep";
import { LangSelect } from "../../components/LangSelect";
import { useState, useEffect, useRef } from "react";
import { Pause, ChevronsRight, StepForward, Menu, X, Globe, Landmark } from "lucide-react";
import { type Lang, useI18n } from "../../i18n";
import { ModeChoice } from "../../components/Interface";
import { useView } from "../../game/client";
import { groups, MarkAllRead } from "../../components/Navigation";
import { menuIcon } from "../../components/menuIcons";
import { Link, useRoute } from "../../router";
import type { MenuCount } from "../../game/notifications";
import { boardFor, boards } from "./routes";
import { burn } from "../../../../../packages/engine";
import { runway } from "../../game/selectors";
import { runwayTone } from "../../game/runwayTone";
import releases from "../../releases.json";
import { WeekSummaryButton } from "./WeekSummary";
/** Counters name only what needs action and stop at "9+" (design rule 6). */
export const badge = (n: number) => (n > 9 ? "9+" : String(n));
export function GraphicHeader({
  open,
  total,
  lang,
}: {
  open: () => void;
  total: number;
  lang: (value: Lang) => void;
}) {
  const { dayShort, year, t, pick, money } = useI18n();
  const g = useView(),
    v = g.view;
  const disabled = g.isBusy || v.over,
    weeks = runway(v.lab.cash, burn(v.lab));
  const elapsed = t("top.elapsedWeeks", { weeks: v.t });
  const route = useRoute();
  const play = !["/future", "/new", "/start"].includes(route);
  return (
    <header className="g-top">
      <Link to="/start" className="g-logo">
        ScienceManager <b>1900</b>
      </Link>
      <div className="g-calendar">
        <span
          className="g-date"
          tabIndex={0}
          title={elapsed}
          aria-label={dayShort(v.t) + " " + year(v.t) + " · " + elapsed}
        >
          {dayShort(v.t)} {year(v.t)}
          <small>{elapsed}</small>
        </span>
        {play && (
          <span className="g-mrunway mono" data-tone={runwayTone(weeks)}>
            ≈ {weeks ?? "—"} {pick("hf|wk")}
          </span>
        )}
        <Link
          to="/changelog"
          className="g-version"
          aria-label={t("nav.changelog") + " · v" + releases[0].version}
        >
          v{releases[0].version}
        </Link>
      </div>
      {play && (
        <>
          {!g.room ? (
            <div className="g-clock" role="group" aria-label={t("top.time")}>
              <button
                title={t("top.pause")}
                aria-label={t("top.pause")}
                onClick={() => g.setSpeed(0)}
                aria-pressed={!g.speed}
              >
                <Pause size={16} />
              </button>
              {SPEEDS.map((n) => (
                <button
                  key={n}
                  className="g-speed"
                  aria-pressed={g.speed === n}
                  aria-label={pick("Hız|Speed") + " ×" + n}
                  disabled={v.over}
                  onClick={() => g.setSpeed(n)}
                >
                  ×{n}
                </button>
              ))}
              <button
                title={t("top.nextEventHint")}
                aria-label={t("top.nextEvent")}
                disabled={disabled}
                onClick={g.nextEvent}
              >
                <ChevronsRight size={17} />
              </button>
              <button
                className="g-end"
                aria-label={t("top.endWeek")}
                aria-busy={g.isBusy}
                disabled={disabled}
                onClick={g.endWeek}
              >
                <StepForward size={16} />
                <span>{t("top.endWeek")}</span>
              </button>
              <NextStep className="g-next" compact />
            </div>
          ) : (
            <>
              <button onClick={() => g.send({ type: "init" })}>
                {t("room.refresh")}
              </button>
              <button
                disabled={disabled || g.isReady}
                onClick={() => g.send({ type: "ready" })}
              >
                {t(g.isReady ? "room.waiting" : "room.ready")}
              </button>
            </>
          )}
          <Link className="g-cash" to="/finance">
            <span className="g-stat">
              {t("stat.cash")} <b className="mono">{money(v.lab.cash)}</b>
            </span>
            <span className="g-stat g-runway-top mono" data-tone={runwayTone(weeks)}>
              {weeks === null ? "—" : "≈ " + weeks + " " + pick("hf|wk")}
            </span>
            <span className="g-stat">
              {t("stat.reputation")} <b className="mono">{v.lab.rep}</b>
            </span>
          </Link>
          <button
            className="g-decisions"
            disabled={!total}
            onClick={open}
            aria-label={t("top.decisions", { n: total })}
          >
            <span>{pick("Kararlar|Decisions")} </span>
            <b className="mono">{badge(total)}</b>
          </button>
          <WeekSummaryButton key={g.sessionRevision} />
        </>
      )}
      <span className="g-lang">
        <LangSelect onChange={lang} />
      </span>
      <ModeChoice compact />
    </header>
  );
}
const SPEEDS = [1, 4, 16] as const;
const items = groups.flatMap(([group, links]) =>
  links.map((link) => ({ ...link, group })),
);
/** Desk slots of the graphical dock. A slot with `menu` opens its own drawer. */
type Slot = {
  id: string;
  to: string;
  label: string;
  /** Shorter name for the phone tab bar. */
  short?: string;
  group: (typeof groups)[number][0];
  menu?: string[];
  wide?: boolean;
};
const INSTITUTE = ["/staff", "/scientists", "/campus", "/labs", "/devices/market", "/devices/workshop"];
const WORLD = ["/publications", "/literature", "/knowledge", "/rivals", "/congress", "/network", "/honors"];
const SYSTEM = groups.find(([group]) => group === "nav.system")![1].map((item) => item.to);
/** Pages a plain dock slot leads to: its board's tabs, minus the budget tab (opened from finance) and world pages (listed once). */
const slotPaths = (s: Slot): string[] => {
  const board = boardFor(s.to);
  return board === "Panel" ? [s.to] : boards[board].filter((to) => to !== "/finance/budget" && !WORLD.includes(to));
};
/** Label with a shorter variant for the phone tab bar; only the visible one is announced. */
function SlotLabel({ s }: { s: Slot }) {
  if (!s.short) return <span>{s.label}</span>;
  return (
    <>
      <span className="g-l-long">{s.label}</span>
      <span className="g-l-short">{s.short}</span>
    </>
  );
}
/**
 * Top-bar items that the phone bar has no room for: cash, reputation, the
 * decision queue and the language. Shown only in the phone menu drawer.
 */
function PhoneStatus({ decisions, openDecisions, lang }: ShellExtras) {
  const { t, pick, money } = useI18n();
  const { view: v } = useView();
  return (
    <div className="g-index-status g-narrow-only" aria-label={pick("Kurum durumu|Institute status")} role="group">
      <span className="g-index-cash">
        {t("stat.cash")} <b className="mono">{money(v.lab.cash)}</b> · {t("stat.reputation")}{" "}
        <b className="mono">{v.lab.rep}</b>
      </span>
      <button type="button" disabled={!decisions} onClick={openDecisions} aria-label={t("top.decisions", { n: decisions })}>
        {pick("Kararlar|Decisions")} <b className="mono">{badge(decisions)}</b>
      </button>
      <span className="g-index-lang">
        <LangSelect onChange={lang} />
      </span>
    </div>
  );
}
type ShellExtras = { decisions: number; openDecisions: () => void; lang: (value: Lang) => void };
export function DeskBar({ count, ...extras }: { count: MenuCount } & Partial<ShellExtras>) {
  const { t, pick } = useI18n();
  const route = useRoute();
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => setOpen(null), [route]);
  useEffect(() => {
    if (!open) return;
    const links = bar.current?.querySelectorAll<HTMLElement>(`[data-drawer="${open}"] a`) ?? [];
    [...links].find((a) => a.offsetParent !== null)?.focus();
    const close = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  const slots: Slot[] = [
    { id: "lab", to: "/", label: pick("Laboratuvar|Laboratory"), short: pick("Lab|Lab"), group: "nav.general" },
    {
      id: "inbox",
      to: "/inbox",
      label: pick("Masa · Haberler|Desk · News"),
      short: pick("Masa|Desk"),
      group: "nav.general",
    },
    { id: "research", to: "/research", label: t("nav.research"), group: "nav.research" },
    { id: "institute", to: "/staff", label: t("nav.institute"), group: "nav.institute", menu: INSTITUTE },
    { id: "money", to: "/finance", label: pick("Para|Money"), group: "nav.institute", wide: true },
    { id: "world", to: "/publications", label: t("nav.world"), group: "nav.world", menu: WORLD, wide: true },
    { id: "career", to: "/career", label: t("nav.career"), group: "nav.career", wide: true },
  ];
  const board = boardFor(route);
  const label = (to: string) => {
    const item = items.find((x) => x.to === to);
    return item ? t(item.key) : to;
  };
  function link(to: string, text: string, group: Slot["group"], current: boolean, className = "g-desk-link") {
    const Icon = menuIcon(to),
      n = count([to]);
    return (
      <Link key={to} to={to} className={className} data-group={group} current={current}>
        <Icon size={20} aria-hidden />
        <span>{text}</span>
        {n > 0 && <b>{badge(n)}</b>}
      </Link>
    );
  }
  // Exactly one dock slot is current. A plain slot owns its own board (Kariyer owns
  // /honors), the lab slot only owns "/", and a menu slot owns the pages it lists.
  const here = splitRoute(route).path;
  const owner =
    (board === "Proje" ? "research" : undefined) ??
    slots.find((o) => !o.menu && boardFor(o.to) === board && (board !== "Main" || here === "/"))?.id ??
    slots.find((o) => o.menu?.includes(here))?.id ??
    slots.find((o) => o.menu?.some((to) => boardFor(to) === board))?.id;
  function slot(s: Slot) {
    const inside = s.id === owner;
    if (!s.menu) {
      const paths = s.id === "research" ? [...boards.Arastirma] : s.id === "money" ? [...boards.Finans] : [s.to];
      const n = count(paths);
      const Icon = s.id === "lab" ? menuIcon("/labs") : menuIcon(s.to);
      return (
        <Link
          key={s.id}
          to={s.to}
          className={"g-desk-link" + (s.wide ? " g-wide" : "")}
          data-group={s.group}
          current={inside}
        >
          <Icon size={20} aria-hidden />
          <SlotLabel s={s} />
          {n > 0 && <b>{badge(n)}</b>}
        </Link>
      );
    }
    const n = count(s.menu);
    const Icon = s.id === "world" ? Globe : Landmark;
    const shown = open === s.id;
    return (
      <div key={s.id} className={"g-desk-slot" + (s.wide ? " g-wide" : "")} data-group={s.group} data-slot={s.id}>
        <button
          className="g-desk-link"
          aria-expanded={shown}
          aria-controls={shown ? "graphic-drawer-" + s.id : undefined}
          data-current={inside || undefined}
          onClick={() => setOpen(shown ? null : s.id)}
        >
          <Icon size={20} aria-hidden />
          <span>{s.label}</span>
          {n > 0 && <b>{badge(n)}</b>}
        </button>
        {shown && (
          <div className="g-drawer" id={"graphic-drawer-" + s.id} data-drawer={s.id}>
            {s.menu.map((to) => link(to, label(to), s.group, to === route))}
          </div>
        )}
      </div>
    );
  }
  return (
    <nav
      ref={bar}
      className="g-desk"
      aria-label={pick("Çalışma masası|Desk")}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          const was = open;
          setOpen(null);
          bar.current
            ?.querySelector<HTMLElement>(was === "all" ? ".g-desk-menu" : `[data-slot="${was}"] > button`)
            ?.focus();
        }
      }}
    >
      {open === "all" && (
        <div
          id="graphic-menu"
          data-drawer="all"
          className="g-index"
          onClick={(e) => {
            if ((e.target as Element).closest("a")) setOpen(null);
          }}
        >
          {/* Only what the dock itself does not show: slots hidden on narrow screens, then system pages. */}
          {[
            ...slots.filter((s) => s.wide).map((s) => ({ ...s, narrow: true, paths: s.menu ?? slotPaths(s) })),
            { id: "system", label: t("nav.system"), group: "nav.system" as const, narrow: false, paths: SYSTEM },
          ].map((s) => (
            <section
              key={s.id}
              className={"g-index-group" + (s.narrow ? " g-narrow-only" : "")}
              data-group={s.group}
              aria-labelledby={`graphic-${s.id}`}
            >
              <h2 id={`graphic-${s.id}`}>{s.label}</h2>
              <div className="g-index-links">
                {s.paths.map((to) => link(to, label(to), s.group, to === route))}
              </div>
            </section>
          ))}
          <MarkAllRead count={count} className="btn g-index-markall" />
          {extras.openDecisions && extras.lang && (
            <PhoneStatus
              decisions={extras.decisions ?? 0}
              openDecisions={() => {
                setOpen(null);
                extras.openDecisions!();
              }}
              lang={extras.lang}
            />
          )}
        </div>
      )}
      {slots.map(slot)}
      <button
        className="g-desk-menu"
        aria-expanded={open === "all"}
        aria-controls={open === "all" ? "graphic-menu" : undefined}
        onClick={() => setOpen(open === "all" ? null : "all")}
      >
        {open === "all" ? <X /> : <Menu />}
        <span>{pick("Menü|Menu")}</span>
      </button>
    </nav>
  );
}
