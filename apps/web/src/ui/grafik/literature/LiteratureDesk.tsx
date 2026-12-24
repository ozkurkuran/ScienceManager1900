import "./literature.css";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "../../../i18n";
import { useMedia } from "../../../settings";
import { setRouteParam, useRouteParam } from "../../../router";
import { TopicBoard } from "./TopicBoard";
import { JournalGuide } from "./JournalGuide";
import { RealPapers } from "../../../features/realpapers/RealPapers";
import { EraTimeline } from "./EraTimeline";
import { ArchiveIndex } from "../../../components/ArchiveIndex";

const VIEWS = ["topics", "journals", "era", "real"] as const;
type ViewId = (typeof VIEWS)[number];
const LABELS: Record<ViewId, [string, string]> = {
  topics: ["Konu panosu|Topic board", "Konular|Topics"],
  journals: ["Dergi rehberi|Journal guide", "Dergiler|Journals"],
  era: ["Dönem ve tarih|Era and history", "Dönem|Era"],
  real: ["Tarihten makaleler|Papers from history", "Gerçek|Real"],
};
const KEY = "sm1900.literature.view";

function readView(): ViewId {
  try {
    const stored = sessionStorage.getItem(KEY);
    return (VIEWS as readonly string[]).includes(stored ?? "")
      ? (stored as ViewId)
      : "topics";
  } catch {
    return "topics";
  }
}

/** Grafik Literatür: four views around the player's questions; the page itself never scrolls. */
export function LiteratureDesk() {
  const { pick, t } = useI18n();
  const small = useMedia("(max-width: 760px)");
  const requestedPaper = useRouteParam("paper");
  const requestedReal = useRouteParam("real");
  const [view, setView] = useState<ViewId>(() =>
    requestedReal ? "real" : requestedPaper ? "topics" : readView(),
  );
  useEffect(() => {
    if (requestedReal) setView("real");
  }, [requestedReal]);
  useEffect(() => {
    // An address can name both on arrival: the real paper was opened last. Closing it must not switch views.
    if (requestedPaper && !requestedReal) setView("topics");
  }, [requestedPaper]);
  const tabs = useRef<HTMLDivElement>(null);
  // Desktop: the view switch sits at the right end of the section's sub-tab row.
  const [slot, setSlot] = useState<Element | null>(null);
  useEffect(
    () => setSlot(small ? null : document.querySelector(".g-work > .g-tabs")),
    [small],
  );
  function choose(next: ViewId) {
    setView(next);
    // Without this the address would still name the paper of the view just left.
    if (next !== "real" && requestedReal) setRouteParam("real", null);
    try {
      sessionStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable: the choice lasts for this visit only */
    }
  }
  function onKey(e: KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next =
      VIEWS[(VIEWS.indexOf(view) + step + VIEWS.length) % VIEWS.length];
    choose(next);
    tabs.current?.querySelector<HTMLElement>(`[data-view="${next}"]`)?.focus();
  }
  const segment = (
    <div
      ref={tabs}
      className="g-lit-segment"
      role="tablist"
      aria-label={pick("Literatür görünümü|Literature view")}
      onKeyDown={onKey}
    >
      {VIEWS.map((id) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={"g-lit-tab-" + id}
          data-view={id}
          aria-selected={view === id}
          aria-controls="g-lit-panel"
          tabIndex={view === id ? 0 : -1}
          onClick={() => choose(id)}
        >
          {pick(LABELS[id][small ? 1 : 0])}
        </button>
      ))}
    </div>
  );
  return (
    <div className="g-lit" data-view={view}>
      {/* The research index serves every view, as it does in Metin. */}
      <div className="g-lit-top" data-docked={slot ? "" : undefined}>
        <h1 className={small ? "" : "sr-only"}>{t("nav.literature")}</h1>
        {!slot && segment}
        <ArchiveIndex />
      </div>
      {slot && createPortal(segment, slot)}
      <div
        className="g-lit-panel"
        id="g-lit-panel"
        role="tabpanel"
        aria-labelledby={"g-lit-tab-" + view}
      >
        {view === "topics" ? (
          <TopicBoard small={small} />
        ) : view === "journals" ? (
          <JournalGuide small={small} />
        ) : view === "real" ? (
          <RealPapers small={small} />
        ) : (
          <EraTimeline small={small} />
        )}
      </div>
    </div>
  );
}
