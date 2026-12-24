import { decisionLabels } from "../game/councilLabels";
import { useState } from "react";
import { StudentBond } from "../features/bonds/People";
import { useView } from "../game/client";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { useNames } from "./common";
import { Card, Chip, PageHeader } from "../components/ui";
import { genealogy, type StudentStatus } from "../game/genealogy";
import { suitableDevices } from "../game/selectors";
import { pilot, b } from "../../../../packages/content";
import records from "../../../../packages/content/dossiers.json";
import {
  bridgeTargets,
  dispute,
  parentOf,
  planRate,
  plannedWeeks,
  prices,
  unlockYear,
  vendorNames,
  yearAt,
  traceFactor,
} from "../../../../packages/engine";
import type { Project } from "../../../../packages/contracts";

const dossiers: Record<string, typeof records.dossiers.PHY01> =
  records.dossiers;
function Act({
  type,
  q,
  d,
  i,
  label,
  price,
}: {
  type: string;
  q?: number;
  d?: number;
  i?: number;
  label?: string;
  price?: number;
}) {
  const { acts, send, isBusy } = useView(),
    { pick, money } = useI18n();
  const c = acts.find(
    (c) => c.type === type && c.q === q && c.d === d && c.i === i,
  );
  const cost = price ?? prices[type];
  return (
    <button
      className="btn"
      type="button"
      disabled={!c || isBusy}
      onClick={() => c && send(c)}
    >
      {label ?? pick(decisionLabels[type])}
      {cost > 0 ? " · " + money(cost) : ""}
    </button>
  );
}
export function Standards({ d }: { d: number }) {
  const { view: v } = useView(),
    { pick, day, num } = useI18n(),
    names = useNames();
  if (v.edition !== 2) return null;
  const z = v.lab.devices[d];
  return (
    <details className="profile program">
      <summary>{pick("İzlenebilirlik|Traceability")}</summary>
      {z.warranty !== undefined && (
        <p>
          {pick("Garanti sonu|Warranty ends")} · {day(z.warranty)} ·{" "}
          {pick("Bakım hakkı|Services left")} {z.visits}
        </p>
      )}
      {!z.standard ? (
        <>
          <p>
            {pick(
              "Ölçüm belirsizliği çarpanı kurum standardında 0,95, uluslararası standartta 0,90. Seçim cihaz için kalıcıdır.|Uncertainty multiplier is 0.95 for local and 0.90 for international. The choice is permanent for this device.",
            )}
          </p>
          <Act type="standard" d={d} />
          <Act type="reference" d={d} />
        </>
      ) : (
        <>
          <p>
            {pick("Belge|Certificate")} #{d + 1} ·{" "}
            {pick(decisionLabels[z.standard === 1 ? "standard" : "reference"])}{" "}
            · σ × {num(traceFactor(z), 3)}
          </p>
          {z.compared ? (
            <p>
              {pick("Karşılaştırma ortağı|Comparison partner")} ·{" "}
              {names.lab(z.compared)}
              {z.comparison && (
                <>
                  <br />
                  {pick("Yerel / ortak ölçüm|Local / partner reading")} ·{" "}
                  {num(z.comparison[0], 3)} / {num(z.comparison[1], 3)} · Δ{" "}
                  {num(Math.abs(z.comparison[0] - z.comparison[1]), 3)}
                </>
              )}
            </p>
          ) : (
            <>
              <p>
                {pick(
                  "Bağımsız kontrol belirsizliği ayrıca 0,95 ile çarpar.|An independent check further multiplies uncertainty by 0.95.",
                )}
              </p>
              {[1, 2, 3].map((i) => (
                <Act type="interlab" d={d} i={i} key={i} label={names.lab(i)} />
              ))}
            </>
          )}
        </>
      )}
    </details>
  );
}
export function Dossier({ q }: { q: number }) {
  const { view: v } = useView(),
    { pick } = useI18n();
  if (!v.science || !pilot[q]) return null;
  const row = dossiers[pilot[q].key];
  return (
    <details className="profile program">
      <summary>
        {pick("Tarihsel kaynak dosyası|Historical source file")}
      </summary>
      {row ? (
        <>
          <small>
            {row.id} · {pick("Araştırma arşivi|Research archive · Turkish")}
          </small>
          <p>{row.contribution}</p>
          <p>{row.publication}</p>
          <p>
            <b>{pick("Öncül kayıt|Precursor")}</b> ·{" "}
            {row.parent || pick("Belirtilmemiş|Unspecified")}
          </p>
          {row.url || row.relatedUrl ? (
            <a href={row.url || row.relatedUrl} rel="noopener noreferrer" target="_blank">
              {row.url ? pick("Kaynağı aç|Open source") : pick("İlgili okuma (özgün yayın bulunamadı)|Related reading (original unavailable)")}
            </a>
          ) : (
            pick("Bağlantı eksik|Missing source link")
          )}
        </>
      ) : (
        <p>
          {pick(
            "Kurgusal konu. Doğrudan eşleşen tarih kaydı yok.|Fictional topic. No matching historical record.",
          )}
        </p>
      )}
    </details>
  );
}
export function ProjectCouncil({ p }: { p: Project }) {
  const { view: v } = useView(),
    { pick } = useI18n();
  if (v.edition !== 2) return null;
  const q = p.q;
  const allocated = v.lab.council?.compute?.includes(q);
  return (
    <>
      <Dossier q={q} />
      {p.status === "active" && (
        <div className="actions-inline">
          <Act type={allocated ? "releaseCpu" : "allocate"} q={q} />
          <Link to="/council">{pick("İşlem kapasitesi|Compute capacity")}</Link>
        </div>
      )}
      {p.status === "published" && <ReusePriority p={p} />}
    </>
  );
}

