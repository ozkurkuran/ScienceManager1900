import { FeatureOverlay } from "./features";
import { CareerTools } from "./components/CareerTools";
import { Council } from "./screens/Council";
import { Future } from "./screens/Future";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "@fontsource/source-serif-4/latin-600.css";
import "@fontsource/source-serif-4/latin-ext-600.css";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-ext-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-ext-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-sans/latin-ext-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-ext-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-ext-500.css";
import "./styles/tokens.css";
import "./styles/app.css";
import "./styles/mobile.css";
import "./styles/design.css";
import { I18nProvider, useI18n, type Lang } from "./i18n";
import { useSettings, useMedia, MOBILE_QUERY, type Settings } from "./settings";
import { Link, match, navigate, useTutorial, useRoute } from "./router";
import { GameProvider, useGame, useView } from "./game/client";
import { pendingDecisions } from "./game/selectors";
import { waitingDecisions } from "./game/waiting";
import { SystemStatusBanner } from "./components/Shell";
import { burn } from "../../../packages/engine";
import { WeekReport } from "./components/WeekReport";
import {
  TextLanding,
  TextPanels,
  TextHeader,
  SideNav,
  MobileTabBar,
} from "./ui/metin";
import {
  InterfaceProvider,
  useInterface,
} from "./components/Interface";
import { Events } from "./ui/grafik/Events";
import { GraphicHeader, DeskBar } from "./ui/grafik";
import { GrafikNewCareer } from "./ui/grafik/career/CareerFlow";
import { boardFor } from "./ui/grafik/routes";
import { FirstPaper } from "./components/FirstPaper";
import { GrafikTutorial } from "./ui/grafik/Tutorial";
import { Guide } from "./components/Guide";
import { StageNotice } from "./components/StageNotice";
import { useStages } from "./game/stages";
import { Main } from "./ui/grafik/Main";
import { Workspace } from "./ui/grafik/Workspace";
import "./styles/scene.css";
import { DecisionQueue } from "./components/DecisionQueue";
import { MoreHub } from "./components/Navigation";
import { useMenuCount, type MenuCount } from "./game/notifications";
import { Inbox } from "./screens/Desk";
import {
  NewResearch,
  Proposals,
  ResearchDetail,
} from "./screens/Research";
import { ResearchCenter } from "./screens/ResearchCenter";
import { Literature } from "./screens/Literature";
import { Labs, Workshop } from "./screens/Labs";
import { Market } from "./screens/Market";
import { Finance, Funds, Staff } from "./screens/Institute";
import { Knowledge } from "./screens/Knowledge";
import { Career } from "./screens/Career";
import {
  Publications,
  Rivals,
} from "./screens/ScienceWorld";
import { EndOfGame, NewCareer, System } from "./screens/System";
import { AnnualReport } from "./screens/AnnualReport";
import { Academy, academyRoutes } from "./screens/Academy";
import { Changelog } from "./screens/Changelog";
import { Goals } from "./screens/Goals";
import { Start } from "./screens/Start";

import { EmptyState } from "./components/ui";
import { Elsewhere, Loading } from "./components/Opening";

type Update = (p: Partial<Settings>) => void;

function Screen({
  count,
  landscape,
  route,
  isMobile,
  settings,
  update,
  openDecisions,
  graphic,
}: {
  count: MenuCount;
  route: string;
  landscape: boolean;
  isMobile: boolean;
  settings: Settings;
  update: Update;
  openDecisions: (index?: number) => void;
  graphic: boolean;
}) {
  const { view: v, acts } = useView();
  const { t } = useI18n();
  const decisions = pendingDecisions(v, acts);
  const singlePane = isMobile && !(landscape && settings.mobile.columns);
  let p: string[] | null;
  if (route === "/")
    return v.over ? (
      <EndOfGame />
    ) : (
      <TextLanding
        decisions={decisions}
        open={openDecisions}
        mobile={isMobile}
        hidden={settings.guideHidden}
        toggle={() => update({ guideHidden: !settings.guideHidden })}
      />
    );
  if (Object.hasOwn(academyRoutes, route))
    return <Academy key={route} route={route as keyof typeof academyRoutes} />;
  if (route === "/end") return <EndOfGame />;
  if (route === "/inbox") return <Inbox isMobile={singlePane} />;
  if (route === "/more") return <MoreHub count={count} grouped={landscape} />;
  if (route === "/research") return <ResearchCenter />;
  if (route === "/research/proposals") return <Proposals />;
  if (route === "/research/new") return <NewResearch isMobile={singlePane} />;
  if ((p = match(route, "/research/new/:q")))
    return (
      <NewResearch key={p[0]} initial={Number(p[0])} isMobile={singlePane} />
    );
  if ((p = match(route, "/research/:q")) && /^\d+$/.test(p[0]))
    return (
      <ResearchDetail
        key={p[0]}
        q={Number(p[0])}
        graphic={graphic}
        advisor={graphic && <Guide route={route} hidden={settings.guideHidden} tip
          toggle={() => update({ guideHidden: !settings.guideHidden })} />}
      />
    );
  if (route === "/labs") return <Labs isMobile={singlePane} />;
  if (route === "/devices/market") return <Market />;
  if (route === "/devices/workshop") return <Workshop />;
  if (route === "/staff" || route === "/staff/hiring") return <Staff />;
  if (route === "/finance" || route === "/finance/budget") return <Finance />;
  if (route === "/finance/funds") return <Funds />;
  if (route === "/publications") return <Publications />;
  if (route === "/council") return <Council />;
  if (route === "/literature") return <Literature />;
  if (route === "/knowledge") return <Knowledge />;
  if (route === "/rivals") return <Rivals />;
  if (route === "/changelog") return <Changelog />;
  if (route === "/goals") return <Goals />;
  if (route === "/career") return <Career />;
  if (route === "/reports") return <AnnualReport />;
  if (route === "/system")
    return <System section="saves" settings={settings} update={update} />;
  if (route === "/system/settings")
    return <System section="settings" settings={settings} update={update} />;
  if (route === "/system/help")
    return <System section="help" settings={settings} update={update} />;
  if (route === "/system/manual")
    return <System section="manual" settings={settings} update={update} />;
  return <EmptyState title={t("common.notFound")} />;
}

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return (
    !!el &&
    (["INPUT", "SELECT", "TEXTAREA", "BUTTON", "A", "SUMMARY"].includes(
      el.tagName,
    ) ||
      el.isContentEditable)
  );
}

