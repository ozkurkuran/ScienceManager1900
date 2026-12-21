import { useState } from "react";
import {
  active,
  burn,
  fieldBonus,
  fieldOf,
  idleSurcharge,
  jobFor,
  matchesField,
  member,
  models,
  nearbyBonus,
  nextMeeting,
  paidWorkOffer,
  places,
  postage,
  researchScale,
  tuition,
} from "../../../../../packages/engine";
import { disciplines, names as fieldNames } from "../../../../../packages/content";
import type { Command } from "../../../../../packages/contracts";
import { useView } from "../../game/client";
import { runway, setupCost } from "../../game/selectors";
import { runwayAfter } from "../../game/runwayAfter";
import { RunwayChange } from "./RunwayChange";
import { useI18n } from "../../i18n";
import { Link } from "../../router";
import { useNames } from "../../screens/common";

/** How well a task's field suits the researcher; drives the card's colour. */
type Fit = { tone: "high" | "mid" | "low" | "cost" | "info"; text: string };
type Task = {
  id: string;
  title: string;
  sub: string;
  fit?: Fit;
  action: Command;
  button: string;
  /** One-off fee the task takes from cash; shown as the runway change. */
  cost?: number;
  /** Instrument and method choices of a new research card. */
  options?: Command[];
};

/** Graphic text never shows circumflex letters (design rule 10): "tezgahı", not the hatted form. */
const noCircumflex = (text: string) => text.normalize("NFD").replace(/\u0302/g, "").normalize("NFC");

/** Research cards shown before "show all"; the rest stay one click away. */
const FIRST_TOPICS = 3;

/**
 * Task cards for one researcher. Every card names the task, what it costs and
 * how well it suits the researcher's field, and carries its own button.
 */
