import type { MessageKey } from "../messages";
import { useI18n } from "../i18n";
import releases from "../releases.json";
import { menuIcon } from "./menuIcons";
import { Link } from "../router";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "./ui";
import { useStages } from "../game/stages";
import { StageHint } from "./StageNotice";
import { MARK_ALL_THRESHOLD, type MenuCount } from "../game/notifications";

type NavItem = { to: string; key: MessageKey };
export const groups: [MessageKey, NavItem[]][] = [
  [
    "nav.general",
    [
      { to: "/", key: "nav.overview" },
      { to: "/inbox", key: "nav.inbox" },
      { to: "/goals", key: "nav.goals" },
    ],
  ],
  [
    "nav.research",
    [
      {
        to: "/research/proposals",
        key: "nav.proposals",
      },
      { to: "/research/new", key: "nav.newResearch" },
      { to: "/research", key: "nav.researchCenter" },
    ],
  ],
  [
    "nav.institute",
    [
      { to: "/labs", key: "nav.labs" },
      { to: "/campus", key: "nav.campus" },
      { to: "/scientists", key: "nav.scientists" },
      { to: "/devices/market", key: "nav.market" },
      { to: "/devices/workshop", key: "nav.workshop" },
      { to: "/staff", key: "nav.staff" },
      { to: "/finance", key: "nav.finance" },
      { to: "/finance/funds", key: "nav.funds" },
    ],
  ],
  [
    "nav.world",
    [
      { to: "/publications", key: "nav.publications" },
      { to: "/literature", key: "nav.literature" },
      { to: "/knowledge", key: "nav.knowledge" },
      { to: "/rivals", key: "nav.rivals" },
      { to: "/congress", key: "nav.congress" },
      { to: "/network", key: "nav.network" },
      { to: "/honors", key: "nav.honors" },
    ],
  ],
  [
    "nav.career",
    [
      { to: "/career", key: "nav.careerPage" },
      { to: "/reports", key: "nav.annualReport" },
    ],
  ],
  [
    "nav.system",
    [
      { to: "/start", key: "nav.start" },
      { to: "/system", key: "nav.saves" },
      { to: "/new", key: "system.newCareer" },
      { to: "/system/settings", key: "nav.settings" },
      { to: "/system/help", key: "nav.help" },
      { to: "/system/manual", key: "nav.manual" },
      {
        to: "/changelog",
        key: "nav.changelog",
      },
    ],
  ],
];

export const groupFor = (to: string) =>
  groups.find(([, items]) => items.some((item) => item.to === to))?.[0] ??
  "nav.system";

/** Counts stop at "9+". */
export const badgeText = (n: number) => (n > 9 ? "9+" : String(n));

type Marks = { count: number; fresh?: boolean };

/** What a badge means, for screen readers. */
export function BadgeNote({ count, fresh }: Marks) {
  const { t } = useI18n();
  if (!count && !fresh) return null;
  return <span className="sr-only"> · {count ? t("nav.waiting", { n: count }) : t("nav.fresh")}</span>;
}

/** Decisions waiting for the player; otherwise a quiet dot when something is new. */
export function Badge({
  count,
  fresh = false,
  floating = false,
  silent = false,
}: Marks & {
  floating?: boolean;
  /** The meaning is told elsewhere, by {@link BadgeNote} or an aria-label. */
  silent?: boolean;
}) {
  const { t } = useI18n();
  if (!count && !fresh) return null;
  return (
    <>
      {count ? (
        <span
          className={(floating ? "badge" : "nav-count") + " nav-pulse"}
          title={t("nav.waiting", { n: count })}
          aria-hidden
        >
          {badgeText(count)}
        </span>
      ) : (
        <span className={"nav-dot" + (floating ? " nav-dot-floating" : "")} aria-hidden />
      )}
      {!silent && <BadgeNote count={count} fresh={fresh} />}
    </>
  );
}

/** Offered only when unseen news piles up (more than {@link MARK_ALL_THRESHOLD}). */
export function MarkAllRead({
  count,
  className = "btn",
}: {
  count: MenuCount;
  className?: string;
}) {
  const { t } = useI18n();
  const n = count.unseen();
  if (n <= MARK_ALL_THRESHOLD) return null;
  return (
    <button type="button" className={className + " mark-all-read"} onClick={count.markAll}>
      {t("nav.markAll", { n })}
    </button>
  );
}

function MenuLink({
  item,
  count,
  mobile,
  current,
}: {
  item: NavItem;
  count: MenuCount;
  mobile?: boolean;
  current?: boolean;
}) {
  const { t } = useI18n();
  const { to, key } = item;
  const Icon = menuIcon(to);
  return (
    <Link to={to} current={current} className={mobile ? "m-row" : "nav-item"}>
      <Icon size={mobile ? 19 : 17} className="menu-symbol" aria-hidden />
      <span>
        {t(key)}
        {to === "/changelog" && " · v" + releases[0].version}
      </span>
      <Badge count={count([to])} fresh={count.fresh([to])} />
      {mobile && <ChevronRight size={16} aria-hidden />}
    </Link>
  );
}

export function SideNav({
  route,
  open,
  count,
}: {
  route: string;
  open: boolean;
  count: MenuCount;
}) {
  const { t } = useI18n();
  const { shows } = useStages();
  return (
    <nav
      className={"sidenav" + (open ? " open" : "")}
      aria-label={t("nav.main")}
    >
      {groups.map(([group, all]) => [group, all.filter((item) => shows(item.to) || route === item.to)] as const).map(([group, items]) => (
        <div key={group} className="nav-group" data-group={group}>
          <p className="nav-label">{t(group)}</p>
          <ul>
            {items.map((item) => (
              <li key={item.to}>
                <MenuLink
                  item={item}
                  count={count}
                  current={
                    route === item.to ||
                    (item.to === "/research" && /^\/research\/\d+$/.test(route))
                  }
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
      <MarkAllRead count={count} />
      <StageHint />
    </nav>
  );
}

export function MoreHub({
  grouped,
  count,
}: {
  grouped: boolean;
  count: MenuCount;
}) {
  const { t } = useI18n();
  const [section, select] = useState(0);
  const { shows } = useStages();
  const rows = (index: number) => {
    const [group, items] = groups[index];
    return (
      <ul
        key={group}
        data-group={group}
        className="m-list menu-list"
        aria-label={t(group)}
      >
        {items.filter((item) => shows(item.to)).map((item) => (
          <li key={item.to}>
            <MenuLink mobile item={item} count={count} />
          </li>
        ))}
      </ul>
    );
  };
  if (grouped)
    return (
      <div className="wide-menu">
        <nav aria-label={t("more.title")}>
          {groups.map(([name, items], index) => (
            <button
              key={name}
              data-group={name}
              type="button"
              aria-pressed={section === index}
              onClick={() => select(index)}
            >
              {t(name)} <Badge count={count(items.map((item) => item.to))} fresh={count.fresh(items.map((item) => item.to))} />
            </button>
          ))}
        </nav>
        {rows(section)}
        <StageHint />
      </div>
    );
  return (
    <>
      <PageHeader
        label={t("tab.institute")}
        title={t("more.title")}
        actions={<MarkAllRead count={count} />}
      />
      {groups.map(([name], index) => (
        <section key={name} data-group={name}>
          <h2 className="nav-label">{t(name)}</h2>
          {rows(index)}
        </section>
      ))}
      <StageHint />
    </>
  );
}
