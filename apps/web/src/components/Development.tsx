import { useState } from "react";
import { b, fields, names, disciplines } from "../../../../packages/content";
import {
  affinity,
  candidates,
  researchScale,
  coursesFor,
  enroll,
  weeksToSpecialize,
  member,
  models,
  profileFor,
  signingCost, idleSurcharge,
  traits,
  vacantPost,
  yearAt,
} from "../../../../packages/engine";
import { useView } from "../game/client";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { Card } from "./ui";
import { FictionMark } from "../features/chapters/FictionMark";
import { INVENTED_PEOPLE, isInventedPool } from "../features/chapters/future";

/** How specialties open fields and shape speed; shown with recruitment. */
export const SPECIALTY_RULES =
  "İşe aldığın kişinin uzmanlık alanları kalıcı olarak açılır. Tek dalda çalışırken araştırma hızı ×1,15, kendi ölçümlerindeki belirsizlik ×0,90 olur. Birbirine yakın dallarda (fizik ve elektrik, biyoloji ve tıp gibi) bu avantajın çoğu korunur ve yayınların komşu dala deneyim taşır; uzak dallara dağılırsan hız ×0,90'a kadar düşer. Ekipte yakın dalın uzmanı varsa yayın o dala da ortak yayın olarak sayılır. İlk yayınından sonra yayın yaptığın her yeni dal proje ekibine bir kişilik yer ve taban fona onda bir ekler.|Hiring permanently opens the scientist’s specialties. Working in one field gives ×1.15 research speed and ×0.90 uncertainty on your own measurements. Nearby fields (physics and electronics, biology and medicine) keep most of that advantage and your papers carry experience across; scattering over distant fields drops speed to as low as ×0.90. A specialist of a nearby field on the team makes the paper a joint paper in that field too. Each additional published field adds one project seat and one tenth of the base grant.";

export function Recruitment() {
  const g = useView(),
    v = g.view,
    l = v.lab;
  const { pick, money, t } = useI18n();
  const year = yearAt(v.t),
    slot = vacantPost(l);
  const pool = candidates(l, year);
  const scale = researchScale(l);
  const [id, choose] = useState(0);
  const selected = pool.find((p) => p.id === id) ?? pool[0];
  const newFields = selected?.fields.filter(
    (code) => !l.openFields?.includes(disciplines.indexOf(code)),
  );
  // How close each new field is to the institute's open fields.
  const fitOf = (code: string) =>
    Math.max(0, ...(l.openFields ?? []).map((i) => affinity(code, disciplines[i])));
  const fitLabel = (code: string) =>
    pick(
      fitOf(code) >= 0.5
        ? "yakın|close"
        : fitOf(code) >= 0.25
          ? "ilgili|related"
          : "uzak|distant",
    );
  const hire = g.acts.find((c) => c.type === "recruit" && c.d === selected?.id);
  return (
    <Card
      title={
        pick("SCI · Dönemin bilim insanları|SCI · Scientists of the era") +
        " · " +
        year
      }
    >
      {v.campaign && v.departments && (
        <p>
          {l.openFields ? (
            <>
              <strong>{pick("Açık bilim dalları|Open disciplines")}</strong>
              {" · "}{l.openFields.map((i) => pick(names[disciplines[i]])).join(", ")}
              <br />
              {pick("Proje başına en fazla|Team limit per project")} {scale.teamLimit}
              {" · "}{pick("Fon tutarı|Grant amount")} ×{scale.grantFactor}
              <br />
              {pick(SPECIALTY_RULES)}
            </>
          ) : l.multidisciplinary ? (
            <Link className="btn" to="/research/new">
              {pick(
                "Beş dalda araştırma yap|Research across all five disciplines",
              )}
            </Link>
          ) : (
            pick(
              "Her daldan aday alabilirsin. İlk işe alımın tüm dallarda araştırma yapmayı kalıcı olarak açar.|Recruit from any discipline. Your first hire permanently opens research in all fields.",
            )
          )}
        </p>
      )}
      <p className="hint">
        {pick(
          isInventedPool(pool)
            ? INVENTED_PEOPLE.about
            : "Tarihsel profiller kurgusal puanlarla en düşük maaşlı boş kadroya atanır. Dönem sonunda aynı maaşla görevi normal kadro devralır. Her bilim insanını bir kez işe alabilirsin.|Historical figures have fictional ratings and take the lowest-paid open post. A regular researcher takes over at the same pay after the period. Each scientist can be hired once.",
        )}
      </p>
      {selected ? (
        <>
          <label className="field">
            {pick("Bilim insanı seç|Choose a scientist")} ({pool.length})
            <select
              value={selected.id}
              onChange={(e) => choose(+e.target.value)}
            >
              {pool.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.fields.map((f) => pick(names[f])).join(", ")}
                </option>
              ))}
            </select>
          </label>
          <p>
            <strong>{selected.name}</strong> <FictionMark person={selected.id} /> · {selected.start}–{selected.end} ·{" "}
            {pick(selected.subject)}
          </p>
          <p>
            {selected.fields.map((f) => pick(names[f])).join(" · ")} ·{" "}
            {pick(traits[selected.trait])} · {t("staff.skill")} {selected.skill}
            /20
          </p>
          {l.openFields && (
            <p className="hint">
              {newFields?.length
                ? pick("Açılacak dallar|New disciplines") + " · " +
                  newFields
                    .map((code) => pick(names[code]) + " (" + fitLabel(code) + ")")
                    .join(", ")
                : pick("Bu aday mevcut dallarda uzman.|This candidate specializes in fields already open.")}
            </p>
          )}
          {slot === undefined ? (
            <p>
              {pick(
                "Tüm kadrolar dolu. Önce bir kadro aç.|All posts are filled. Free a post first.",
              )}
            </p>
          ) : (
            <>
              <p>
                {t("staff.salary")} · {money(b.salary[slot - 1])} ·{" "}
                {t("staff.hireCost")} {money(signingCost(slot, selected.id))}
                {l.management && <> · {pick("Boşta haftalık ek gider|Weekly idle surcharge")} {money(idleSurcharge(l,"staff"))}</>}
              </p>
              <button
                className="btn btn-primary"
                type="button"
                disabled={g.isBusy || g.isReady || v.over || !hire}
                onClick={() => hire && g.send(hire)}
              >
                {t("staff.hire")} · {selected.name}
              </button>
              {!hire && !v.over && <p>{t("market.noCash")}</p>}
            </>
          )}
        </>
      ) : (
        <p>
          {pick(
            "Bu dönemde başka aday yok.|No further candidates this period.",
          )}
        </p>
      )}
      <p>
        <Link to="/scientists">
          {pick(
            "Araştırmacı gelişimi ve eğitim|Researcher development and education",
          )}
        </Link>
      </p>
    </Card>
  );
}

