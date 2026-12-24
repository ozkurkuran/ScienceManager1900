import {
  CHORES,
  DEFAULT_PACE_CAP,
  PACE_CAPS,
  choreBit,
  type Chore,
  type PaceJob,
  type PaceTally,
} from "../../../../../packages/engine";
import { Toggle } from "../../components/ui";
import { useView } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { useNames } from "../../screens/common";

const CHORE_TEXT: Record<Chore, { name: string; hint: string }> = {
  service: {
    name: "Onarım ve bakım|Repairs and upkeep",
    hint: "Bozulan cihazı aynı hafta onarır, yıpranmış cihazı arızalanmadan kalibre eder.|Repairs a broken instrument the same week and calibrates a worn one before it fails.",
  },
  contracts: {
    name: "Sözleşme yenileme|Contract renewals",
    hint: "Süresi dolmak üzere olan araştırmacının sözleşmesini yeniler.|Renews the contract of a researcher whose term is about to end.",
  },
  offers: {
    name: "Karşı teklif|Counter-offers",
    hint: "Rakip bir kurum araştırmacını isterse karşı teklif verir.|Answers when a rival institute approaches one of your researchers.",
  },
  grants: {
    name: "Fon başvurusu|Grant applications",
    hint: "Açılan her fona hemen başvurur.|Applies to every fund as soon as it opens.",
  },
};

const JOB_TEXT: Record<string, string> = {
  repair: "{x} onarıldı|{x} repaired",
  calibrate: "{x} kalibre edildi|{x} calibrated",
  renew: "{x}: sözleşme yenilendi|{x}: contract renewed",
  counter: "{x}: karşı teklif verildi|{x}: counter-offer made",
  won: "Fon başvurusu kabul edildi|Grant application accepted",
  refused: "Fon başvurusu reddedildi|Grant application refused",
};

const jobKey = ({ type, amount }: PaceJob): string =>
  type !== "grant" ? type : amount > 0 ? "won" : "refused";

/** What the team did in one year: jobs per chore, money out and in. */
export function Tally({ tally }: { tally: PaceTally }) {
  const { pick, money } = useI18n();
  const rows = CHORES.map((chore, i) => ({ chore, n: tally.jobs[i] })).filter((row) => row.n > 0);
  return (
    <ul className="pace-tally">
      {rows.map(({ chore, n }) => (
        <li key={chore}>
          <b className="mono">{n}</b> {pick(CHORE_TEXT[chore].name)}
        </li>
      ))}
      {tally.spent > 0 && (
        <li>
          {pick("Harcama|Spent")} <b className="mono">{money(tally.spent)}</b>
        </li>
      )}
      {tally.earned > 0 && (
        <li>
          {pick("Gelir|Earned")} <b className="mono">{money(tally.earned)}</b>
        </li>
      )}
    </ul>
  );
}

function Recent({ jobs }: { jobs: PaceJob[] }) {
  const { pick, money, day } = useI18n();
  const names = useNames();
  const subject = (job: PaceJob) =>
    job.type === "repair" || job.type === "calibrate"
      ? names.model(job.ref)
      : names.person(0, job.ref);
  return (
    <ol className="pace-recent">
      {jobs.map((job, i) => (
        <li key={`${job.t}-${job.type}-${job.ref}-${i}`}>
          <time className="mono">{day(job.t)}</time>
          <span>{format(pick(JOB_TEXT[jobKey(job)]), { x: subject(job) })}</span>
          {job.amount !== 0 && <span className="mono">{money(job.amount)}</span>}
        </li>
      ))}
    </ol>
  );
}

/** The duty roster: which small jobs the team runs, how much it may spend, what it did. */
export function TeamRoster() {
  const g = useView();
  const { pick, money } = useI18n();
  const state = g.view.lab.features?.pace;
  const on = state?.on ?? 0;
  const cap = state?.cap ?? DEFAULT_PACE_CAP;
  const spent = state?.now.spent ?? 0;
  const save = (m: number, n: number) => {
    if (!g.isBusy) g.send({ type: "pace", m, n });
  };
  return (
    <article className="pace-roster" aria-labelledby="pace-roster">
      <h3 id="pace-roster">{pick("Ekibe devredilen işler|Jobs handed to the team")}</h3>
      <p>
        {pick(
          "İşaretlediğin küçük işler her hafta kendiliğinden yapılır ve zamanı durdurmaz. Konu seçimi, yayın, alım ve işe alım sende kalır. Bütün kurumu bir süreliğine bırakmak istersen “Yönetimi devret” ayrı bir seçenektir.|The small jobs you tick are done every week and no longer stop time. Topics, papers, purchases and hiring stay with you. To leave the whole institute for a while, use “Delegate” instead.",
        )}
      </p>
      <div className="pace-chores">
        {CHORES.map((chore) => (
          <Toggle
            key={chore}
            checked={!!(on & choreBit(chore))}
            onChange={() => save(on ^ choreBit(chore), cap)}
            label={pick(CHORE_TEXT[chore].name)}
            hint={pick(CHORE_TEXT[chore].hint)}
          />
        ))}
      </div>
      <label>
        {pick("Yıllık harcama sınırı|Yearly spending limit")}
        <select
          value={cap}
          disabled={g.isBusy || !state}
          onChange={(e) => save(on, Number(e.target.value))}
        >
          {PACE_CAPS.map((n) => (
            <option key={n} value={n}>
              {money(n)}
            </option>
          ))}
        </select>
      </label>
      <small>
        {pick(
          "Sınır dolarsa ya da kasada 12 haftalık giderden az para kalacaksa iş sana bırakılır.|When the limit is used up, or less than 12 weeks of expenses would remain, the job comes back to you.",
        )}
      </small>
      {on > 0 && (
        <p className="pace-budget">
          <span>
            {pick("Bu yıl harcanan|Spent this year")}{" "}
            <b className="mono">
              {money(spent)} / {money(cap)}
            </b>
          </span>
          <meter min={0} max={cap} value={spent} aria-label={pick("Bu yıl harcanan|Spent this year")} />
        </p>
      )}
      {state && state.recent.length > 0 && (
        <>
          <h4>{pick("Son yapılan işler|Latest jobs")}</h4>
          <Recent jobs={state.recent} />
        </>
      )}
    </article>
  );
}
