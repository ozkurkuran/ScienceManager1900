import { openUnlock } from "./UnlockTopics";
import { blockedByBudget, unlockOptions } from "../game/unlockTopics";
import { ResearchTiming } from "./ResearchTiming";
import {CareerBar} from "./CareerTools";
import { serviceFee } from "../../../../packages/engine";
import { deviceCost, deviceSigma, yearAt } from "../../../../packages/engine";
import { GoalNotice, GoalSummary } from "../screens/Goals";
import { useState } from "react";
import { useTutorial } from "../router";
import { Compass, ChevronDown } from "lucide-react";
import {
  budgetPreview,
  burn,
  callRequirements,
  reviewCriteria,
  submissionBlocks,
} from "../../../../packages/engine";
import { b } from "../../../../packages/content";
import {
  currentRunway,
  freeStaff,
  reviewTime,
  setupCost,
} from "../game/selectors";
import {
  deviceAdvice,
  FUNDING_RUNWAY,
  hireAdvice,
  rankOffers,
  SAFE_RUNWAY,
  submitReady,
} from "../game/advice";
import { useView } from "../game/client";
import { useI18n } from "../i18n";
import { Link, navigate } from "../router";
import { useResearchAdvice } from "./ResearchAdvice";
import { useNames } from "../screens/common";

export const researchPanelEvent = "sm1900:research-panel";
type ResearchPanel = "publish" | "strengthen" | "decisions";

function showResearchPanel(q: number, panel: ResearchPanel) {
  const path = "/research/" + q;
  const show = () => {
    window.dispatchEvent(new CustomEvent(researchPanelEvent, { detail: panel }));
    requestAnimationFrame(() => {
      const heading = document.getElementById({
        publish: "journal-options",
        strengthen: "research-strengthen",
        decisions: "research-decisions",
      }[panel]);
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "nearest" });
    });
  };
  if (location.hash === "#" + path) return show();
  window.addEventListener("hashchange", () => requestAnimationFrame(show), { once: true });
  navigate(path);
}

export function JournalButton({ q }: { q: number }) {
  const g = useView();
  const { pick } = useI18n();
  return (
    <button
      className="btn"
      onClick={() => {
        g.setSpeed(0);
        showResearchPanel(q, "publish");
      }}
    >
      {pick("Dergileri karşılaştır|Compare journals")}
    </button>
  );
}

export function NextResearchLink({ className }: { className?: string }) {
  const { view, acts } = useView();
  const { pick } = useI18n();
  const names = useNames();
  const q = rankOffers(view, acts)[0]?.q;
  return (
    <Link className={className} to={q === undefined ? "/research/proposals" : "/research/new/" + q}>
      {q === undefined
        ? pick("Araştırma tekliflerini incele|Browse research proposals")
        : pick("Sıradaki konu|Next topic") + " · " + names.topic(q)}
    </Link>
  );
}