export function Education({ slot }: { slot: number }) {
  const g = useView(),
    v = g.view;
  const { pick, money, t } = useI18n();
  const p = member(v.lab.institute!, slot);
  const current = models.find((e) => e.code === p.model),
    profile = profileFor(p.id);
  const available = coursesFor(p, yearAt(v.t), v.departments);
  const [code, choose] = useState(0);
  const course = available.find((e) => e.code === code) ?? available[0];
  const preview = { ...p };
  if (course) enroll(preview, v.t, course.code);
  const estimates = fields.flatMap((f, index) => {
    const before = weeksToSpecialize(p, index);
    return before
      ? [{ f, before, after: weeksToSpecialize(preview, index) }]
      : [];
  });
  const study = g.acts.find(
    (c) => c.type === "study" && c.i === slot && c.d === course?.code,
  );
  return (
    <>
      {profile && (
        <p>
          <strong>{profile.report}</strong> · {pick(profile.subject)} ·{" "}
          {profile.fields.map((f) => pick(names[f])).join(" · ")} ·{" "}
          {pick("Son yıl|Final year")} {profile.end}
        </p>
      )}
      {current && (
        <p>
          <strong>{current.id}</strong> · {pick(current.title)} ·{" "}
          {pick("Çalışma ilerlemesi|Work progress")} {p.progress}/
          {current.workWeeks}
        </p>
      )}
      {course && (
        <details className="chapter">
          <summary>
            {pick("EDU · Eğitim modeli seç|EDU · Choose a training model")}
          </summary>
          <label className="field">
            {pick("Eğitim modeli|Training model")}
            <select
              value={course.code}
              onChange={(e) => choose(+e.target.value)}
            >
              {available.map((m) => (
                <option key={m.id} value={m.code}>
                  {m.id} · {pick(m.title)}
                </option>
              ))}
            </select>
          </label>
          <p>
            {pick(course.title)} · {course.year}
          </p>
          <p>
            {pick("Modelin öğrenme katkısı|Model learning bonus")} · +
            {course.learning}
            {pick(" puan/hafta| pts/week")}
          </p>
          <p>
            {t("staff.skill")} +{Math.min(course.gain, 20 - p.skill)} ·{" "}
            {pick("Tekrar eğitim|Train again")}{" "}
            {t("common.weeks", { n: course.cooldown })}
          </p>
          <p className="hint">
            {pick(
              "Yeni bir model seçene kadar her|Until you switch models, gain one skill point every",
            )}{" "}
            {course.workWeeks}{" "}
            {pick(
              "çalışma haftasında bir ustalık kazanır. Standart eğitim modeli değiştirmez.|working weeks. Standard training keeps the current model.",
            )}
          </p>
          {estimates.length > 0 && (
            <div className="hint">
              <strong>
                {pick(
                  "Uzmanlığa kalan tahmini çalışma haftası|Estimated work weeks to specialize",
                )}
              </strong>
              <p>{pick("Şimdi → Eğitimden sonra|Now → After training")}</p>
              {estimates.map(({ f, before, after }) => (
                <div key={f}>
                  {pick(names[f])} · {before} → {after}
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            className="btn btn-primary"
            disabled={g.isBusy || g.isReady || v.over || !study}
            onClick={() => study && g.send(study)}
          >
            {pick("Modeli uygula|Apply model")} · {money(course.fee)}
          </button>
          {!study && p.training <= v.t && !v.over && (
            <p>{t("market.noCash")}</p>
          )}
        </details>
      )}
    </>
  );
}

export function Alumni() {
  const { view: v } = useView(),
    { pick, t } = useI18n();
  const s = v.lab.institute!;
  const past = Object.values(s.historical ?? {}).filter(
    (p) => s.posts?.[p.slot!] !== p.id,
  );
  if (!past.length) return null;
  return (
    <Card title={pick("SCI · Eski çalışanlar|SCI · Former staff")}>
      {past.map((p) => (
        <p key={p.id}>
          <strong>{profileFor(p.id)!.name}</strong> <FictionMark person={p.id} /> · {t("personal")} {p.fame} ·{" "}
          {t("pub.published")} {p.papers} · {t("pub.citations")} {p.citations} ·{" "}
          {t("nav.honors")} {p.awards}
        </p>
      ))}
    </Card>
  );
}
