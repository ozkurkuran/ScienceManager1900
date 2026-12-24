import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { ChapterRecord } from "../../../../../packages/engine";
import { useGame } from "../../game/client";
import { careerKey } from "../../game/stageRules";
import { useI18n } from "../../i18n";
import { useTutorial } from "../../router";
import { Ceremony } from "./Ceremony";
import { Choice } from "./Choice";
import { FrontPage } from "./FrontPage";
import { chapterRecords, chapterStanding } from "./model";

const OPEN = "sm1900:chapter";
const SEEN = "sm1900.chapters.seen";
/** A finale older than this is history when a save is opened. */
const FRESH_WEEKS = 8;
const RETRY_MS = 400;

/** Opens the goal choice, or the front page of finished chapter `record`. */
export const openChapter = (record?: number) =>
  window.dispatchEvent(new CustomEvent<number | undefined>(OPEN, { detail: record }));

type Step = "paper" | "award" | "choice" | "archive";
type Shown = { step: Step; record?: ChapterRecord };

const recordKey = (r: ChapterRecord) => `end:${r.i}:${r.start}:${r.end}`;
const choiceKey = (i: number, start: number) => `choice:${i}:${start}`;

// A release reloads the page, so what was already read outlives it within the session.
function readSeen(): string[] {
  try {
    const rows: unknown = JSON.parse(sessionStorage.getItem(SEEN) ?? "[]");
    return Array.isArray(rows) ? rows.filter((r): r is string => typeof r === "string") : [];
  } catch {
    return [];
  }
}
function markSeen(key: string): void {
  try {
    sessionStorage.setItem(SEEN, JSON.stringify([...new Set([...readSeen(), key])].slice(-40)));
  } catch {
    // Storage may be blocked; the dialog then only returns after a reload.
  }
}

/** Finale and goal choice. They wait until play has stopped and no other dialog is open. */
export function ChaptersOverlay() {
  const g = useGame();
  const { pick, t } = useI18n();
  const tutorial = useTutorial();
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<Shown | null>(null);
  const read = useRef(new Set<string>());
  const v = g.view;
  const records = v ? chapterRecords(v) : [];
  const standing = v && chapterStanding(v);
  const last = records.at(-1);

  // How many chapters this career had when it was opened: later ones ended before the player's eyes.
  const known = useRef({ session: -1, records: 0 });
  if (known.current.session !== g.sessionRevision && v) known.current = { session: g.sessionRevision, records: records.length };

  // Two careers reach the same chapter in the same week: what was read belongs to one of them.
  const career = careerKey(g.opening?.seed ?? "", v?.identity);
  const unread = (key: string) => !read.current.has(career + key) && !readSeen().includes(career + key);
  const witnessed = records.length > known.current.records || (!!last && !!v && v.t - last.end <= FRESH_WEEKS);
  const finale = last && witnessed && unread(recordKey(last)) ? last : undefined;
  const undecided =
    standing && !v?.over && standing.now.pick === undefined && unread(choiceKey(standing.index, standing.now.start));
  const pending: Step | null = finale ? "paper" : undecided ? "choice" : null;
  const ready = !!pending && !tutorial && !g.isBusy && g.speed === 0 && !shown;

  const see = useCallback((key: string) => {
    read.current.add(career + key);
    markSeen(career + key);
  }, [career]);

  useEffect(() => {
    if (!ready || !pending) return;
    const open = () => {
      if (document.querySelector("dialog[open], [role=dialog][aria-modal=true]")) return;
      window.clearInterval(timer);
      if (finale) see(recordKey(finale));
      setShown({ step: pending, record: finale });
    };
    const timer = window.setInterval(open, RETRY_MS);
    return () => window.clearInterval(timer);
  }, [ready, pending, finale, see]);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const i = (e as CustomEvent<number | undefined>).detail;
      g.setSpeed(0);
      setShown(i === undefined ? { step: "choice" } : { step: "archive", record: records[i] });
    };
    window.addEventListener(OPEN, onOpen);
    return () => window.removeEventListener(OPEN, onOpen);
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!shown || !dialog) return;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector<HTMLElement>("[data-first]")?.focus();
  }, [shown]);

  if (!v || !shown) return null;
  const { step, record } = shown;
  if ((step === "choice" && !standing) || (step !== "choice" && !record)) return null;
  const close = () => ref.current?.close();
  const next = () => setShown(step === "paper" ? { step: "award", record } : { step: "choice" });
  const onClose = () => {
    if (standing && step === "choice") see(choiceKey(standing.index, standing.now.start));
    setShown(null);
  };
  const more = step === "paper" || (step === "award" && !!standing && !v.over);
  return (
    <dialog ref={ref} className="ch-dialog" data-step={step} data-event="chapter" aria-labelledby="ch-title" onClose={onClose}>
      <button type="button" className="ch-close" aria-label={t("common.close")} onClick={close}>
        <X size={18} aria-hidden />
      </button>
      {(step === "paper" || step === "archive") && <FrontPage record={record!} id="ch-title" />}
      {step === "award" && <Ceremony record={record!} titleId="ch-title" />}
      {step === "choice" && <Choice s={standing!} titleId="ch-title" done={close} />}
      {step !== "choice" && (
        <p className="ch-steps">
          <button type="button" className="btn btn-primary" data-first onClick={more ? next : close}>
            {!more
              ? pick("Kapat|Close")
              : step === "award"
                ? pick("Yeni bölümü aç|Open the next chapter")
                : record!.level >= 2
                  ? pick("Ödül törenine geç|On to the award ceremony")
                  : pick("Sayfayı çevir|Turn the page")}
          </button>
        </p>
      )}
    </dialog>
  );
}
