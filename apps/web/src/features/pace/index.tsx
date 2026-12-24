import type { ReactNode } from "react";
import { useState } from "react";
import { ClipboardList } from "lucide-react";
import {
  ALL_CHORES,
  CURRENT_EXTRA,
  DEFAULT_PACE_CAP,
  jobsDone,
  paceParts,
  paceReady,
  yearAt,
} from "../../../../../packages/engine";
import { useGame, useView } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { useTutorial } from "../../router";
import { TeamRoster, Tally } from "./TeamRoster";
import "./pace.css";

/** Last yearly report the player has put away, as "seed/year"; a reload keeps it closed. */
const READ_KEY = "sm1900.pace.read";
/** Weeks into the new year during which the report waits on the home screen. */
const REPORT_WEEKS = 26;
const lastRead = () => {
  try {
    return sessionStorage.getItem(READ_KEY);
  } catch {
    return null;
  }
};
const storeRead = (report: string) => {
  try {
    sessionStorage.setItem(READ_KEY, report);
  } catch {
    /* The report then simply comes back after a reload. */
  }
};
const openJournal = () => window.dispatchEvent(new Event("sm1900:journal"));
/** The card is about to disappear: keep keyboard focus on the page. */
const keepFocus = () => document.getElementById("main")?.focus({ preventScroll: true });

/** Card on the home screen: the offer once, then a short report after each new year. */
export function PaceHome(): ReactNode {
  const g = useGame();
  const guided = useTutorial();
  const v = g.view;
  if (!v?.renewed || g.room || v.over || guided || !paceReady(v.t)) return null;
  return v.lab.features?.pace ? <YearCard /> : <OfferCard />;
}

function OfferCard() {
  const g = useView();
  const { pick, money } = useI18n();
  const hand = (m: number) => {
    keepFocus();
    g.send({ type: "pace", m, n: DEFAULT_PACE_CAP });
  };
  return (
    <section className="pace-card" aria-labelledby="pace-offer">
      <h2 id="pace-offer">
        <ClipboardList size={18} aria-hidden />
        {pick("Küçük işleri ekibe devret|Hand the small jobs to the team")}
      </h2>
      <p>
        {pick(
          "Kurumun artık günlük işleri çekip çevirecek kadar oturdu. Onarım, sözleşme, karşı teklif ve fon başvurusu seni bekletmesin; araştırma ve yayın kararları sende kalır.|Your institute is now settled enough to run its daily errands. Repairs, contracts, counter-offers and grant applications need not wait for you; research and publication stay your decisions.",
        )}
      </p>
      <div className="pace-actions">
        <button type="button" className="btn btn-primary" disabled={g.isBusy} onClick={() => hand(ALL_CHORES)}>
          {format(pick("Hepsini devret · yılda en çok {cap}|Hand over all · up to {cap} a year"), {
            cap: money(DEFAULT_PACE_CAP),
          })}
        </button>
        <button type="button" className="btn" onClick={openJournal}>
          {pick("İşleri kendim seçeyim|Choose the jobs")}
        </button>
        <button type="button" className="btn" disabled={g.isBusy} onClick={() => hand(0)}>
          {pick("Şimdi değil|Not now")}
        </button>
      </div>
    </section>
  );
}

function YearCard() {
  const { view: v, opening } = useView();
  const { pick } = useI18n();
  const [read, setRead] = useState(lastRead);
  const last = v.lab.features?.pace?.last;
  const fresh = last && last.year === yearAt(v.t) - 1 && yearAt(v.t - REPORT_WEEKS) !== yearAt(v.t);
  const report = `${opening?.seed}/${last?.year}`;
  if (!last || !fresh || !jobsDone(last) || read === report) return null;
  return (
    <section className="pace-card" aria-labelledby="pace-year">
      <h2 id="pace-year">
        <ClipboardList size={18} aria-hidden />
        {format(pick("Ekibin {year} defteri|The team’s book for {year}"), { year: last.year })}
      </h2>
      <Tally tally={last} />
      <div className="pace-actions">
        <button
          type="button"
          className="btn"
          onClick={() => {
            keepFocus();
            storeRead(report);
            setRead(report);
          }}
        >
          {pick("Tamam|OK")}
        </button>
        <button type="button" className="btn" onClick={openJournal}>
          {pick("Ayrıntılar ve ayarlar|Details and settings")}
        </button>
      </div>
    </section>
  );
}

/** Section of the institute journal dialog. */
export function PaceJournal(): ReactNode {
  const { view: v } = useView();
  if (!v.renewed || v.over || !paceReady(v.t)) return null;
  return <TeamRoster />;
}

/** This feature needs no dialog of its own. */
export function PaceOverlay(): ReactNode {
  return null;
}

/** How much faster than the founding years a project runs, beside the other efficiency figures. */
export function PaceSpeed(): ReactNode {
  const { view: v } = useView();
  const { pick, num } = useI18n();
  if (!v.renewed) return null;
  const parts = paceParts(v.lab, v.t);
  if (!parts.methods) return null;
  return (
    <p className="hint">
      {pick("Çağın yöntemleri|Methods of the age")} ×{num(1 + parts.methods, 2)}
      {parts.experience > 0 && (
        <>
          {" · "}
          {pick("ekibin yayın deneyimi|the team’s publishing record")} +{num(parts.experience, 2)}
        </>
      )}
      {" · "}
      {pick("güncel cihazla ek|extra with an up-to-date instrument")} +{num(CURRENT_EXTRA, 2)}
    </p>
  );
}
