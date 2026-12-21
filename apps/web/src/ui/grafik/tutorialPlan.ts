import { useState } from "react";
import { burn, reviewCriteria } from "../../../../../packages/engine";
import { b } from "../../../../../packages/content";
import { SAFE_RUNWAY } from "../../game/advice";
import { useView } from "../../game/client";
import { lessonStep, type LessonStep } from "../../game/lessonStep";
import { noCircumflex } from "../../game/plainText";
import { firstOpenQuestion, ownPapers, projectLevel } from "../../game/selectors";
import { format, useI18n } from "../../i18n";
import { useEvidenceLabel } from "../../components/ui";
import { useResearchAdvice } from "../../components/ResearchAdvice";
import { useNames } from "../../screens/common";

/** Selectors for the project page targets; `data-tour` first, today's markup as fallback. */
export const TOUR = {
  research: ['.g-desk a[href="#/research"]', 'nav a[href="#/research"]', 'a[href="#/research"]', 'a[href="#/more"]'],
  topic: [".lesson-topic"],
  start: ["[data-lesson-start]", ".wizard-nav .btn-primary"],
  notebook: ['[data-tour="notebook"]', ".project-notebook"],
  evidence: ['[data-tour="evidence"]', ".project-evidence", ".ladder-wrap"],
  journals: ['[data-tour="journals"]', ".journal-options"],
  journal: ['[data-journal="0"]'],
  strengthenTab: ['#project-tab-strengthen[aria-selected="false"]'],
  publishTab: ['#project-tab-publish[aria-selected="false"]'],
  shared: ['[data-research-action="shared"]'],
};

export type Callout = { title: string; body?: string };
export type TourAction = "guide" | "ack" | "tab" | "finish" | "none";
export type TourPlan = {
  step: LessonStep;
  title: string;
  body: string;
  /** What the panel's main button does. */
  action: TourAction;
  actionLabel?: string;
  /** Panel to open for the "tab" action. */
  tab?: "strengthen" | "publish";
  /** Click target outside the panel (first visible match). */
  click: string[];
  /** Spotlight target; defaults to the click target. */
  ring: string[];
  /** Callout text, or "note" to read the target's `data-tour-note`. */
  callout?: Callout | "note";
  waiting?: boolean;
  /** Line under the title with the latest reading, when relevant. */
  status?: string;
};

