import "./tutorial.css";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Hourglass, Minus, Plus } from "lucide-react";
import { Guide, researchPanelEvent } from "../../components/Guide";
import { ResearchTiming } from "../../components/ResearchTiming";
import { useView } from "../../game/client";
import { goalRecord } from "../../game/goals";
import { LESSON_STEPS } from "../../game/lessonStep";
import { questionsOf } from "../../game/selectors";
import { useStages } from "../../game/stages";
import { format, useI18n } from "../../i18n";
import { navigate } from "../../router";
import { useMedia } from "../../settings";
import { v4Bust } from "./v4/assets";
const ece = v4Bust("ece");
import { useEvidenceSeen, useTourPlan, type TourPlan } from "./tutorialPlan";

type Box = { left: number; top: number; width: number; height: number };
type Side = "left" | "right" | "top" | "bottom" | "inside";
type Geo = {
  top: number;
  bottom: number;
  ring?: Box;
  callout?: { left: number; top: number; side: Side; arrow: number };
  corner: "bl" | "tr" | "tl" | "br" | "top" | "bottom";
  /** The ringed element is the one to click: ring and callout pulse. */
  click?: boolean;
};
const GAP = 14;
/** Always usable during the lesson: the week summary button and its popover (PROMPT 6). */
const FREE = ".g-week-button, #g-week-summary";
const CALLOUT_W = 280;
const NO_GEO: Geo = { top: 0, bottom: 0, corner: "bl" };

const visible = (el: HTMLElement) =>
  el.getClientRects().length > 0 && el.getBoundingClientRect().right > 0;
function findAny(selectors: string[], skip?: HTMLElement | null) {
  for (const s of selectors)
    for (const el of document.querySelectorAll<HTMLElement>(s))
      if (visible(el) && !skip?.contains(el)) return el;
  return undefined;
}
const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top));
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/**
 * Grafik guide for "İlk makalem": one panel (Dr. Bilge, step n/7, checklist)
 * plus a spotlight with a gold ring and a callout on exactly one target.
 */
