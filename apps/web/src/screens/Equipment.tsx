import { FictionMark } from "../features/chapters/FictionMark";
import { deviceAreas } from "../../../../packages/engine/edition";
import { useState } from "react";
import { disciplines, names } from "../../../../packages/content";
import {
  companies,
  equipment,
  nominal,
  profiles,
  type Company,
} from "../../../../packages/content/equipment";
import {
  deviceName,
  instruments,
} from "../../../../packages/content/instruments";
import {
  breakRate,
  deviceCost,
  deviceKind,
  deviceField,
  deviceSigma,
  deviceYear,
  fits,
  idleSurcharge,
  topicField,
  yearAt,
  type View,
} from "../../../../packages/engine";
import { marketModels, questionsOf } from "../game/selectors";
import { useView } from "../game/client";
import { useI18n } from "../i18n";
import "./Equipment.css";

// Fictional catalogue examples. Each references the same playable device ID.
export const fictionalModels: Partial<
  Record<
    number,
    {
      name: string;
      reference?: string;
      description: string;
      uses: string[];
    }
  >
> = {
  200107: {
    name: "Veyronix HyperCore 880X",
    description:
      "Çok sayıda hesaplamayı aynı anda yapan grafik işlemcisi, büyük veri kümelerini işlemek ve bilimsel simülasyonları çalıştırmak için kullanılır.|Its graphics processor performs many calculations at once to process large datasets and run scientific simulations.",
    uses: [
      "Moleküler dinamik simülasyonları|Molecular dynamics simulations",
      "Makine öğrenmesi|Machine learning",
      "İklim modelleme|Climate modelling",
      "Astrofizik hesaplamaları|Astrophysics calculations",
    ],
  },
  200112: {
    name: "NanoSoft MotionEye",
    description:
      "Kızılötesi uzaklık ölçümlerini renkli görüntüyle birleştirerek insan ve nesne hareketini üç boyutlu kaydeder.|It combines infrared distance measurements with colour images to capture the motion of people and objects in three dimensions.",
    uses: [
      "İnsan hareketinin analizi|Human motion analysis",
      "Fizik tedavi araştırmaları|Physical therapy research",
      "Robotik ve bilgisayarlı görü|Robotics and computer vision",
      "Davranış araştırmaları|Behavioural research",
    ],
  },
  202103: {
    name: "Veyronix HyperCore H90",
    reference: "NVIDIA H100",
    description:
      "Birden çok hızlandırıcı büyük matris işlemlerini paylaşır. Bu sayede büyük yapay zekâ modelleri ve bilimsel hesaplama işleri aynı sistemde çalıştırılabilir.|Multiple accelerators share large matrix operations so the system can train large AI models and run scientific computations.",
    uses: [
      "Yapay zekâ modeli eğitimi|AI model training",
      "Büyük matris işlemleri|Large matrix operations",
      "Bilimsel simülasyonlar|Scientific simulations",
    ],
  },
};

function compatible(v: View, i: number, q: number) {
  const mode = questionsOf(v)[q].mode;
  return [0, 1].some((m) => fits(i, mode, topicField(v.science, q), m, q));
}

function CompanyRecord({ company: c }: { company: Company }) {
  const { t } = useI18n();
  return (
    <details className="company-record">
      <summary>
        {c.label} · {c.year}
      </summary>
      <strong>{t("archive.history")}</strong>
      <p lang="tr">
        {c.date} · {c.sector}
      </p>
      <small>
        {c.ref} · {c.sources}
      </small>
    </details>
  );
}

const normalized = (s: string) =>
  s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ı", "i");

