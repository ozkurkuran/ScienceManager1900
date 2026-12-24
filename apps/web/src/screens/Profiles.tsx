import { capacity, ageFactor, effectiveYear, serviceFee } from "../../../../packages/engine";
import { EquipmentDetails, EquipmentSummary } from "./Equipment";
import { equipment } from "../../../../packages/content/equipment";
import { deviceSigma, deviceCost, yearAt, type View } from "../../../../packages/engine";
import { instruments } from "../../../../packages/content/instruments";
import { catalog } from "../../../../packages/content";
import { b, disciplines, fields, names, demo } from "../../../../packages/content";
import {
  member,
  traits,
  rank,
  ranks,
  staffPower,
  specialties,
  specializationPoints,
  fieldPoints,
  learningRate,
  weeksToSpecialize,
  initialSpecialty,
  fieldBonus,
  fieldWeeks,
  standings,
  MAX_INSTITUTE_LEVEL,
  breakRate,
  deviceKind,
  versatile,
} from "../../../../packages/engine";
import { useView } from "../game/client";
import { useI18n } from "../i18n";

import { rating, type Part } from "../game/ratings";
import { FictionMark } from "../features/chapters/FictionMark";
function Breakdown({ parts }: { parts: Part[] }) {
  const { pick: x } = useI18n();
  return (
    <div className="rating-bars">
      {parts.map(([label, weight, value]) => (
        <div key={label}>
          <span>
            {x(label)} · {weight} / 100
          </span>
          <meter aria-label={x(label)} value={Math.min(1, value)} max={1} />
        </div>
      ))}
    </div>
  );
}
/** What each working style changes in play, by trait index. */
export const TRAIT_NOTES = [
  "Analitik çalışma verime 4 puan ekler.|Analytical work adds 4 productivity points.",
  "Ustalık 10 ve üzerindeyken özgün ölçüm saçılımı 0,92 ile çarpılır.|At skill 10 or above, original reading scatter is multiplied by 0.92.",
  "Mektupla iş birliği şansına 16 puan ekler.|Adds 16 percentage points to collaboration chances.",
];
export function PersonProfile({ i }: { i: number }) {
  const { view: v } = useView(),
    s = v.lab.institute;
  const { pick: x, t, money, num, preferences } = useI18n();
  if (!s) return null;
  const p = member(s, i),
    power = staffPower([i]);
  const character = characterParts(p);
  const research = researchParts(i, p);
  return (
    <details className="profile">
      <summary>
        {i === 0
          ? x("Kurucu · Karakter puanı|Founder · Character score") +
            " " +
            rating(character) +
            "/100 · "
          : null}
        {t("archive.values")} · {x("Araştırmacı puanı|Researcher score")} <b>{rating(research)}/100</b>{" "}
        · {specialties(p).map(f => x(names[f])).join(" · ")} <FictionMark person={p.id} />
      </summary>
      <p>
        {x(ranks[rank(p)])} · {x(traits[p.trait])} · {t("personal")} {p.fame}
      </p>
      <p>
        {x(TRAIT_NOTES[p.trait])}
      </p>
      <p>
        {x("Temel iş gücü|Base productivity")} {num(power, 3)} ·{" "}
        {x("Alan uyumu|Field match")} +9 · {t("common.weeks", { n: p.weeks })}
      </p>
      <p>
        {t("pub.published")} {p.papers} · {t("pub.citations")} {p.citations} ·{" "}
        {x("Ödül|Awards")} {p.awards}
      </p>
      {i > 0 && !v.lab.staff.includes(i) && (
        <p>
          {x("İşe alım ve ilk 13 hafta|Hiring plus first 13 weeks")} ·{" "}
          {money(b.salary[i - 1] * (b.hireWeeks + 13))}
        </p>
      )}
      {v.science && (
        <section className="rating-bars">
          <strong>{x("Alan deneyimi|Field experience")}</strong>
          <p className="hint">
            {x("Ustalık, çalışma tarzı ve eğitim modeli haftalık öğrenme puanını belirler. Yarı yolda +4 verim, uzmanlıkta +9 verim kazanılır. Tahminler bu dalda kesintisiz çalışmayı varsayar.|Skill, working style and training determine weekly learning points. Productivity rises by 4 halfway through and by 9 at specialization. Estimates assume continuous work in this field.")}
          </p>
          {disciplines.map((f, index) => {
            // Expansion fields appear once the lab or this person works in them.
            if (
              index >= fields.length &&
              !v.lab.openFields?.includes(index) &&
              !initialSpecialty(p, index)
            )
              return null;
            const weeks = fieldWeeks(p, index);
            const points = fieldPoints(p, index);
            const remaining = weeksToSpecialize(p, index);
            const bonus = fieldBonus(p, index);
            const initial = initialSpecialty(p, index);
            return (
              <div key={f}>
                <span>
                  {x(names[f])} · {t("common.weeks", { n: weeks })}
                  {initial ? x(" · Başlangıç uzmanlığı| · Initial specialty")
                    : remaining === 0 ? x(" · Kazanılmış uzmanlık| · Earned specialty") : ""}
                  {bonus > 0 && " · +" + bonus}
                  {remaining > 0 && (
                    <small>
                      <br />
                      {points}/{specializationPoints} · +{learningRate(p, index)}
                      {x(" puan/hafta| pts/week")}
                      <br />
                      {x("Tahmini kalan|Estimated remaining")} · {t("common.weeks", { n: remaining })}
                    </small>
                  )}
                </span>
                <meter aria-label={x(names[f])} max={specializationPoints} value={points} />
              </div>
            );
          })}
        </section>
      )}
      <Breakdown parts={research} />
      <b>
        {x("Karakter puanı|Character score")} {rating(character)}/100
      </b>
      <Breakdown parts={character} />
      {preferences.length === "full" && (
        <p className="hint">
          {x(
            "Puanlar karşılaştırma içindir. Alan ve özellik katkıları ekipte ortalanır.|Scores help compare profiles. Field and analytical bonuses are averaged over the team.",
          )}
        </p>
      )}
    </details>
  );
}
export function DeviceProfile({ i, slot, expanded }: { i: number; slot?: number; expanded?: boolean }) {
  const { pick: x, money, num, preferences } = useI18n();
  const { view } = useView();
  const device = slot === undefined ? { broken: false,model:i } : view.lab.devices[slot];
  const parts = deviceParts(i, view);
  return (
    <details className="profile" open={expanded}>
      <summary>
        {x("Cihaz puanı|Device score")} <b>{rating(parts)}/100</b> ·{" "}
        {x("Teknik ayrıntılar|Specifications")}
      </summary>
      {slot !== undefined && <EquipmentSummary i={i} />}
      {view.lab.technology&&<p>{x("Nesil|Generation")} {effectiveYear(device)} · {x("Kapasite|Capacity")} {capacity(device)}</p>}
      <Breakdown parts={parts} />
      {equipment[i] ? <EquipmentDetails i={i} /> : <p>
        {instruments[i] ? x(instruments[i]!.use) : deviceKind(i) === 2
          ? x(names[catalog.field[i]]) +
            " · " +
            x("Doğrudan ölçüm|Direct measurement")
          : x(
              deviceKind(i)
                ? "Doğrudan elektrik ölçümü|Direct electrical measurement"
                : "Doğrudan optik ölçüm|Direct optical measurement",
            )}
        {versatile(i) &&
          " · " +
            x(
              deviceKind(i)
                ? "Karşılaştırmalı optik|Comparative optics"
                : "Karşılaştırmalı elektrik|Comparative electrical",
            )}
      </p>}
      <p>
        {x("Yeni cihazda çalışma haftası başına arıza|Failure per working week when new")}{" "}
        {num(breakRate(view.lab, i, view.t + 1) * (view.lab.technology?ageFactor(device,yearAt(view.t+1)):1) * 1000, 1)}/1000 ·{" "}
        {x("Prototipin arızalı gelme olasılığı|Prototype delivery fault")}{" "}
        {num(b.prototypeRisk * 1000)}/1000
      </p>
      <p>
        {x("Onarım|Repair")} {money(serviceFee(device, view.t, "repair"))} · {x("Kalibrasyon|Calibration")}{" "}
        {money(serviceFee(device, view.t, "calibrate"))}
      </p>
      {preferences.length === "full" && (
        <p className="hint">
          {x(
            "Düşük σ daha az saçılım demektir. Puan yeni cihaz içindir.|Lower σ means less scatter. The score assumes a new unit.",
          )}
        </p>
      )}
    </details>
  );
}
export function InstitutionProfile() {
  const { view: v } = useView(),
    { pick: x, t } = useI18n();
  const rows = standings(v.papers),
    l = v.lab,
    r = rows.find((a) => a.lab === l.id)!;
  const parts: Part[] = [
    ["İtibar|Reputation", 40, l.rep / 100],
    ["Yayın|Papers", 25, r.papers / 30],
    ["Atıf|Citations", 20, r.citations / 60],
    ["Bina|Building", 15, (1 + l.institute.level) / (MAX_INSTITUTE_LEVEL + 1)],
  ];
  return (
    <details className="profile">
      <summary>
        {x("Kurum puanı|Institute score")} <b>{rating(parts)}/100</b> ·{" "}
        {t("stat.reputation")} {l.rep} · {x("Yayın sırası|Publication rank")}{" "}
        {rows.indexOf(r) + 1}/{demo.labs.length}
      </summary>
      <Breakdown parts={parts} />
      <p>
        {x("Görünür yayınlara göre sıralama|Ranking by visible publications")}
      </p>
      <ol>
        {rows.map((a) => (
          <li key={a.lab}>
            {a.name} · {a.points} {x("puan|points")} · {a.papers}{" "}
            {x("yayın|papers")} · {a.citations} {x("atıf|citations")}
          </li>
        ))}
      </ol>
    </details>
  );
}

export function characterParts(p: ReturnType<typeof member>): Part[] {
  return [
    ["Ustalık|Skill", 50, p.skill / 20],
    ["Deneyim|Experience", 25, p.weeks / 260],
    ["Kişisel itibar|Personal reputation", 25, p.fame / 30],
  ];
}
export function researchParts(i: number, p: ReturnType<typeof member>) {
  const power = staffPower([i]);
  const research: Part[] = [
    ["Temel iş gücü|Base productivity", 35, power],
    ["Ustalık|Skill", 35, p.skill / 20],
    ["Yayın|Papers", 15, p.papers / 10],
    ["Atıf|Citations", 10, p.citations / 20],
    ["Ödül|Awards", 5, p.awards / 3],
  ];
  return research;
}
export function deviceParts(i: number, v: View) {
  const parts: Part[] = [
    ["Hassasiyet|Precision", 50, Math.min(...catalog.sigma) / deviceSigma(v.lab, i)],
    ["Yöntem uyumu|Versatility", 25, versatile(i) ? 1 : 0.5],
    [
      "Uygun fiyat|Affordability",
      25,
      Math.min(1, Math.min(...catalog.cost) / deviceCost(i, v.lab, yearAt(v.t))),
    ],
  ];
  return parts;
}
