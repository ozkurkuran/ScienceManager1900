import {HistoricalPanel} from "./HistoricalPanel";
import { useState, useRef, useEffect } from "react";
import { BookOpen, Trophy, Check, X, Mail } from "lucide-react";
import { b, demo } from "../../../../packages/content";
import {
  careerGoal,
  goalMet,
  fieldOf,
  member,
  motivation,
  fatigue,
  traits,
  scenarios,
  visits,
  invitationTerms,
  race,
  installment,
} from "../../../../packages/engine";
import { useView, useGame } from "../game/client";
import { useI18n } from "../i18n";
import { useNames } from "../screens/common";
import { eligible, type Goal, type Halt } from "../game/advance";
import { ownPapers } from "../game/selectors";
import { labName } from "../game/identity";
import { BuildingScene } from "./BuildingScene";
import { UnlockTopics } from "./UnlockTopics";
import "./CareerTools.css";

export const stops: Record<Halt, string> = {
  reading: "Yeni sonuç alındı|New result collected",
  ready: "Derginin asgari veri koşulu karşılandı|Minimum data requirement met",
  review: "Hakem kararı geldi|Review complete",
  event: "Önemli olay|Important event",
  critical:
    "Önemli gelişme nedeniyle durdu|Paused for an important development",
  limit: "52 haftalık sınıra ulaşıldı|52-week limit reached",
  blocked: "Proje durdu|Project stopped",
};

export function HaltNote() {
  const { halt, weekReport } = useView(),
    { pick, t } = useI18n();
  if (!halt || !weekReport) return null;
  return (
    <strong role="status">
      {t("common.weeks", { n: weekReport.to - weekReport.from + 1 })} ·{" "}
      {pick(stops[halt])}
    </strong>
  );
}

export function CareerBar() {
  const g = useView(),
    l = g.view.lab,
    { pick: x } = useI18n();
  if (g.room || g.view.over) return null;
  const invite = invitationTerms(l);
  return (
    <div className="career-bar">
      {l.life && (
        <button
          type="button"
          className={invite ? "urgent" : ""}
          onClick={() => {
            g.setSpeed(0);
            window.dispatchEvent(new Event("sm1900:journal"));
          }}
        >
          {invite ? <Mail size={16} /> : <BookOpen size={16} />}
          {invite?.crisis
            ? x("Arşivi kurtar|Rescue the archive")
            : invite
              ? x("Davet geldi · Yanıtla|Invitation · Respond")
              : x("Kurum günlüğü|Institute journal")}
          {!invite && (
            <>
              {" "}
              · <Trophy size={14} /> {l.life.wins}
            </>
          )}
        </button>
      )}
      {l.history && <button type="button" className={l.history.pending.length && g.view.t>=16?"urgent":""} onClick={()=>{g.setSpeed(0);window.dispatchEvent(new Event("sm1900:history"))}}>
        {x("Tarih gündemi|Historical agenda")} {l.history.pending.length>0&&"· "+l.history.pending.length}
      </button>}
    </div>
  );
}