export function GrafikTutorial({ route }: { route: string }) {
  const { view, isBusy } = useView();
  const { pick: x, money, t } = useI18n();
  const mobile = useMedia("(max-width: 760px)");
  const panelRef = useRef<HTMLElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const calloutHeight = useRef(72);
  const [guideAction, setGuideAction] = useState<string>();
  const [missing, setMissing] = useState(false);
  const [tabShown, setTabShown] = useState(false);
  const [note, setNote] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [goals, setGoals] = useState(false);
  const [geo, setGeo] = useState<Geo>(NO_GEO);
  const evidence = useEvidenceSeen();
  const plan = useTourPlan(route, guideAction, evidence.seen);
  const planRef = useRef(plan);
  planRef.current = plan;
  const planKey = JSON.stringify(plan);
  const project = view.lab.projects.find((p) => p.q === plan.project);

  useLayoutEffect(() => {
    const panel = panelRef.current!;
    let target: HTMLElement | undefined;
    let ringed: HTMLElement | undefined;
    const locked = new Set<HTMLElement>();
    function resolve() {
      const P: TourPlan = planRef.current;
      const act = panel.querySelector<HTMLElement>("[data-lesson-action]");
      const kind = act?.dataset.lessonAction;
      setGuideAction((prev) => (prev === kind ? prev : kind));
      const tab = P.tab ? findAny(P.click.slice(0, 1)) : undefined;
      setTabShown(!!tab);
      let next: HTMLElement | undefined;
      if (P.action === "guide") next = act && visible(act) ? act : undefined;
      else if (P.action === "ack" || P.action === "finish") next = actionRef.current ?? undefined;
      if (!next && P.click.length) next = findAny(P.click, panel);
      const ring = P.ring.length ? findAny(P.ring, panel) : undefined;
      setMissing(!next && !isBusy);
      setNote(P.callout === "note" ? (ring?.dataset.tourNote ?? next?.dataset.tourNote ?? "") : "");
      return [next, ring] as const;
    }
    function layout() {
      const top = document.querySelector(".g-top")?.getBoundingClientRect().bottom ?? 0;
      const bottom = document.querySelector(".g-desk")?.getBoundingClientRect().top ?? innerHeight;
      const r = ringed?.getBoundingClientRect();
      const inBars = !!ringed?.closest(".g-top, .g-desk");
      let ring: Box | undefined;
      if (r && !inBars) {
        const t0 = Math.max(r.top, top), b0 = Math.min(r.bottom, bottom);
        if (b0 - t0 > 4) ring = { left: r.left, top: t0 - top, width: r.width, height: b0 - t0 };
      }
      const target: Box | undefined = r && { left: r.left, top: r.top, width: r.width, height: r.height };
      const pr = panel.getBoundingClientRect();
      const pw = pr.width, ph = pr.height;
      const corners = (mobile ? ["bottom", "top"] : ["bl", "tr", "tl", "br"]) as Geo["corner"][];
      const boxOf = (c: Geo["corner"]): Box => {
        const left = c === "tr" || c === "br" ? innerWidth - 24 - pw : mobile ? 8 : 24;
        const y = c === "tl" || c === "tr" || c === "top" ? top + 10 : bottom - (mobile ? 8 : 20) - ph;
        return { left, top: y, width: pw, height: ph };
      };
      const corner = target
        ? corners.reduce((best, c) => (overlap(boxOf(c), target) < overlap(boxOf(best), target) ? c : best), corners[0])
        : corners[0];
      let callout: Geo["callout"];
      const cw = Math.min(CALLOUT_W, innerWidth - 24);
      // Measure while shown; a hidden callout keeps its last height so placement cannot oscillate.
      const ch = calloutRef.current?.offsetHeight || calloutHeight.current;
      calloutHeight.current = ch;
      if (target) {
        const panelBox = boxOf(corner);
        const cy = clamp(target.top + target.height / 2 - ch / 2, top + 8, bottom - ch - 8);
        const cx = clamp(target.left + target.width / 2 - cw / 2, 8, innerWidth - cw - 8);
        const options: [Side, number, number][] = [
          ["left", target.left - cw - GAP, cy],
          ["right", target.left + target.width + GAP, cy],
          ["top", cx, target.top - ch - GAP],
          ["bottom", cx, target.top + target.height + GAP],
        ];
        const fits = ([, l, tp]: [Side, number, number]) =>
          l >= 8 && l + cw <= innerWidth - 8 && tp >= top + 8 && tp + ch <= bottom - 8 &&
          overlap({ left: l, top: tp, width: cw, height: ch }, panelBox) === 0;
        const pick = options.find(fits);
        if (pick) {
          const [side, l, tp] = pick;
          const arrow =
            side === "left" || side === "right"
              ? clamp(target.top + target.height / 2 - tp, 16, ch - 16)
              : clamp(target.left + target.width / 2 - l, 16, cw - 16);
          callout = { side, left: l, top: tp, arrow };
        } else if (ring && ring.height > ch + 40) {
          // Large targets (the notebook): the callout sits inside the ring.
          callout = {
            side: "inside",
            left: clamp(target.left + target.width / 2 - cw / 2, 8, innerWidth - cw - 8),
            top: clamp(top + ring.top + ring.height - ch - 40, top + 8, bottom - ch - 8),
            arrow: 0,
          };
        }
      }
      const click = !!ringed?.classList.contains("lesson-focus");
      const next: Geo = { top, bottom, ring, callout, corner, click };
      setGeo((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    }
    function refresh() {
      const [next, ring] = resolve();
      for (const el of document.querySelectorAll<HTMLElement>(
        "button,a,input,select,textarea,summary,[tabindex],[contenteditable]",
      )) {
        if (panel.contains(el) || el.closest(FREE) || el.contains(next ?? null) || next?.contains(el)) {
          if (locked.delete(el)) el.inert = false;
        } else if (!el.inert) {
          el.inert = true;
          locked.add(el);
        }
      }
      if (ringed !== ring) {
        ringed?.classList.remove("g-tour-ringed");
        ringed = ring;
      }
      // The veil cannot draw a ring over the top bar or the desk: those targets keep their own outline.
      ringed?.classList.toggle("g-tour-ringed", ringed === next && !ringed.closest(".g-top, .g-desk"));
      if (target !== next) {
        target?.classList.remove("lesson-focus");
        target = next;
        target?.classList.add("lesson-focus");
        if (target && !panel.contains(target)) {
          target.focus({ preventScroll: true });
          const head = document.querySelector(".g-top")?.getBoundingClientRect().bottom ?? 0;
          target.style.scrollMarginTop = head + 16 + "px";
          target.style.scrollMarginBottom = (mobile ? panel.offsetHeight : 0) + 96 + "px";
          target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
        }
      }
      layout();
    }
    function guard(event: Event) {
      const node = event.target as Node;
      if (panel.contains(node) || (node instanceof Element && node.closest(FREE))) return;
      if (target?.contains(node) && !isBusy) return;
      if (event instanceof KeyboardEvent && event.key === "Tab") return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    refresh();
    const frame = requestAnimationFrame(layout);
    const observer = new MutationObserver(refresh);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["hidden", "aria-selected", "data-lesson-action", "data-tour-note"],
    });
    window.addEventListener("resize", refresh);
    window.addEventListener("scroll", layout, true);
    const events = ["click", "auxclick", "pointerdown", "keydown"];
    events.forEach((name) => document.addEventListener(name, guard, true));
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", refresh);
      window.removeEventListener("scroll", layout, true);
      events.forEach((name) => document.removeEventListener(name, guard, true));
      target?.classList.remove("lesson-focus");
      ringed?.classList.remove("g-tour-ringed");
      locked.forEach((el) => {
        el.inert = false;
      });
    };
  }, [planKey, route, view, isBusy, mobile, collapsed, goals]);

  const callout =
    plan.callout === "note"
      ? note
        ? { title: x("Projeyi başlat|Start the project"), body: note }
        : undefined
      : plan.callout;
  const labels = [
    x("Projeyi başlat|Start the project"),
    x("İlk ölçümü al|Take the first reading"),
    x("Kanıt düzeyini oku|Read the evidence level"),
    format(x("{n} ölçüme ulaş|Reach {n} readings"), { n: plan.target }),
    x("Dergi seç ve gönder|Choose a journal and submit"),
    x("Hakem kararını bekle|Wait for the referees"),
    x("İlk makalen yayımlandı|Your first paper is published"),
  ];
  const stepText = format(x("İlk makalem · adım {n}/{total}|My first paper · step {n}/{total}"), {
    n: plan.step,
    total: LESSON_STEPS,
  });
  const advisor = x("Dr. Bilge|Dr. Sage");
  const { openAll } = useStages();
  const finish = () => navigate("/");
  const week = useWeekLine();
  const goal = goalRecord(view).current;
  const cornerStyle = panelPosition(geo, mobile);
  const primary =
    plan.action === "ack" ? (
      <button
        ref={actionRef}
        type="button"
        className="g-tour-primary"
        onClick={() => plan.project !== undefined && evidence.mark(plan.project)}
      >
        {plan.actionLabel}
      </button>
    ) : plan.action === "finish" ? (
      <button ref={actionRef} type="button" className="g-tour-primary" onClick={finish}>
        {x("Öğreticiyi bitir|Finish tutorial")}
      </button>
    ) : plan.action === "tab" && tabShown ? (
      <button
        type="button"
        className="g-tour-primary"
        onClick={() => window.dispatchEvent(new CustomEvent(researchPanelEvent, { detail: plan.tab }))}
      >
        {plan.actionLabel}
      </button>
    ) : null;

  return (
    <>
      {geo.ring && (
        <div
          className="g-tour-veil"
          data-click={geo.click || undefined}
          style={{ top: geo.top, height: geo.bottom - geo.top }}
          aria-hidden
        >
          <div className="g-tour-ring" style={geo.ring} />
        </div>
      )}
      {callout && (
        <div
          ref={calloutRef}
          role="note"
          className="g-tour-callout"
          data-side={geo.callout?.side}
          data-click={geo.click || undefined}
          hidden={!geo.callout || collapsed}
          style={
            {
              left: geo.callout?.left ?? 0,
              top: geo.callout?.top ?? 0,
              width: Math.min(CALLOUT_W, innerWidth - 24),
              "--arrow": (geo.callout?.arrow ?? 0) + "px",
            } as CSSProperties
          }
        >
          <b>{callout.title}</b>
          {callout.body && <span>{callout.body}</span>}
        </div>
      )}
      <aside
        ref={panelRef}
        className="g-tour"
        data-mobile={mobile || undefined}
        data-collapsed={collapsed || undefined}
        data-step={plan.step}
        style={cornerStyle}
        aria-label={x("Rehber: İlk makalem|Guide: My first paper")}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            setCollapsed(true);
          }
        }}
      >
        <header className="g-tour-head">
          <img src={ece} alt={advisor} width={48} height={64} />
          <div>
            <small>
              {advisor} · {x("rehber|guide")}
            </small>
            <b>{stepText}</b>
          </div>
          <button
            type="button"
            className="g-tour-toggle"
            aria-expanded={!collapsed}
            aria-label={collapsed ? x("Rehberi aç|Expand guide") : x("Rehberi küçült|Minimise guide")}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <Plus size={16} aria-hidden /> : <Minus size={16} aria-hidden />}
          </button>
        </header>
        <div className="g-tour-strip" role="img" aria-label={stepText}>
          {labels.map((_, i) => (
            <span key={i} data-state={stateOf(i + 1, plan.step)} />
          ))}
        </div>
        {!collapsed && (
          <div className="g-tour-body">
            <div aria-live="polite">
              {plan.step === 7 && <p className="g-tour-seal">{x("Yayımlandı|Published")}</p>}
              <h2>{plan.title}</h2>
              <p>{plan.body}</p>
              {plan.status && (plan.step === 3 || plan.step === 4) && (
                <p className="g-tour-status mono">{plan.status}</p>
              )}
              {project && project.status === "active" && (plan.step === 2 || plan.step === 4) && (
                <p className="g-tour-status">
                  <ResearchTiming project={project} q={project.q} m={project.m} d={project.d} compact />
                </p>
              )}
              {plan.waiting && project && (
                <p className="g-tour-wait">
                  <Hourglass size={16} aria-hidden />
                  {t("week.review", { time: t("common.weeks", { n: Math.max(0, project.due - view.t) }) })}
                </p>
              )}
              {missing && plan.action === "none" && (
                <p className="g-tour-status">
                  {x(
                    "Bu adım şu anda kullanılamıyor. Serbest oyuna geçerek devam edebilirsin.|This step is unavailable. Switch to free play to continue.",
                  )}
                </p>
              )}
            </div>
            {week && plan.step < 7 && (
              <p className="g-tour-week">
                {week.label}
                {week.results && <> · {week.results}</>} · {x("nakit|cash")}{" "}
                <b className="mono" data-tone={week.cash < 0 ? "danger" : "ok"}>
                  {week.cash > 0 ? "+" : week.cash < 0 ? "−" : ""}
                  {money(Math.abs(week.cash))}
                </b>
              </p>
            )}
            <div className="g-tour-actions">
              {primary}
              <div className="g-tour-guide" hidden={plan.action !== "guide"}>
                <Guide route={route} hidden={false} toggle={() => {}} actionOnly />
              </div>
            </div>
            {!mobile && (
              <ol className="g-tour-list">
                {labels.map((label, i) => (
                  <li
                    key={i}
                    data-state={stateOf(i + 1, plan.step)}
                    aria-current={i + 1 === plan.step ? "step" : undefined}
                  >
                    <span className="mono">
                      {stateOf(i + 1, plan.step) === "done" ? <Check size={11} aria-hidden /> : i + 1}
                    </span>
                    {label}
                  </li>
                ))}
              </ol>
            )}
            {goals && goal && (
              <p className="g-tour-goal">
                {x(goal.task)} ·{" "}
                {goal.earned !== undefined ? x("Tamamlandı|Complete") : goal.count + "/" + goal.target}
              </p>
            )}
            <footer className="g-tour-foot">
              {plan.step < 7 && (
                <button type="button" onClick={() => {
                  openAll();
                  finish();
                }}>
                  {x("Serbest oyuna geç|Switch to free play")}
                </button>
              )}
              <button type="button" aria-expanded={goals} onClick={() => setGoals(!goals)}>
                {x("Hedeflerim|My goals")}
              </button>
            </footer>
          </div>
        )}
      </aside>
    </>
  );
}

