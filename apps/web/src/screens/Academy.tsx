import { useDecade, useSteps } from "../components/Listing";
import { ResearchWings } from "../components/ResearchWings";
import { labName, personName } from "../game/identity";
import { Education, Alumni } from "../components/Development";
import { PersonProfile } from "./Profiles";
import { BondStrip } from "../features/bonds/People";
import { useState } from "react";
import { fields, names } from "../../../../packages/content";
import {
  campusCosts,
  campusStages,
  campusWeeks,
  growthRequirements,
  maintenance,
  MAX_INSTITUTE_LEVEL,
  grid,
  member,
  rank,
  ranks,
  traits,
  nextMeeting,
  letterDelay,
  postage,
  replyChance,
  standings,
  prizeNames,
  places,
  tuition,
  fieldOf,
  yearAt,
} from "../../../../packages/engine";
import { useI18n } from "../i18n";
import { useView } from "../game/client";
import { likelihood } from "../game/selectors";
import { Card, Chip, PageHeader, StatTile } from "../components/ui";
import { Link } from "../router";
import { useNames } from "./common";
import { BuildingScene } from "../components/BuildingScene";
import { useInterface } from "../components/Interface";
import { GrowthPanel } from "../ui/grafik/v4/GrowthPanel";

export const academyRoutes = {
  "/campus": "nav.campus",
  "/scientists": "nav.scientists",
  "/congress": "nav.congress",
  "/network": "nav.network",
  "/honors": "nav.honors",
} as const;
export function Academy({ route }: { route: keyof typeof academyRoutes }) {
  const g = useView(),
    v = g.view,
    l = v.lab,
    s = l.institute;
  const { t, pick: x, money, day } = useI18n();
  const labels = useNames();
  const [delegate, select] = useState(0);
  const [filter, setFilter] = useState(false);
  const i = l.staff.includes(delegate) ? delegate : 0;
  const disabled = g.isBusy || v.over || g.isReady;
  const button = (
    type: string,
    text: string,
    person?: number,
    host?: number,
  ) => {
    const command = g.acts.find(
      (c) => c.type === type && c.i === person && c.d === host,
    );
    return command ? (
      <button
        type="button"
        className="btn btn-primary"
        disabled={disabled}
        onClick={() => g.send(command)}
      >
        {text}
      </button>
    ) : null;
  };
  const heading = (
    <PageHeader
      label={labName(v, l.id)}
      title={t(academyRoutes[route])}
      purpose={x(
        "Kurgusal bilim dünyası · Kurum ve kişi puanları ayrı tutulur.|Fictional scientific community · Institutional and individual scores are tracked separately.",
      )}
    />
  );
  if (!s) return null;
  const size = grid(l);
  const meeting = nextMeeting(v.t);
  const booked = s.events.find(
    (e) => e.kind === "meeting" && e.due === meeting.due,
  );
  const chooser = (
    <label className="field">
      <span>{x("Kurum temsilcisi|Institute representative")}</span>
      <select value={i} onChange={(e) => select(+e.target.value)}>
        {l.staff.map((j) => (
          <option value={j} key={j}>
            {labels.person(j)} · {x(traits[member(s, j).trait])} ·{" "}
            {t("personal")} {member(s, j).fame}
          </option>
        ))}
      </select>
    </label>
  );
  const presentation = l.projects.find(
    (p) =>
      p.team.includes(i) &&
      p.data.length &&
      p.status !== "published" &&
      fieldOf(p.q, v.science) === meeting.field,
  );
  const history = s.events
    .filter((e) => e.kind === (route === "/congress" ? "meeting" : "letter"))
    .reverse();
  const { mode } = useInterface();
  const levelIdx = Math.max(0, Math.min(MAX_INSTITUTE_LEVEL, s.level));
  const stage = campusStages[levelIdx];
  const req = growthRequirements(l);
  const expandCmd = g.acts.find((c) => c.type === "expand");
  const year = yearAt(v.t);
  return (
    <>
      {heading}
      {route === "/campus" && (
        <>
          <Card className="card-dark card-scene">
            <BuildingScene
              level={s.level}
              building={!!s.construction}
              year={year}
              label={x(
                "Enstitü binası: ana laboratuvar ve kanatlar|Institute building: main laboratory and wings",
              )}
            />
          </Card>
          {mode === "graphic" && (
            <GrowthPanel
              lab={l}
              week={v.t}
              year={year}
              expandCmd={expandCmd}
              disabled={disabled}
              onExpand={() => expandCmd && g.send(expandCmd)}
            />
          )}
          <div className="stats">
            <StatTile
              label={x("Bina seviyesi|Building level")}
              value={`${levelIdx + 1} / ${MAX_INSTITUTE_LEVEL + 1} · ${x(stage.name)}`}
            />
            <StatTile
              label={t("lab.devices")}
              value={l.devices.length + " / " + size ** 2}
            />
            <StatTile
              label={t("ledger.upkeep")}
              value={money(maintenance[levelIdx])}
            />
          </div>
          <Card
            title={
              size +
              " × " +
              size +
              " · " +
              x(stage.name)
            }
            action={
              <Link to="/labs" className="btn">
                {t("nav.labs")}
              </Link>
            }
          >
            <p>
              {x(
                "Her büyüme aşaması laboratuvar alanını genişletir ve ekip verimine üç puan ekler. Enstitü aşaması ayrıca ekip sınırını bir kişi artırır. İnşaat mevcut cihazların konumunu değiştirmez.|Each growth stage expands lab floor space and adds three points of team productivity. The Institute stage also raises the team limit by one. Construction preserves equipment positions.",
              )}
            </p>
            {s.construction ? (
              <Chip tone="warning">
                {x("Açılış|Opening")} · {day(s.construction)}
              </Chip>
            ) : req ? (
              <>
                <p>
                  <strong>{x(req.stage.name)}</strong> ·{" "}
                  {money(req.cost)} · {t("common.weeks", { n: req.weeks })}
                </p>
                <p>
                  {x("Mevcut bina → Sonraki aşama açıldığında|Current building → After opening")}<br />
                  {x("Boş cihaz yeri|Free device slots")} {size ** 2 - l.devices.length} → {(size + 1) ** 2 - l.devices.length}<br />
                  {x("Haftalık bakım|Weekly upkeep")} {money(maintenance[levelIdx])} → {money(maintenance[levelIdx + 1])}<br />
                  {x("Bina verim katkısı|Building productivity bonus")} +{levelIdx * 3} → +{(levelIdx + 1) * 3}
                  {req.stage.level === MAX_INSTITUTE_LEVEL && (
                    <>
                      <br />
                      {x("Ekip sınırı katkısı|Team limit bonus")} +0 → +1
                    </>
                  )}
                </p>
                {(req.minRep > 0 || req.minPapers > 0) && (
                  <p>
                    {x("Koşullar|Requirements")}:{" "}
                    {x("İtibar|Reputation")} {req.rep}/{req.minRep} ·{" "}
                    {x("Yayın|Papers")} {req.papers}/{req.minPapers} ·{" "}
                    {x("Nakit|Cash")} {money(req.cash)}/{money(req.cost)}
                  </p>
                )}
                <p className="hint">
                  {x("İnşaatı ertelerseniz mevcut kapasite ve bakım gideri aynı kalır. İnşaata başlarsanız kalan nakit|Deferring keeps capacity and upkeep unchanged. Cash after starting construction")} · {money(l.cash - req.cost)}
                </p>
                {button(
                  "expand",
                  levelIdx < 2
                    ? x("Yeni kanat inşa et|Build a wing")
                    : x("Enstitüye genişlet|Expand to institute"),
                ) ?? (
                  <p>
                    {!req.scientificReady
                      ? x(
                          "Enstitü aşaması için gerekli itibar veya yayın sayısı henüz tamamlanmadı.|Reputation or publication requirements for the Institute stage are not met yet.",
                        )
                      : x(
                          "Bütçe veya kalan süre yetersiz.|Insufficient budget or time left.",
                        )}
                  </p>
                )}
              </>
            ) : (
              <Chip tone="success">
                {x("Enstitü tamamlandı|Institute complete")}
              </Chip>
            )}
          </Card>
          {mode !== "graphic" && (
            <Card title={x("Büyüme yolu · 4 aşama|Growth path · 4 stages")}>
              <ol className="timeline">
                {campusStages.map((st) => {
                  const status =
                    st.level < levelIdx
                      ? x("Tamam|Done")
                      : st.level === levelIdx
                        ? x("Şu an|Current")
                        : st.level === levelIdx + 1 && req?.ready && !s.construction
                          ? x("Hazır|Ready")
                          : x("Kilitli|Locked");
                  return (
                    <li key={st.stage}>
                      <b>
                        {st.stage}. {x(st.name)}
                      </b>{" "}
                      · {status} · {4 + st.level}×{4 + st.level} ·{" "}
                      {x("Bakım|Upkeep")} {money(maintenance[st.level])} · +
                      {st.level * 3} {x("verim|prod")}
                      {st.level > 0 &&
                        ` · ${money(campusCosts[st.level - 1])} · ${t("common.weeks", { n: campusWeeks[st.level - 1] })}`}
                      {st.minRep > 0 && ` · ${x("İtibar|Rep")} ${st.minRep}`}
                      {st.minPapers > 0 && ` · ${x("Yayın|Papers")} ${st.minPapers}`}
                      <div className="hint">
                        {x(st.rooms)} — {x(st.opens)}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </Card>
          )}
          <ResearchWings />
        </>
      )}
      {route === "/scientists" && (
        <>
          <Card
            title={t("stat.reputation") + " · " + l.rep}
            action={
              <Link className="btn" to="/staff">
                {t("nav.staff")}
              </Link>
            }
          >
            <p>
              {x(
                l.management
                  ? "1930’dan itibaren standart kadrolar 30 yıllık döngülerde birer yıl arayla yenilenir. Halef, önceki araştırmacının alan puanlarının yarısını devralır.|Starting in 1930, regular posts change hands a year apart in 30-year cycles. Successors inherit half of their predecessor’s field points."
                  : "Standart eğitimde her 26 çalışma haftası bir ustalık puanı kazandırır. Uzmanlık alanı eşleşirse ekip daha hızlı çalışır.|With standard training, every 26 working weeks adds one skill point. Matching specialties speed up the team.",
              )}
            </p>
            <p className="hint">
              {x(
                "Terfi için kişisel itibar eşikleri 4, 12 ve 30. Son iki unvan için en az 12 ve 16 ustalık gerekir. Standart eğitim 13 haftada bir iki puan ekler.|Promotion requires 4, 12 and 30 personal reputation. Higher ranks also require skill 12 and 16. Standard training adds two points every 13 weeks.",
              )}
            </p>
          </Card>
          <div className="grid-cards">
            {l.staff.map((j) => {
              const p = member(s, j);
              return (
                <Card
                  key={p.id}
                  title={personName(v, p.id)}
                  action={<Chip tone="info">{x(ranks[rank(p)])}</Chip>}
                >
                  <BondStrip slot={j} />
                  <PersonProfile i={j} />
                  {v.science && <Education slot={j} />}
                  <p>
                    {t("personal")} <b>{p.fame}</b> · {t("staff.skill")}{" "}
                    {p.skill}/20 · {t("common.weeks", { n: p.weeks })}
                  </p>
                  <p>
                    {t("pub.published")} {p.papers} · {t("pub.citations")}{" "}
                    {p.citations} · {t("nav.honors")} {p.awards}
                  </p>
                  {p.skill >= 20 ? (
                    <Chip tone="success">
                      {x("En yüksek ustalık|Maximum skill")}
                    </Chip>
                  ) : p.training > v.t ? (
                    <p>
                      {x("Sonraki eğitim|Next training")} · {day(p.training)}
                    </p>
                  ) : (
                    (button(
                      "train",
                      x("Eğitim ver|Train") + " · " + money(tuition),
                      j,
                    ) ?? <span>{t("market.noCash")}</span>)
                  )}
                </Card>
              );
            })}
          </div>
          {v.science && <Alumni />}
          {s.generation > 0 && (
            <Card title={x("Önceki kuşaklar|Previous generations")}>
              {s.people
                .filter((p) => p.id < s.generation * 7 && !s.regularPosts?.includes(p.id) && (p.weeks || p.fame))
                .map((p) => (
                  <p key={p.id}>
                    {personName(v, p.id)} · {x(ranks[rank(p)])} ·{" "}
                    {t("personal")} {p.fame} · {t("pub.published")} {p.papers} ·{" "}
                    {t("nav.honors")} {p.awards}
                  </p>
                ))}
            </Card>
          )}
        </>
      )}
      {route === "/congress" && (
        <Card
          title={
            x(places[meeting.host]) + " · " + x(names[fields[meeting.field]])
          }
        >
          <p>
            {day(meeting.due)} · {money(meeting.cost)}
          </p>
          <p>
            {x(
              "Katılım bir ustalık ve bir kişisel itibar kazandırır. Konferans günü temsilcinin ilgili alanda ölçümlü, yayımlanmamış projesi varsa sunum yapılır. Sunumda kişisel itibar üç, kurum itibarı bir puan artar.|Attendance adds one skill and one personal reputation. A matching unpublished project with data on the meeting date becomes a talk, earning three personal and one institutional reputation.",
            )}
          </p>
          {booked ? (
            <Chip tone="success">
              {x("Kayıt tamamlandı|Registered")} ·{" "}
              {personName(v, booked.person)}
            </Chip>
          ) : (
            <>
              {chooser}
              <p>
                {presentation
                  ? labels.topic(presentation.q)
                  : x(
                      "Şu an dinleyici olarak katılabilir.|Currently eligible as an attendee.",
                    )}
              </p>
              {button(
                "conference",
                x("Konferansa kaydol|Register for conference"),
                i,
              ) ?? (
                <p>
                  {x(
                    "Kayıt için bütçe veya süre yetersiz.|Insufficient funds or time to register.",
                  )}
                </p>
              )}
            </>
          )}
        </Card>
      )}
      {route === "/network" && (
        <>
          <Card
            title={x("Uluslararası iş birliği|International collaboration")}
          >
            {chooser}
            <p>
              {x(
                "13 haftada bir aynı kuruma yazabilirsiniz. Kabul edilen bir araştırma ortaklığı 52 hafta sürer ve ekibe altı verim puanı kazandırır. En fazla iki ortaklık hız kazandırır.|Write to each institute once every 13 weeks. Accepted partnerships add six productivity points for 52 weeks. Up to two partnerships contribute.",
              )}
            </p>
            <p className="hint">
              {x(
                "Sıralama yalnız ulaşan yayınlara göre hesaplanır. Dergi düzeyi, kanıt, bağımsız doğrulama ve atıflar puan getirir.|Ranking uses received papers only. Journal tier, evidence, independent verification and citations earn points.",
              )}
            </p>
          </Card>
          <div className="grid-cards">
            {standings(v.papers).map((r, k) => {
              const h = r.lab;
              const pending = s.events
                .filter((e) => e.kind === "letter" && e.host === h)
                .at(-1);
              const chance = likelihood(replyChance(l, i, h));
              return (
                <Card
                  title={k + 1 + ". " + r.name}
                  key={h}
                  action={
                    <Chip tone="info">
                      {r.points} {x("puan|points")}
                    </Chip>
                  }
                >
                  <p>{x(places[h])}</p>
                  <p>
                    {t("pub.published")} {r.papers} · {t("pub.citations")}{" "}
                    {r.citations}
                  </p>
                  {h === l.id ? (
                    <b>{t("common.you")}</b>
                  ) : (
                    <>
                      <p>
                        {x("İlişki|Relationship")} {s.relations[h]}/10
                      </p>
                      {s.partners[h] > v.t && (
                        <Chip tone="success">
                          {x("Ortaklık bitişi|Partnership ends")} ·{" "}
                          {day(s.partners[h])}
                        </Chip>
                      )}
                      {pending && pending.sent + 13 > v.t ? (
                        <p>
                          {x("Sonraki mektup|Next letter")} ·{" "}
                          {day(pending.sent + 13)}
                        </p>
                      ) : (
                        <>
                          <p>
                            {x("Beklenen yanıt|Expected reply")} ·{" "}
                            {day(v.t + letterDelay(h, v.t))} ·{" "}
                            {chance === "likely"
                              ? x("Kabul olası|Likely")
                              : chance === "unlikely"
                                ? x("Düşük olasılık|Unlikely")
                                : x("Belirsiz|Uncertain")}
                          </p>
                          {button(
                            "write",
                            x(
                              "İş birliği mektubu gönder|Send collaboration letter",
                            ) +
                              " · " +
                              money(postage(h)),
                            i,
                            h,
                          ) ?? (
                            <p>
                              {x(
                                "Yetersiz bütçe veya süre|Insufficient funds or time",
                              )}
                            </p>
                          )}
                        </>
                      )}
                    </>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}
      {(route === "/network" || route === "/congress") && (
        <Card title={t("research.history")}>
          {!history.length && t("common.noneYet")}
          {history.map((e, k) => (
            <p key={k}>
              {day(e.sent)} → {day(e.due)} · {personName(v, e.person)} ·{" "}
              {x(places[e.host])} ·{" "}
              <b>{e.outcome ? t(e.outcome) : x("Bekleniyor|Pending")}</b>
              {e.q >= 0 && " · " + labels.topic(e.q)}
            </p>
          ))}
        </Card>
      )}
      {route === "/honors" && (
        <Card title={x("Yıl sonu jürisi|Year-end jury")}>
          <p>
            {x(
              "Jüri, son bir yılda dolaşıma giren destekli yayınları ve bağımsız doğrulamaları ayrı değerlendirir. En yüksek puanı paylaşan kurumlar ödül parasını bölüşür. Kazanan kurum üç, başyazar altı itibar kazanır.|Each year the jury considers newly circulated supported findings and replications separately. Tied institutes split the purse. Winners earn three institutional and six lead-author reputation.",
            )}
          </p>
          <label>
            <input
              type="checkbox"
              checked={filter}
              onChange={(e) => setFilter(e.target.checked)}
            />{" "}
            {x("Yalnız kurumum|Only my institute")}
          </label>
          <PrizeList key={String(filter)} own={filter} />
        </Card>
      )}
    </>
  );
}

const PRIZE_ROWS = 20;
/** Jury decisions, newest first, by decade and in steps. */
function PrizeList({ own }: { own: boolean }) {
  const { view: v } = useView();
  const { t, pick: x, money } = useI18n();
  const labels = useNames();
  const all = (v.lab.institute?.prizes ?? []).filter((a) => !own || a.lab === v.lab.id).reverse();
  const decade = useDecade("honors.decade", all, (a) => a.year);
  const { shown, more } = useSteps(decade.rows, PRIZE_ROWS, decade.value);
  if (!all.length) return <p>{t("common.noneYet")}</p>;
  const wins = decade.rows.filter((a) => a.lab === v.lab.id).length;
  return (
    <>
      <div className="list-filters">{decade.select}</div>
      <p className="hint" role="status">
        {x("{n} ödül · kurumun {k} kez kazandı|{n} prizes · your institute won {k}")
          .replace("{n}", String(decade.rows.length))
          .replace("{k}", String(wins))}
      </p>
      <ol className="timeline">
        {shown.map((a) => (
          <li key={[a.year, a.kind, a.lab, a.q].join("-")}>
            <span className="mono">{a.year}</span>
            <span>
              <b>{x(prizeNames[a.kind])}</b> · {labName(v, a.lab)} · {labels.topic(a.q)} · {a.points}{" "}
              {x("puan|points")} · {money(a.money)}
              {a.lab === v.lab.id && a.author !== undefined && " · " + personName(v, a.author)}
            </span>
          </li>
        ))}
      </ol>
      {more}
    </>
  );
}