const SEEN_KEY = "sm1900.tour.evidence";
function readSeen(): number[] {
  try {
    const raw = JSON.parse(sessionStorage.getItem(SEEN_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((n) => typeof n === "number") : [];
  } catch {
    return [];
  }
}

/** Projects whose evidence explanation (step 3) the player confirmed. */
export function useEvidenceSeen() {
  const [seen, setSeen] = useState(readSeen);
  return {
    seen,
    mark: (q: number) => {
      const next = [...new Set([...seen, q])];
      setSeen(next);
      try {
        sessionStorage.setItem(SEEN_KEY, JSON.stringify(next));
      } catch {
        /* private mode: the step simply shows again after a reload */
      }
    },
  };
}

/**
 * The tutorial's current step, text and targets. Keeps the existing first-paper
 * progression (routes, shared reading, journal submission) and names it.
 */
export function useTourPlan(route: string, guideAction: string | undefined, seen: number[]): TourPlan & {
  project?: number;
  target: number;
} {
  const { view, acts } = useView();
  const { pick: x, num, money, day } = useI18n();
  const names = useNames();
  const advice = useResearchAdvice();
  const evidenceLabel = useEvidenceLabel();
  const done = ownPapers(view).length > 0;
  const p =
    view.lab.projects.find((item) => route === "/research/" + item.q) ??
    view.lab.projects.find((item) => item.status !== "published");
  const q0 = firstOpenQuestion(view);
  const target = p
    ? Math.max(reviewCriteria(view.science, p, 0).target, (p.rejectedAt ?? 0) + 1)
    : q0 !== undefined
      ? reviewCriteria(view.science, { q: q0, data: [], revised: false }, 0).target
      : 4;
  const detail = p && "/research/" + p.q;
  const result = p?.data.at(-1);
  const own = p?.data.filter((r) => r.g !== "common").at(-1);
  const reading = (r: NonNullable<typeof result>) => num(r.y, 2) + " ± " + num(r.s, 2);
  const status =
    p && result
      ? (result.g === "common" && own
          ? x("Ekibin|Your team") + " " + reading(own) + " · " + x("Ortak ölçüm|Shared reading") + " " + reading(result)
          : reading(result)) +
        " · " +
        advice.journal(p, 0).result
      : undefined;
  const compare =
    !!p &&
    view.lab.cash - b.shared >= burn(view.lab) * SAFE_RUNWAY &&
    p.data.length === 1 &&
    result?.g !== "common" &&
    acts.some((c) => c.q === p.q && c.type === "shared") &&
    !view.lab.devices[p.d]?.broken;
  const revise = !!p && acts.some((c) => c.type === "revise" && c.q === p.q);
  const step = lessonStep({
    done,
    project: p && { status: p.status, readings: p.data.length },
    evidenceSeen: !!p && seen.includes(p.q),
    submitting: guideAction === "submit" || revise,
    strengthening: compare,
  });
  const base = { project: p?.q, target, status };
  const none = { action: "none" as const, click: [], ring: [] };
  const hub = route === "/" || route === "/more";

  if (step === 7) {
    const paper = ownPapers(view).at(-1)!;
    return {
      ...base,
      ...none,
      step,
      action: "finish",
      title: x("İlk makalen yayımlandı|Your first paper is published"),
      body: format(
        x(
          "{journal} çalışmanı {date} tarihinde yayımladı. Artık kurumunu kendin yönetebilirsin.|{journal} published your study on {date}. You can now run your institute.",
        ),
        { journal: noCircumflex(names.journal(paper.j)), date: day(paper.t) },
      ),
    };
  }
  // Navigation to the project page, as in the Metin tutorial.
  if (!p || hub || route === "/research" || route.startsWith("/research/new")) {
    if (hub)
      return {
        ...base,
        ...none,
        step,
        title: p ? x("Projene dön|Back to your project") : x("Projeyi başlat|Start the project"),
        body: x(
          "Menüden Araştırma merkezini aç. Projelerini burada yöneteceksin.|Open Research in the menu to manage your projects.",
        ),
        click: TOUR.research,
        ring: TOUR.research,
        callout: { title: x("Araştırma|Research"), body: x("Araştırma merkezini aç.|Open Research.") },
      };
    if (p)
      return {
        ...base,
        ...none,
        step,
        title: x("Projene dön|Back to your project"),
        body: x("Devam eden projeni aç.|Open your ongoing project."),
        click: ['a[href="#' + detail + '"]'],
        ring: ['a[href="#' + detail + '"]'],
        callout: { title: x("Projeni aç|Open your project") },
      };
    if (route === "/research")
      return {
        ...base,
        ...none,
        step,
        title: x("Projeyi başlat|Start the project"),
        body: x(
          "Ekibine uygun önerilen araştırma konusunu seç.|Select the suggested topic suited to your team.",
        ),
        click: TOUR.topic,
        ring: TOUR.topic,
        callout: { title: x("Önerilen konu|Suggested topic"), body: x("Bu konuyla başla.|Start with this topic.") },
      };
    if (route.startsWith("/research/new"))
      return {
        ...base,
        ...none,
        step,
        title: x("Projeyi başlat|Start the project"),
        body: x(
          "Soruyu, yöntemi ve maliyeti incele. Önerilen seçimler hazır. Hazırsan işaretli düğmeye bas.|Check the question, method and cost. The suggested choices are set. When ready, press the highlighted button.",
        ),
        click: TOUR.start,
        ring: TOUR.start,
        callout: "note",
      };
    return {
      ...base,
      ...none,
      step,
      title: x("Projeyi başlat|Start the project"),
      body: x("Araştırma merkezine dön.|Go back to Research."),
      click: TOUR.research,
      ring: TOUR.research,
    };
  }
  const notebook = {
    title: x("Deney defteri|Lab notebook"),
    body: x(
      "Ölçümler buraya, hata çubuklarıyla gelir. Kesikli çizgiler iki olasılığı gösterir: H1 ve H0.|Readings arrive here with error bars. The dashed lines show the two possibilities: H1 and H0.",
    ),
  };
  switch (step) {
    case 2:
      return {
        ...base,
        step,
        action: "guide",
        click: [],
        ring: TOUR.notebook,
        callout: notebook,
        title: x("İlk ölçümü al|Take the first reading"),
        body: x(
          "Proje başladı. Ölçümler haftalar ilerledikçe deney defterine düşer. Her hafta deney gideri ve maaşlar ödenir.|The project has started. Readings reach the lab notebook as weeks pass. Running costs and salaries are paid every week.",
        ),
      };
    case 3: {
      if (!seen.includes(p.q))
        return {
          ...base,
          step,
          action: "ack",
          actionLabel: x("Anladım · sonraki adım|Got it · next step"),
          click: [],
          ring: TOUR.evidence,
          callout: {
            title: x("Kanıt merdiveni|Evidence staircase"),
            body: format(
              x(
                "Piyon şimdi {level} basamağında. İlerleme değildir; yeni veriyle inebilir.|The pawn is on {level}. It is not progress; new data can move it down.",
              ),
              { level: evidenceLabel(projectLevel(view, p)) },
            ),
          },
          title: x("Kanıt düzeyini oku|Read the evidence level"),
          body: x(
            "İlk ölçüm geldi. Kanıt düzeyi bir ilerleme çubuğu değildir; yeni ölçüm onu yükseltebilir ya da düşürebilir.|The first reading is in. The evidence level is not a progress bar; a new reading can raise it or lower it.",
          ),
        };
      const strengthen = {
        title: x("Güçlendir|Strengthen"),
        body: x(
          "Başka bir kurumdan ortak ölçüm, sonucu tek kaynaktan çıkarır ve bağımsız kanıt sayılır.|A shared reading from another institute takes the result beyond one source and counts as independent evidence.",
        ),
      };
      return {
        ...base,
        step,
        action: "tab",
        tab: "strengthen",
        actionLabel: x("Güçlendir sekmesini aç|Open Strengthen"),
        click: [...TOUR.strengthenTab, ...TOUR.shared],
        ring: [...TOUR.strengthenTab, ...TOUR.shared],
        callout: strengthen,
        title: x("Sonucu güçlendir|Strengthen the result"),
        body: format(
          x(
            "İlk sonucun tek kaynaktan geldi. Güçlendir sekmesinde {cost} karşılığında başka bir ekipten ortak ölçüm iste; iki sonucu karşılaştıracağız.|Your first result comes from one source. In Strengthen, request a shared reading from another team for {cost}; we will compare the two results.",
          ),
          { cost: money(b.shared) },
        ),
      };
    }
    case 5:
      if (revise)
        return {
          ...base,
          step,
          action: "guide",
          click: [],
          ring: [],
          title: x("Dergi seç ve gönder|Choose a journal and submit"),
          body: x(
            "Hakem düzeltme istedi. Mevcut verilerle düzeltmeyi gönderebilirsin.|The referees asked for a revision. You can send it with the existing data.",
          ),
        };
      return {
        ...base,
        step,
        action: "tab",
        tab: "publish",
        actionLabel: x("Yayımla sekmesini aç|Open Publish"),
        click: [...TOUR.publishTab, ...TOUR.journal],
        ring: [...TOUR.publishTab, ...TOUR.journals, ...TOUR.journal],
        callout: {
          title: x("Dergiler|Journals"),
          body: x(
            "En düşük veri hedefi olan ilk dergiye gönder. İncelemede ölçümler durur.|Submit to the first journal with the lowest data target. Collection pauses during review.",
          ),
        },
        title: x("Dergi seç ve gönder|Choose a journal and submit"),
        body: x(
          "Verin hazır. Dergileri karşılaştır ve ilk dergiye gönder.|Your data is ready. Compare the journals and submit to the first one.",
        ),
      };
    case 6:
      return {
        ...base,
        step,
        action: "guide",
        click: [],
        ring: [],
        waiting: true,
        title: x("Hakem kararını bekle|Wait for the referees"),
        body: format(
          x(
            "{journal} çalışmanı inceliyor. Karar {date} tarihinde gelecek. İnceleme sürerken ölçümler durur.|{journal} is reviewing your study. The decision is due {date}. Readings pause during review.",
          ),
          { journal: noCircumflex(names.journal(p.j)), date: day(p.due) },
        ),
      };
    default:
      return {
        ...base,
        step,
        action: "guide",
        click: [],
        ring: TOUR.notebook,
        callout: notebook,
        title: format(x("{n} ölçüme ulaş · {have}/{n}|Reach {n} readings · {have}/{n}"), {
          n: target,
          have: p.data.length,
        }),
        body: x(
          "Sıradaki sonucu al. Ekip çalışırken her hafta giderler ödenir. Hedefe ulaşınca dergiye gönderebilirsin.|Collect the next result. Expenses are paid each week as the team works. At the target you can submit to a journal.",
        ),
      };
  }
}
