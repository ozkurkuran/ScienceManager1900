import {
  programFees,
  callAmount,
  outreachBonus,
  protectedWeek,
  deviceCost,
  yearAt,
  type Program,
} from "../../../../packages/engine";

import { useView } from "../game/client";
import { useI18n } from "../i18n";
import { useNames } from "./common";
import { Card } from "../components/ui";
import { Link } from "../router";
import type { Project } from "../../../../packages/contracts";
import { paperKey } from "../game/citationIndex";

export function FollowButton({ q }: { q: number }) {
  const { acts, send, isBusy } = useView();
  const { pick } = useI18n();
  const command = acts.find(
    (c) => c.q === q && (c.type === "follow" || c.type === "unfollow"),
  );
  return command ? (
    <button
      type="button"
      className="btn"
      disabled={isBusy}
      onClick={() => send(command)}
    >
      {command.type === "follow"
        ? pick("Konuyu takip et|Follow topic")
        : pick("Takibi bırak|Unfollow topic")}
    </button>
  ) : null;
}
export function WatchList({ alerts = false }: { alerts?: boolean }) {
  const { view: v, acts, send } = useView();
  const names = useNames();
  const { pick, day } = useI18n();
  const rows = Object.entries(v.lab.watching ?? {})
    .map(([key, seen]) => {
      const q = Number(key);
      return {
        q,
        items: v.papers.filter((p) => p.q === q && !seen.includes(paperKey(p))),
      };
    })
    .filter((row) => !alerts || row.items.length);
  if (!rows.length) return null;
  return (
    <Card title={pick("Takip ettiğim konular|Followed topics")}>
      {rows.map(({ q, items }) => {
        const read = acts.find((c) => c.q === q && c.type === "readTopic");
        return (
          <div key={q} className="paper-story">
            <strong>
              {names.topic(q)} · {items.length} {pick("yeni yayın|new papers")}
            </strong>
            {items.map((p) => (
              <p key={paperKey(p)}>
                {names.lab(p.a)} · {names.journal(p.j)} · {day(p.t)}
              </p>
            ))}
            <div className="actions-inline">
              {alerts && (
                <Link className="btn" to="/literature">
                  {pick("Literatürü aç|Open literature")}
                </Link>
              )}
              {read && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => send(read)}
                >
                  {pick("Okundu işaretle|Mark as read")}
                </button>
              )}
              <FollowButton q={q} />
            </div>
          </div>
        );
      })}
    </Card>
  );
}
export const programOptions: Record<Program, [string, string]> = {
  blind: [
    "Kör sınama|Blind testing",
    "Özgün ölçümlerde sistematik sapmayı yarıya indirir. Haftalık ilerleme beşte bir azalır. Yalnızca ilk çalışmadan önce seçilebilir.|Halves systematic bias in original readings. Weekly progress falls by one fifth. Choose before work begins.",
  ],
  preprint: [
    "Ön baskı paylaş|Share preprint",
    "İlk verileri duyurmak bir itibar kazandırır. Konu başına bir kez. Hakemli yayın ve öncelik için kabul gerekir.|Announcing initial data earns one reputation per topic. Publication and priority still require acceptance.",
  ],
  openAccess: [
    "Açık erişim öde|Pay for open access",
    "Rakipler makaleyi yayımlandığı hafta okuyabilir. Ücret peşin alınır.|Rivals can read the paper the week it appears. Payment is upfront.",
  ],
  scholarship: [
    "Telifi bursa aktar|Fund a scholarship",
    "En düşük becerili çalışana iki beceri puanı verir. Üst sınır 20. Geliri tutmak için işlem yapmayın.|The least skilled team member gains two skill points, capped at 20. Take no action to keep the income.",
  ],
  basicCall: [
    "Temel araştırma çağrısı|Basic research call",
    "İlk ölçümden önce başvur. Üç ölçüm ve etik onay gerekir.|Apply before the first reading. Requires three readings and ethics approval.",
  ],
  facilityCall: [
    "Altyapı çağrısı|Infrastructure call",
    "En az iki cihaz, cihazlı proje, ortak merkezden bir ölçüm ve etik onay gerekir.|Requires two devices, an instrument project, a shared facility reading and ethics approval.",
  ],
  withdrawCall: [
    "Başvuruyu geri çek|Withdraw application",
    "Projeyi sürdürür ve fon talebini kaldırır.|Keep working on the project without the funding request.",
  ],
  declaration: [
    "Etik beyanı gönder|Submit ethics declaration",
    "İnceleme iki hafta sürer. Başvuru tamamlanana kadar dergiye gönderim bekler.|Review takes two weeks. Journal submission waits for the application to finish.",
  ],
  audit: [
    "Güvenlik denetimi planla|Schedule safety audit",
    "Gelecek hafta kurum içi araştırma durur. 52 hafta boyunca arıza riski yarıya iner.|In-house work stops next week. Breakdown risk is halved for 52 weeks.",
  ],
  outreach: [
    "Halka açık bilim günü|Public science day",
    "Güveni bir puan artırır. Her puan yıllık desteğe 20 ₤ ekler. 52 haftada bir, en fazla beş puan.|Adds one trust point. Each adds ₤20 to annual support. Once per 52 weeks, up to five points.",
  ],
  facilityBooking: [
    "Ortak merkezden süre al|Book shared facility",
    "İki hafta sonra bağımsız bir ölçüm gelir. Proje duraklatılırsa dönüşte teslim edilir. Teslime kadar gönderim bekler.|An independent reading arrives in two weeks, or on resumption if paused. Submission waits for delivery.",
  ],
};
function Choice({
  type,
  project: p,
  unavailable,
}: {
  type: Program;
  project?: Project;
  unavailable?: string;
}) {
  const { acts, send, isBusy, isReady, view: v } = useView();
  const { pick, money } = useI18n();
  const c = acts.find((c) => c.type === type && c.q === p?.q);
  if (!c && !unavailable) return null;
  const cost = type === "scholarship" ? p!.royalty! : programFees[type];
  return (
    <div className="program-option">
      <button
        className="btn"
        type="button"
        disabled={isBusy || isReady || !c}
        onClick={() => c && send(c)}
      >
        {pick(programOptions[type][0])}
        {cost > 0 ? " · " + money(cost) : ""}
        {(type === "basicCall" || type === "facilityCall") &&
          " · +" + money(callAmount[type])}
      </button>
      <p>
        {pick(programOptions[type][1])}
        {type === "facilityBooking" &&
          p &&
          v.lab.devices[p.d] &&
          " " +
            pick("Cihaz satın alma bedeli|Device purchase price") +
            " · " +
            money(deviceCost(v.lab.devices[p.d].model, v.lab, yearAt(v.t)))}
      </p>
      {!c && <p className="program-unavailable">{unavailable}</p>}
    </div>
  );
}
export function ProgramOffice() {
  const { view: v } = useView();
  const { pick, day, money } = useI18n();
  const names = useNames();
  const l = v.lab;
  if (v.edition !== 2 || l.id !== 0) return null;
  return (
    <details className="profile program">
      <summary>
        {pick("Kurum programları|Institute programs")} · {pick("Güven|Trust")}{" "}
        {l.trust ?? 0}/5
      </summary>
      <p>
        {pick("Yıllık ek destek|Additional annual support")} ·{" "}
        {money(outreachBonus(l))}
      </p>
      <Choice type="outreach" />
      {(l.outreachUntil ?? 0) > v.t && (l.trust ?? 0) < 5 && (
        <p>
          {pick("Sonraki bilim günü|Next science day")} ·{" "}
          {day(l.outreachUntil!)}
        </p>
      )}
      <Choice type="audit" />
      {protectedWeek(l, v.t) && (
        <p>
          {pick(
            "Arıza riski bu tarihe kadar yarıya indi|Breakdown risk halved through",
          )}{" "}
          · {day(l.safeUntil!)}
        </p>
      )}
      <p>
        {pick(
          "Proje sayfasındaki Araştırma kararları bölümünden fon çağrılarına başvurabilirsiniz. Aynı anda tek başvuru yapılabilir.|Apply for calls under Research decisions on a project page. Only one application can be active.",
        )}
      </p>
      {l.call && (
        <Link className="btn" to={"/research/" + l.call.q}>
          {names.topic(l.call.q)} · {pick(programOptions[l.call.type][0])}
        </Link>
      )}
      {l.nextCall !== undefined && l.nextCall > v.t && (
        <p>
          {pick("Yeni çağrı|Next call")} · {day(l.nextCall)}
        </p>
      )}
    </details>
  );
}

