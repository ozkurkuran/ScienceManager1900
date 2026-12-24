import "./desk.css";
import "./v4/theme.css";
import "./v4/ux.css";
import { Collection } from "./Collection";
import { type ReactNode } from "react";
import { useI18n } from "../../i18n";
import { boardFor, boards, DEVICE_SECTIONS, isDeviceSection } from "./routes";
import { Link } from "../../router";
import { groups } from "../../components/Navigation";
import { menuIcon } from "../../components/menuIcons";
import { ResearchBoard } from "./ResearchBoard";
import { useView } from "../../game/client";
import { useStages } from "../../game/stages";
import { useMedia, MOBILE_QUERY } from "../../settings";
import { yearAt } from "../../../../../packages/engine";
import { v4BackdropForBoard, v4IsLightBackdrop } from "./v4/assets";
import type { MenuCount } from "../../game/notifications";
import { badge } from "./index";
const all = groups.flatMap(([, links]) => links);
/** Dock group of each board, for the breadcrumb on the right of the tab row. */
const GROUP: Partial<Record<string, "lab" | "desk" | "research" | "institute" | "money" | "world" | "career" | "menu">> = {
  Main: "lab",
  GelenKutusu: "desk",
  Arastirma: "research",
  Proje: "research",
  Personel: "institute",
  Bina: "institute",
  CihazPazari: "institute",
  Atolye: "institute",
  Finans: "money",
  Yayinlar: "world",
  Dunya: "world",
  Kariyer: "career",
  Ayarlar: "menu",
};
/** Boards drawn without the sub-tab row: the start menu and the end-of-career screen. */
const NO_ROW = ["AnaMenu", "Gelecek"];
/** Screens drawn as a full desk (no side rail) in the graphical interface. */
const DESKS: Record<string, string> = {
  "/inbox": "inbox",
  "/research": "research",
  "/staff": "staff",
  "/staff/hiring": "staff",
  "/finance": "finance",
  "/finance/budget": "finance",
  "/research/new": "new-research",
  "/literature": "literature",
};
/** Long record pages; when stacked, their rail would fill the first screen. */
const RAIL_LAST = ["/career", "/honors", "/knowledge", "/publications", "/finance/funds"];
const deskFor = (route: string) =>
  DESKS[route] ?? (/^\/research\/new\/\d+$/.test(route) ? "new-research" : undefined);
export function Workspace({
  route,
  graphic,
  count,
  children,
}: {
  route: string;
  graphic: boolean;
  /** Unread updates per page; each sub-tab shows its own counter. */
  count?: MenuCount;
  children: ReactNode;
}) {
  const { pick, t } = useI18n();
  const { view: v } = useView();
  const isMobile = useMedia(MOBILE_QUERY);
  const stacked = useMedia("(max-width: 900px)");
  const { shows } = useStages();
  const board = boardFor(route);
  const panel = graphic && board === "Panel";
  const sections = isDeviceSection(route);
  const backdrop = graphic && !panel ? v4BackdropForBoard(board, yearAt(v.t), isMobile) : null;
  const backdropTone = v4IsLightBackdrop(board) ? "light" : "dark";
  const paths: readonly string[] = sections
    ? DEVICE_SECTIONS.map(([to]) => to)
    : board === "Panel"
      ? []
      : boards[board === "Proje" ? "Arastirma" : board];
  const research = graphic && ["Arastirma", "Personel"].includes(board);
  const desk = graphic ? deskFor(route) : undefined;
  const tabLabel = (path: string) => {
    const section = DEVICE_SECTIONS.find(([to]) => to === path);
    return section ? pick(section[1]) : pageLabel(path);
  };
  const pageLabel = (path: string) => {
    const item = all.find((x) => x.to === path);
    return item
      ? t(item.key)
      : path === "/council"
        ? pick("Araştırma kurulu|Research council")
        : path === "/staff/hiring"
          ? t("staff.hiring")
          : t("nav.finance");
  };
  const group = sections ? "institute" : GROUP[board];
  const groupLabel =
    group === "research"
      ? pageLabel("/research")
      : {
          lab: pick("Laboratuvar|Laboratory"),
          desk: pick("Masa · Haberler|Desk · News"),
          institute: t("nav.institute"),
          money: pick("Para|Money"),
          world: t("nav.world"),
          career: t("nav.career"),
          menu: pick("Menü|Menu"),
          none: "",
        }[group ?? "none"];
  const project = /^\/research\/(\d+)$/.exec(route);
  const here = project ? "R-" + String(+project[1] + 1).padStart(2, "0") : pageLabel(route);
  const crumb = groupLabel && groupLabel !== here ? [groupLabel, here] : [here];
  // Every in-game page shows the row, single-page sections too (their one tab and
  // the breadcrumb). The lab scene and the staff desk draw their own top edge.
  const row = graphic && !panel && desk !== "staff" && route !== "/" && !NO_ROW.includes(board);
  const spread =
    graphic &&
    !desk &&
    !["Main", "Bina", "AnaMenu", "GelenKutusu", "Panel", "Proje", "CihazPazari"].includes(board);
  // Where rail and page stack, these pages open with their own content; the shelf of shortcuts follows it.
  const railLast = stacked && RAIL_LAST.includes(route);
  const rail = spread && board !== "Panel" && (
    <aside className="g-rail">
      {research ? <ResearchBoard key={board} board={board} /> : <Collection key={board} board={board} />}
    </aside>
  );
  return (
    <div
      className={graphic ? (panel ? "g-fallback" : "g-work") : "shared-outlet"}
    >
      {backdrop && (
        <div
          className="g-v4-backdrop"
          data-tone={backdropTone}
          style={{ backgroundImage: `url(${backdrop})` }}
          aria-hidden
        />
      )}
      {panel && (
        <aside>
          <Link to="/">{pick("Laboratuvara dön|Back to lab")}</Link> ·{" "}
          {pick("Grafik görünümü yakında|Graphical view coming soon")}
        </aside>
      )}
      {row && (
        <nav className="g-tabs" aria-label={groupLabel || here}>
          {paths.filter((path) => path === route || (path !== "/finance/budget" && shows(path))).map((path) => {
            const Icon = menuIcon(path);
            const n = count?.([path]) ?? 0;
            return (
              <Link key={path} to={path} current={path === route || (path === "/research/new" && route.startsWith(path + "/"))}>
                <Icon size={17} aria-hidden />
                {tabLabel(path)}
                {n > 0 && (
                  <b className="g-tab-count mono" aria-label={t("nav.updates", { n })}>
                    {badge(n)}
                  </b>
                )}
              </Link>
            );
          })}
          <p className="g-crumb">
            {crumb.map((part, k) => (
              <span key={k}>
                {k > 0 && <span aria-hidden> › </span>}
                {k === crumb.length - 1 ? <b>{part}</b> : part}
              </span>
            ))}
          </p>
        </nav>
      )}
      <div className={spread ? "g-spread" : "shared-outlet"}>
        {!railLast && rail}
        <div
          className={graphic ? (desk ? "g-paper g-board" : "g-paper") : "shared-outlet"}
          data-desk={desk}
        >
          {children}
        </div>
        {railLast && rail}
      </div>
    </div>
  );
}