export function Directory({ year }: { year: number }) {
  const { pick } = useI18n();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const records = Object.values(companies).filter((c) => c.year <= year);
  return (
    <details
      className="profile"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>
        {pick("Şirket arşivi|Company archive")} · {records.length}{" "}
        {pick("dönem kaydı|period records")}
      </summary>
      {open && (
        <>
          <input
            type="text"
            aria-label={pick("Şirket ara|Find a company")}
            placeholder={pick("Şirket veya sektör|Company or sector")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="company-list">
            {records
              .filter((c) =>
                normalized(
                  [c.label, c.sector, c.date, c.ref].join(" "),
                ).includes(normalized(query)),
              )
              .sort((a, b) => a.label.localeCompare(b.label) || a.year - b.year)
              .map((c) => (
                <CompanyRecord key={c.ref} company={c} />
              ))}
          </div>
        </>
      )}
    </details>
  );
}

export function EquipmentDetails({ i }: { i: number }) {
  const e = equipment[i]!;
  const { pick, t } = useI18n();
  const profile = profiles[i];
  return (
    <section className="equipment-details">
      <strong>{t("archive.values")}</strong>
      <p>{e.areas.map((a) => pick(names[a])).join(" · ")}</p>
      <p>
        {pick("Maliyet|Cost")} {e.cost}/100 ·{" "}
        {pick("Bakım ve uzmanlık|Upkeep and expertise")} {e.upkeep}/100
      </p>
      {e.offer && (
        <>
          <strong>{t("offer.scores")}</strong>
          <p>
            {t("offer.price")} {e.offer.price}/100 · {t("offer.service")}{" "}
            {e.offer.service}/100 · {t("offer.precision")} {e.offer.precision}
            /100
          </p>
          <p className="hint">{t("offer.effects")}</p>
        </>
      )}
      <hr />
      <strong>{t("archive.history")}</strong>
      <p>
        {pick("Üretici veya öncü|Maker or pioneer")} · {e.maker}
      </p>
      <p lang="tr">
        {e.label} · {e.date} · {e.discipline}
      </p>
      <small>
        {e.ref} · {e.sources}
      </small>
      {profile && (
        <details>
          <summary>
            {pick("Ek teknik kayıt|Additional technical record")} ·{" "}
            {profile.ref}
          </summary>
          <p lang="tr">
            {profile.label} · {profile.date} · {profile.maker}
          </p>
          <p lang="tr">
            {profile.tech} · {profile.sources}
          </p>
        </details>
      )}
      {e.companies.map((id) => (
        <CompanyRecord key={id} company={companies[id]} />
      ))}
    </section>
  );
}

export function EquipmentIntro({ i }: { i: number }) {
  const { pick, lang } = useI18n();
  const e = equipment[i];
  const model = fictionalModels[i];
  const field = deviceField(i);
  const areas = e?.areas ?? (field ? [field] : []);
  const purpose = [
    "Işıkla veya optik görüntülerle ölçüm alır.|Takes measurements using light or optical images.",
    "Elektriksel sinyalleri ölçer.|Measures electrical signals.",
    "Uzmanlık alanına özgü verileri toplar veya analiz eder.|Collects or analyses data for its specialist field.",
  ][deviceKind(i)];
  return (
    <div className="equipment-summary">
      <div className="equipment-intro">
        <FictionMark device={i} />
        {model && (
          <p>
            <strong>{model.name}</strong> ·{" "}
            {pick("Kurgusal model|Fictional model")}
          </p>
        )}
        {e?.display && (
          <p>
            <strong>{pick(e.display)}</strong> · {e.year}
          </p>
        )}
        {e && (
          <p className="hint">
            {pick("Tarihî referans|Historical reference")} ·{" "}
            {model?.reference ?? (lang === "tr" ? e.label : e.en)} · {e.maker} ·{" "}
            {e.date}
          </p>
        )}
        <p lang={e && !model ? "tr" : undefined}>
          {model
            ? pick(model.description)
            : (e?.detail ?? pick(instruments[i]?.use ?? purpose))}
        </p>
      </div>
      {(model || e || areas.length > 0) && (
        <>
          <strong>{pick("Kullanım alanları|Applications")}</strong>
          <ul>
            {model
              ? model.uses.map((use) => <li key={use}>{pick(use)}</li>)
              : e && <li lang="tr">{e.tech}</li>}
            {areas.length > 0 && (
              <li>{areas.map((area) => pick(names[area])).join(" · ")}</li>
            )}
          </ul>
        </>
      )}
    </div>
  );
}

export function EquipmentSummary({ i }: { i: number }) {
  const { pick, money, num, lang } = useI18n();
  const { view: v } = useView();
  const topics = questionsOf(v);
  const matches = v.available.filter((q) => compatible(v, i, q));
  return (
    <div className="equipment-summary">
      <EquipmentIntro i={i} />
      <details>
        <summary>
          {pick("Uyumlu araştırma konuları|Compatible research topics")} ·{" "}
          {matches.length}
        </summary>
        {matches.length > 0 ? (
          <ul>
            {matches.map((q) => (
              <li key={q}>{pick(topics[q].property)}</li>
            ))}
          </ul>
        ) : (
          <p>{pick("Henüz yok|None yet")}</p>
        )}
      </details>
      <strong>{pick("Oyun içi etkileri|In-game effects")}</strong>
      <ul>
        <li>
          {pick("Ölçüm saçılımı|Measurement scatter")} · σ{" "}
          {num(deviceSigma(v.lab, i), 2)}
          {" · "}
          {pick(
            "Düşük değer daha tutarlı ölçüm sağlar.|Lower values give more consistent readings.",
          )}
        </li>
        <li>
          {pick(
            "Yeni cihazda çalışma haftası başına arıza|Failure per working week when new",
          )}
          {" · "}
          {num(breakRate(v.lab, i, v.t + 1) * 1000, 1)}/1000
        </li>
        {idleSurcharge(v.lab, "device") > 0 && (
          <li>
            {pick("Kullanılmadığında haftalık gider|Weekly cost when idle")} ·{" "}
            {money(idleSurcharge(v.lab, "device"))}
          </li>
        )}
      </ul>
      {nominal[i] && (
        <p className="hint">
          {pick("Dönem fiyatı|Period price")} ·{" "}
          {nominal[i]!.toLocaleString(lang === "tr" ? "tr-TR" : "en-US")} USD
        </p>
      )}
    </div>
  );
}

export function useMarketCatalogue(include: (i: number) => boolean) {
  const { view: v } = useView();
  const { pick } = useI18n();
  const [query, search] = useState("");
  const [area, chooseArea] = useState("");
  const [topic, chooseTopic] = useState("");
  const [sort, order] = useState("");
  const year = yearAt(v.t);
  const own = marketModels(v);
  const outside =
    area && v.departments && !v.departments.includes(disciplines.indexOf(area));
  const all = outside ? marketModels({ ...v, departments: undefined }) : own;
  const areas = (i: number) => deviceAreas(i);
  const qs = questionsOf(v);
  const topics = v.available.filter(
    (q) => !area || !v.science || topicField(v.science, q) === area,
  );
  const needle = normalized(query.trim());
  const result = all.filter((i) => {
    if (!include(i) || (area && !areas(i).includes(area))) return false;
    if (topic && !compatible(v, i, +topic)) return false;
    if (!needle) return true;
    const e = equipment[i];
    return normalized(
      [
        deviceName(i),
        fictionalModels[i]?.name,
        e?.label,
        e?.en,
        e?.maker,
        e?.discipline,
        e?.tech,
        e?.ref,
        e?.year,
        e?.companies.map((c) => companies[c].label).join(" "),
        ...areas(i).map((a) => names[a]),
      ].join(" "),
    ).includes(needle);
  });
  const price = (i: number) => deviceCost(i, v.lab, year);
  if (sort === "price") result.sort((a, b) => price(a) - price(b));
  if (sort === "year") result.sort((a, b) => deviceYear(b) - deviceYear(a));
  if (sort === "sigma")
    result.sort((a, b) => deviceSigma(v.lab, a) - deviceSigma(v.lab, b));
  const filters = (
    <div className="market-filters">
      <label>
        {pick("Cihaz veya marka|Device or brand")}
        <input
          type="text"
          value={query}
          onChange={(e) => search(e.target.value)}
          placeholder="Zeiss, IBM, …"
        />
      </label>
      <label>
        {pick("Bilim dalı|Discipline")}
        <select
          value={area}
          onChange={(e) => {
            chooseArea(e.target.value);
            chooseTopic("");
          }}
        >
          <option value="">
            {v.departments
              ? pick("Kurumun dalları|My departments")
              : pick("Tüm dallar|All disciplines")}
          </option>
          {disciplines
            .filter(
              (a) => v.departments || all.some((i) => areas(i).includes(a)),
            )
            .map((a) => (
              <option key={a} value={a}>
                {pick(names[a])}
              </option>
            ))}
        </select>
      </label>
      <label>
        {pick("Araştırma konusu|Research topic")}
        <select
          disabled={!topics.length}
          value={topic}
          onChange={(e) => chooseTopic(e.target.value)}
        >
          <option value="">{pick("Tüm konular|All topics")}</option>
          {topics.map((q) => (
            <option key={q} value={q}>
              {pick(qs[q].property)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {pick("Sıralama|Sort by")}
        <select value={sort} onChange={(e) => order(e.target.value)}>
          <option value="">{pick("Alan öncelikli|Specialists first")}</option>
          <option value="year">{pick("En yeni|Newest")}</option>
          <option value="price">{pick("En ucuz|Lowest price")}</option>
          <option value="sigma">{pick("En hassas|Most precise")}</option>
        </select>
      </label>
    </div>
  );
  const filtered = Boolean(area || topic || query || sort);
  const clear = () => {
    chooseArea("");
    chooseTopic("");
    search("");
    order("");
  };
  return {
    result,
    total: all.length,
    topic: topic ? Number(topic) : undefined,
    outside,
    filters,
    filtered,
    clear,
  };
}