export function ProjectFunding() {
  const { view: v, acts } = useView();
  const { pick, day } = useI18n();
  const names = useNames();
  const l = v.lab;
  if (v.edition !== 2 || l.id !== 0) return null;
  const application = l.call;
  const offers = acts.filter((c) => c.type === "basicCall" || c.type === "facilityCall");
  const projects = l.projects.filter((p) => offers.some((c) => c.q === p.q));
  return (
    <Card title={pick("Proje fonları|Project funding")} labelledBy="project-funding">
      {application ? (
        <p>
          {pick("Devam eden başvuru|Application in progress")} ·{" "}
          <Link to={"/research/" + application.q}>{names.topic(application.q)}</Link>
        </p>
      ) : (l.nextCall ?? 0) > v.t ? (
        <p>{pick("Proje fonu yeniden açılır|Project funding reopens")} · {day(l.nextCall!)}</p>
      ) : projects.length ? (
        projects.map((p) => (
          <section key={p.q}>
            <h3><Link to={"/research/" + p.q}>{names.topic(p.q)}</Link></h3>
            <Choice type="basicCall" project={p} />
            <Choice type="facilityCall" project={p} />
          </section>
        ))
      ) : (
        <>
          <p>{pick(
            "Şu anda uygun proje yok. Temel araştırma fonuna yeni bir proje başlatıp ilk ölçümden önce başvurabilirsin.|No current project is eligible. Start a new project and apply for basic research funding before its first reading.",
          )}</p>
          <Link to="/research/proposals">{pick("Araştırma tekliflerini incele|Browse research proposals")}</Link>
        </>
      )}
    </Card>
  );
}

