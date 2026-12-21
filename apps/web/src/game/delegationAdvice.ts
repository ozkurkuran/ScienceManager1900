/**
 * Pure advisory-only delegation model (Phase C · Section 2).
 * Evaluates real journal criteria, error groups, measurement uncertainty,
 * staff availability, and 12-week expense reserve WITHOUT mutating world state
 * or consuming any RNG.
 */
import { b, topics } from "../../../../packages/content";
import type { Command } from "../../../../packages/contracts";
import {
  active,
  burn,
  evidence,
  member,
  plannedWeeks,
  researchRate,
  reviewCriteria,
  reviewWeeks,
  staffAvailable,
  topicSetup,
  isDated,
  yearAt,
  type View,
} from "../../../../packages/engine";
import { personName } from "./identity";

export type GroupPolicy =
  | "verification"
  | "fast_publish"
  | "pioneer"
  | "theoretical"
  | "applied"
  | "austerity";

export type AdvisoryActionKind =
  | "submit_journal"
  | "collect_independent_group"
  | "continue_project"
  | "open_verification_topic"
  | "open_fast_topic"
  | "open_pioneer_topic"
  | "open_theoretical_topic"
  | "open_applied_topic"
  | "open_austerity_topic"
  | "blocked";

export type GroupAdvice = {
  leadSlot: number;
  leadName: string;
  policy: GroupPolicy;
  mode: "advisory";
  kind: AdvisoryActionKind;
  q?: number;
  journal?: number;
  estimatedWeeks: number | null;
  estimatedCost: number;
  /** Primary explanation of why this option was chosen (TR|EN). */
  rationale: string;
  /** Explanations of why competing options were ruled out (TR|EN). */
  ruledOut: string[];
  /** Blocking constraint when `kind === "blocked"` (TR|EN). */
  constraint?: string;
};

/**
 * Produces an inspectable recommendation for one research group under `policy`
 * (`"verification"` vs `"fast_publish"`). Never mutates `v` or consumes RNG.
 */
