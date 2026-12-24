import { ArchiveIndex } from "../components/ArchiveIndex";
import dossiers from "../../../../packages/content/dossiers.json";
import {archive} from "../../../../packages/engine";
import { labName, personName } from "../game/identity";
import { useI18n } from "../i18n";
import { useView } from "../game/client";
import { b, demo, pilot, topics, researchQuestions } from "../../../../packages/content";
import { date } from "../../../../packages/engine/math";
import { standings, member, traits } from "../../../../packages/engine";
import { reviewWeeks, yearAt } from "../../../../packages/engine";
import type { Paper } from "../../../../packages/contracts";
import type { View } from "../../../../packages/engine";
import { Card } from "../components/ui";
import { PaperHistoryBlock } from "../components/PaperHistory";
import { FictionMark } from "../features/chapters/FictionMark";

const aps = "https://www.aps.org/about/history";
const webHistory = "https://home.cern/science/computing/the-birth-of-the-web/";
export const chronology = [
  [
    1893,
    "Physical Review · Cornell",
    "Edward Nichols, Cornell’de Physical Review dergisini kurdu. Fizikçiler artık çalışmalarını kendi alanlarına ayrılmış bir Amerikan dergisinde yayımlayabiliyordu.|Edward Nichols founded Physical Review at Cornell. Physicists now had an American journal devoted to their field.",
    "https://www.aps.org/apsnews/2008/05/aps-recognizes-cornell-as-birthplace-of-the-physical-review",
  ],
  [
    1893,
    "Physical Review · An Acoustic Pyrometer",
    "Derginin kısa katkılar bölümünde yayımlanan ilk yazı, sesle sıcaklık ölçmeye yarayan bir cihazı tanıttı. Makale martta gönderildi ve eylülde basıldı.|The first short contribution described an instrument for measuring temperature with sound. Submitted in March, it appeared in September.",
    "https://journals.aps.org/prl/50years/timeline",
  ],
  [
    1913,
    "American Physical Society · Physical Review",
    "Amerikan Fizik Derneği, Physical Review dergisinin yayınını devraldı.|The American Physical Society took over publication of Physical Review.",
    aps,
  ],
  [
    1929,
    "Reviews of Modern Physics",
    "Amerikan Fizik Derneği, fizik alanındaki gelişmeleri bir araya getiren Reviews of Modern Physics dergisini yayımlamaya başladı.|The American Physical Society began publishing Reviews of Modern Physics, a journal of research reviews.",
    aps,
  ],
  [
    1954,
    "CERN",
    "Avrupa’da parçacık fiziği için ortak bir laboratuvar kurma çalışmaları CERN’in faaliyete geçmesiyle sonuçlandı.|Plans for a shared European particle physics laboratory came to fruition as CERN began operations.",
    "https://home.cern/about/who-we-are/our-history",
  ],
  [
    1973,
    "Gargamelle · CERN",
    "Gargamelle kabarcık odasının kayıtlarını inceleyen ekip, zayıf nötr akım için ilk doğrudan kanıtı sundu.|The team studying records from the Gargamelle bubble chamber presented the first direct evidence of weak neutral currents.",
    "https://home.cern/science/experiments/gargamelle",
  ],
  [
    1986,
    "Arthur Ashkin · Optical tweezers",
    "Ashkin ve çalışma arkadaşları tek bir ışık demetiyle bir optik tuzak kurdu. Böylece küçük parçacıkları mekanik bir uçla dokunmadan tutabildiler.|Ashkin and colleagues built an optical trap using a single beam of light. It held small particles without a mechanical tip.",
    "https://www.nobelprize.org/uploads/2018/10/advanced-physicsprize2018.pdf#page=4",
  ],
  [
    1989,
    "Tim Berners-Lee · CERN",
    "Berners-Lee, araştırmacıların farklı bilgisayarlardaki bilgilere bağlantılarla erişebilmesi için Web’i geliştirdi.|Berners-Lee invented the Web to help researchers share linked information across computers.",
    webHistory,
  ],
  [
    1993,
    "CERN · Web",
    "CERN, Web yazılımını kamu malı olarak kullanıma açtı. Bu karar yazılımın serbestçe yayılmasını kolaylaştırdı.|CERN released the Web software into the public domain, helping it spread freely.",
    webHistory,
  ],
  [
    2014,
    "Betzig · Hell · Moerner",
    "Nobel Kimya Ödülü, floresan mikroskobunda birbirine çok yakın yapıları ayırt etmeyi sağlayan yöntemlere verildi.|The chemistry Nobel recognised methods that allow fluorescence microscopes to distinguish very closely spaced structures.",
    "https://www.nobelprize.org/uploads/2018/06/popular-chemistryprize2014.pdf#page=1",
  ],
  [
    2023,
    "Agostini · Krausz · L’Huillier",
    "Nobel Fizik Ödülü, elektronların hareketini araştırmaya yarayan attosaniye süreli ışık darbeleri üretme yöntemlerine verildi.|The physics Nobel recognised methods for producing attosecond light pulses to study electron dynamics.",
    "https://www.nobelprize.org/uploads/2023/10/press-physicsprize2023.pdf#page=1",
  ],
  [
    1895,
    "Wilhelm Conrad Röntgen · Würzburg",
    "Röntgen laboratuvarında ışık geçirmeyen bir örtünün arkasındaki tüp çalışırken yakındaki bir ekranda parıltı gördü. Görünür ışıkla açıklayamadığı bu etkiye yol açan ışınlara X ışınları adını verdi.|Röntgen noticed a nearby screen glowing while a covered tube was operating in his laboratory. He called the unfamiliar radiation behind this effect X-rays.",
    "https://www.uni-wuerzburg.de/fileadmin/uniwue/Presse/pdf-Dateien/Roentgen-Ausstellungskatalog_en.pdf#page=28",
  ],
  [
    1903,
    "Willem Einthoven · Leiden",
    "Einthoven küçük elektriksel değişimleri kayda geçirebilen hassas bir telli galvanometre geliştirdi. Bu aygıt kalbin elektriksel etkinliğini zamana karşı gösteren elektrokardiyografın temel parçası oldu.|Einthoven developed a sensitive string galvanometer that recorded small electrical changes. It became the heart of an electrocardiograph that traced cardiac electrical activity over time.",
    "https://www.lorentz.leidenuniv.nl/history/cold/EPN_46-2.pdf#page=2",
  ],
  [
    1909,
    "Marie Curie · Institut du Radium, Paris",
    "Marie Curie, Paris Üniversitesi ile Institut Pasteur’ün ortak radyum enstitüsü girişimine öncülük etti. Bu ortaklık, radyoaktivite araştırmalarını tıbbi uygulamalarla aynı merkezde buluşturmayı amaçlıyordu.|Marie Curie oversaw a joint project of the University of Paris and Institut Pasteur. They planned a centre that would connect radioactivity research with its medical applications.",
    "https://institut-curie.org/legacy-marie-curie-perpetuating-spirit-pioneer",
  ],
  [
    1933,
    "Thomas Hunt Morgan · Caltech",
    "Morgan, kromozomların kalıtımdaki rolünü ortaya koyan çalışmaları için Nobel Fizyoloji veya Tıp Ödülü’nü aldı. Caltech’te biyoloji bölümünün kuruluşunu üstlenmişti. Buradaki yıl ödül yılıdır.|Morgan received the Nobel Prize in Physiology or Medicine for work revealing the role of chromosomes in inheritance. He had been recruited to establish Caltech’s biology division. The date marks the award.",
    "https://kml.caltech.edu/about-us/kml-history",
  ],
  [
    2003,
    "Jean-Pierre Serre · Collège de France",
    "İlk Abel Ödülü Jean-Pierre Serre’e verildi. Jüri topoloji, cebirsel geometri ve sayı teorisinin modern biçimini kazanmasına yaptığı katkıları birlikte değerlendirdi.|Jean-Pierre Serre received the first Abel Prize. The citation recognised how his contributions helped shape modern topology, algebraic geometry and number theory.",
    "https://abelprize.no/abel-prize-laureates/2003",
  ],
] as const;
export function Chronicle() {
  const { pick, preferences } = useI18n(),
    { view: v } = useView();
  return (
    <Card
      title={pick(
        "Bilim tarihi · Kaynaklı seçki|History of science · Sourced highlights",
      )}
    >
      <p className="hint">
        {pick(
          "Oyun dünyasından bağımsız tarihsel kayıtlar. Tarihin yalnız yılı biliniyorsa gün atanmaz.|Historical records separate from the simulated world. No day is inferred from a year.",
        )}
      </p>
      <ArchiveIndex />
      {chronology
        .filter(([year]) => year <= yearAt(v.t))
        .sort((a, b) => b[0] - a[0])
        .map(([year, who, body, source]) => (
          <details key={who}>
            <summary>
              {year} · {who}
            </summary>
            <p>
              {preferences.length === "short"
                ? pick(body).split(". ")[0].replace(/\.?$/, ".")
                : pick(body)}
            </p>
            <a href={source} target="_blank" rel="noopener noreferrer">
              {pick("Kurum kaynağı|Institutional source")} ↗
            </a>
          </details>
        ))}
    </Card>
  );
}
export function questionText(science: boolean | undefined, q: number) {
  const z = topics(science)[q];
  if (science) return researchQuestions[pilot[q].key];
  const words = (s: string, n: number) => s.split("|")[n] ?? s;
  return (
    words(z.variable, 0) +
    " değiştiğinde " +
    words(z.property, 0).toLowerCase() +
    " ölçümlerinde tutarlı bir fark görülüyor mu?|Do readings of " +
    words(z.property, 1).toLowerCase() +
    " vary consistently with " +
    words(z.variable, 1).toLowerCase() +
    "?"
  );
}
/** Text and figures of a paper's research brief, shared by the Metin report and the Grafik record. */
export function paperBrief(v: View, r: Paper, x: (s: string) => string) {
  const feature = v.science && r.priority ? dossiers.physics.find(x=>x.topic===pilot[r.q].key):undefined;
  const older = v.papers.filter(
    (p) =>
      p.q === r.q &&
      p.t < r.t &&
      p.a !== r.a &&
      r.refs.includes(p.a + "/" + p.q),
  );
  const related = older
    .filter((p) => !r.verification || p.p >= b.pre)
    .sort((a, b) => b.t - a.t)[0];
  const strong = r.groups >= 2 && r.p >= b.strong;
  const result =
    r.p < 0.1
      ? x(
          "Ölçümler, önerilen etkinin bulunmadığı modelle daha iyi uyuştu. Bu sonuç, etkinin her koşulda dışlanabileceği anlamına gelmiyor.|The readings fit the no-effect model better. They do not rule out an effect under other conditions.",
        )
      : r.p < b.pre
        ? x(
            "Veriler iki açıklamadan birini seçmeye yetmedi. Bu ölçümler tek başına sonraki çalışmalara dayanak oluşturmuyor.|The data could not distinguish the competing explanations. This paper alone cannot establish a foundation for later work.",
          )
        : strong
          ? x(
              "Farklı hata grupları birlikte değerlendirildiğinde önerilen etki güçlü destek buldu.|Across error groups, the combined evidence strongly supported the proposed effect.",
            )
          : x(
              "Ölçümler önerilen etki lehine bir ilk işaret verdi. Daha güçlü bir sonuç için bağımsız veriler gerekiyor.|The readings offer preliminary support for the proposed effect. A firmer conclusion needs independent data.",
            );
  const context = r.verification
    ? x(
        "Ortak ölçümler çıkarıldığında da sonuç önceki bir kurumun bulgusunu destekledi.|Even without shared readings, the result supported a previous institute’s finding.",
      )
    : r.groups === 1
      ? x(
          "Tüm veriler aynı hata grubundan geldiği için ortak bir sapma ihtimali sürüyor.|All readings share one error group, so a common bias remains possible.",
        )
      : older.some((p) => p.p >= b.pre) && r.p < b.pre
        ? x(
            "Önceki olumlu yayın bu çalışmayla doğrulanamadı.|This study could not replicate the earlier positive finding.",
          )
        : strong
          ? x(
              "Başka bir kurumun aynı bulguyu bağımsız olarak elde etmesi ayrı bir sınama olacaktır.|Independent replication by another institute would provide a separate test.",
            )
          : "";
  const scientist = r.a === v.lab.id && r.authors?.length ? personName(v, r.authors[0]) : "araştırma ekibi";
  return {
    question: x(questionText(v.science, r.q)),
    result,
    context,
    feature: feature && {
      title: x(feature.title),
      headline: feature.headline,
      body: feature.body.replaceAll("{institution}", labName(v, r.a)).replaceAll("{scientist}", scientist),
    },
    related,
    authors: r.a === v.lab.id && r.authors?.length ? r.authors.map((id) => personName(v, id)) : [],
    journal: archive[r.historic ?? -1]?.label ?? demo.journals[r.j],
    review: reviewWeeks(r.j, v.edition === 2, yearAt(r.t)),
    citations: v.papers.filter((p) => p.refs.includes(r.a + "/" + r.q)).length,
  };
}
export function Report({ paper: r }: { paper: Paper }) {
  const { view: v } = useView(),
    { pick: x, day, preferences } = useI18n();
  const { question, result, context, feature, related, authors, journal, review, citations } = paperBrief(v, r, x);
  return (
    <article className="paper-story">
      <p className="label">
        {x("Simülasyon · Yayın özeti|Simulation · Research brief")} · {day(r.t)}
        {authors.length ? " · " + authors.join(", ") : ""}
      </p>
      <p>
        <b>{question}</b> <FictionMark q={r.q} /> {result}{" "}
        {preferences.length === "full" && context}
      </p>
      {feature && <details className="profile"><summary>{x("Dönem haberi · Kurgu|Period news · Fiction")} · {feature.title}</summary>
        <b>{feature.headline}</b><p>{feature.body}</p></details>}
      {preferences.length === "full" && (
        <>
          <p>
            {labName(v, r.a)} · {journal} ·{" "}
            {x("Hakem süresi|Review time")}{" "}
            {review} {x("hafta|weeks")}{" "}
            · {x("Atıf|Citations")}{" "}
            {citations}
          </p>
          <p className="hint">
            {x("Hata grubu sayısı|Error groups")} · {r.groups} ·{" "}
            {x("Kaynak sayısı|References")} · {r.refs.length}
            {related && (
              <>
                {" "}
                ·{" "}
                {x(
                  "Aynı konuda atıf yapılan çalışma|Cited study on the same question",
                )}{" "}
                · {labName(v, related.a)} ({day(related.t)})
              </>
            )}
          </p>
          <PaperHistoryBlock paper={r} compact />
        </>
      )}
    </article>
  );
}