export function StaffTasks({ slot }: { slot: number }) {
  const g = useView(),
    v = g.view,
    l = v.lab;
  const { pick, t, money, day } = useI18n(),
    names = useNames();
  const person = member(l.institute, slot),
    job = jobFor(l, slot),
    booking = l.paidWork?.slot === slot ? l.paidWork : undefined;
  const [methods, setMethods] = useState<Record<number, string>>({});
  const [everyTopic, showEveryTopic] = useState(false);
  const locked = g.isBusy || g.isReady || v.over;
  const surcharge = l.management ? idleSurcharge(l, "staff") : 0;
  const limit = researchScale(l).teamLimit;
  const fieldName = (q: number) => pick(fieldNames[disciplines[fieldOf(q, v.science)]]);
  // Science topics already lead with their field; others get it prefixed.
  const topicTitle = (q: number) => {
    const field = fieldName(q),
      topic = names.topic(q);
    return topic.startsWith(field) ? topic : field + " · " + topic;
  };
  const fitFor = (q: number): Fit => {
    const f = fieldOf(q, v.science);
    if (matchesField(person, f))
      return { tone: "high", text: pick("Alan uyumu yüksek · uzmanlık dalı|Strong field match · specialty") };
    if (fieldBonus(person, f) > 0 || nearbyBonus(person, f) > 0)
      return { tone: "mid", text: pick("Alan uyumu orta · yakın deneyim|Fair field match · related experience") };
    return { tone: "low", text: pick("Alan uyumu düşük · öğrenerek çalışır|Weak field match · learns on the job") };
  };
  const anyField: Fit = { tone: "info", text: pick("Dal fark etmez|Any field") };
  const before = runway(l.cash, burn(l));
  const idleCost: Fit | undefined = surcharge
    ? { tone: "cost", text: "+" + money(surcharge) + pick("/hf ek gider sürer|/wk extra cost continues") }
    : undefined;

  const topics = new Map<number, Command[]>();
  const research: Task[] = [],
    training: Task[] = [],
    outreach: Task[] = [];
  for (const a of g.acts) {
    if (a.type === "open" && !job && !booking) {
      const list = topics.get(a.q!) ?? [];
      topics.set(a.q!, [...list, a]);
    }
    if (a.i !== slot) continue;
    switch (a.type) {
      case "paidWork": {
        const offer = paidWorkOffer(l, v.t, slot)!;
        training.push({
          id: "paid-work",
          title: pick(offer.title),
          sub: pick("Ücretli iş · 1 hafta · Hafta sonunda ödenir|Paid work · 1 week · Paid at the end of the week"),
          fit: { tone: "info", text: "+" + money(offer.payment) },
          action: a,
          button: pick("Kabul et|Accept"),
        });
        break;
      }
      case "assign": {
        const p = l.projects.find((x) => active(x) && x.q === a.q);
        research.push({
          id: "join-" + a.q,
          title: topicTitle(a.q!),
          sub:
            pick("Süren araştırma|Running research") +
            " · " +
            pick("ekip|team") +
            " " +
            (p?.team.length ?? 0) +
            "/" +
            limit +
            (p ? " · " + p.team.map((i) => names.person(i)).join(", ") : ""),
          fit: fitFor(a.q!),
          action: a,
          button: pick("Ekibe ekle|Add to team"),
        });
        break;
      }
      case "remove":
        research.push({
          id: "leave",
          title: pick("Boşta bırak|Leave idle"),
          sub: pick("Proje ekibinden ayrıl|Leave project team") + " · " + names.topic(a.q!),
          fit: idleCost,
          action: a,
          button: pick("Ekipten ayır|Take off team"),
        });
        break;
      case "train":
        training.push({
          id: "train",
          title: pick("Eğitime gönder|Send to training"),
          sub:
            pick("Standart eğitim|Standard training") +
            " · " +
            t("staff.skill") +
            " +" +
            Math.min(2, 20 - person.skill) +
            " · " +
            pick("Ücret|Fee") +
            " " +
            money(tuition),
          fit: { tone: "info", text: pick("Dal fark etmez · ustalığı artırır|Any field · raises skill") },
          cost: tuition,
          action: a,
          button: pick("Eğitime gönder|Send to training"),
        });
        break;
      case "study": {
        const course = models.find((m) => m.code === a.d);
        if (course)
          training.push({
            id: "study-" + a.d,
            title: pick(course.title),
            sub:
              pick("Eğitim modeli|Training model") +
              " · " +
              t("staff.skill") +
              " +" +
              Math.min(course.gain, 20 - person.skill) +
              " · " +
              pick("Haftalık öğrenme|Weekly learning") +
              " +" +
              course.learning +
              " · " +
              pick("Ücret|Fee") +
              " " +
              money(course.fee),
            fit: { tone: "info", text: pick("Dal fark etmez · ustalığı artırır|Any field · raises skill") },
            cost: course.fee,
            action: a,
            button: pick("Modeli uygula|Apply model"),
          });
        break;
      }
      case "conference": {
        const m = nextMeeting(v.t);
        outreach.push({
          id: "conference",
          title: pick("Konferansa katıl|Attend conference") + " · " + pick(places[m.host]),
          sub: day(m.due) + " · " + pick("Ücret|Fee") + " " + money(m.cost),
          fit: anyField,
          cost: m.cost,
          action: a,
          button: pick("Katıl|Attend"),
        });
        break;
      }
      case "write":
        outreach.push({
          id: "write-" + a.d,
          title: pick("İş birliği mektubu|Collaboration letter") + " · " + pick(places[a.d!]),
          sub: pick("Posta|Postage") + " " + money(postage(a.d!)),
          fit: anyField,
          cost: postage(a.d!),
          action: a,
          button: pick("Mektubu gönder|Send letter"),
        });
        break;
    }
  }
  const proposals: Task[] = Array.from(topics, ([q, options]) => ({
    id: "open-" + q,
    title: topicTitle(q),
    sub:
      pick("Tekliflerden yeni araştırma başlat|Start new research from proposals") +
      " · " +
      pick("ekip|team") +
      " 0/" +
      limit +
      " · " +
      pick("Kurulum bedeli|Setup cost") +
      " " +
      money(setupCost(v, q)),
    fit: fitFor(q),
    action: options[0],
    options,
    button: pick("Başlat ve ata|Start and assign"),
  }));
  // Specialty first: the best-suited proposals lead the list.
  const rank = { high: 0, mid: 1, low: 2, cost: 3, info: 3 };
  proposals.sort((a, c) => rank[a.fit!.tone] - rank[c.fit!.tone]);
  const shownTopics = everyTopic ? proposals : proposals.slice(0, FIRST_TOPICS);
  const key = (a: Command) => a.d + "-" + a.m;
  const commandOf = (task: Task) => {
    if (!task.options) return task.action;
    const chosen = methods[task.action.q!];
    const option = task.options.find((a) => key(a) === chosen) ?? task.options[0];
    return { ...option, i: slot };
  };
  // Starting research also adds a running project to the weekly burn.
  const afterOf = (task: Task) => {
    if (!task.options) return runwayAfter(l, { cost: task.cost });
    const c = commandOf(task);
    return runwayAfter(l, { cost: setupCost(v, c.q!), open: { q: c.q!, d: c.d!, m: c.m!, lead: slot } });
  };
  const pending = l.institute.events.filter((e) => e.person === person.id && e.due > v.t);
  const card = (task: Task) => (
    <article key={task.id} className="g-task" data-task={task.id} data-fit={task.fit?.tone}>
      <div className="g-task-text">
        <strong>{task.title}</strong>
        <span>{task.sub}</span>
        {task.fit && <b className="g-task-fit">{task.fit.text}</b>}
        {(task.options || task.cost !== undefined) && (
          <RunwayChange before={before} after={afterOf(task)} label />
        )}
        {task.options && task.options.length > 1 && (
          <label className="g-task-method">
            {pick("Cihaz ve yöntem|Instrument and method")}
            <select
              disabled={locked}
              value={key(commandOf(task))}
              onChange={(e) => setMethods({ ...methods, [task.action.q!]: e.target.value })}
            >
              {task.options.map((a) => (
                <option key={key(a)} value={key(a)}>
                  {noCircumflex(names.device(a.d!) + " · " + names.method(a.q!, a.m!))}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <button
        type="button"
        className={task.options ? "btn btn-primary" : "btn"}
        disabled={locked}
        onClick={() => g.send(commandOf(task))}
      >
        {task.button}
      </button>
    </article>
  );
  const nothing = !proposals.length && !research.length && !training.length && !outreach.length;
  return (
    <section className="staff-tasks" aria-label={names.person(slot)}>
      <div role="status" className="g-task-status">
        {job ? (
          <Link to={"/research/" + job.q}>{names.topic(job.q)}</Link>
        ) : booking ? (
          <span>
            {pick("Ücretli iş|Paid work")} · {pick(booking.title)} · {day(v.t + 1)} · +{money(booking.payment)}
          </span>
        ) : (
          pick("Boşta|Available")
        )}
        {person.training > v.t && (
          <div>
            {pick("Sonraki eğitim|Next training")} · {day(person.training)}
          </div>
        )}
        {pending.map((e) => (
          <div key={e.kind + "-" + e.host + "-" + e.sent}>
            {e.kind === "meeting" ? pick("Konferans|Conference") : pick("Mektup|Letter")} · {pick(places[e.host])} ·{" "}
            {day(e.due)}
          </div>
        ))}
      </div>
      {job && job.team.length === 1 && (
        <small>
          {pick(
            "Ayrılmak için önce ekibe bir araştırmacı daha katılmalı.|Another researcher must join before this one can leave.",
          )}
        </small>
      )}
      <h4 className="g-task-heading">{pick("Görev ver|Assign task")}</h4>
      {shownTopics.map(card)}
      {proposals.length > FIRST_TOPICS && (
        <button type="button" className="g-task-more" onClick={() => showEveryTopic(!everyTopic)}>
          {everyTopic
            ? pick("Daha az teklif göster|Show fewer proposals")
            : pick("Tüm teklifler|All proposals") + " · " + proposals.length}
        </button>
      )}
      {research.map(card)}
      {training.map(card)}
      {outreach.length > 0 && (
        <details className="g-task-group">
          <summary>
            {pick("Bilimsel ilişkiler|Academic relations")} · {outreach.length}
          </summary>
          {outreach.map(card)}
        </details>
      )}
      {!job && !booking && (
        <article className="g-task" data-task="idle" data-fit={idleCost?.tone}>
          <div className="g-task-text">
            <strong>{pick("Boşta bırak|Leave idle")}</strong>
            <span>{pick("Sonra karar ver|Decide later")}</span>
            {idleCost && <b className="g-task-fit">{idleCost.text}</b>}
          </div>
        </article>
      )}
      {nothing && <p>{pick("Şu anda uygun görev yok.|No tasks available right now.")}</p>}
    </section>
  );
}