function GameOverNotice({ route }: { route: string }) {
  const { view: v, room } = useView();
  const { t, money } = useI18n();
  const results = ["/", "/end", "/first-paper"].includes(route);
  return (
    <section className="game-over" role="alert">
      <div>
        <strong>{v.lab.dead ? t("end.insolvent") : t("end.label")}</strong>
        {v.lab.dead && (
          <p>
            {t("stat.cash")} {money(v.lab.cash)} · {t("finance.weekly")} {money(burn(v.lab))}
          </p>
        )}
      </div>
      <div className="row">
        {!results && <Link className="btn btn-primary" to="/">{t("end.results")}</Link>}
        {!room && route !== "/system" && <Link className="btn" to="/system">{t("nav.saves")}</Link>}
        {!room && <Link className="btn" to="/new">{t("system.newCareer")}</Link>}
      </div>
    </section>
  );
}

function Layout({ settings, update }: { settings: Settings; update: Update }) {
  const g = useGame();
  const { t } = useI18n();
  const route = useRoute();
  const { mode } = useInterface();
  const graphic = mode === "graphic";
  const tutorial = useTutorial() && !g.room && !g.view?.over;
  const board = boardFor(route);
  useEffect(() => { if (tutorial) g.setSpeed(0) }, [tutorial, g.setSpeed]);
  const setup = ["/new", "/start", "/future"].includes(route);
  // Without a saved career there is nothing to show yet; loading a save stays reachable.
  const needsCareer =
    g.isNewPlayer && !g.isBusy && route !== "/new" && route !== "/changelog" && !route.startsWith("/system");
  useEffect(() => { if (needsCareer) navigate("/new") }, [needsCareer]);
  const over = g.view?.over;
  const wasOver = useRef(over);
  useEffect(() => {
    if (wasOver.current === false && over && !setup) {
      navigate("/");
      document.getElementById("main")?.scrollTo({ top: 0 });
    }
    wasOver.current = over;
  }, [over, setup]);
  const isMobile = useMedia(MOBILE_QUERY);
  const mobile = settings.mobile;
  const wide = useMedia("(orientation: landscape) and (min-width: 560px)");
  const landscape = isMobile && wide && mobile.landscape;
  useEffect(() => {
    if (isMobile && (route !== "/" || !mobile.clock)) g.setSpeed(0);
  }, [route, isMobile, mobile.clock, g.setSpeed]);
  const [navOpen, setNavOpen] = useState(false);
  const [queue, setQueue] = useState<number | null>(null);
  const openQueue = (index = 0) => {
    g.setSpeed(0);
    // Letters, stories and ready papers are settled on their own page, not in the queue.
    if (!decisions.length && waiting.length) {
      const elsewhere = waiting.find((w) => w.path !== route);
      if (elsewhere) return navigate(elsewhere.path);
      // Everything that waits is on this page: go to its top.
      scrollTo(0, 0);
      return document.getElementById("main")?.focus();
    }
    setQueue(index);
  };
  const stages = useStages();
  const count = useMenuCount(g.view, route, g.acts, stages.shows, stages.stage);
  const decisions = useMemo(
    () => (g.view ? pendingDecisions(g.view, g.acts) : []),
    [g.view, g.acts],
  );
  const waiting = useMemo(
    () => (g.view ? waitingDecisions(g.view, g.acts) : []),
    [g.view, g.acts],
  );
  const closeQueue = useCallback(() => setQueue(null), []);
  const changeLang = (lang: Lang) => update({ lang });

  useEffect(() => setNavOpen(false), [route]);

  // Keyboard: Space = pause, Enter = end week (listed in Help).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        tutorial ||
        document.querySelector("dialog[open]") ||
        e.defaultPrevented ||
        queue !== null ||
        g.room ||
        !g.view ||
        isTyping(e.target) ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      if (e.key === " ") {
        e.preventDefault();
        g.setSpeed(0);
      } else if (e.key === "Enter" && !g.isBusy && !g.view.over) {
        e.preventDefault();
        g.endWeek();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [g, queue, tutorial]);

  if (g.isElsewhere) return <Elsewhere />;
  if (!g.view || needsCareer) return <Loading />;
  if (graphic && route === "/new")
    return (
      <GrafikNewCareer
        onStart={(guided) => update({ guideHidden: !guided })}
        changeLang={changeLang}
      />
    );
  const home = graphic && route === "/" && !g.view.over;
  return (
    <div
      className={
        graphic
          ? "graphic"
          : setup
            ? "text-setup"
            : isMobile
              ? "app app-mobile"
              : "app app-desktop"
      }
      data-board={graphic ? board : undefined}
      data-density={!graphic && isMobile ? mobile.density : undefined}
      data-columns={!graphic && isMobile && mobile.columns}
      data-landscape={(!graphic && landscape) || undefined}
      data-screen={route}
      style={
        !graphic && isMobile
          ? ({ "--scale": mobile.scale / 100 } as React.CSSProperties)
          : undefined
      }
    >
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        {t("common.skip")}
      </a>
      {graphic ? (
        <GraphicHeader
          open={() => openQueue()}
          total={waiting.length}
          lang={changeLang}
        />
      ) : !setup && (
        <TextHeader
          mobile={isMobile}
          landscape={landscape}
          lang={changeLang}
          waiting={count()}
          decisions={waiting.length}
          open={() => openQueue()}
          menu={() => setNavOpen(!navOpen)}
        />
      )}
      <div className={graphic ? "g-body" : setup ? "" : "body"}>
        {!graphic && !setup && !isMobile && (
          <SideNav route={route} open={navOpen} count={count} />
        )}
        <main
          id="main"
          tabIndex={-1}
          className={graphic ? "g-content" : setup ? "" : "content"}
        >
          <SystemStatusBanner />
          {!setup && over && <GameOverNotice route={route} />}
          {!setup && !over && !tutorial && <StageNotice />}
          {!setup && !graphic && <WeekReport key={g.sessionRevision} />}
          {!graphic && !setup && (
            <TextPanels
              route={route}
              mobile={isMobile}
              hidden={settings.guideHidden}
              toggle={() => update({ guideHidden: !settings.guideHidden })}
            />
          )}
          {home && (
            <Main
              decisions={decisions}
              open={openQueue}
              hideGuide={settings.guideHidden}
              dismiss={() => update({ guideHidden: !settings.guideHidden })}
            />
          )}
          <Workspace route={route} graphic={graphic && !home} count={count}>
            {route === "/future" ? (
              <Future />
            ) : route === "/new" ? (
              <NewCareer
                onStart={(guided) => update({ guideHidden: !guided })}
                mobile={isMobile && !graphic ? mobile : undefined}
                changeMobile={(mobile) => update({ mobile })}
              />
            ) : route === "/start" ? (
              <Start />
            ) : home ? null : (
              <Screen
                count={count}
                landscape={landscape}
                route={route}
                isMobile={isMobile}
                settings={settings}
                update={update}
                openDecisions={openQueue}
                graphic={graphic}
              />
            )}
          </Workspace>
        </main>
      </div>
      {graphic ? (
        <DeskBar count={count} decisions={waiting.length} openDecisions={() => openQueue()} lang={changeLang} />
      ) : (
        !setup && isMobile && <MobileTabBar route={route} count={count} />
      )}
      {tutorial && (graphic ? <GrafikTutorial route={route} /> : <FirstPaper route={route} />)}
      {graphic && !tutorial && !setup && !over && <Events key={g.sessionRevision} />}
      {queue !== null && decisions.length > 0 && (
        <DecisionQueue
          initial={queue}
          decisions={decisions}
          onClose={closeQueue}
          isMobile={isMobile}
        />
      )}
    </div>
  );
}

export function App() {
  const [settings, update] = useSettings();
  return (
    <I18nProvider preferences={settings} lang={settings.lang}>
      <GameProvider
        autoPause={settings.autoPause}
        pauseOn={settings.pauseOn}
        backupEvery={settings.backupEvery}
        onBlocked={() => navigate("/system")}
      >
        <InterfaceProvider>
          <CareerTools />
          <FeatureOverlay />
          <Layout settings={settings} update={update} />
        </InterfaceProvider>
      </GameProvider>
    </I18nProvider>
  );
}