export function Guide({
  route,
  hidden,
  toggle,
  tip=false,
  actionOnly=false,
}: {
  route: string;
  hidden: boolean;
  toggle: () => void;
  tip?:boolean;
  /** Only the advisor's next control (the Grafik tutorial panel hosts it). */
  actionOnly?: boolean;
}) {
  const g = useView(),
    { view: v, acts } = g,
    l = v.lab,
    n = useNames();
  const { pick: x, money, day, t } = useI18n();
  const researchAdvice = useResearchAdvice();
  const [expanded, setExpanded] = useState(false);
  const guided = useTutorial();
  if (g.room || v.over || route === "/goals") return null;
  // Grafik tutorial: the guide panel is the only guidance, so the advisor card steps aside.
  if (tip && guided && !actionOnly) return null;
  const detail = /^\/research\/(\d+)$/.exec(route);
  const main = guided || route === "/" || !!detail;
  const show = guided || (main ? !hidden : expanded);
  const papers = v.papers.filter((r) => r.a === l.id);
  const last = papers[papers.length - 1];
  const viewed = detail ? l.projects.find((p) => p.q === Number(detail[1])) : undefined;
  const published = viewed?.status === "published";
  const projects = l.projects.filter((p) => p.status !== "published");
  const p =
    (viewed && !published ? viewed : undefined) ||
    projects.find((p) => p.status === "revision") ||
    projects.find((p) => p.status === "active") ||
    projects[0];
  const offers = rankOffers(v, acts);
  const offer = offers[0];
  // First paper first: equipment and staff advice starts after it.
  const growing = !p && !offer && papers.length > 0;
  const device = growing ? deviceAdvice(v, acts) : null;
  const hire = growing && !device && !unlockOptions(v, acts).length ? hireAdvice(v, acts) : null;
  const spare = p && freeStaff(v).length > 0 && !!offer;
  const deficit = budgetPreview(v).find((row) => row.cash < 0);
  const target = p
    ? Math.max(reviewCriteria(v.science, p, 0).target, (p.rejectedAt ?? 0) + 1)
    : 0;
  const step =
    p?.status === "review"
      ? 4
      : p?.status === "revision" || (p && p.data.length >= target)
        ? 3
        : p
          ? 2
          : papers.length
            ? 5
            : 1;
  const week = () => ({
    label: x("Bir hafta ilerle|Advance one week"),
    run: g.endWeek,
  });
  const go = (label: string, path: string) => ({
    label: x(label),
    run: () => (route === path ? setExpanded(false) : navigate(path)),
  });
  const next = () => {
    if (deficit)
      return {
        title: x("Önce bütçeyi kurtar|Protect your budget"),
        body: x(
          `Bu giderlerle ${day(deficit.t)} tarihinde ödeme açığı bekleniyor. Yeni harcamaları beklet. Fon alamıyorsan devam eden projelerin ve maaşların maliyetini incele.|Current costs leave a shortfall on ${day(deficit.t)}. Pause new spending. If grants are unavailable, check project costs and salaries.`,
        ),
        action: acts.some((c) => c.type === "grant")
          ? go("Fonları incele|Review grants", "/finance/funds")
          : go("Bütçeyi incele|Review budget", "/finance"),
      };
    if (p) {
      const topic = n.topic(p.q);
      const advance = (goal: "review" | "reading") => ({
        goal,
        label: goal === "review"
          ? x("Hakem kararına kadar ilerle|Advance to review decision")
          : x("Sıradaki sonuca kadar ilerle|Advance to next result"),
        run: () => {
          g.setSpeed(0);
          g.send({ type: "skip", goal, q: p.q });
        },
      });
      const costs = x(`Haftalık gider ${money(burn(l))}. Önemli bir olayda veya en geç 52 hafta sonra durursun.|Weekly costs ${money(burn(l))}. Time stops for important events or after 52 weeks.`);
      if (p.status === "review")
        return {
          title: x("Hakem kararını bekle|Wait for peer review"),
          body: x(
            `${topic} çalışmasını ${n.journal(p.j)} inceliyor. Karar ${day(p.due)} tarihinde gelecek. İnceleme sürerken bu projede ölçümler durur.|${n.journal(p.j)} is reviewing ${topic}. The decision is due ${day(p.due)}. Readings for this project are paused during review.`,
          ) + " " + costs,
          action: advance("review"),
        };
      const panel = (target: ResearchPanel, label: string) => ({
        label: x(label),
        run: () => showResearchPanel(p.q, target),
      });
      const revise = acts.find((c) => c.type === "revise" && c.q === p.q);
      const resume = acts.find((c) => c.type === "resume" && c.q === p.q);
      const submit = acts.find(
        (c) => c.type === "submit" && c.q === p.q && c.i === 0,
      );

      const declaration = acts.find((c) => c.type === "declaration" && c.q === p.q);
      if (declaration)
        return {
          title: x("Etik beyan bekleniyor|Ethics declaration needed"),
          body: x(`${topic} için fon başvurusunu tamamla. İnceleme iki hafta sürer.|Complete the funding application for ${topic}. Review takes two weeks.`),
          action: {
            label: x("Etik beyanı gönder|Submit ethics declaration"),
            run: () => g.send(declaration),
          },
        };
      if (p.status === "active" && l.devices[p.d]?.broken) {
        const repair = acts.find((c) => c.type === "repair" && c.d === p.d);
        const price = money(serviceFee(l.devices[p.d], v.t));
        return {
          title: x("Ölçümler durdu|Readings paused"),
          body: x(`${n.device(p.d)} arızalı. Onarım bedeli ${price}.` +
            `|${n.device(p.d)} is broken. Repair costs ${price}.`) +
            (repair ? "" : " " + x("Mevcut nakdin onarıma yetmiyor.|Your available cash does not cover repairs.")),
          action: repair
            ? { label: x("Cihazı onar|Repair device") + " · " + price, run: () => g.send(repair) }
            : go("Fonları incele|Review grants", "/finance/funds"),
        };
      }
      const { call, facilityDue } = submissionBlocks(l, p);
      if (p.status === "active" && (call || facilityDue !== undefined)) {
        const requirements = call && callRequirements(call.type, p);
        const needsBooking = requirements?.missingFacility && facilityDue === undefined;
        return {
          title: x("Gönderim bekliyor|Submission on hold"),
          body: researchAdvice.submission(p).slice(0, 2).join(" "),
          action: needsBooking
            ? panel("decisions", "Ortak merkez rezervasyonunu incele|Review facility booking")
            : requirements?.missingReadings
              ? advance("reading")
              : week(),
        };
      }
      const readiness = submitReady(p.data, target);
      const assessment = researchAdvice.journal(p, 0);
      if (submit && readiness !== "wait" && (guided || (!papers.length && assessment.high))) {
        const shared = acts.find(c => c.type === "shared" && c.q === p.q);
        if (!assessment.independent && shared && l.cash - b.shared >= burn(l) * SAFE_RUNWAY)
          return {
            title: x("Sonucunu bağımsız bir ölçümle kontrol et|Check your result with an independent reading"),
            body: assessment.groupReason + " " + x("Başka bir ekibin ölçümü bu riski azaltabilir.|A reading from another team can reduce this risk."),
            action: { label: x("Ortak ölçüm iste|Request a shared reading") + " · " + money(b.shared), run: () => g.send(shared) },
          };
        if (readiness === "unclear") return {
          title: x("Sonuç henüz belirsiz|Result still unclear"),
          body: assessment.result + " " + costs,
          action: advance("reading"),
        };
        return {
          title: x("Makaleni gönder|Submit your paper"),
          body: assessment.result + " " + (assessment.high ? x("Ret riski yüksek. Ret alırsan yeni veriyle tekrar deneyebilirsin.|Rejection risk is high. You can try again with new data.") + " " : "") +
            n.journal(0) + " · " + x("Gönderince ölçümler durur. Hakem incelemesi|Submission stops readings. Review time") + " · " + t("common.weeks",{n: reviewTime(v,0)}),
          action: {submit: true, label: x("Dergiye gönder|Submit to journal"), run: () => g.send(submit)},
        };
      }
      if (submit && readiness === "unclear")
        return {
          title: x("Sonuç henüz belirsiz|Result still unclear"),
          body: x("Asgari ölçüm sayısına ulaştın, ama ölçümler henüz bir yön göstermiyor.|You have the minimum readings, but they are still inconclusive.") +
            " " + (assessment.strengthen[0] ?? x("Yeni ölçümlerle sonucu yeniden sına.|Test the result again with new readings.")),
          action: panel("strengthen", "Ölçüm seçeneklerini aç|Open reading options"),
        };
      if (submit && readiness === "ready" && assessment.high)
        return {
          title: x("Gönderilebilir · Ret riski yüksek|Eligible to submit · Higher rejection risk"),
          body: x(`${n.journal(0)} için asgari ölçüm koşulu karşılanıyor.|${n.journal(0)}’s minimum reading requirement is met.`) +
            " " + (assessment.independent ? assessment.factorsText[1] ?? assessment.result : assessment.groupReason),
          action: panel("strengthen", "Kanıtı güçlendirme seçenekleri|Ways to strengthen evidence"),
        };
      if (submit && readiness === "ready")
        return {
          title: x("Makalen gönderime hazır|Ready to submit"),
          body: x(
            `${n.journal(0)} için ölçüm hedefini karşıladın. Gönderirsen veri toplama durur ve ${reviewTime(v, 0)} haftalık inceleme başlar.|You meet the reading target for ${n.journal(0)}. Submission stops collection and starts a ${reviewTime(v, 0)}-week review.`,
          ) + " " + assessment.result,
          action: {
            label: x("Önerilen dergiye gönder|Submit to suggested journal"),
            run: () => g.send(submit),
          },
        };
      if (revise)
        return {
          title: x("Düzeltme istendi|Revision requested"),
          body: x(
            `${topic} için mevcut verilerle düzeltme gönderebilirsin. Hakemler çalışmanı yeniden inceleyecek.|You can revise ${topic} using existing data. The journal will review it again.`,
          ),
          action: {
            label: x("Düzeltmeyi gönder|Send revision"),
            run: () => g.send(revise),
          },
        };
      if (p.status === "revision" || p.status === "paused") {
        const blockers = researchAdvice.resumption(p);
        const revision = p.status === "revision" ? researchAdvice.journal(p, p.j) : null;
        const title = p.status === "paused"
          ? x("Araştırma duraklatıldı|Research is paused")
          : p.rejectedAt === undefined
            ? x("Hakem ek çalışma istedi|More evidence requested")
            : x("Ret geldi, ek veri gerekiyor|Rejected, more evidence needed");
        const body = [
          ...(revision?.conditions ?? []),
          ...(p.rejectedAt === undefined ? [] : [x("Yeniden göndermeden önce en az bir yeni ölçüm al.|Take at least one new reading before resubmitting.")]),
          ...(resume
            ? [x(`Eski ölçümler korunur. Devam etmenin haftalık ek gideri ${money(b.run)}.|Existing readings are kept. Resuming adds ${money(b.run)} per week.`)]
            : blockers.map((blocker) => blocker.text)),
        ].join(" ");
        return {
          title,
          body,
          action: resume
            ? { label: x("Veri toplamaya dön|Resume collection"), run: () => g.send(resume) }
            : blockers[0]
              ? { label: blockers[0].label, run: () => navigate(blockers[0].path) }
              : go("Projeleri incele|Review projects", "/research"),
        };
      }
      if (guided) return {
        title: x(`Veri topla · ${p.data.length}/${target}|Collect data · ${p.data.length}/${target}`),
        body: topic,
        action: advance("reading"),
      };
      return {
        title: x(
          `Ölçüm topla · ${p.data.length}/${target}|Collect readings · ${p.data.length}/${target}`,
        ),
        body: (detail ? "" : topic + " · ") + x(
          `${n.journal(0)} için ${target - p.data.length} ölçüm daha topla. Erken gönderim düzeltmeye yol açabilir.|Collect ${target - p.data.length} more for ${n.journal(0)}. Submitting early can trigger revision.`,
        ) + " " + costs,
        action: advance("reading"),
      };
    }
    const weeks = currentRunway(v);
    if (
      weeks !== null &&
      weeks < FUNDING_RUNWAY &&
      acts.some((c) => c.type === "grant")
    )
      return {
        title: x("Fon başvurusu yap|Apply for funding"),
        body: x(
          `Nakdin yaklaşık ${weeks} hafta yetiyor. Fon başvurusu açık; kabul edilirse yeni cihaz ve araştırmacı için pay kalır. Ret durumunda bir sonraki başvuruya kadar beklemen gerekir.|Your cash lasts about ${weeks} weeks. A grant call is open; an award leaves room for new devices and staff. After a rejection you must wait for the next call.`,
        ),
        action: go("Fonları incele|Review grants", "/finance/funds"),
      };
    if (device) {
      const i = device.buy.i!;
      return {
        title:
          device.reason === "missing"
            ? x("Yeni bir cihaz al|Buy a new device")
            : x("Daha hassas bir cihaz al|Buy a more precise device"),
        body:
          device.reason === "missing"
            ? x(
                `Açık konuların bir kısmı, sende olmayan türde bir cihaz istiyor. ${n.model(i)} bu konuların yolunu açar. Fiyatı ${money(deviceCost(i, v.lab, yearAt(v.t)))}; alımdan sonra en az ${SAFE_RUNWAY} haftalık nakdin kalır.|Some open questions need a kind of device you do not own. ${n.model(i)} unlocks them. It costs ${money(deviceCost(i, v.lab, yearAt(v.t)))} and leaves at least ${SAFE_RUNWAY} weeks of cash.`,
              )
            : x(
                `Son çalışman net bir sonuca ulaşamadı. ${n.model(i)} (σ ${deviceSigma(v.lab, i)}) daha az gürültülü ölçüm verir ve aynı kanıtı daha az ölçümle toplar. Fiyatı ${money(deviceCost(i, v.lab, yearAt(v.t)))}; alımdan sonra en az ${SAFE_RUNWAY} haftalık nakdin kalır.|Your last study ended inconclusive. ${n.model(i)} (σ ${deviceSigma(v.lab, i)}) gives less noisy readings and needs fewer of them. It costs ${money(deviceCost(i, v.lab, yearAt(v.t)))} and leaves at least ${SAFE_RUNWAY} weeks of cash.`,
              ),
        action: {
          label:
            x("Cihazı satın al|Buy device") +
            " · " +
            money(deviceCost(i, v.lab, yearAt(v.t))),
          run: () => g.send(device.buy),
        },
      };
    }
    if (hire) {
      const i = hire.i!;
      return {
        title: x("Ekibini büyüt|Grow your team"),
        body: x(
          `${offer ? "Ekibin küçük; daha çok araştırmacıyla aynı anda birden çok projeyi yürütebilir, ölçümleri hızlandırabilirsin." : "Bekleyen sorular var ama boşta araştırmacın yok."} ${n.person(i)} haftalık ${money(b.salary[i - 1])} maaşla katılabilir; işe alım ${money(b.salary[i - 1] * b.hireWeeks)} tutar. Sonrasında en az ${SAFE_RUNWAY} haftalık nakdin kalır.|${offer ? "Your team is small; more researchers let you run several projects and speed up readings." : "Questions are waiting but nobody is free."} ${n.person(i)} can join for ${money(b.salary[i - 1])} a week; hiring costs ${money(b.salary[i - 1] * b.hireWeeks)}. At least ${SAFE_RUNWAY} weeks of cash remain.`,
        ),
        action: {
          label: x("Araştırmacıyı işe al|Hire researcher"),
          run: () => g.send(hire),
        },
      };
    }
    if (offer) {
      const q = offer.q!;
      return {
        title: papers.length
          ? x(
              "Yayın çıktı! Yeni bir soru seç|Published! Choose another question",
            )
          : x(
              "İlk hedefin bir makale yayımlamak|Your first goal is to publish a paper",
            ),
        body: x(
          `Mevcut ekibinle “${n.topic(q)}” projesini başlatabilirsin. Kurulum ${money(setupCost(v, q))}, haftalık ek gider ${money(b.run)}. Başlatınca ekip atanır. Zamanı sen ilerletirsin.|Your current team can start “${n.topic(q)}”. Setup costs ${money(setupCost(v, q))}, plus ${money(b.run)} per week. Staff are assigned on start. You control the clock.`,
        ),
        action: {
          label: x("Önerilen projeyi başlat|Start suggested project"),
          run: () => {
            g.send(offer);
            navigate("/research/" + q);
          },
        },
      };
    }
    if (blockedByBudget(v, acts))
      return {
        title: x("Bütçe yeni dalı taşımıyor|The budget cannot carry a new field"),
        body: x(
          "Elindeki dallarda başlatabileceğin konu kalmadı ve gelirin yeni bir maaşı karşılamıyor. Daha ucuz yolları karşılaştır.|Your disciplines have no topic left to start, and your income does not cover another salary. Compare the cheaper ways forward.",
        ),
        action: { label: x("Ucuz yolları gör|See the cheaper ways"), run: openUnlock },
      };
    if (unlockOptions(v, acts).length)
      return {
        title: x("Yeni araştırma konusu aç|Open new research topics"),
        body: x(
          "Elindeki dallarda başlatabileceğin konu kalmadı. Yeni bir uzman veya cihaz yeni konular açar. Seçenekleri maliyetleriyle karşılaştır.|Your disciplines have no topic left to start. A new specialist or device opens more. Compare the options and their costs.",
        ),
        action: { label: x("Seçenekleri gör|See the options"), run: openUnlock },
      };
    const available = v.available.some(
      (q) => !l.projects.some((a) => a.q === q),
    );
    return available
      ? {
          title: x("Başlangıç koşullarını kontrol et|Check requirements"),
          body: x(
            "Tekliflerde taslağını, boş personeli, cihazları ve bütçeyi kontrol et. Taslak kaydetmek çalışmayı başlatmaz.|Check your draft, available staff, equipment and budget in proposals. Saving a draft does not start work.",
          ),
          action: go("Tekliflere git|View proposals", "/research/proposals"),
        }
      : {
          title: x("Yeni araştırmaları takip et|Watch for new research"),
          body: x(
            "Şu anda açık yeni soru yok. Rakiplerin yayınlarını takip et. Haftalar ilerledikçe yeni bulgular veya dönemler başka konular açabilir.|No new questions are available. Follow rivals’ papers. New findings or periods can unlock topics as weeks pass.",
          ),
          action: week(),
        };
  };
  const hint = show ? next() : null;
  const lesson = !guided && !papers.length && route === "/" && <Link to="/first-paper">{x("İlk makalem · Adım adım|My first paper · Step by step")}</Link>;
  const advisor = x("Dr. Bilge|Dr. Sage");
  const journals = p && (!detail || p === viewed) && acts.some((c) => c.type === "submit" && c.q === p.q) && (
    <JournalButton q={p.q} />
  );
  const projectLink = p && route !== "/research/" + p.q && (
    <Link to={"/research/" + p.q}>
      {published ? n.topic(p.q) : x("Projeyi incele|Inspect project")}
    </Link>
  );
  const publishedNote = published && <p>{t("research.publishedNote")}</p>;
  const timing = p?.status === "active" && (!detail || p === viewed) && (
    <ResearchTiming project={p} q={p.q} m={p.m} d={p.d} compact />
  );
  const act = hint && (
    <button
      className="btn btn-primary"
      data-lesson-action={"submit" in hint.action ? "submit" : "goal" in hint.action ? String(hint.action.goal) : "advice"}
      disabled={g.isBusy || g.isBlocked}
      onClick={() => {
        g.setSpeed(0);
        hint.action.run();
      }}
    >
      {hint.action.label}
    </button>
  );
  if (actionOnly) return act || null;
  if (tip) return (
    <aside className="g-advisor" aria-label={advisor}>
      <button className="g-advisor-toggle" aria-expanded={show} onClick={toggle}>
        <Compass size={17} /> {advisor} · {show ? x("Küçült|Minimise") : x("Ne yapmalıyım?|What next?")}
        <ChevronDown size={16} />
      </button>
      {route === "/" && <CareerBar/>}
      {hint && <>
        <div aria-live="polite">
          {publishedNote}
          <strong>{hint.title}</strong>
          <p>{hint.body}{timing}</p>
        </div>
        <div className="row">
          {journals}
          {act}
          {lesson}
          {!journals && projectLink}
          {papers.length > 0 && (p || deficit) && <NextResearchLink />}
          {published && (
            <Link to="/publications">{x("Yayınları incele|View publications")}</Link>
          )}
          <Link to="/goals">{x("Hedeflerim|My goals")}</Link>
        </div>
      </>}
    </aside>
  );
  return (
    <aside
      className={"coach" + (show ? " coach-open" : "")}
      aria-label={x("Oyun rehberi|Game guide")}
    >
      <button
        className="coach-toggle"
        aria-expanded={show}
        onClick={() => (main ? toggle() : setExpanded(!expanded))}
      >
        <Compass size={17} />
        {advisor} · {x("Oyun rehberi|Game guide")} ·{" "}
        {show ? x("Küçült|Minimise") : x("Ne yapmalıyım?|What next?")}
        <ChevronDown size={16} />
      </button>
      {route === "/" && <CareerBar/>}
      {(!main || !show) && <GoalNotice />}
      {hint && (
        <>
          {!deficit && (
            <ol className="coach-track">
              {[
                "Proje|Project",
                "Ölçüm|Readings",
                "Gönderim|Submit",
                "Hakem|Review",
                "Yayın|Publish",
              ].map((s, i) => (
                <li key={s} aria-current={i + 1 === step ? "step" : undefined}>
                  {x(s)}
                </li>
              ))}
            </ol>
          )}
          <div aria-live="polite">
            <h2>{hint.title}</h2>
            {publishedNote}
            {!published && !p && last && !deficit && (
              <p>
                {x(
                  `${day(last.t)} tarihinde “${n.topic(last.q)}” çalışman ${n.journal(last.j)} dergisinde yayımlandı. Kurum itibarın ${l.rep}.|${n.journal(last.j)} published “${n.topic(last.q)}” on ${day(last.t)}. Institute reputation is ${l.rep}.`,
                )}
              </p>
            )}
            <p>{hint.body}{timing}</p>
          </div>
          <div className="coach-actions">
            {journals}
            {act}
          {lesson}
            {!v.campaign && !p && !last && route === "/" && (
              <Link to="/new">
                {x(
                  "Bilim dalını seç · 1900–2026|Choose your fields · 1900–2026",
                )}
              </Link>
            )}
            {papers.length > 0 && route !== "/publications" && (
              <Link to="/publications">
                {x("Yayınlarım|My papers")} ({papers.length})
              </Link>
            )}
            {!p && !deficit && route !== "/research/proposals" && (
              <Link to="/research/proposals">
                {x("Kendim seçeyim|Choose my own")}
              </Link>
            )}
            {spare && route !== "/research/proposals" && (
              <Link to="/research/proposals">
                {x(
                  "Boşta araştırmacın var · ikinci proje|Free researcher · start another project",
                )}
              </Link>
            )}
            {papers.length > 0 && (p || deficit) && <NextResearchLink />}
            {projectLink}
          </div>
          {main && <GoalSummary />}
          <details>
            <summary>
              {x("Nasıl oynanır?|How to play")} ·{" "}
              {x("Haftalık gider|Weekly costs")} {money(burn(l))}
            </summary>
            <p>
              {x(
                "Amacın kurumunu ayakta tutarken güvenilir bulgular yayımlamak. Araştırma ve harcamalar haftayı bitirdiğinde ilerler. İlk yayınını kendin yönet. Sonra birden çok projeyi ve rakipleri takip et.|Keep your institute solvent and publish reliable findings. Work and expenses advance when you end a week. Manage your first paper yourself, then track multiple projects and rivals.",
              )}
            </p>
            <p>
              <Link to="/finance/funds">{x("Fonlar|Funding")}</Link> ·{" "}
              {x(
                "Maaş ve bakım her hafta ödenir. Kasa giderleri karşılamazsa kurum kapanır. Fon başvuruları arasında bekleme süresi var.|Salaries and upkeep are due every week. Unpaid costs close the institute. Grants have a cooldown.",
              )}
            </p>
            <p>
              <Link to="/research">{x("Araştırma|Research")}</Link> ·{" "}
              {x(
                "Aynı cihazdan gelen ölçümler ortak hata taşıyabilir. Farklı hata gruplarıyla sonucu sına. Daha seçici dergiler daha çok kanıt ister.|Readings from the same device can share a bias. Test findings across error groups. Selective journals require more evidence.",
              )}
            </p>
            <p>
              <Link to="/system/manual">
                {x(
                  "Detaylı kullanım kılavuzu ve formüller|Detailed user manual and formulas",
                )}
              </Link>
            </p>
            <p>
              <Link to="/literature">{x("Literatür|Literature")}</Link> ·{" "}
              {x(
                "Önce yayımlayan öncelik kazanabilir. Başka bir kurumun sonucunu doğrulamak da itibar getirir. Atıfları ve rakiplerin bulgularını izle.|Publishing first can earn priority. Confirming a rival’s finding also earns reputation. Track citations and competitors.",
              )}
            </p>
            {v.campaign && (
              <p>
                <Link to="/">{x("Kurum yönetimi|Management")}</Link> ·{" "}
                {x(
                  "Ana ekrandan yönetimi devredersen seçtiğin yıl sonuna kadar kararları otomatik yönetici verir. Önce kısa bir süre seç ve nakit uyarısında durmayı aç.|Delegation on the home screen hands decisions to the manager until the chosen year ends. Start with a short period and enable the cash warning stop.",
                )}
              </p>
            )}
            <p>
              <Link to="/system">{x("Kayıt|Saves")}</Link> ·{" "}
              {x(
                "Yeni kariyere geçmeden önce mevcut oyunu boş bir yuvaya kaydet.|Save your current game to an empty slot before starting another career.",
              )}
            </p>
          </details>
        </>
      )}
    </aside>
  );
}
