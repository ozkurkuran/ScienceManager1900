import type { Project } from "../../../../packages/contracts";
import {
  callRequirements,
  programFees,
  resumeBlocks,
  serviceFee,
  submissionBlocks,
} from "../../../../packages/engine";
import { b } from "../../../../packages/content";
import { useView } from "../game/client";
import { evidenceLevel } from "../game/selectors";
import { journalAssessment, researchOptions } from "../game/researchAdvice";
import { format, useI18n } from "../i18n";
import { useNames } from "../screens/common";
import { Link } from "../router";

export function useResearchAdvice() {
  const { view: v, acts } = useView();
  const { pick, t, money, day } = useI18n();
  const names = useNames();

  function journal(p: Project, j: number) {
    const { criteria, factors, high } = journalAssessment(v, p, j);
    const level = evidenceLevel(p.data);
    const interpretation = {
      insufficient:
        "Sonucu yorumlamak için birkaç ölçüm daha gerekiyor.|More readings are needed to interpret the result.",
      inconclusive:
        "Şimdiki ölçümler hipotezi desteklemek ya da çürütmek için yetersiz.|The current readings offer too little evidence for or against the hypothesis.",
      preliminary:
        "Ölçümler hipotezi destekliyor, ancak destek henüz güçlü düzeyde değil.|The readings support the hypothesis, but support has not reached the strong level.",
      strong:
        "Ölçümler hipotezi güçlü biçimde destekliyor.|The readings strongly support the hypothesis.",
      reproducible:
        "Hipoteze güçlü destek birden fazla bağımsız düzenekte tekrarlandı.|Strong support for the hypothesis has been repeated across several independent set-ups.",
      verified:
        "Sonuç bağımsız bir çalışmayla doğrulandı.|An independent study confirmed the result.",
      contradicts:
        "Ölçümler hipotezle çelişiyor. Yeni ölçümler bu bulguyu doğrulayabilir veya değiştirebilir.|The readings contradict the hypothesis. More readings could confirm or change that finding.",
    }[level];
    const independent = factors.groups >= 2;
    const groupReason =
      factors.groups === 0
        ? pick("Henüz ölçüm yok.|There are no readings yet.")
        : independent
          ? format(
              pick(
                "Ölçümler {n} bağımsız gruba yayılıyor.|The readings span {n} independent groups.",
              ),
              { n: factors.groups },
            )
          : pick(
              "Bütün ölçümler aynı gruptan geliyor. Düzenekteki ortak bir sapma hepsini etkileyebilir, bu yüzden ret riski artıyor.|All readings come from one group. A shared bias in that set-up can affect them all, increasing rejection risk.",
            );
    const options = researchOptions(v, p, acts);
    const strengthen: string[] = [];
    if (!independent) {
      if (options.shared)
        strengthen.push(
          format(
            pick(
              "Güçlendir bölümünden ortak ölçüm iste ({cost}). Ayrı bir ölçüm grubu ekler.|Request a shared reading under Strengthen ({cost}). It adds a separate reading group.",
            ),
            { cost: money(b.shared) },
          ),
        );
      else if (options.ownReadingAddsGroup && factors.groups > 0)
        strengthen.push(
          pick(
            "Sıradaki kendi ölçümün ayrı bir grup açabilir. Projeyi birkaç hafta sürdürüp grupları kontrol et.|Your next own reading can open a separate group. Continue the project and check the groups after the next reading.",
          ),
        );
      else if (options.retool)
        strengthen.push(
          format(
            pick(
              "Ekip ve cihaz bölümünden {device} ile çalışmayı dene. Yeni düzenek ayrı bir ölçüm grubu ekleyebilir.|Try {device} under Team and equipment. The new set-up can add a separate reading group.",
            ),
            { device: names.device(options.retool.d!) },
          ),
        );
      if (
        !options.shared &&
        !options.ownReadingAddsGroup &&
        p.status === "active" &&
        acts.some((c) => c.type === "calibrate" && c.d === p.d)
      ) {
        strengthen.push(
          format(
            pick(
              "Cihazı kalibre et ({cost}). Sonraki ölçümler yeni bir hata grubuna yazılır.|Calibrate the instrument ({cost}). Its next readings go into a new error group.",
            ),
            { cost: money(serviceFee(v.lab.devices[p.d], v.t)) },
          ),
        );
      }
      if (options.facility)
        strengthen.push(
          format(
            pick(
              "Kararlar bölümünden ortak merkezden süre al ({cost}). İki hafta sonra bağımsız bir ölçüm gelir ve o zamana kadar gönderim bekler.|Book the shared facility under Decisions ({cost}). An independent reading arrives in two weeks and submission waits until then.",
            ),
            { cost: money(programFees.facilityBooking) },
          ),
        );
    }
    if (
      !strengthen.length &&
      p.status === "active" &&
      (criteria.missing || high || criteria.weak)
    ) {
      strengthen.push(
        pick(
          "Yeni ölçümlerle sonucu yeniden sına. Aynı düzenekten gelen tekrarlar ölçüm sayısını artırır ve ortak hata grubunda kalabilir.|Collect more readings to test the result again. Repeats from the same set-up increase the count and may share one error group.",
        ),
      );
    }
    const expectedRevision =
      p.status !== "revision" && criteria.requiresRevision;
    const conditions: string[] = [];
    if (criteria.missing)
      conditions.push(
        format(
          pick(
            "Bu derginin ölçüm hedefine ulaşmak için {n} ek ölçüm gerekiyor.|This journal needs {n} more readings to reach its target.",
          ),
          { n: criteria.missing },
        ),
      );
    if (criteria.weak)
      conditions.push(
        pick(
          "Bu dergi, hipoteze güçlü destek ve en az iki bağımsız ölçüm grubu istiyor.|This journal requires strong support for the hypothesis and at least two independent reading groups.",
        ),
      );
    const result = pick(interpretation);
    const factorsText = [
      groupReason,
      ...(factors.journalPenalty > 0 && v.campaign
        ? [
            pick(
              "Bu derginin başlangıç ret riski Nova Acta’ya göre daha yüksek. Ölçümler ve kanıt düzeyi bu riski düşürebilir.|This journal starts with a higher rejection risk than Nova Acta. The number of readings and the strength of evidence can lower it.",
            ),
          ]
        : []),
      ...(v.campaign && p.data.length > 0
        ? [
            factors.evidenceDiscount > 0
              ? pick(
                  "Sonucun yönü ret riskini bir miktar düşürüyor.|The direction of the result reduces rejection risk somewhat.",
                )
              : pick(
                  "Mevcut kanıt düzeyi ret riskini henüz düşürmüyor.|The current strength of evidence has not reduced rejection risk yet.",
                ),
          ]
        : []),
    ];
    if (v.campaign && factors.readingDiscount > 0) {
      factorsText.push(
        pick(
          "Toplanan ölçümler riski bir miktar azaltıyor. Bu katkının bir üst sınırı var.|The readings you have reduce risk somewhat. This benefit is capped.",
        ),
      );
    }
    const lighter =
      j > 0 &&
      !journalAssessment(v, p, 0).criteria.requiresRevision &&
      (criteria.requiresRevision || high)
        ? format(
            pick(
              "{journal} mevcut ölçümlerle hakem koşullarını karşılayan, daha az seçici bir seçenek.|{journal} is a less selective option whose review requirements your readings meet.",
            ),
            { journal: names.journal(0) },
          )
        : null;
    return {
      criteria,
      high,
      result,
      expectedRevision,
      conditions,
      factorsText,
      strengthen,
      lighter,
      groupReason,
      independent,
      groups: factors.groups,
    };
  }

  function submission(p: Project) {
    const { call, facilityDue, readingsNeeded } = submissionBlocks(v.lab, p);
    const reasons: string[] = [];
    if (facilityDue !== undefined)
      reasons.push(
        format(
          pick(
            "Ortak merkez ölçümü {date} tarihinde teslim edilecek. Gönderim teslimden sonra açılır.|The shared facility reading is due {date}. Submission opens after delivery.",
          ),
          { date: day(facilityDue) },
        ),
      );
    if (call) {
      if (call.approval === undefined)
        reasons.push(
          pick(
            "Fon başvurusu gönderimi bekletiyor. Kararlar bölümünden etik beyanı gönder.|The funding application holds submission. Send the ethics declaration under Decisions.",
          ),
        );
      else if (call.approval > v.t)
        reasons.push(
          format(
            pick(
              "Fon için etik kurul kararı {date} tarihinde bekleniyor.|The funding ethics decision is due {date}.",
            ),
            { date: day(call.approval) },
          ),
        );
      const { missingReadings, missingFacility } = callRequirements(
        call.type,
        p,
      );
      if (missingReadings)
        reasons.push(
          format(
            pick(
              "Fonun ödenmesi için {n} ölçüm daha gerekiyor.|The funding payment requires {n} more readings.",
            ),
            { n: missingReadings },
          ),
        );
      if (missingFacility && facilityDue === undefined)
        reasons.push(
          pick(
            "Bu fon ortak merkezden alınan bir ölçüm istiyor. Kararlar bölümünden ortak merkez rezervasyonunu kontrol et.|This grant requires a shared facility reading. Check shared facility booking under Decisions.",
          ),
        );
      reasons.push(
        pick(
          "Gönderimi öne almak istersen başvuruyu Kararlar bölümünden geri çekebilirsin. Bu durumda fon ödenmez.|To submit sooner, you can withdraw the application under Decisions. The grant is then forfeited.",
        ),
      );
    }
    if (readingsNeeded)
      reasons.push(
        p.rejectedAt === undefined
          ? pick(
              "Gönderim ilk ölçümden sonra açılır.|Submission opens after the first reading.",
            )
          : pick(
              "Retten sonra yeniden gönderebilmek için en az bir yeni ölçüm al.|After rejection, take at least one new reading before resubmitting.",
            ),
      );
    if (readingsNeeded && researchOptions(v, p, acts).shared) {
      reasons.push(
        format(
          pick(
            "Güçlendir bölümünden {cost} karşılığında hemen bir ortak ölçüm isteyebilirsin.|You can request a shared reading immediately under Strengthen for {cost}.",
          ),
          { cost: money(b.shared) },
        ),
      );
    } else if (readingsNeeded && v.lab.devices[p.d]?.broken) {
      reasons.push(
        pick(
          "Kendi ölçümlerine dönmek için önce cihazı onar.|Repair the instrument to resume taking your own readings.",
        ),
      );
    } else if (readingsNeeded) {
      reasons.push(
        pick(
          "Ekibin ölçüm alabilmesi için haftayı ilerlet.|Advance time so the team can take a reading.",
        ),
      );
    }
    return reasons;
  }

  function resumption(p: Project) {
    const { noStaff, broken, occupiedBy, cashNeeded } = resumeBlocks(v.lab, p);
    const reasons: { text: string; path: string; label: string }[] = [];
    if (broken)
      reasons.push({
        text: format(
          pick(
            "{device} arızalı. Projeye dönmeden önce cihazı onar veya değiştir.|{device} is broken. Repair or replace it before restarting the project.",
          ),
          { device: names.device(p.d) },
        ),
        path: "/devices/workshop",
        label: t("fix.repairDevice"),
      });
    if (occupiedBy !== undefined)
      reasons.push({
        text: format(
          pick(
            "{device} şu anda {project} projesinde kullanılıyor. Önce o projede cihazı boşa çıkar.|{device} is in use by {project}. Free it there first.",
          ),
          { device: names.device(p.d), project: names.topic(occupiedBy) },
        ),
        path: "/research/" + occupiedBy,
        label: names.topic(occupiedBy),
      });
    if (noStaff)
      reasons.push({
        text: pick(
          "Boşta araştırmacı yok. Başka bir projeden bir araştırmacıyı boşa çıkar veya ekibe yeni birini al.|No researcher is free. Free one from another project or hire someone.",
        ),
        path: "/staff",
        label: t("nav.staff"),
      });
    if (cashNeeded > 0)
      reasons.push({
        text: format(
          pick(
            "Projeye dönmek için bir haftalık gideri karşılamalısın. Bütçede {cash} eksik.|Restarting requires a week of operating costs. You are {cash} short.",
          ),
          { cash: money(cashNeeded) },
        ),
        path: "/finance/funds",
        label: t("fix.funds"),
      });
    return reasons;
  }

  return { journal, submission, resumption };
}

export function AdviceList({ reasons }: { reasons: string[] }) {
  return (
    <ul>
      {reasons.map((reason) => (
        <li key={reason}>{reason}</li>
      ))}
    </ul>
  );
}

export function ResumeAdvice({ project }: { project: Project }) {
  const reasons = useResearchAdvice().resumption(project);
  if (!reasons.length) return null;
  return (
    <ul className="research-advice-list">
      {reasons.map(({ text, path, label }) => (
        <li key={path}>
          {text} <Link to={path}>{label} →</Link>
        </li>
      ))}
    </ul>
  );
}