/** Reuse and shared-priority actions for a published project (edition 2). */
export function ReusePriority({ p }: { p: Project }) {
  const { view: v } = useView(),
    { pick, day } = useI18n(),
    names = useNames();
  if (v.edition !== 2) return null;
  const q = p.q,
    decision = v.lab.council?.appeals?.[q],
    caseFile = dispute(v, q);
  const reuse = v.papers.filter((x) => x.reused?.includes("0/" + q));
  return (
      <Card title={pick("Yeniden kullanım ve öncelik|Reuse and priority")}>
        <p>
          {pick(
            "Arşivli çalışmayı kullanan sonraki yayınlar bir ek itibar getirir.|Later papers reusing archived work earn one extra reputation point.",
          )}
        </p>
        {p.deposited === undefined ? (
          <Act type="deposit" q={q} />
        ) : (
          <p>
            {pick("Veri|Data")} · {day(p.deposited)}
          </p>
        )}
        {p.software === undefined ? (
          <Act type="software" q={q} />
        ) : (
          <p>
            {pick("Yazılım|Software")} · {day(p.software)}
          </p>
        )}
        {reuse.map((r) => (
          <p key={r.a + "/" + r.q}>
            {names.lab(r.a)} · {names.topic(r.q)} · {day(r.t)}
          </p>
        ))}
        {caseFile ? (
          <>
            <p>
              {pick(
                "Gözlem / duyuru / yayın|Observation / announcement / publication",
              )}
            </p>
            <p>
              {names.lab(0)} · {day(caseFile.a)} /{" "}
              {caseFile.announced === undefined
                ? "—"
                : day(caseFile.announced)}{" "}
              / {day(caseFile.own.t)}
            </p>
            <p>
              {names.lab(caseFile.rival.a)} · {day(caseFile.r)} / — /{" "}
              {day(caseFile.rival.t)}
            </p>
            <p>
              {pick(
                "Daha erken gözlem ve rakibin yayınına kadar duyuru, ortak öncelik için iki itibar kazandırır. İlk yayın kaydı korunur.|Earlier observation and disclosure by the rival’s publication date earn two reputation for shared priority. The publication record stays intact.",
              )}
            </p>
            {decision === undefined ? (
              <Act type="appeal" q={q} />
            ) : (
              <b>
                {decision
                  ? pick("Ortak öncelik kabul edildi|Shared priority granted")
                  : pick("İtiraz reddedildi|Appeal denied")}
              </b>
            )}
          </>
        ) : (
          <p>
            {pick(
              "13 hafta içinde karşılaştırılabilir bir öncelik iddiası yok.|No comparable priority claim within 13 weeks.",
            )}
          </p>
        )}
      </Card>
  );
}
function Paths() {
  const { view: v } = useView(),
    names = useNames(),
    { pick } = useI18n();
  const list = bridgeTargets(v);
  const [selected, change] = useState(-1);
  const q = list.includes(selected) ? selected : list[0];
  function path(q: number) {
    const devices = suitableDevices(v, q, 0);
    const weeks = plannedWeeks(true, q, 0, [0], planRate(v, v.lab, { q, team: [0] }, v.papers), pilot[q].review);
    return (
      <p>
        {names.topic(q)} · {names.person(0)} · ~{weeks} {pick("hafta|weeks")} ·{" "}
        {devices.map(names.device).join(", ") ||
          pick("Uyumlu cihaz yok|No compatible device")}
      </p>
    );
  }
  return (
    <Card
      title={pick("Alternatif araştırma yolları|Alternative research paths")}
    >
      {!list.length ? (
        <p>
          {pick(
            "Öncül bulgu bekleyen erişilebilir hedef yok.|No eligible target is awaiting a precursor.",
          )}
        </p>
      ) : (
        <>
          <select
            aria-label={pick("Hedef konu|Target topic")}
            value={q}
            onChange={(e) => change(+e.target.value)}
          >
            {list.map((i) => (
              <option value={i} key={i}>
                {names.topic(i)}
              </option>
            ))}
          </select>
          <h3>
            {pick("Önce öncül sonucu elde et|Establish the precursor first")}
          </h3>
          {path(parentOf(q, true))}
          <h3>
            {pick(
              "Bağımsız incelemeyle doğrudan başla|Skip ahead with an independent review",
            )}
          </h3>
          {path(q)}
          <p>
            {pick(
              "Süreler tek araştırmacı için tahmindir. İnceleme konu kilidini kaldırır. Kurulum ve cihaz ücreti ayrıdır. Ücretsiz açılış yılı|Times assume one researcher. Review unlocks the topic. Equipment and setup are separate. Free unlock in",
            )}{" "}
            {unlockYear(q, true) + 2}
          </p>
          <Act type="bridge" q={q} />
        </>
      )}
      {v.lab.council?.bridges
        ?.filter(
          (i) =>
            v.available.includes(i) && !v.lab.projects.some((p) => p.q === i),
        )
        .map((i) => (
          <p key={i}>
            <Link to={"/research/new/" + i}>{names.topic(i)}</Link>
          </p>
        ))}
    </Card>
  );
}
function People() {
  const { view: v, acts } = useView(),
    names = useNames(),
    { pick, day } = useI18n();
  const c = v.lab.council ?? {},
    guest = c.guest;
  const tree = genealogy(v);
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const [genFilter, setGenFilter] = useState<number>(0);
  const [instFilter, setInstFilter] = useState<string>("all");
  const visible = tree.entries.filter((e) => {
    const statusOk =
      filter === "all"
        ? true
        : filter === "active"
          ? e.status === "in_training" || e.status === "awaiting_decision"
          : e.status === "retained" || e.status === "placed";
    const genOk = genFilter === 0 || e.generation === genFilter;
    const instOk =
      instFilter === "all" ||
      (instFilter === "self" && e.destination === 0) ||
      String(e.destination) === instFilter;
    return statusOk && genOk && instOk;
  });
  const statusChip = (status: StudentStatus): [string, "info" | "warning" | "success" | "neutral"] => {
    switch (status) {
      case "in_training":
        return ["Eğitimde|In training", "info"];
      case "awaiting_decision":
        return ["Karar bekliyor|Awaiting decision", "warning"];
      case "retained":
        return ["Kurumda kaldı|Retained at institute", "success"];
      case "placed":
        return ["Yerleşti|Placed", "neutral"];
    }
  };
  return (
    <>
      <Card title={pick("Lisansüstü eğitim ve bilimsel soy ağacı|Graduate school and scientific genealogy")}>
        <p>
          {tree.inTraining + tree.awaitingDecision} / {tree.seats} ·{" "}
          {pick(
            "Danışman 26 hafta boyunca haftalık ilerlemesinin onda birini eğitime ayırır. Mezunu tutmak kurum liderine bir beceri ve kuruma bir itibar, göndermek kuruma iki itibar kazandırır.|Advising takes a tenth of weekly progress for 26 weeks. Retain a graduate for one lead skill and one reputation, or place one for two reputation.",
          )}
        </p>
        {c.seats !== 3 && <Act type="seat" />}
        {v.lab.staff.map((i) => (
          <Act
            key={i}
            type="student"
            i={i}
            label={
              names.person(i) + " · " + pick("Danışman yap|Assign adviser")
            }
          />
        ))}
        {tree.entries.length > 1 && (
          <div className="actions-inline" role="group" aria-label={pick("Öğrenci süzgeci|Student filter")}>
            {(
              [
                ["all", pick("Tümü|All")],
                ["active", pick("Süren / karar bekleyen|Active / awaiting")],
                ["done", pick("Mezunlar|Graduates")],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={"btn" + (filter === id ? " btn-primary" : "")}
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
              >
                {label}
              </button>
            ))}
            {tree.maxGeneration > 1 && (
              <label>
                {pick("Kuşak|Generation")}{" "}
                <select
                  value={genFilter}
                  onChange={(e) => setGenFilter(Number(e.target.value))}
                >
                  <option value={0}>{pick("Tümü|All")}</option>
                  {Array.from({ length: tree.maxGeneration }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1}. {pick("kuşak|gen")}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              {pick("Kurum|Institute")}{" "}
              <select
                value={instFilter}
                onChange={(e) => setInstFilter(e.target.value)}
              >
                <option value="all">{pick("Tümü|All")}</option>
                <option value="self">{pick("Kurumda kaldı|Retained")}</option>
                {[1, 2, 3].map((d) => (
                  <option key={d} value={String(d)}>
                    {names.lab(d)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        {visible.map((entry) => {
          const [chipLabel, chipTone] = statusChip(entry.status);
          return (
            <div className="program-option" key={entry.tag}>
              <p>
                <strong className="mono">#{entry.tag}</strong> ·{" "}
                <Chip tone="neutral">
                  {entry.generation}. {pick("kuşak|gen")}
                </Chip>{" "}
                <Chip tone={chipTone}>{pick(chipLabel)}</Chip>
                {entry.destinationName && entry.status === "placed" && (
                  <> → {entry.destinationName}</>
                )}
              </p>
              <StudentBond id={entry.id} />
              <p>
                {pick("Danışman|Adviser")}: <b>{entry.mentorName}</b>
                {!entry.mentorActive && (
                  <>
                    {" "}
                    <Chip tone="neutral">
                      {pick("Ayrıldı / emekli|Departed / retired")}
                    </Chip>
                  </>
                )}
              </p>
              <p className="hint">
                {pick("Başlangıç|Started")}:{" "}
                <span className="mono">
                  {entry.startedWeek !== null
                    ? day(entry.startedWeek)
                    : pick("Kayıt bulunmuyor|Not recorded")}
                </span>
                {" · "}
                {pick("Beklenen bitiş|Expected completion")}:{" "}
                <span className="mono">{day(entry.expectedEndWeek)}</span>
                {(entry.status === "retained" || entry.status === "placed") && (
                  <>
                    {" · "}
                    {pick("Fiilî yerleştirme|Actual placement")}:{" "}
                    <span className="mono">
                      {entry.placedWeek !== null
                        ? day(entry.placedWeek)
                        : pick("Kayıt bulunmuyor|Not recorded")}
                    </span>
                  </>
                )}
              </p>
              {entry.advisingProjects.length > 0 && (
                <p className="hint">
                  {pick(
                    "Danışmanlık yükü (onda bir hız payı) süren projeler|Active projects carrying existing one-tenth advising load",
                  )}
                  :{" "}
                  {entry.advisingProjects.map((q, idx) => (
                    <span key={q}>
                      {idx > 0 && ", "}
                      <Link to={"/research/" + q}>{names.topic(q)}</Link>
                    </span>
                  ))}
                </p>
              )}
              {(entry.status === "retained" || entry.status === "placed") && (
                <p className="hint">
                  {pick(
                    "Yerleştirme tek başına maaşlı kadro veya otomatik yazarlık yaratmaz; sonraki kariyer kaydının bulunmaması başarısızlık anlamına gelmez.|Placement alone does not create salaried staff or automatic authorship; unrecorded subsequent career does not imply lack of success.",
                  )}
                </p>
              )}
              {entry.status === "awaiting_decision" && (
                <div className="actions-inline">
                  <Act type="retain" i={entry.index} />
                  {[1, 2, 3].map((d) => (
                    <Act
                      key={d}
                      type="place"
                      i={entry.index}
                      d={d}
                      label={names.lab(d)}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </Card>
      <Card title={pick("Konuk araştırmacı|Visiting scholar")}>
        <p>
          {pick(
            "Göç dönemlerinde veya iki yılda bir açılan değişim programı 13 hafta boyunca ilerlemeye onda bir ekler. Taşınma desteği süreyi 13 hafta uzatır.|A 13-week visit adds a tenth to progress. Relocation extends it by 13 weeks. Exchange windows open every two years or during migration periods.",
          )}
        </p>
        {guest && guest.until > v.t ? (
          <>
            <p>
              {pick("Dönüş|Return")} · {day(guest.until)}
            </p>
            {!guest.relocation && <Act type="relocation" />}
            <Act type="returnGuest" />
          </>
        ) : (
          <>
            {guest && <p>{pick("Konuk geri döndü|Visitor returned")}</p>}
            <Act type="guest" />
            {!acts.some((a) => a.type === "guest") && (
              <p>
                {pick("Sonraki olağan dönem|Next regular window")} ·{" "}
                {day(v.t + 104 - (v.t % 104))}
              </p>
            )}
          </>
        )}
      </Card>
    </>
  );
}
function Resources() {
  const { view: v, acts } = useView(),
    { pick, day } = useI18n(),
    names = useNames(),
    c = v.lab.council ?? {};
  const active = v.lab.projects.filter((p) => p.status === "active");
  const nomination = c.nomination;
  const eligible = acts.filter((a) => a.type === "nominate" && a.i === 0);
  return (
    <>
      <Card title={pick("Ödül adaylığı|Award nomination")}>
        <p>
          {pick(
            "Her yıl bir yayın seçin. Adaylık jüri puanına bir ekler. Ekip ödülünde itibar kurumda kalır. Bireysel ödülde başyazar ayrıca tanınır.|Select one paper each year for an extra jury point. Team awards credit the institute. Individual awards also recognize the lead author.",
          )}
        </p>
        {nomination?.year === yearAt(v.t) ? (
          <p>
            {names.topic(nomination.q)} ·{" "}
            {nomination.individual
              ? pick("Başyazar|Lead author")
              : pick("Ekip|Team")}
          </p>
        ) : !eligible.length ? (
          <p>
            {pick(
              "Bu yıl aday gösterilebilecek olumlu yayın yok veya bütçe yetersiz.|No eligible positive paper this year or insufficient funds.",
            )}
          </p>
        ) : (
          eligible.map(({ q }) => {
            const paper = v.papers.find((r) => r.a === 0 && r.q === q)!;
            return (
              <div key={q}>
                <b>{names.topic(q!)}</b>
                <p>
                  {paper.authors?.map((id) => names.person(0, id)).join(", ")} ·{" "}
                  {paper.groups} {pick("bağımsız hata grubu|error groups")} ·{" "}
                  {paper.verification
                    ? pick("Bağımsız doğrulama|Replication")
                    : pick("Olumlu bulgu|Positive result")}
                </p>
                <Act
                  type="nominate"
                  q={q}
                  i={0}
                  label={pick("Ekip katkısını öner|Nominate team contribution")}
                />
                <Act
                  type="nominate"
                  q={q}
                  i={1}
                  label={pick(
                    "Başyazar katkısını öner|Nominate lead contribution",
                  )}
                />
              </div>
            );
          })
        )}
      </Card>
      <Card title={pick("İşlem kapasitesi|Compute capacity")}>
        <p>
          {c.compute?.length ?? 0} / {c.extra ? 2 : 1} ·{" "}
          {pick(
            "Ayrılmış işlem hattı haftalık ilerlemeyi beşte bir artırır. Diğer projeler normal hızda sürer. Hattı ücretsiz devredebilirsiniz.|A slot adds a fifth to weekly progress. Other projects run at normal speed. Reassign a slot for free.",
          )}
        </p>
        {!c.extra && <Act type="capacity" />}
        {active.map((p) => (
          <p key={p.q}>
            {names.topic(p.q)}{" "}
            <Act
              type={c.compute?.includes(p.q) ? "releaseCpu" : "allocate"}
              q={p.q}
            />
          </p>
        ))}
        {c.orders && (
          <p>
            {names.model(c.orders.model)} · {pick(vendorNames[c.orders.vendor])}{" "}
            · {day(c.orders.due)}
          </p>
        )}
        <div className="actions-inline">
          <Link to="/devices/market">{pick("Tedarikçiler|Suppliers")}</Link>
          <Link to="/devices/workshop">
            {pick("İzlenebilirlik|Traceability")}
          </Link>
        </div>
      </Card>
    </>
  );
}
function Impact() {
  const { view: v } = useView(),
    names = useNames(),
    { pick } = useI18n();
  const rows = v.papers.filter((r) => r.a === v.lab.id);
  const totals = [0, 0, 0];
  const items = rows.map((p) => {
    const data = dossiers[pilot[p.q].key];
    const scores = data?.impact.map((value) =>
      Math.round(value * (p.p >= b.pre ? 1 : 0.5)),
    );
    scores?.forEach((s, i) => (totals[i] += s));
    return (
      <p key={p.q}>
        <Link to={"/research/" + p.q}>{names.topic(p.q)}</Link> ·{" "}
        {scores?.join(" / ") ?? "—"}
      </p>
    );
  });
  return (
    <Card title={pick("Etki raporu · Simülasyon|Impact report · Simulation")}>
      <div className="stats">
        {["Bilimsel|Scientific", "Ekonomik|Economic", "Toplumsal|Social"].map(
          (s, i) => (
            <div className="indicator" key={s}>
              <span>{pick(s)}</span>
              <p className="big mono">{totals[i]}</p>
            </div>
          ),
        )}
      </div>
      <p>
        {pick(
          "Yayın başına arşivdeki üç kurgusal puan toplanır. İlk kanıt eşiğinin altındaki yayınlar yarım puan alır. Eşleşmeyenler hesap dışıdır.|Totals use three fictional scores per paper. Papers below the preliminary evidence threshold receive half credit. Unmatched papers are excluded.",
        )}
      </p>
      {items}
    </Card>
  );
}
export function PhysicsArchive() {
  const { view: v } = useView(),
    names = useNames(),
    { pick } = useI18n();
  return (
    <details className="profile program">
      <summary>
        {pick(
          "Fizik haber arşivi · 1900–1914|Physics news archive · 1900–1914",
        )}{" "}
        · 24
      </summary>
      <p>
        {pick(
          "Kurgusal haber şablonları. Puanlar bilimsel, ekonomik ve toplumsal etkiyi gösterir.|Fictional news templates in Turkish. Scores show scientific, economic and social impact.",
        )}
      </p>
      {records.physics.map((x) => {
        const q = pilot.findIndex((p) => p.key === x.topic);
        const paper = v.papers.find((p) => p.q === q);
        const format = (s: string) =>
          s
            .replaceAll("{institution}", paper ? names.lab(paper.a) : "Enstitü")
            .replaceAll(
              "{scientist}",
              paper?.a === 0 && paper.authors?.length
                ? names.person(0, paper.authors[0])
                : "araştırma ekibi",
            );
        return (
          <details key={x.id} className="profile">
            <summary>{pick(x.title)}</summary>
            <p>
              {x.id} · {x.scores[0]} / {x.scores[2]} / {x.scores[3]}
            </p>
            <b>{format(x.headline)}</b>
            <p>{format(x.body)}</p>
            {q >= 0 && v.science && <p>{names.topic(q)}</p>}
          </details>
        );
      })}
    </details>
  );
}
export function Council() {
  const { view: v } = useView(),
    { pick } = useI18n();
  const [tab, set] = useState(0);
  if (v.edition !== 2)
    return <Link to="/">{pick("Masaya dön|Back to desk")}</Link>;
  return (
    <div className="stack program">
      <PageHeader
        title={pick("Araştırma kurulu|Research council")}
        label={pick("Kurum|Institute")}
        purpose={pick(
          "Araştırma yollarını, kadroyu ve kaynakları yönetin.|Manage research paths, people and resources.",
        )}
      />
      <div className="actions-inline">
        {[
          "Araştırma yolları|Research paths",
          "Eğitim ve göç|Training and migration",
          "Ödül ve kapasite|Awards and capacity",
          "Etki raporu|Impact report",
        ].map((s, i) => (
          <button
            className={"btn" + (i === tab ? " btn-primary" : "")}
            type="button"
            aria-pressed={i === tab}
            key={s}
            onClick={() => set(i)}
          >
            {pick(s)}
          </button>
        ))}
      </div>
      {tab === 0 ? (
        <Paths />
      ) : tab === 1 ? (
        <People />
      ) : tab === 2 ? (
        <Resources />
      ) : (
        <Impact />
      )}
      <Link to="/">{pick("Masaya dön|Back to desk")}</Link>
    </div>
  );
}

export function CouncilLink() {
  const { view: v } = useView(),
    { pick } = useI18n();
  return v.edition === 2 ? (
    <Link className="btn" to="/council">
      {pick("Araştırma kurulu|Research council")}
    </Link>
  ) : null;
}

export function SourceUpdates() {
  const { pick } = useI18n();
  const [search, set] = useState("");
  const matches = records.references.filter((r) =>
    (r.id + " " + r.title).toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <details className="profile program">
      <summary>
        {pick("Ek kaynak bağlantıları|Additional source links")} ·{" "}
        {records.references.length}
      </summary>
      <p>
        {pick(
          "İlgili kaynak, aynı konuyu ele alan farklı bir eser olabilir. Arşivdeki özgün atfı değiştirmez.|A related link may refer to a different work on the subject. The original citation is preserved.",
        )}
      </p>
      <label>
        {pick("Kaynak kodu veya başlık|Source code or title")}{" "}
        <input
          type="search"
          value={search}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <p role="status">
        {matches.length} / {records.references.length}
      </p>
      {matches.map((r) => (
        <div key={r.id} className="program-option">
          <small>{r.id}</small>
          <p>{r.title}</p>
          <a href={r.url} target="_blank" rel="noopener noreferrer">
            {r.related
              ? pick("İlgili kaynak|Related source")
              : pick("Kaynak kaydı|Source record")}{" "}
            · {new URL(r.url).hostname}
          </a>
        </div>
      ))}
    </details>
  );
}
