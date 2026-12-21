import { useState } from "react";
import {
  categories,
  entry,
  historicalChoices,
  historicalOptions,
  yearAt,
  yearEnd,
} from "../../../../packages/engine";
import { useView } from "../game/client";
import { useNames } from "../screens/common";
import { useI18n } from "../i18n";

const labels: Record<string, string> = {
  POL: "Siyaset ve savaş|Politics and war",
  ECO: "Ekonomi|Economy",
  ACC: "Laboratuvar güvenliği|Lab safety",
  ETH: "Etik kurul|Ethics committee",
  SOC: "Kamuoyu|Public opinion",
  UNI: "Üniversiteler|Universities",
  COM: "Tedarik ve ticaret|Supply and trade",
  JRN: "Yayın politikası|Publication policy",
  AWD: "Ödül adaylığı|Award nomination",
  EDU: "Öğrenci değişimi|Student exchange",
  PAT: "Patent ve lisans|Patents and licences",
};
function Outcome({ e }: { e: ReturnType<typeof historicalChoices>[number] }) {
  const { pick: x, money, percent } = useI18n(),
    names = useNames();
  const sign = (n: number) => (n > 0 ? "+" : "") + n;
  const weeks = x(" hafta| weeks");
  const items = [
    e.q !== undefined && names.topic(e.q),
    e.score !== undefined &&
      [
        e.score + "/" + e.threshold,
        e.score >= e.threshold!
          ? x("Ödül kazanılır|Award won")
          : x("Eşik altında, ödül yok|Below threshold, no award"),
      ].join(" · "),
    e.cash && (e.cash > 0 ? "+" : "") + money(e.cash),
    e.rep && x("İtibar |Reputation ") + sign(e.rep),
    e.trust &&
      x("Kamu güveni |Public trust ") + sign(e.trust) + x(" (0–5)|(0–5)"),
    e.safety &&
      x("Arıza riski yarıya iner · |Half breakdown risk · ") + e.safety + weeks,
    e.delay &&
      x("İncelemedeki makaleler +|Papers in review +") + e.delay + weeks,
    e.transit && x("İthalat süresi −|Import time −") + e.transit + weeks,
    e.grant && x("Fon şansı +|Grant chance +") + e.grant + x(" puan| pp"),
    e.progress &&
      x("Araştırma hızı |Research speed ") +
        (e.progress > 0 ? "+" : "") +
        percent(e.progress / 100, 0),
    e.student && x("Öğrenci süresi −|Training time −") + e.student + weeks,
    e.guest &&
      x("Konuk araştırmacı, hız +|Visitor, speed +") +
        percent(0.1, 0) +
        " · " +
        e.guest +
        weeks,
    e.discount &&
      x("İthal cihaz −|Imported instruments −") +
        percent(e.discount / 100, 0) +
        " · −" +
        e.express +
        weeks,
    e.royalty &&
      x("13 haftada bir 8 ödeme · |8 payments every 13 weeks · ") +
        money(e.royalty),
    e.journal &&
      x("Hakem süresi |Review time ") +
        e.journal +
        weeks +
        x(" · ret riski +| · rejection risk +") +
        e.risk +
        x(" puan · itibar +| pp · reputation +") +
        e.prestige,
    e.open && x("Açık erişim|Open access"),
    e.committee && x("Kalıcı skandal koruması|Permanent scandal protection"),
  ].filter(Boolean);
  return (
    <span>{items.join(" · ") || x("Ek etki yok|No additional effect")}</span>
  );
}
export function HistoricalPanel() {
  const g = useView(),
    { lab: l, t } = g.view,
    h = l.history!,
    year = yearAt(t);
  const { pick: x, money, day } = useI18n();
  const [selected, set] = useState<number>();
  const [kind, choose] = useState<string>(() =>
    h.pending.length ? entry(h.pending[0]).kind : "UNI",
  );
  const groups = categories.map((k) => ({
    k,
    options: historicalOptions(l, t, k),
  }));
  const options = groups.find((group) => group.k === kind)!.options;
  const i =
    selected !== undefined && options.includes(selected)
      ? selected
      : options[0];
  const r = i === undefined ? undefined : entry(i);
  const choices = r ? historicalChoices(l, t, i) : [];
  const event = h.pending.includes(i);
  const impact: Record<string, string> = {
    POL: h.embargo
      ? "Yüksek gerilim ithalatı 8 hafta geciktiriyor ve fonları daraltıyor.|High tension adds eight weeks to imports and tightens funding."
      : "Uluslararası ilişkiler lojistik veya araştırma işbirliğine fırsat sunuyor.|International relations open up logistics and research partnerships.",
    ECO: h.crisis
      ? "Kriz fon kabulünü düşürüyor. İlk başlangıç hibesi korunuyor.|The crisis reduces approval rates. The first starter grant is protected."
      : "Fon başvuruları ile kısa vadeli gelir arasında seçim yapabilirsin.|Balance stronger grant applications against short-term revenue.",
    ACC:
      (l.safeUntil ?? -1) >= t
        ? "Denetim sayesinde laboratuvarındaki hasar önlendi.|An audit prevented damage at your lab."
        : "Laboratuvarında bir güvenlik sorunu çıktı. Müdahale etmezsen makaleler gecikir.|Your lab has a safety incident. Inaction delays reviews.",
    ETH: "İç inceleme itibar kaybına yol açabilir. Kurul sonraki skandallarda da koruma sağlar.|Internal review can hurt reputation. A committee protects against future scandals.",
    SOC: "Kamu güveni yıllık kurum desteğini etkiler. Etik kurul olumsuz tepkiyi önler.|Public trust affects annual support. An ethics committee prevents backlash.",
    UNI: h.rivals.includes(i)
      ? "Yayın yarışındaki rakibin. Ortaklık ek 2 puan hız verir.|A publication rival. Partnership adds two extra speed points."
      : "Bu kurumla ortaklık kurabilir veya bir konuk ağırlayabilirsin.|Partner with this institute or invite a visitor.",
    COM: "Sözleşme pazardaki ithal cihazlara indirim getirir ve teknoloji transferi gelirini artırır.|A contract discounts imported equipment and increases technology transfer income.",
    JRN: "Yeni başvurularda ilk dergi değişir. Veri eşiği korunur.|Replaces the first journal for new submissions. Its data minimum stays the same.",
    AWD: "Yayın, itibar ve güven puanın seçicilik eşiğine ulaşırsa ödülü kazanırsın.|Win by meeting the threshold with publications, reputation and trust.",
    EDU: "Mevcut ve yeni öğrencilerin daha erken mezun olur. Pozitif araştırma hızı bonusu süreyi 2 hafta daha kısaltır.|Current and new students graduate sooner. Positive research speed bonuses save two extra weeks.",
    PAT: "İlk uygun yayının için tek bir işlem seçebilirsin. Tedarikçi sözleşmesi geliri artırır.|Choose once for your earliest eligible publication. A supplier contract increases income.",
  };
  const title = (j: number) => (j === -1 ? x(labels.PAT) : entry(j).label);
  const log = [...h.decisions].reverse();
  return (
    <>
      <strong>
        {year} · {money(l.cash)} · {x("Kamu güveni|Public trust")}{" "}
        {l.trust ?? 0}/5
      </strong>
      <p>
        {x(
          "Belge adları arşivden. Kurumundaki olaylar ve sonuçlar oyun simülasyonudur.|Names come from the archive. Your institute’s events and outcomes are simulated.",
        )}
      </p>
      {h.pending.length > 0 && (
        <details>
          <summary>
            {x("Yanıt bekleyen olaylar|Events awaiting a decision")} ·{" "}
            {h.pending.length}
          </summary>
          {h.pending.map((j) => (
            <button
              className="btn"
              key={j}
              onClick={() => {
                choose(entry(j).kind);
                set(j);
              }}
            >
              {title(j)}
            </button>
          ))}
        </details>
      )}
      <label>
        {x("Gündem seç|Choose topic")}
        <select
          value={kind}
          onChange={(ev) => {
            choose(ev.target.value);
            set(undefined);
          }}
        >
          {groups.map(({ k, options: o }) => (
            <option key={k} value={k}>
              {x(labels[k])}
              {o.length ? " · " + o.length : ""}
            </option>
          ))}
        </select>
      </label>
      {r ? (
        <article className="history-card">
          <h3>{x("Ne oldu?|What happened?")}</h3>
          {options.length > 1 ? (
            <select
              aria-label={x("Belge seç|Choose record")}
              value={i}
              onChange={(ev) => set(Number(ev.target.value))}
            >
              {options.map((j) => (
                <option key={j} value={j}>
                  {title(j)}
                </option>
              ))}
            </select>
          ) : null}
          <strong>{title(i)}</strong>
          <small>
            {i !== -1
              ? r.id + " · " + r.start + (r.end !== r.start ? "–" + r.end : "")
              : ""}{" "}
            {r.access}
          </small>
          <b>
            {x("Kurumumu nasıl etkiliyor?|How does this affect my institute?")}
          </b>
          <p>{x(impact[kind])}</p>
          {h.embargo && ["EDU", "UNI", "POL"].includes(kind) && (
            <small>
              {x(
                "Yüksek gerilim konuk ziyaretlerini yarıya indiriyor.|High tension halves visits.",
              )}
            </small>
          )}
          {kind === "AWD" && (
            <small>
              {x("Adaylık eşiği|Nomination threshold")} · {r.c}/100
            </small>
          )}
          {kind === "UNI" && (
            <small>
              {x("Kurum gücü|Strength")} {r.a} ·{" "}
              {x("Rekabetçilik|Competitiveness")} {r.c}
            </small>
          )}
          <b>{x("Hangi seçeneklerim var?|What are my options?")}</b>
          <p>
            {event
              ? x("Bu olay için son gün|Deadline for this event")
              : x(
                  "Bu başlıkta yılda bir karar verebilirsin. Son gün|One choice per category each year. Deadline",
                )}{" "}
            · {day(yearEnd(year))}
          </p>
          <b>
            {x("Kararımın sonuçları ne olacak?|What will my decision change?")}
          </b>
          <small>
            {x(
              "Hız, fon, ticaret ve dergi tercihleri yıl sonuna kadar geçerli. Lojistik ve fon desteğinde yalnızca ek katkı gösterilir. Teslimat en az bir hafta sürer.|Speed, grant, trade and journal choices last until year-end. Grant and transit figures show the additional benefit. Delivery takes at least one week.",
            )}
          </small>
          {choices.length ? (
            choices.map((e, d) => {
              const short = l.cash + (e.cash ?? 0) < 0;
              const covered = e.grant === 0 || e.transit === 0;
              return (
                <div key={d}>
                  <Outcome e={e} />
                  <button
                    className="btn"
                    disabled={covered || short || g.isBusy || g.isBlocked}
                    onClick={() => g.send({ type: "history", i, d })}
                  >
                    {x(e.title)}{" "}
                    {covered && x("· Zaten karşılandı|· Already covered")}
                    {short && x("· Bütçe yetersiz|· Insufficient funds")}
                  </button>
                </div>
              );
            })
          ) : (
            <p>
              {kind === "PAT"
                ? x(
                    "Henüz hakları devredilmemiş, açık erişimli olmayan bir yayın gerekiyor.|Publish a non-open-access paper with available rights first.",
                  )
                : x("Önce bir makale yayımla.|Publish a paper first.")}
            </p>
          )}
          {event && (
            <small>
              {x("Yanıt vermezsen|If unanswered")} ·{" "}
              {["ACC", "ETH", "SOC"].includes(kind)
                ? x(choices[1].title)
                : x("Ek etki yok|No additional effect")}
            </small>
          )}
        </article>
      ) : (
        <p>
          {x(
            "Bu yıl bu başlıkta bekleyen karar yok.|No pending decision in this category this year.",
          )}
        </p>
      )}
      {log.length > 0 && (
        <section aria-live="polite">
          <b>{x("Son karar|Latest decision")}</b>
          {log.slice(0, 1).map((d) => (
            <p key={d.i}>
              {title(d.i)} · {x(d.effect.title)} · <Outcome e={d.effect} />
            </p>
          ))}
          <details>
            <summary>
              {x("Karar geçmişi|Decision history")} · {log.length}
            </summary>
            {log.map((d) => (
              <article key={d.year + "-" + d.i}>
                <b>
                  {d.year} · {title(d.i)}
                </b>
                {d.automatic && x("Süre doldu · |Expired · ")}
                {x(d.effect.title)}
                <Outcome e={d.effect} />
              </article>
            ))}
          </details>
        </section>
      )}
    </>
  );
}
