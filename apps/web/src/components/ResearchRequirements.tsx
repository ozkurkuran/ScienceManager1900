import { pilot } from "../../../../packages/content";
import {
  researchFacility,
  supportingTopics,
} from "../../../../packages/content/routes";
import {
  requirement,
  currentFor,
  prepIndex,
  canShare,
  wingOnline,
  fits,
  marketInventory,
  yearAt,
} from "../../../../packages/engine";
import { deviceName } from "../../../../packages/content/instruments";
import { useI18n } from "../i18n";
import { useView } from "../game/client";

export function ResearchRequirements({ q }: { q: number }) {
  const { view: v } = useView();
  const { pick, money } = useI18n();
  const f = researchFacility(q);
  if (!f || !v.science) return null;
  const topic = pilot[q];
  const rule = requirement(v.lab, q);
  const models = marketInventory(v.lab, yearAt(v.t), true).filter(
    (i) =>
      currentFor(v.lab, q, { model: i }) &&
      fits(i, topic.mode, topic.key.slice(0, 3), 0, q),
  );
  const other = models.filter((i) => i !== f.model);
  const support = supportingTopics(q);
  return (
    <div className="hint" data-research-route={f.model}>
      <strong>{pick(f.name)}</strong>
      {" · "}
      {rule ? (
        <>
          {rule.access === "theory" ? (
            pick("Cihazsız kuramsal çalışma|Theory without equipment")
          ) : rule.access === "shared" ? (
            <>
              {pick("Ortak erişim|Shared access")} · {rule.wait}{" "}
              {pick("hafta bekleme|weeks to wait")} ·{" "}
              {canShare(v.lab, q)
                ? pick("Yer var|Slot available")
                : pick("Dolu|Occupied")}
            </>
          ) : (
            pick("Boş birincil cihaz gerekli|Idle primary instrument required")
          )}
          {rule.access !== "theory" && (
            <>
              {" "}
              · {pick("En düşük cihaz nesli|Minimum equipment generation")}{" "}
              {rule.minimum}
            </>
          )}
          {rule.maxSigma && <> · σ ≤ {rule.maxSigma}</>}
          {rule.minCapacity && (
            <>
              {" "}
              · {pick(
                "En düşük hesap kapasitesi|Minimum compute capacity",
              )}{" "}
              {rule.minCapacity}
            </>
          )}
          {rule.access === "multi" && (
            <div>
              {pick(
                "Hazırlık için hesap masası veya sinyal tezgâhı|Calculation desk or signal bench for preparation",
              )}{" "}
              ·{" "}
              {prepIndex(v.lab, q) >= 0
                ? pick("Hazır|Ready")
                : pick("Boş birim gerekli|Idle unit required")}
            </div>
          )}
          {!!rule.fee && (
            <div>
              {wingOnline(v.lab, f.model)
                ? pick("Kanat tasarrufu|Wing saving")
                : pick(
                    "Kuruluma dahil erişim ve doğrulama|Access and validation included in setup",
                  )}{" "}
              · {money(rule.fee)}
            </div>
          )}
        </>
      ) : wingOnline(v.lab, f.model) ? (
        <>
          {pick(
            "Uzmanlık kanadı · Bu birimle çalışma hızı +%10|Specialist wing · Work rate +10% with this unit",
          )}
          {f.fee
            ? " · " + pick("Tasarruf|Saving") + " " + money(f.fee)
            : f.mode !== 2
              ? pick(
                  " · Uyumlu boş cihaz gerekli| · Idle compatible device required",
                )
              : ""}
        </>
      ) : f.fee ? (
        <>
          {pick(
            "Ortak tesis ve doğrulama bedeli kuruluma dahil|Setup includes shared access and validation",
          )}{" "}
          ({money(f.fee)}).{" "}
          {pick(
            "Kendi cihazın ölçüm hatasını azaltabilir.|Your own instrument can reduce measurement noise.",
          )}
        </>
      ) : f.mode === 2 ? (
        pick(
          "Cihazsız analiz yapılabilir.|Analysis without a device is available.",
        )
      ) : (
        pick(
          "Uyumlu ve boş bir cihaz gerekli.|Requires a compatible idle device.",
        )
      )}
      {f.model === 853 && (
        <div>
          {pick(
            "Kuruldan işlem kapasitesi ayırmak çalışma hızını %20 artırır.|Compute allocation from the council increases work rate by 20%.",
          )}
        </div>
      )}
      {topic.requires >= 0 && (
        <div>
          {pick("Öncül|Prerequisite")} · {pick(pilot[topic.requires].topic)}
        </div>
      )}
      {!!support?.length && (
        <div>
          {pick(
            "Ek kanıt başına 5 puan hız katkısı, en çok 10|Speed bonus of 5 points per supporting result, up to 10",
          )}{" "}
          · {support.map((i) => pick(pilot[i].topic)).join(", ")}
        </div>
      )}
      {!!other.length && (
        <details>
          <summary>
            {pick("Diğer uyumlu cihazlar|Other compatible devices")} ·{" "}
            {other.length}
          </summary>
          {other.map((i) => pick(deviceName(i))).join(" · ")}
        </details>
      )}
    </div>
  );
}