function Advance({ close }: { close: () => void }) {
  const g = useView(),
    { view: v } = g,
    n = useNames(),
    { pick: x } = useI18n();
  const [q, select] = useState<number>();
  const projects = v.lab.projects.filter(
    (p) => p.status === "review" || p.status === "active",
  );
  const route = Number(location.hash.match(/^#\/research\/(\d+)(?:\?|$)/)?.[1]);
  const p = projects.find((row) => row.q === (q ?? route)) ?? projects[0];
  const labels: Record<Goal, string> = {
    reading:
      "Sonraki ölçüm veya analize kadar|Until the next reading or analysis",
    ready:
      "Araştırma gönderime hazır olana kadar|Until the research is ready to submit",
    review: "Hakem kararına kadar|Until the review decision",
    event: "Önemli bir olaya kadar|Until an important event",
  };
  return (
    <>
      <p>
        {x(
          "Yalnızca zaman ilerler. Her hafta giderler ödenir. Önemli bir gelişmede veya en geç 52 hafta sonra durursun.|Only time advances. Expenses are paid weekly. Play pauses for important developments or after 52 weeks.",
        )}
      </p>
      {p && (
        <label>
          {x("Proje|Project")}
          <select value={p.q} onChange={(e) => select(Number(e.target.value))}>
            {projects.map((row) => (
              <option key={row.q} value={row.q}>
                {n.topic(row.q)}
              </option>
            ))}
          </select>
        </label>
      )}
      <button
        className="btn"
        disabled={g.isBusy}
        onClick={() => {
          close();
          g.endWeek();
        }}
      >
        {x("Bir hafta ilerle|Advance one week")}
      </button>
      {(["reading", "ready", "review", "event"] as const).map((goal) => (
        <button
          className="btn btn-primary"
          key={goal}
          disabled={
            g.isBusy || (goal !== "event" && (!p || !eligible(v, p, goal)))
          }
          onClick={() => {
            close();
            g.send({
              type: "skip",
              goal,
              q: goal === "event" ? undefined : p?.q,
            });
          }}
        >
          {x(labels[goal])}
        </button>
      ))}
      <small>
        {!p
          ? x(
              "Proje hedefleri için bir araştırma başlat.|Start a project to enable research targets.",
            )
          : p.status === "review"
            ? x(
                "Hakem incelemesi sırasında veri toplanmaz.|Data collection pauses during review.",
              )
            : v.lab.devices[p.d]?.broken
              ? x(
                  "Devam etmek için cihazı onar.|Repair the device to continue.",
                )
              : x(
                  "Hazır olma hedefi ilk derginin veri koşuludur. Makaleyi kendin gönderirsin.|Readiness means meeting the first journal’s minimum data requirement. You submit the paper yourself.",
                )}
      </small>
    </>
  );
}

function Showcase({
  papers,
  victories,
}: {
  papers: number;
  victories: number;
}) {
  const { pick: x } = useI18n();
  return (
    <svg
      className="career-shelf"
      viewBox="0 0 440 62"
      role="img"
      aria-label={x(
        "Yayın arşivi ve kazanılan kupalar|Publication archive and trophies",
      )}
    >
      <rect width="440" height="62" rx="4" fill="#644737" />
      <path fill="#302929" d="M6 6h282v48H6zM294 6h140v48H294z" />
      <path stroke="#c3985b" d="M2 3h436M2 57h436" />
      {Array.from({ length: Math.min(25, papers) }, (_, i) => {
        const h = 30 + ((i * 7) % 13);
        return (
          <g key={i} transform={`translate(${10 + i * 11},${54 - h})`}>
            <rect
              width="10"
              height={h}
              rx="1"
              fill={["#3e6866", "#944937", "#b47c42", "#465c82"][i % 4]}
            />
            <path stroke="#eacf95" d={`M1 4h8M1 8h8M1 ${h - 5}h8`} />
            <rect x="3" y="12" width="4" height="9" fill="#f1dfb2" />
          </g>
        );
      })}
      {Array.from({ length: Math.min(4, victories) }, (_, i) => (
        <g key={i} transform={`translate(${298 + 34 * i},13)`}>
          <path
            d="M7 5H2Q2 16 11 16M23 5H28Q28 16 19 16"
            stroke="#daa348"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M5 2H25Q24 19 17 20V30H22V34H8V30H13V20Q6 19 5 2"
            fill="#e6af4d"
          />
          <path d="M9 5L11 14M8 3H23" stroke="#fff1b7" strokeWidth="2" />
          <rect x="5" y="34" width="20" height="7" fill="#9a6445" />
          <path d="M10 37H20" stroke="#f4d899" strokeWidth="3" />
        </g>
      ))}
    </svg>
  );
}
function Journal() {
  const g = useView(),
    v = g.view,
    l = v.lab,
    h = l.life!,
    n = useNames(),
    { pick: x, money, day } = useI18n();
  const offer = h.invitation,
    terms = invitationTerms(l),
    last = h.lastRace;
  const end = v.t - (v.t % 52) + 52,
    score = race(v.papers, end, h.rival);
  const papers = ownPapers(v).length;
  const [slot, choose] = useState(l.staff[0]);
  const current = l.staff.includes(slot) ? slot : l.staff[0];
  const person = member(l.institute, current);
  const project = l.projects.find(
    (p) => p.status === "active" && p.team.includes(current),
  );
  const happy =
    project && goalMet(person, project, fieldOf(project.q, v.science));
  return (
    <>
      {!terms && h.response && (
        <p className="career-receipt" role="status">
          {day(h.response.week)} · {x(visits[h.response.kind][0])} ·{" "}
          {h.response.accepted
            ? x(visits[h.response.kind][1]) + " · " + money(h.response.amount)
            : h.response.kind === 4
              ? x("Ekip arşivi kurtardı|Team rescued the archive")
              : x("Dinlenme seçildi|Rest chosen")}
        </p>
      )}
      {offer && terms && (
        <article className="visit">
          <h3>{x(visits[offer.kind][0])}</h3>
          <p>
            {n.person(offer.slot)} · {x(traits[terms.p.trait])} ·{" "}
            {day(offer.due)} {x("son gün|deadline")}
          </p>
          {terms.crisis ? (
            <>
              <p>
                {x(
                  "Süre dolarsa ekip arşivi kurtarır. Araştırmacının yorgunluğu 15 puan artar.|If time runs out the team will rescue the archive, raising the researcher’s fatigue by 15.",
                )}
              </p>
              <button
                className="btn btn-primary"
                disabled={g.isBusy || l.cash + terms.pay < 0}
                onClick={() => g.send({ type: "visit", i: 1 })}
              >
                {x(visits[offer.kind][1])} · {money(-terms.pay)}
              </button>
              <button
                className="btn"
                disabled={g.isBusy}
                onClick={() => g.send({ type: "visit", i: 0 })}
              >
                {x(
                  "Ekiple kurtar · Yorgunluk +15|Rescue with team · Fatigue +15",
                )}
              </button>
            </>
          ) : (
            <>
              <p>
                {terms.match &&
                  x(
                    "Kişiliğine uygun. Sadakat +2. |Good personality fit. Loyalty +2. ",
                  )}
                +{money(terms.pay)} · {x("Ün|Fame")} +{terms.match ? 2 : 1} ·{" "}
                {x("Yorgunluk|Fatigue")} +{terms.fatigue}
              </p>
              <button
                className="btn btn-primary"
                disabled={g.isBusy}
                onClick={() => g.send({ type: "visit", i: 1 })}
              >
                {x(visits[offer.kind][1])}
              </button>
              <button
                className="btn"
                disabled={g.isBusy}
                onClick={() => g.send({ type: "visit", i: 0 })}
              >
                {x(
                  "Dinlenmeyi seç · Motivasyon +5|Choose rest · Motivation +5",
                )}
              </button>
            </>
          )}
        </article>
      )}
      <article>
        <h3>
          {labName(v, 0)} · {x(scenarios[h.start][0])}
        </h3>
        <p>{x(scenarios[h.start][1])}</p>
        {h.debt > 0 && (
          <p>
            {x("Kalan borç|Outstanding debt")} {money(h.debt)} ·{" "}
            {x("Sonraki taksit|Next payment")} {money(installment(l, v.t + 1))}
          </p>
        )}
        <BuildingScene
          level={l.institute.level}
          building={!!l.institute.construction}
          label={labName(v, 0)}
        />
        <small>{x("Yayın rafı ve yarış kupaları|Publications and race trophies")}</small>
        <Showcase papers={papers} victories={h.wins} />
        <div className="career-milestones">
          {[0, 1, 5, 15, 50].map((count, i) => (
            <span className={papers >= count ? "earned" : ""} key={count}>
              <b>{papers >= count ? <Check size={16} /> : count}</b>
              {x(
                [
                  "Kuruluş|Founded",
                  "İlk yayın|First paper",
                  "Araştırma grubu|Research group",
                  "Bilim merkezi|Science centre",
                  "Bilim okulu|Research school",
                ][i],
              )}
            </span>
          ))}
        </div>
        <p>
          {x("Yayın|Papers")} {papers} · {x("Ekip|Team")} {l.staff.length} ·{" "}
          {x("Cihaz|Devices")} {l.devices.length} · {x("Kanat|Wings")}{" "}
          {l.institute.level}
        </p>
      </article>
      <article>
        <h3>
          {x("Yayın yarışı (isteğe bağlı)|Publication race (optional)")} ·{" "}
          {h.wins} {x("galibiyet|wins")}
        </h3>
        <small>
          {x(
            "İsteğe bağlı 52 haftalık karşılaştırma; katılmamak veya odaklanmamak ceza doğurmaz.|Optional 52-week comparison; ignoring it carries no penalty.",
          )}
        </small>
        <label>
          {x("Rakip|Rival")}
          <select
            value={h.rival}
            disabled={v.t % 52 >= 4 || g.isBusy}
            onChange={(e) =>
              g.send({ type: "raceAgainst", i: Number(e.target.value) })
            }
          >
            {demo.labs.slice(1).map((name, i) => (
              <option key={name} value={i + 1}>
                {n.lab(i + 1)}
              </option>
            ))}
          </select>
        </label>
        <div className="race-score">
          <strong>{n.lab(0)}</strong>
          <b>
            {score.ours} – {score.theirs}
          </b>
          <strong>{n.lab(h.rival)}</strong>
        </div>
        <p>
          {day(end)} ·{" "}
          {x(
            "Her 52 haftanın ilk dört haftasında rakibini seç. Dönem sonunda bilinen yayın sayısında öne geçersen ödül kazanırsın.|Choose a rival in the first four weeks of each 52-week period. Lead in known papers published during the period to win.",
          )}{" "}
          +{money(Math.round(b.cash * 0.08))}
        </p>
        {last && (
          <p>
            {x("Son yarış|Last race")} · {n.lab(last.rival)} · {last.ours} –{" "}
            {last.theirs} · +{money(last.reward)}
          </p>
        )}
      </article>
      <article>
        <h3>{x("Ekipten notlar|Team notes")}</h3>
        <select
          aria-label={x("Araştırmacı|Researcher")}
          value={current}
          onChange={(e) => choose(Number(e.target.value))}
        >
          {l.staff.map((i) => (
            <option value={i} key={i}>
              {n.person(i)}
            </option>
          ))}
        </select>
        <p>
          <strong>{x(traits[person.trait])}</strong> · {x(careerGoal(person))}
        </p>
        <blockquote>
          {fatigue(person) > 70
            ? x("Biraz dinlenmeye ihtiyacım var.|I need some time to rest.")
            : happy
              ? x(
                  "Bu projede istediğim gibi çalışabiliyorum.|This project suits how I like to work.",
                )
              : x(
                  [
                    "Kendi alanımdaki bir soruya odaklanmak istiyorum.|I’d like to focus on a question in my field.",
                    "Yeni bir deneyde kör sınama veya hassas ölçüm yapalım.|Let’s try a blind test or precision measurement.",
                    "Bir ekip arkadaşıyla çalışmak isterim.|I’d like to work with a teammate.",
                  ][person.trait],
                )}
        </blockquote>
        <p>
          {x("Motivasyon|Motivation")} {motivation(person)} ·{" "}
          {x("Yorgunluk|Fatigue")} {fatigue(person)} · {x("Sadakat|Loyalty")}{" "}
          {person.loyalty ?? 0}
        </p>
      </article>
    </>
  );
}

export function CareerTools() {
  const g = useGame(),
    { pick: x, t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const [panel, set] = useState<"time" | "life" | "history" | "unlock" | null>(null);
  useEffect(() => {
    const time = () => set("time"),
      life = () => set("life"),history=()=>set("history");
    window.addEventListener("sm1900:history",history);
    const unlock = () => set("unlock");
    window.addEventListener("sm1900:unlock", unlock);
    const leave = () => set(null);
    window.addEventListener("hashchange", leave);
    window.addEventListener("sm1900:advance", time);
    window.addEventListener("sm1900:journal", life);
    return () => {
      window.removeEventListener("hashchange", leave);
      window.removeEventListener("sm1900:advance", time);
      window.removeEventListener("sm1900:journal", life);
      window.removeEventListener("sm1900:history",history);
      window.removeEventListener("sm1900:unlock", unlock);
    };
  }, []);
  useEffect(() => {
    if (panel) ref.current?.showModal();
  }, [panel]);
  if (!g.view || g.room || !panel) return null;
  const close = () => ref.current?.close();
  return (
    <dialog
      ref={ref}
      className="career-modal"
      onClose={() => set(null)}
      aria-labelledby="career-modal-title"
    >
      <header>
        <h2 id="career-modal-title">
          {panel === "time"
            ? t("top.nextEvent")
            : panel==="unlock"?x("Yeni araştırma konusu aç|Open new research topics"):panel==="history"?x("Tarih gündemi|Historical agenda"):x("Kurum günlüğü|Institute journal")}
        </h2>
        <button className="btn" aria-label={t("common.close")} onClick={close}>
          <X size={18} />
        </button>
      </header>
      <div className="career-content">
        {panel === "time" ? (
          <Advance close={close} />
        ) : panel === "unlock" ? (
          <UnlockTopics close={close} />
        ) : (
          panel==="history"&&g.view.lab.history?<HistoricalPanel/>:g.view.lab.life && <Journal />
        )}
      </div>
    </dialog>
  );
}