export function Bulletin() {
  const { view: v } = useView(),
    { preferences, pick: x, day, t } = useI18n();
  if (preferences.articles === "off") return null;
  const months = { monthly: 1, quarterly: 3, yearly: 12 }[preferences.articles];
  const today = new Date(date(v.t) + "T00:00:00Z");
  const year = today.getUTCFullYear(),
    month = Math.floor(today.getUTCMonth() / months) * months;
  const issue = Math.ceil(
    (Date.UTC(year, month, 1) - Date.UTC(1900, 0, 1)) / 604800000,
  );
  const number = ((year - 1900) * 12 + month) / months;
  const rows = v.papers
    .filter((p) => p.t + (p.a === v.lab.id ? 0 : 2) <= issue)
    .sort((a, b) => b.t - a.t);
  const history = chronology
    .filter(([y]) => y <= year)
    .sort((a, b) => a[0] - b[0]);
  const [when, title, body, url] =
    history[(Math.floor(number / 3) + (number % 3)) % history.length];
  const s = v.lab.institute;
  const star =
    s &&
    v.lab.staff
      .map((i) => member(s, i))
      .sort(
        (a, b) => b.fame - a.fame || b.papers - a.papers || b.skill - a.skill,
      )[0];
  const leader = standings(rows)[0];
  const paper = rows.find((p) => v.available.includes(p.q)) ?? rows[0];
  return (
    <Card title={x("Bilim bülteni|Science bulletin") + " · " + day(issue)}>
      {paper && (
        <p>
          {x("Yayın lideri|Publication leader")} · <b>{leader.name}</b> ·{" "}
          {leader.papers} {x("yayın|papers")} · {leader.citations}{" "}
          {x("atıf|citations")}
        </p>
      )}
      {number % 3 === 1 && star ? (
        <>
          <b>
            {x("Ekibin öne çıkan ismi|Team spotlight")} ·{" "}
            {personName(v, star.id)}
          </b>
          <p>
            {x(traits[star.trait])} · {t("personal")} {star.fame} ·{" "}
            {t("staff.skill")} {star.skill}/20
          </p>
          {preferences.length === "full" && (
            <p>
              {t("pub.published")} {star.papers} · {t("pub.citations")}{" "}
              {star.citations} · {x("Ödül|Awards")} {star.awards}
            </p>
          )}
        </>
      ) : number % 3 === 2 && paper ? (
        <Report paper={paper} />
      ) : (
        <>
          <b>
            {x("Tarihten|From history")} · {when} · {title}
          </b>
          <p>
            {preferences.length === "full"
              ? x(body)
              : x(body).split(". ")[0].replace(/\.?$/, ".")}
          </p>
          <a href={url} target="_blank" rel="noopener noreferrer">
            {x("Kurum kaynağı|Institutional source")} ↗
          </a>
        </>
      )}
    </Card>
  );
}