/** Why each research decision is unavailable on the expanded (Grafik) list. */
export function useProgramUnavailable(
  p: Project,
  expanded: boolean,
): Partial<Record<Program, string>> {
  const { view: v } = useView();
  const { pick, day, money } = useI18n();
  const l = v.lab;
  const firstReading =
    p.data.length > 0 && pick("İlk ölçüm alındı|First reading recorded");
  const callBlock = l.call
    ? pick("Kurumun açık bir fon başvurusu var.|The institute already has an active grant application.")
    : l.fundedTopics?.includes(p.q)
      ? pick("Bu proje çağrı desteğini daha önce aldı.|This project has already received grant funding.")
      : (l.nextCall ?? 0) > v.t
        ? pick("Sonraki çağrı|Next call") + " · " + day(l.nextCall!)
        : null;
  return (
    expanded && p.status === "active"
      ? {
          blind: p.blind
            ? pick("Kör sınama etkin|Blind testing active")
            : firstReading ||
              pick(
                "İlk çalışmadan önce seçilebilir|Available before work begins",
              ),
          openAccess: p.openAccess
            ? pick("Açık erişim ödendi|Open access paid")
            : pick(
                "Açık erişim için bütçe yetersiz|Insufficient funds for open access",
              ),
          basicCall:
            callBlock || firstReading ||
            pick("Şu anda bu proje için açık çağrı yok|No open call for this project right now"),
          facilityCall:
            callBlock || (p.d < 0 || l.devices.length < 2
              ? pick("Cihazlı proje ve en az iki cihaz gerekiyor|Requires an instrument project and at least two devices")
              : pick("Ortak merkez rezervasyonu, teslim edilmiş merkez ölçümü veya rezervasyon bedeli gerekiyor.|A facility booking, a delivered facility reading, or funds for the booking are required.") + " " + money(programFees.facilityBooking)),
          facilityBooking:
            p.d < 0
              ? pick(
                  "Cihazlı araştırma gerekiyor|Requires an instrument project",
                )
              : l.projects.some((project) => project.reservedUntil)
                ? pick(
                    "Ortak merkezden ölçüm bekleniyor|Waiting for a shared facility reading",
                  )
                : pick(
                    "Ortak ölçüm için bütçe yetersiz|Insufficient funds for a shared reading",
                  ),
        }
      : {}
  );
}

export function ProjectProgram({
  project: p,
  expanded = false,
}: {
  project: Project;
  expanded?: boolean;
}) {
  const { view: v } = useView();
  const { pick, day } = useI18n();
  const unavailable = useProgramUnavailable(p, expanded);
  const l = v.lab;
  const call = l.call?.q === p.q ? l.call : null;
  if (v.edition !== 2 || l.id !== 0) return null;
  const title =
    pick("Araştırma kararları|Research decisions") +
    (call ? " · " + pick(programOptions[call.type][0]) : "");
  const content = (
    <>
      <FollowButton q={p.q} />
      {p.blind && <p>{pick("Kör sınama etkin|Blind testing active")}</p>}
      {l.preprints?.includes(p.q) && (
        <p>{pick("Ön baskı paylaşıldı|Preprint shared")}</p>
      )}
      {p.openAccess && <p>{pick("Açık erişim ödendi|Open access paid")}</p>}
      {p.scholarship !== undefined && (
        <p>{pick("Telif bursa aktarıldı|Scholarship funded")}</p>
      )}
      {p.reservedUntil !== undefined && (
        <p>
          {pick("Ortak merkez teslimi|Facility delivery")} ·{" "}
          {day(p.reservedUntil)}
        </p>
      )}
      {l.fundedTopics?.includes(p.q) && (
        <p>{pick("Çağrı desteği ödendi|Call funding received")}</p>
      )}
      {call && (
        <div role="status">
          <p>{pick(programOptions[call.type][1])}</p>
          <p>
            {call.approval === undefined
              ? pick("Etik beyan bekleniyor|Awaiting declaration")
              : call.approval > v.t
                ? pick("Etik kurul kararı|Ethics review") +
                  " · " +
                  day(call.approval)
                : pick("Etik onay verildi|Ethics approved")}
          </p>
          <p>
            {pick(
              "Fon ödenene kadar dergiye gönderim bekler. Projeyi iptal etmek başvuruyu da siler.|Journal submission waits for funding. Cancelling the project also removes the application.",
            )}
          </p>
        </div>
      )}
      {(
        [
          "blind",
          "preprint",
          "openAccess",
          "scholarship",
          "basicCall",
          "facilityCall",
          "declaration",
          "facilityBooking",
          "withdrawCall",
        ] as const
      ).map((type) => (
        <Choice
          key={type}
          type={type}
          project={p}
          unavailable={unavailable[type]}
        />
      ))}
    </>
  );
  return expanded ? (
    <Card labelledBy="research-decisions" className="program project-program">
      <h2 id="research-decisions" tabIndex={-1}>{title}</h2>
      {content}
    </Card>
  ) : (
    <details className="profile program" open={!!call}>
      <summary id="research-decisions">{title}</summary>
      {content}
    </details>
  );
}