/** Step 7 is the celebration: every item is complete. */
const stateOf = (item: number, step: number) =>
  item < step || step === LESSON_STEPS ? "done" : item === step ? "now" : undefined;

function panelPosition(geo: Geo, mobile: boolean): CSSProperties {
  const below = `calc(100dvh - ${geo.bottom}px + ${mobile ? 8 : 20}px)`;
  const above = geo.top + 10;
  switch (geo.corner) {
    case "tr":
      return { top: above, right: 24 };
    case "tl":
      return { top: above, left: 24 };
    case "br":
      return { bottom: below, right: 24 };
    case "top":
      return { top: above, left: 8, right: 8 };
    case "bottom":
      return { bottom: below, left: 8, right: 8 };
    default:
      return mobile ? { bottom: below, left: 8, right: 8 } : { bottom: below, left: 24 };
  }
}

/** "Bu hafta · 1 yeni ölçüm 0,81 ± 0,62 · nakit −19,32 £" from the last week report. */
function useWeekLine() {
  const { view, weekReport } = useView();
  const { pick: x, num, day } = useI18n();
  if (!weekReport) return null;
  const questions = questionsOf(view);
  const parts = weekReport.projects
    .filter((p) => p.results > 0)
    .map((p) => {
      const analysis = questions[p.q].mode === 2;
      const last = view.lab.projects.find((item) => item.q === p.q)?.data.at(-1);
      return (
        format(
          analysis ? x("{n} yeni analiz|{n} new analyses") : x("{n} yeni ölçüm|{n} new readings"),
          { n: p.results },
        ) + (last ? " " + num(last.y, 2) + " ± " + num(last.s, 2) : "")
      );
    });
  return {
    label:
      weekReport.from === weekReport.to
        ? x("Bu hafta|This week")
        : day(weekReport.from) + " – " + day(weekReport.to),
    results: parts.join(" · ") || null,
    cash: weekReport.cashChange,
  };
}
