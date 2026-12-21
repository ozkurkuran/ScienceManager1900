import { NextStep } from "./NextStep";
import { ModeChoice } from "./Interface";
import { labName } from "../game/identity";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Pause, StepForward, ChevronsRight, Menu } from "lucide-react";
import { shortcuts } from "./Appearance";
import { burn } from "../../../../packages/engine";
import { demo } from "../../../../packages/content";
import { useI18n, type Lang } from "../i18n";
import { LangSelect } from "./LangSelect";
import type { MessageKey } from "../messages";
import releases from "../releases.json";
import { Link, navigate } from "../router";
import { useGame, useView } from "../game/client";
import { runway } from "../game/selectors";
import { founderFame } from "../game/design";

import { Badge, groupFor } from "./Navigation";
import type { MenuCount } from "../game/notifications";

/** Elapsed game time as years + weeks. */
function useElapsed() {
  const { view } = useView();
  const { t } = useI18n();
  const years = Math.floor(view.t / 52);
  const weeks = view.t % 52;
  return years
    ? t("top.elapsedYears", { years, weeks })
    : t("top.elapsedWeeks", { weeks });
}

export function TopBar({
  decisions,
  onDecisions,
  onToggleNav,
  updates,
  onLang,
}: {
  decisions: number;
  onDecisions: () => void;
  updates: number;
  onToggleNav: () => void;
  onLang: (lang: Lang) => void;
}) {
  const g = useView();
  const { view: v } = g;
  const { t, day, money, weekOfYear } = useI18n();
  const elapsed = useElapsed();
  const weeks = runway(v.lab.cash, burn(v.lab));
  const disabled = g.isBusy || v.over;
  return (
    <header className="topbar">
      <ModeChoice compact/>
      <button
        type="button"
        className="icon-btn nav-toggle"
        aria-label={t("nav.toggle")}
        onClick={onToggleNav}
      >
        <Menu size={20} />
        <Badge count={updates} floating />
      </button>
      <div className="brand">
        <p className="brand-name">
          ScienceManager<span>1900</span>
        </p>
        <p className="brand-sub">
          v{releases[0].version} ·{" "}
          {g.room ? g.room + " · " : ""}
          {labName(v, v.lab.id)}
        </p>
      </div>
      <div className="clock">
        <p className="mono clock-date">{day(v.t)}</p>
        <p className="clock-sub">
          {t("top.week", { n: weekOfYear(v.t) })} · {elapsed}
        </p>
      </div>
      {g.room ? (
        <div className="time-controls">
          <button
            type="button"
            className="tc"
            onClick={() => g.send({ type: "init" })}
          >
            {t("room.refresh")}
          </button>
          {g.isReady ? (
            <span className="tc tc-static">{t("room.waiting")}</span>
          ) : (
            <button
              type="button"
              className="tc tc-end"
              disabled={disabled}
              onClick={() => g.send({ type: "ready" })}
            >
              {t("room.ready")}
            </button>
          )}
        </div>
      ) : (
        <div className="time-controls" role="group" aria-label={t("top.time")}>
          <button
            type="button"
            className="tc"
            aria-pressed={g.speed === 0}
            aria-keyshortcuts="Space"
            onClick={() => g.setSpeed(0)}
          >
            {t("top.pause")}
          </button>
          {[1, 4, 16].map((n) => (
            <button
              type="button"
              key={n}
              className="tc"
              aria-pressed={g.speed === n}
              aria-label={t("top.speed", { n })}
              disabled={v.over}
              onClick={() => g.setSpeed(n)}
            >
              ×{n}
            </button>
          ))}
          <button
            type="button"
            className="tc"
            title={t("top.nextEventHint")}
            disabled={disabled}
            onClick={g.nextEvent}
          >
            {t("top.nextEvent")}
          </button>
          <button
            type="button"
            className="tc tc-end"
            aria-keyshortcuts="Enter"
            disabled={disabled}
            onClick={g.endWeek}
          >
            {t("top.endWeek")}
          </button>
          <NextStep className="tc tc-next" />
        </div>
      )}
      <dl className="top-stats">
        <div>
          <dt>{t("stat.cash")}</dt>
          <dd className="mono">{money(v.lab.cash)}</dd>
        </div>
        <div>
          <dt>{t("stat.runway")}</dt>
          <dd className="mono">
            {weeks === null ? "—" : t("common.approxWeeks", { n: weeks })}
          </dd>
        </div>
        <Reputation />
      </dl>
      <LangSelect onChange={onLang} />
      <button
        type="button"
        className={"decisions-btn" + (decisions ? " has nav-pulse" : "")}
        onClick={onDecisions}
        disabled={!decisions}
      >
        {t("top.decisions", { n: decisions })}
      </button>
    </header>
  );
}

