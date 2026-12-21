import { outcome, type Choice, type Scenario } from "../game/future";
import { milestone } from "../game/milestones";
import { useState } from "react";
import { names } from "../../../../packages/content";
import data from "../../../../packages/content/dossiers.json";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { Card } from "../components/ui";
import "./Future.css";

const themes: Record<string, string[]> = {
  AER: [
    "Yeniden kullanılabilir roketler|Reusable launchers",
    "Ay kaynakları|Lunar resources",
    "Yeni itki sistemleri|Advanced propulsion",
    "Yörünge temizliği|Orbital cleanup",
    "Hidrojenli uçuş|Hydrogen aviation",
    "Yıldızlararası yelken|Interstellar sails",
  ],
  AGR: [
    "Isı dayanımı|Heat resilience",
    "Tarla robotları|Farm robots",
    "Besin döngüsü|Nutrient cycles",
    "Ürün verimi|Crop yields",
    "Tuzlu su tarımı|Saline agriculture",
    "Uzay tarımı|Space farming",
  ],
  AIM: [
    "Araştırma asistanları|Research assistants",
    "Çok kipli robotlar|Multimodal robots",
    "Olay tabanlı işlem|Event-driven computing",
    "Bilimsel iş birliği|Scientific collaboration",
    "Rehabilitasyon|Rehabilitation",
    "Yapay zekâ yönetişimi|AI governance",
  ],
  AST: [
    "Dev teleskoplar|Giant telescopes",
    "Kütleçekim dalgaları|Gravitational waves",
    "Ötegezegenler|Exoplanets",
    "Karanlık enerji|Dark energy",
    "Ay gözlemevi|Lunar observatory",
    "Güneş merceği|Solar lens",
  ],
  BIO: [
    "Gösterge uyumu|Indicator alignment",
    "Adlandırma arşivi|Naming archive",
    "Hücre atlası|Cell atlas",
    "Temsil ölçütleri|Representation",
    "Veri paylaşımı|Data sharing",
    "Öngörü modelleri|Predictive models",
  ],
  BME: [
    "Giyilebilir sensörler|Wearables",
    "Protezler|Prosthetics",
    "Doku modelleri|Tissue models",
    "Cerrahi robotlar|Surgical robots",
    "Filtreler|Filtration",
    "Sinir arayüzleri|Neural interfaces",
  ],
  CHE: [
    "Polimer döngüsü|Polymer recycling",
    "Hurda ayrımı|Waste sorting",
    "Nanopor sinyalleri|Nanopore signals",
    "Çevrim ömrü|Cycle life",
    "Otonom laboratuvarlar|Autonomous labs",
    "İzotop ölçümleri|Isotope measurements",
  ],
  CSE: [
    "Bellek güvenliği|Memory safety",
    "Dağıtık yönetim|Distributed management",
    "Kuantum hata düzeltme|Quantum error correction",
    "Yeni işlem mimarileri|Compute architectures",
    "Gezegenler arası ağlar|Interplanetary networks",
    "Tersinir işlem|Reversible computing",
  ],
  EEE: [
    "İnce katmanlar|Thin layers",
    "Yeni nesil iletişim|Next generation communication",
    "Optik bağlantılar|Optical links",
    "Kıtalararası şebeke|Continental grids",
    "Güç elektroniği|Power electronics",
    "Esnek elektronik|Flexible electronics",
  ],
  ENE: [
    "Çok katmanlı güneş hücreleri|Tandem solar cells",
    "Ulaşım bataryaları|Transport batteries",
    "Füzyon enerjisi|Fusion power",
    "Derin jeotermal|Deep geothermal",
    "Uzay enerjisi|Space power",
    "Yapay fotosentez|Artificial photosynthesis",
  ],
  ENV: [
    "Uydu takibi|Satellite monitoring",
    "Karbon yakalama|Carbon capture",
    "Plastik döngüsü|Plastic recovery",
    "Okyanus gözlemi|Ocean monitoring",
    "Atmosfer izleme|Atmosphere monitoring",
    "Su geri kazanımı|Water recovery",
  ],
  GEO: [
    "İklim modelleri|Climate models",
    "Denizaltı gözlemi|Seafloor sensing",
    "Derin sondaj|Deep drilling",
    "Kutup gözlemi|Polar observations",
    "Su döngüsü|Water cycle",
    "Jeodezi|Geodesy",
  ],
  INS: [
    "Nükleer saatler|Nuclear clocks",
    "Fotonik ölçüm|Photonic measurement",
    "Hızlı algılayıcılar|Rapid detectors",
    "Analiz cihazları|Analytical instruments",
    "Nanopor ölçümü|Nanopore sensing",
    "Kıtalararası zaman|Continental timekeeping",
  ],
  MAT: [
    "İspat arşivleri|Proof archives",
    "Açık problemler|Open problems",
    "Geometri|Geometry",
    "Değişen dağılımlar|Shifting distributions",
    "Sayısal modeller|Numerical models",
    "Matematiksel yaratıcılık|Mathematical creativity",
  ],
  MEC: [
    "Dijital ikizler|Digital twins",
    "Çok malzemeli baskı|Multimaterial printing",
    "Eklemeli imalat|Additive manufacturing",
    "Esnek makineler|Flexible machines",
    "Uzayda üretim|Space manufacturing",
    "Döngüsel tasarım|Circular design",
  ],
  MED: [
    "Kapsayıcılık|Inclusion",
    "Erken tanı|Early diagnosis",
    "Ortak izlem|Shared monitoring",
    "Dağıtık veri|Decentralized data",
    "Veri uyumu|Interoperability",
    "Sağlık finansmanı|Health funding",
  ],
  MSE: [
    "Otonom malzeme araması|Materials discovery",
    "Düşük karbonlu üretim|Low-carbon production",
    "Alaşımlar|Alloys",
    "Aktif kafesler|Active lattices",
    "Korelasyonlu malzemeler|Correlated materials",
    "Nanotüpler|Nanotubes",
  ],
  NAN: [
    "Dikey transistörler|Vertical transistors",
    "Nano tasarım|Nanoscale design",
    "Moleküler yapılar|Molecular structures",
    "Paralel üretim|Parallel manufacturing",
    "Yüzey kararlılığı|Surface stability",
    "Prob sistemleri|Probe systems",
  ],
  NEU: [
    "Konuşma arayüzleri|Speech interfaces",
    "Bağlantı haritası|Connectome",
    "Devre modelleri|Circuit models",
    "Yeni işlem modelleri|New computing models",
    "Bellek arayüzleri|Memory interfaces",
    "Beyin simülasyonu|Brain simulation",
  ],
  PHA: [
    "Aday değerlendirme|Candidate assessment",
    "Organ çipleri|Organ chips",
    "İlaç erişimi|Drug access",
    "Yenilenme çalışmaları|Regeneration studies",
    "Üretim denetimi|Production oversight",
    "Uzun süreli izlem|Long-term monitoring",
  ],
  PHY: [
    "Uzay interferometresi|Space interferometry",
    "Düşük kayıplı iletim|Low-loss transmission",
    "Kuantum sensörleri|Quantum sensors",
    "Yeni zaman standartları|New time standards",
    "Hassas ölçümler|Precision measurements",
    "Büyük hızlandırıcılar|Large accelerators",
  ],
  PSY: [
    "Kültürler arası tekrar|Cross-cultural replication",
    "Bilişsel izlem|Cognitive monitoring",
    "Çoklu sinyaller|Multimodal signals",
    "Çok dilli araştırma|Multilingual research",
    "Uzay psikolojisi|Space psychology",
    "Kişisel biliş|Individual cognition",
  ],
};
export function futureTitle(row: Scenario) {
  return themes[row.id.slice(0, 3)][Number(row.id.slice(-2)) - 1];
}
const storage = "sm1900-scenarios-v1";
type History = Record<string, { choice: Choice }>;
function load(): History {
  const result: History = {};
  try {
    const saved = JSON.parse(localStorage.getItem(storage) ?? "{}");
    for (const { id } of data.scenarios) {
      const choice = saved?.[id]?.choice;
      if (choice === "pilot" || choice === "partner" || choice === "wait")
        result[id] = { choice };
    }
  } catch {
    return {};
  }
  return result;
}
export function Future() {
  const { pick } = useI18n();
  const [history, set] = useState(load),
    [field, select] = useState("PHY"),
    [period, periodSet] = useState(2027),
    [saved, stored] = useState(true);
  const all = data.scenarios.filter((r) => r.id.startsWith(field));
  const rows = all.filter((r) => r.start === period);
  const decision = (r: Scenario) =>
    outcome(r, history[r.id]?.choice ?? "wait");
  const completed = all.filter((r) => history[r.id]);
  const budget = 30 - completed.reduce((n, r) => n + decision(r).cost, 0);
  function change(id: string, c?: Choice) {
    const next = { ...history };
    if (c) next[id] = { choice: c };
    else delete next[id];
    set(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      stored(true);
    } catch {
      stored(false);
    }
  }
  return (
    <section className="future stack">
      <Link to="/start">← {pick("Ana menü|Main menu")}</Link>
      <header>
        <p className="eyebrow">
          {pick("Kurgusal senaryolar|Fictional scenarios")} · 2027–2100
        </p>
        <h1>{pick("Gelecek laboratuvarı|Future lab")}</h1>
        <p>
          {pick(
            "Her dalda altı çalışmaya 30 bütçe puanı dağıtın. Üç dönemde olabildiğince çok projeyi ilerletin. Kararlar bu tarayıcıda kariyerden ayrı saklanır.|Allocate 30 budget points across six studies per field. Advance as many projects as you can over three periods. Choices are stored in this browser separately from your career.",
          )}
        </p>
      </header>
      {!saved && (
        <p role="alert">
          {pick("Tarayıcı kaydı başarısız oldu.|Browser save failed.")}
        </p>
      )}
      <div className="actions-inline">
        <select
          aria-label={pick("Bilim dalı|Discipline")}
          value={field}
          onChange={(e) => select(e.target.value)}
        >
          {Object.keys(themes).map((f) => (
            <option value={f} key={f}>
              {pick(names[f])}
            </option>
          ))}
        </select>
        {[2027, 2041, 2071].map((n, i) => (
          <button
            type="button"
            key={n}
            className={"btn" + (n === period ? " btn-primary" : "")}
            aria-pressed={n === period}
            onClick={() => periodSet(n)}
          >
            {n}–{[2040, 2070, 2100][i]}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {pick("Kalan bütçe|Budget left")} <b>{budget}</b> ·{" "}
        {pick("Karar|Decisions")} {completed.length}/6 ·{" "}
        {pick("İlerleyen|Advanced")}{" "}
        {completed.filter((r) => decision(r).success).length}/6
      </p>
      <div className="future-grid">
        {rows.map((r) => {
          const selected = history[r.id]?.choice,
            result = decision(r);
          return (
            <Card key={r.id} title={pick(futureTitle(r))}>
              <small>
                {r.id} · {r.start}–{r.end}
              </small>
              <p>
                {pick("Varsayım|Assumption")} ·{" "}
                {outcome(r, "partner").signal >= outcome(r, "pilot").signal
                  ? pick(
                      "Kurumlar birlikte çalışırsa bağımsız ekiplerin sonuçları uyuşabilir.|Partners may obtain consistent independent results.",
                    )
                  : pick(
                      "Sınırlı bir pilot çalışma belirsizliği azaltabilir.|A focused pilot could narrow uncertainty.",
                    )}
              </p>
              <p>
                {pick("İzlenecek gösterge|Observable indicator")} ·{" "}
                <strong>{pick(milestone(r.id))}</strong>
              </p>
              <p>
                {pick("Engel|Barrier")} ·{" "}
                {r.review > r.budget
                  ? pick("Bağımsız doğrulama|Independent verification")
                  : pick("Finansman ihtiyacı|Funding needs")}{" "}
                · {pick("Kanıt eşiği|Evidence target")} {result.target}
              </p>
              <p className="hint">
                {pick("Pilotun belirsizliği|Pilot uncertainty")} {r.risk}/100 ·{" "}
                {pick("Ortaklığa uygunluk|Partnership fit")} {r.links}/100
              </p>
              {selected ? (
                <>
                  <p role="status">
                    <b>
                      {result.success
                        ? pick("İlerledi|Advanced")
                        : pick("Durakladı|Stalled")}
                    </b>{" "}
                    ·{" "}
                    {pick(
                      selected === "pilot"
                        ? "Pilot|Pilot"
                        : selected === "partner"
                          ? "Ortak çalışma|Collaboration"
                          : "Bekle|Wait",
                    )}{" "}
                    · {pick("Gözlenen destek|Observed support")} {result.signal}
                    /{result.target} · −{result.cost}
                  </p>
                  <p>
                    {result.success
                      ? pick(
                          "Sonuç bir sonraki değerlendirmeye geçti.|The result advanced to the next review.",
                        )
                      : pick(
                          "Eşik karşılanmadı. Bütçeyi yeniden dağıtabilirsiniz.|Threshold missed. You may reallocate funding.",
                        )}
                  </p>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => change(r.id)}
                  >
                    {pick("Kararı geri al|Undo decision")}
                  </button>
                </>
              ) : (
                <div className="stack">
                  {(["pilot", "partner", "wait"] as const).map((c, i) => {
                    const a = outcome(r, c);
                    return (
                      <button
                        type="button"
                        disabled={a.cost > budget}
                        key={c}
                        className="btn"
                        onClick={() => change(r.id, c)}
                      >
                        {pick(
                          [
                            "Pilot çalışmayı başlat|Start pilot",
                            "Ortak çalışma|Collaborate",
                            "Bekle|Wait",
                          ][i],
                        )}{" "}
                        · −{a.cost}{" "}
                        {c !== "wait" && (
                          <>
                            · {pick("Destek|Support")} {a.signal}/{a.target}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </section>
  );
}