export function adviseGroup(
  v: View,
  acts: Command[],
  leadSlot: number,
  policy: GroupPolicy,
): GroupAdvice {
  const l = v.lab;
  const lead = l.institute ? member(l.institute, leadSlot) : undefined;
  const leadName = lead ? personName(v, lead.id) : "#" + leadSlot;
  const weeklyBurn = burn(l);
  const reserve = 12 * weeklyBurn;
  const year = yearAt(v.t);

  // 1. Check active projects first — this is where verification vs fast_publish diverge sharply!
  const leadProject =
    l.projects.find((p) => active(p) && p.team.includes(leadSlot)) ??
    l.projects.find(active);

  if (leadProject) {
    const p = leadProject;
    const crit0 = reviewCriteria(v.science, p, 0);
    const crit2 = reviewCriteria(v.science, p, 2);
    const ev = evidence(p.data);
    const uniqueGroups = new Set(p.data.map((r) => r.g)).size;
    const minTarget = Math.max(crit0.target, (p.rejectedAt ?? 0) + 1);
    const ready0 = p.data.length >= minTarget;
    const ready2 =
      p.data.length >= Math.max(crit2.target, (p.rejectedAt ?? 0) + 1) &&
      ev.strong &&
      uniqueGroups >= 2;

    if (policy === "fast_publish" && ready0) {
      return {
        leadSlot,
        leadName,
        policy,
        mode: "advisory",
        kind: "submit_journal",
        q: p.q,
        journal: 0,
        estimatedWeeks: reviewWeeks(0, v.edition === 2, year),
        estimatedCost: 0,
        rationale:
          "İlk derginin asgari ölçüm koşulu karşılandı; hızlı yayın politikası ek ölçüm beklemeden gönderimi öneriyor.|Minimum reading criteria for the first journal are met; fast-publication policy recommends submitting without extra runs.",
        ruledOut: [
          uniqueGroups < 2
            ? "Yeni bağımsız hata grubu toplamak ek hafta ve çalışma gideri gerektirdiği için elendi.|Collecting a new independent error group was ruled out due to extra weeks and run cost."
            : "Daha seçici dergi daha uzun hakem süresi gerektirdiği için elendi.|More selective journals were ruled out due to longer review time.",
        ],
      };
    }

    if (policy === "verification" && ready0 && !ready2) {
      const needGroup = uniqueGroups < 2;
      return {
        leadSlot,
        leadName,
        policy,
        mode: "advisory",
        kind: needGroup ? "collect_independent_group" : "continue_project",
        q: p.q,
        journal: 2,
        estimatedWeeks: Math.max(2, crit2.target - p.data.length) * 2,
        estimatedCost: Math.max(2, crit2.target - p.data.length) * b.run * 2,
        rationale: needGroup
          ? "Mevcut veriler tek hata grubundan geliyor; bağımsız doğrulama politikası gönderimden önce ikinci bir hata grubu toplanmasını öneriyor.|Current data share one error group; verification policy recommends collecting a second independent error group before submitting."
          : "Ölçümler ilk dergiye yetse de güçlü kanıt ve yüksek seçicilik eşiği henüz tamamlanmadı; ek ölçüm öneriliyor.|Readings suffice for the first journal, but strong evidence for selective review is not yet complete; extra runs are recommended.",
        ruledOut: [
          "İlk dergiye erken gönderim, bağımsız hata grubu ve güçlü kanıt eksikliği nedeniyle elendi.|Early submission to the first journal was ruled out due to missing independent error group / strong evidence.",
        ],
      };
    }

    if (policy === "verification" && ready2) {
      return {
        leadSlot,
        leadName,
        policy,
        mode: "advisory",
        kind: "submit_journal",
        q: p.q,
        journal: 2,
        estimatedWeeks: reviewWeeks(2, v.edition === 2, year),
        estimatedCost: 0,
        rationale:
          "Bağımsız hata grupları ve güçlü kanıt koşulları sağlandı; en seçici dergiye gönderim öneriliyor.|Independent error groups and strong evidence criteria are met; submission to the most selective journal is recommended.",
        ruledOut: [
          "Daha düşük seçicilikteki dergiler, güçlü kanıtın tam karşılığını vermediği için elendi.|Less selective journals were ruled out because strong evidence qualifies for top review.",
        ],
      };
    }

    // Still collecting readings before even journal 0 is ready.
    const broken = p.d >= 0 && l.devices[p.d]?.broken;
    if (broken) {
      return {
        leadSlot,
        leadName,
        policy,
        mode: "advisory",
        kind: "blocked",
        q: p.q,
        estimatedWeeks: null,
        estimatedCost: 0,
        rationale:
          "Aktif projenin cihazı arızalı olduğu için ölçüm ilerleyemiyor.|Active project cannot advance because its assigned device is broken.",
        ruledOut: [
          "Yeni proje açmak yerine mevcut projenin cihaz onarımı öncelikli.|Repairing the active project's device takes priority over opening a new project.",
        ],
        constraint: "Cihaz arızalı — önce atölyede onarım gerekiyor.|Device broken — workshop repair required first.",
      };
    }

    const left = Math.max(1, minTarget - p.data.length);
    return {
      leadSlot,
      leadName,
      policy,
      mode: "advisory",
      kind: "continue_project",
      q: p.q,
      estimatedWeeks: left * 2,
      estimatedCost: left * b.run * 2,
      rationale:
        "Aktif proje henüz asgari ölçüm hedefine ulaşmadı; mevcut ölçümlere devam öneriliyor.|Active project has not reached its minimum reading target yet; continuing measurements is recommended.",
      ruledOut: [
        "Yetersiz ölçüm sayısı nedeniyle dergiye gönderim seçeneği elendi.|Journal submission was ruled out due to insufficient readings.",
      ],
    };
  }

  // 2. No active project: evaluate open actions respecting staff availability & 12-week reserve.
  if (!staffAvailable(l, leadSlot)) {
    return {
      leadSlot,
      leadName,
      policy,
      mode: "advisory",
      kind: "blocked",
      estimatedWeeks: null,
      estimatedCost: 0,
      rationale:
        "Seçilen sorumlu şu anda başka bir görevde olduğu için yeni proje başlatılamıyor.|The selected lead is currently occupied on another assignment.",
      ruledOut: [],
      constraint: "Sorumlu personel müsait değil.|Lead researcher is not available.",
    };
  }

  const openActs = acts.filter((a) => a.type === "open" && a.q !== undefined);
  if (!openActs.length) {
    return {
      leadSlot,
      leadName,
      policy,
      mode: "advisory",
      kind: "blocked",
      estimatedWeeks: null,
      estimatedCost: 0,
      rationale:
        "Mevcut cihaz, bütçe veya konu koşullarıyla başlatılabilecek uygun araştırma bulunamadı.|No legal research project can be opened with current devices, budget, or topics.",
      ruledOut: [],
      constraint:
        l.cash <= reserve
          ? "Nakit 12 haftalık gider payının altında.|Cash is below the 12-week expense reserve."
          : "Uygun çalışır cihaz veya açık konu bulunmuyor.|No suitable working device or open topic available.",
    };
  }

  // Filter affordable candidates keeping the 12-week reserve intact.
  const affordable = openActs.filter((a) => {
    const setup = v.science ? topicSetup(v.science, a.q!, isDated(l), year, l) : 0;
    return l.cash - setup >= reserve;
  });

  if (!affordable.length) {
    return {
      leadSlot,
      leadName,
      policy,
      mode: "advisory",
      kind: "blocked",
      estimatedWeeks: null,
      estimatedCost: 0,
      rationale:
        "Açık konular kurulum gideri sonrası 12 haftalık gider payını koruyamıyor.|Available topics would breach the 12-week expense reserve after setup costs.",
      ruledOut: [
        "12 haftalık gider payını aşan tüm teklifler elendi.|All proposals breaching the 12-week expense reserve were ruled out.",
      ],
      constraint: "12 haftalık gider payı korunuyor — önce nakit veya fon gerekiyor.|12-week expense reserve protected — cash or grant needed first.",
    };
  }

  const estimate = (c: Command) => {
    const setup = v.science ? topicSetup(v.science, c.q!, isDated(l), year, l) : 0;
    const rate = v.campaign ? researchRate(l, c.q!, v.papers).percent / 100 : 1;
    const needed = reviewCriteria(v.science, { q: c.q!, data: [], revised: false }, 0).target;
    const weeks = Math.max(
      1,
      Math.ceil(plannedWeeks(v.science, c.q!, c.m ?? 0, [leadSlot], rate, needed)),
    );
    const hasUnverifiedRival = v.papers.some(
      (r) => r.q === c.q && r.a !== l.id && r.p >= b.pre,
    );
    const anyPublished = v.papers.some((r) => r.q === c.q);
    const mode = topics(v.science)[c.q!]?.mode ?? 0;
    const isFundedCall =
      l.call?.q === c.q || !!l.fundedTopics?.includes(c.q!);
    return { c, setup, weeks, hasUnverifiedRival, anyPublished, mode, isFundedCall };
  };

  const scored = affordable.map(estimate);

  if (policy === "pioneer") {
    const novel = scored
      .filter((x) => !x.anyPublished)
      .sort((a, z) => a.weeks - z.weeks || a.c.q! - z.c.q!)[0];
    if (novel) {
      return {
        leadSlot,
        leadName,
        policy,
        mode: "advisory",
        kind: "open_pioneer_topic",
        q: novel.c.q,
        estimatedWeeks: novel.weeks,
        estimatedCost: novel.setup + novel.weeks * b.run,
        rationale:
          "Bu konuda henüz görünür bir yayın bulunmadığı için öncü keşif politikası ilk özgün çalışmayı öneriyor.|No visible paper exists on this question yet; pioneer policy recommends opening the first study.",
        ruledOut: [
          "Daha önce yayımlanmış konular, öncü keşif önceliği nedeniyle geri sıraya alındı.|Previously published topics were ranked lower under pioneer discovery.",
        ],
      };
    }
  }

  if (policy === "theoretical") {
    const theory = scored
      .filter((x) => x.mode === 2 || x.c.d === -1)
      .sort((a, z) => a.weeks - z.weeks || a.c.q! - z.c.q!)[0];
    if (theory) {
      return {
        leadSlot,
        leadName,
        policy,
        mode: "advisory",
        kind: "open_theoretical_topic",
        q: theory.c.q,
        estimatedWeeks: theory.weeks,
        estimatedCost: theory.setup + theory.weeks * b.run,
        rationale:
          "Cihaz bağımlılığı olmadan kuramsal analiz ve model karşılaştırmasıyla ilerlenebildiği için seçildi.|Selected because it advances through device-free theoretical analysis and model comparison.",
        ruledOut: [
          "Ağır cihaz gerektiren deneysel teklifler kuramsal öncelik nedeniyle elendi.|Instrument-heavy experimental proposals were ruled out under theoretical focus.",
        ],
      };
    }
  }

  if (policy === "applied") {
    const applied = scored
      .filter((x) => x.isFundedCall)
      .sort((a, z) => a.setup - z.setup || a.weeks - z.weeks)[0];
    if (applied) {
      return {
        leadSlot,
        leadName,
        policy,
        mode: "advisory",
        kind: "open_applied_topic",
        q: applied.c.q,
        estimatedWeeks: applied.weeks,
        estimatedCost: applied.setup + applied.weeks * b.run,
        rationale:
          "Açık fon çağrısı veya desteklenen konu fırsatı bulunduğu için uygulamalı araştırma politikası bunu öneriyor.|Recommended under applied research because an active funding call or supported topic opportunity applies.",
        ruledOut: [
          "Dış fon desteği bulunmayan konular uygulamalı öncelikte geriye alındı.|Topics without external funding support were ranked lower under applied focus.",
        ],
      };
    }
  }

  if (policy === "austerity") {
    const cheapest = [...scored].sort(
      (a, z) =>
        a.setup + a.weeks * b.run - (z.setup + z.weeks * b.run) ||
        a.weeks - z.weeks,
    )[0];
    return {
      leadSlot,
      leadName,
      policy,
      mode: "advisory",
      kind: "open_austerity_topic",
      q: cheapest.c.q,
      estimatedWeeks: cheapest.weeks,
      estimatedCost: cheapest.setup + cheapest.weeks * b.run,
      rationale:
        "Mevcut ekipmanla en düşük toplam kurulum ve işletme gideriyle ilerlenebilecek proje seçildi; boşa beklemek yerine düşük maliyetli üretim hedefleniyor.|Selected the lowest total setup-and-run cost project using existing equipment rather than staying idle.",
      ruledOut:
        scored.length > 1
          ? [
              "Daha yüksek kurulum ve işletme maliyeti gerektiren seçenekler tasarruf politikasıyla elendi.|Higher-cost proposals were ruled out under the austerity policy.",
            ]
          : [],
    };
  }

  if (policy === "verification") {
    const replication = scored
      .filter((x) => x.hasUnverifiedRival)
      .sort((a, z) => a.weeks - z.weeks || a.c.q! - z.c.q!)[0];
    if (replication) {
      return {
        leadSlot,
        leadName,
        policy,
        mode: "advisory",
        kind: "open_verification_topic",
        q: replication.c.q,
        estimatedWeeks: replication.weeks,
        estimatedCost: replication.setup + replication.weeks * b.run,
        rationale:
          "Başka bir kurumun olumlu bulgusunu bağımsız sınama fırsatı bulunduğu için bu konu seçildi.|Selected because it offers an independent replication test of another institute's positive finding.",
        ruledOut: [
          "Henüz rakip bulgusu olmayan yeni konular, bağımsız doğrulama önceliği nedeniyle geri sıraya alındı.|Unpublished novel topics were ranked lower under the independent verification policy.",
        ],
      };
    }
  }

  // Fast publication (or verification fallback when no rival finding awaits replication): shortest duration.
  const fastest = [...scored].sort(
    (a, z) => a.weeks - z.weeks || a.setup - z.setup || a.c.q! - z.c.q!,
  )[0];
  return {
    leadSlot,
    leadName,
    policy,
    mode: "advisory",
    kind: "open_fast_topic",
    q: fastest.c.q,
    estimatedWeeks: fastest.weeks,
    estimatedCost: fastest.setup + fastest.weeks * b.run,
    rationale:
      policy === "fast_publish"
        ? "12 haftalık gider payını koruyarak en kısa sürede yayına ulaşabilecek konu seçildi.|Selected the fastest affordable topic to reach publication while preserving the 12-week reserve."
        : "Sınanacak açık rakip bulgusu bulunmadığından en verimli uygun konu önerildi.|No rival finding awaits replication, so the most efficient eligible topic is recommended.",
    ruledOut:
      scored.length > 1
        ? [
            "Daha uzun süre veya daha yüksek kurulum maliyeti gerektiren diğer seçenekler elendi.|Other eligible topics requiring longer duration or higher setup cost were ruled out.",
          ]
        : [],
  };
}