/** Institute reputation, with the founder's own beside it when tracked. */
function Reputation() {
  const { view: v } = useView();
  const { t } = useI18n();
  const fame = founderFame(v);
  return (
    <div>
      <dt>{t(fame === undefined ? "stat.reputation" : "stat.reputationPair")}</dt>
      <dd
        className="mono"
        title={
          fame === undefined
            ? undefined
            : t("stat.reputation") + " " + v.lab.rep + " · " +
              t("stat.reputationYou", { n: fame })
        }
      >
        {v.lab.rep}
        {fame !== undefined && (
          <small className="rep-you"> · {t("stat.reputationYou", { n: fame })}</small>
        )}
      </dd>
    </div>
  );
}

export function MobileHeader({
  onLang,
  landscape,
}: {
  onLang: (lang: Lang) => void;
  landscape: boolean;
}) {
  const { view: v, room } = useView();
  const { t, day, money, weekOfYear } = useI18n();
  const weeks = runway(v.lab.cash, burn(v.lab));
  const {
    preferences: { mobile },
    pick,
    dayShort,
  } = useI18n();
  const [scrolled, shrink] = useState(false);
  const [expanded, expand] = useState(false);
  useEffect(() => {
    const check = () => {
      if (window.scrollY > 160) shrink(true);
      else if (window.scrollY < 24) shrink(false);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  if (landscape)
    return (
      <header className="wide-status">
        <ModeChoice compact/>
        <Link to="/" className="wide-date">
          <strong className="m-date">{day(v.t)}</strong>
          <span>
            v{releases[0].version} ·{" "}
            {room || labName(v, v.lab.id)} ·{" "}
            {t("top.week", { n: weekOfYear(v.t) })}
          </span>
        </Link>
        <Link to="/finance">
          <span>{t("stat.cash")}</span>
          <strong>{money(v.lab.cash)}</strong>
        </Link>
        <Link to="/finance/funds">
          <span>{t("stat.runway")}</span>
          <strong>
            {weeks === null ? "—" : t("common.weeksShort", { n: weeks })}
          </strong>
        </Link>
        <Link to="/network">
          <span>{t("stat.reputation")}</span>
          <strong>
            ★ {v.lab.rep}
            {founderFame(v) !== undefined && " / " + founderFame(v)}
          </strong>
        </Link>
        <Link to="/staff">
          <span>{t("nav.staff")}</span>
          <strong>{v.lab.staff.length}</strong>
        </Link>
        <Link to="/publications">
          <span>{t("tab.research")}</span>
          <strong>
            {v.papers.filter((p) => p.a === v.lab.id).length}{" "}
            {pick("yayın|papers")}
          </strong>
        </Link>
        <LangSelect onChange={onLang} />
      </header>
    );
  const collapsed = mobile.collapse && scrolled && !expanded;
  const slim = collapsed || (mobile.slim && !expanded);
  return (
    <header
      className={
        "m-header" + (slim ? " slim" : "") + (collapsed ? " collapsed" : "")
      }
    >
      {slim && <ModeChoice compact/>}
      {slim && (
        <button
          type="button"
          className="header-strip"
          aria-expanded={false}
          onClick={() => expand(true)}
        >
          <span className="mono m-date">
            {collapsed ? dayShort(v.t) : day(v.t)}
          </span>
          {!collapsed && (
            <span>
              {room || labName(v, v.lab.id)} ·{" "}
              {t("top.week", { n: weekOfYear(v.t) })}
            </span>
          )}
          <b>{money(v.lab.cash)}</b>
          <span>
            ★ {v.lab.rep}
            {founderFame(v) !== undefined && " / " + founderFame(v)}
          </span>
          {!collapsed && (
            <span>
              {t("stat.runway")} ·{" "}
              {weeks === null ? "—" : t("common.weeksShort", { n: weeks })}
            </span>
          )}
          {!collapsed && (
            <span>
              {t("nav.staff")} · {v.lab.staff.length}
            </span>
          )}
          <small>v{releases[0].version}</small>
          <span aria-hidden>⌄</span>
        </button>
      )}
      <div hidden={slim}>
        <div className="m-header-row">
          <div>
            <p className="mono m-date">{day(v.t)}</p>
            <p className="m-sub">
              v{releases[0].version} ·{" "}
              {t("top.week", { n: weekOfYear(v.t) })} ·{" "}
              {room ? room + " · " : ""}
              {labName(v, v.lab.id)}
            </p>
          </div>
          <ModeChoice compact/>
          <div className="m-brand-row">
            <LangSelect onChange={onLang} />
            <p className="m-brand">
              SM<span>1900</span>
            </p>
          </div>
        </div>
        <dl className="m-stats">
          <div>
            <dt>{t("stat.cash")}</dt>
            <dd className="mono">{money(v.lab.cash)}</dd>
          </div>
          <div>
            <dt>{t("stat.runway")}</dt>
            <dd className="mono">
              {weeks === null ? "—" : t("common.approxWeeks", { n: weeks })}
            </dd>
          </div>
          <Reputation />
        </dl>
        {expanded && (
          <button
            className="collapse-header"
            type="button"
            onClick={() => expand(false)}
          >
            {pick("Paneli küçült|Collapse header")} ⌃
          </button>
        )}
      </div>
    </header>
  );
}

export function MobileTabBar({
  route,
  count,
}: {
  route: string;
  count: MenuCount;
}) {
  const {
    t,
    pick: x,
    preferences: { mobile: m },
  } = useI18n();
  const pins = m.pins.slice(0, m.tabs - 1);
  const active =
    pins.find(
      (path) =>
        route === path || (path !== "/" && route.startsWith(path + "/")),
    ) ??
    (route.startsWith("/devices/") && pins.includes("/labs")
      ? "/labs"
      : "/more");
  const menu = x("Menü|Menu");
  return (
    <nav
      className={"tabbar" + (m.labels ? "" : " icons-only")}
      aria-label={t("nav.main")}
      style={{ gridTemplateColumns: "repeat(" + m.tabs + ", minmax(0,1fr))" }}
    >
      {[...pins, "/more" as const].map((to) => {
        const [title, short, Icon] =
          to === "/more"
            ? ([menu, menu, Menu] as const)
            : ([
                t(shortcuts[to][0]),
                x(shortcuts[to][1]),
                shortcuts[to][2],
              ] as const);
        const total = to === "/more" ? count(undefined, pins) : count([to]);
        return (
          <Link
            key={to}
            to={to}
            current={active === to}
            className="tab"
            data-group={groupFor(to)}
            aria-label={
              title +
              (total ? " · " + t(to === "/inbox" ? "inbox.unreadCount" : "nav.updates", { n: total }) : "")
            }
          >
            <span className="tab-icon">
              <Icon size={21} aria-hidden />
              <Badge count={total} floating />
            </span>
            {m.labels && <span className="tab-text">{short}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
export function MobileWeekBar() {
  const g = useView();
  const { t } = useI18n();
  const disabled = g.isBusy || g.view.over;
  const {
    preferences: { mobile },
  } = useI18n();
  if (g.room)
    return (
      <div className="m-weekbar">
        {g.isReady ? (
          <span className="btn btn-block">{t("room.waiting")}</span>
        ) : (
          <button
            type="button"
            className="btn btn-end btn-block"
            disabled={disabled}
            onClick={() => g.send({ type: "ready" })}
          >
            {t("room.ready")}
          </button>
        )}
        <button
          type="button"
          className="btn btn-square"
          aria-label={t("room.refresh")}
          onClick={() => g.send({ type: "init" })}
        >
          ↻
        </button>
      </div>
    );
  if (mobile.clock)
    return (
      <div
        className="m-weekbar mini-clock"
        role="group"
        aria-label={t("top.time")}
      >
        <button
          type="button"
          aria-label={t("top.pause")}
          aria-pressed={!g.speed}
          onClick={() => g.setSpeed(0)}
        >
          <Pause size={17} />
        </button>
        {[1].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={t("top.speed", { n })}
            aria-pressed={g.speed === n}
            disabled={g.view.over}
            onClick={() => g.setSpeed(n)}
          >
            ×{n}
          </button>
        ))}
        <button
          type="button"
          aria-label={t("top.nextEvent")}
          disabled={disabled}
          onClick={g.nextEvent}
        >
          <ChevronsRight size={20} />
        </button>
        <button
          type="button"
          className="single-week"
          aria-label={t("top.endWeek")}
          disabled={disabled}
          onClick={g.endWeek}
        >
          <StepForward size={17} />
          {t("common.weeksShort", { n: 1 })}
        </button>
      </div>
    );
  return (
    <div className="m-weekbar">
      <button
        type="button"
        className="btn btn-end btn-block"
        disabled={disabled}
        onClick={g.endWeek}
      >
        {t("top.endWeek")}
      </button>
      <button
        type="button"
        className="btn btn-square"
        aria-label={t("top.nextEvent")}
        title={t("top.nextEventHint")}
        disabled={disabled}
        onClick={g.nextEvent}
      >
        <ChevronsRight size={22} aria-hidden />
      </button>
      <NextStep className="btn btn-block m-next" />
    </div>
  );
}

export function SystemStatusBanner() {
  const g = useGame();
  const { t, pick } = useI18n();
  if (g.isBlocked)
    return (
      <p className="banner banner-danger" role="alert">
        {t("status.incompatible")} <Link to="/system">{t("nav.saves")} →</Link>
      </p>
    );
  if (g.hasError)
    return (
      <p className="banner banner-danger" role="alert">
        {t("status.error")}
        <button type="button" className="link-btn" onClick={g.clearError}>
          {t("common.close")}
        </button>
      </p>
    );
  if (g.adapted > 0)
    return (
      <p className="banner banner-warning" role="status" data-testid="save-adapted">
        {pick(
          `Kayıt yeni kurallara uyarlandı: artık geçersiz olan ${g.adapted} eski komut atlandı. Oyununuz kaldığı yerden sürüyor.|The save was adapted to newer rules: ${g.adapted} old command(s) that are no longer valid were skipped. Your game continues where it left off.`,
        )}{" "}
        <button type="button" className="link-btn" onClick={g.clearAdapted}>
          {t("common.close")}
        </button>
      </p>
    );
  if (g.lowStorage)
    return (
      <p className="banner banner-warning" role="status">
        {pick(
          "Tarayıcı depolama alanı dolmak üzere; kayıtlar başarısız olabilir. Eski kayıt yuvalarını silin veya kaydı dışa aktarın.|Browser storage is almost full; saves may fail. Delete old save slots or export the game.",
        )}{" "}
        <Link to="/system">{t("nav.saves")} →</Link>
      </p>
    );
  return null;
}

export function StatusPill() {
  const g = useGame();
  const { t } = useI18n();
  const key: Record<typeof g.status, MessageKey> = {
    loading: "status.loading",
    ready: "status.ready",
    simulating: "status.simulating",
    saved: "status.saved",
    error: "status.errorShort",
    incompatible: "status.incompatibleShort",
    offline: "status.offline",
  };
  return (
    <p
      className={"status-pill status-" + g.status}
      role="status"
      aria-live="polite"
    >
      {t(key[g.status])}
    </p>
  );
}

export function MobileBack({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <button type="button" className="m-back" onClick={() => navigate(to)}>
      ← {children}
    </button>
  );
}
