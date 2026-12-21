import { ArchiveIndex } from "./ArchiveIndex";
import { Link } from "../router";
import { useState } from "react";
import { fields, names } from "../../../../packages/content";
import scientists from "../../../../packages/content/scientists.json";
import education from "../../../../packages/content/education.json";
import { yearAt } from "../../../../packages/engine";
import { useView } from "../game/client";
import { useI18n } from "../i18n";
import { Card } from "./ui";

const periods = [...new Map(scientists.map((p) => [p.start, p.end]))].reverse();

export function FieldArchive({ initial }: { initial?: string }) {
  const { view } = useView();
  const { t, pick } = useI18n();
  const [field, setField] = useState(
    initial ?? fields[view.departments?.[0] ?? 0],
  );
  const [period, setPeriod] = useState(0);
  const [query, setQuery] = useState("");
  const year = yearAt(view.t);
  const search = query
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i");
  const matches = (text: string) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replaceAll("ı", "i")
      .includes(search);
  const people = scientists
    .filter(
      (p) =>
        p.fields.includes(field) &&
        (period ? p.start === period : p.start <= year) &&
        matches([p.name, p.subject, p.id, p.source].join(" ")),
    )
    .reverse();
  const courses = education
    .filter(
      (e) =>
        e.fields.includes(field) &&
        e.year <=
          (period ? periods.find(([start]) => start === period)![1] : year) &&
        matches(e.title + " " + e.id),
    )
    .reverse();
  return (
    <Card>
      <ArchiveIndex />
      <details className="chapter">
        <summary>
          {pick("Bilim insanları ve eğitim|Scientists and education")} ·{" "}
          {pick(names[field])} · SCI/EDU
        </summary>
        <div className="grid-cards">
          <label className="field">
            {pick("Bilim dalı|Discipline")}
            <select value={field} onChange={(e) => setField(e.target.value)}>
              {fields.map((f) => (
                <option key={f} value={f}>
                  {pick(names[f])}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {pick("Arşiv dönemi|Archive period")}
            <select
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
            >
              <option value={0}>
                {pick("Kariyer yılına kadar|Through career year")} · {year}
              </option>
              {periods.map(([start, end]) => (
                <option key={start} value={start}>
                  {start}–{end}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {pick("Ad, uzmanlık veya kayıt kodu|Name, specialty or record ID")}
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
        <p className="hint">
          {pick(
            "Profiller rapor dönemine aittir. Eğitim kayıtları seçilen dönemin sonuna kadar birikir. Puanlar kurgusaldır. İşe alım ve eğitim seçeneklerini kariyer yılı belirler.|Profiles are grouped by report period. Education includes all entries up to the end of the selection. Scores are fictional. Your career year determines hiring and training options.",
          )}
        </p>
        <div className="grid-cards">
          <section>
            <h3>
              SCI · {pick("Araştırmacılar|Researchers")} ({people.length})
            </h3>
            <Link className="btn" to="/staff">
              {pick("Dönemin adaylarını gör|View current candidates")}
            </Link>
            {people.map((p) => (
              <div className="goal-summary" key={p.id}>
                <strong>{p.name}</strong> · {p.start}–{p.end}
                <p>{pick(p.subject)}</p>
                <p className="muted">
                  {p.fields.map((f) => pick(names[f])).join(" · ")}
                </p>
                <small>
                  {p.id} · {p.source} · {t("archive.collaboration")}{" "}
                  {p.collaboration}/100
                </small>
              </div>
            ))}
          </section>
          <section>
            <h3>
              EDU · {pick("Eğitim ve kariyer|Education and careers")} (
              {courses.length})
            </h3>
            <Link className="btn" to="/scientists">
              {pick("Eğitim modeli uygula|Apply a training model")}
            </Link>
            {courses.map((e) => (
              <div className="goal-summary" key={e.id}>
                <strong>
                  {e.year} · {pick(e.title)}
                </strong>
                <p>
                  {pick("Yetiştirme hızı|Training speed")} {e.speed} ·{" "}
                  {pick("Kalite artışı|Quality gain")} {e.quality} ·{" "}
                  {pick("Maliyet|Cost")} {e.cost}
                </p>
                <small>
                  {e.id} · {pick("100 üzerinden|Out of 100")}
                </small>
              </div>
            ))}
          </section>
        </div>
      </details>
    </Card>
  );
}
