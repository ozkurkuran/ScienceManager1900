import {baseModel} from "../../../../packages/content/technology";
import { marketModels } from "../game/selectors";
import { facilities } from "../../../../packages/content/routes";
import {
  wingCapacity,
  wingCost,
  wingOnline,
  wingWeeks,
} from "../../../../packages/engine";
import { useView } from "../game/client";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { Card } from "./ui";

export function ResearchWings() {
  const g = useView();
  const { view: v } = g;
  const l = v.lab,
    s = l.institute;
  const { pick, money, t } = useI18n();
  if (v.edition !== 2) return null;
  const used = (s.wings?.length ?? 0) + Number(!!s.wingBuild);
  const capacity = wingCapacity(l);
  const market = new Set(marketModels(v));
  const has = (model: number) => l.devices.some((d) => baseModel(d.model) === model);
  const list = facilities.filter(
    (f) =>
      has(f.model) ||
      s.wings?.includes(f.model) ||
      s.wingBuild?.model === f.model,
  );
  return (
    <Card
      title={
        pick("Uzmanlık kanatları|Specialist wings") +
        " · " +
        used +
        "/" +
        capacity
      }
      action={
        <Link className="btn" to="/devices/market">
          {pick("Cihaz pazarı|Equipment market")}
        </Link>
      }
    >
      <p>
        {pick(
          "Her bina seviyesi bir ek kanat yeri açar. Seçim kalıcıdır. Çalışan birim ortak erişim ücretini kaldırır. Bu birimle yürütülen ilgili projeler %10 hızlanır.|Each building level unlocks another wing slot. Choices are permanent. An operational unit waives shared access fees. Matching projects using the unit run 10% faster.",
        )}
      </p>
      {list.map((f) => {
        const cmd = g.acts.find(
          (c) => c.type === "buildWing" && c.i === f.model,
        );
        const building = s.wingBuild?.model === f.model;
        const status = s.wings?.includes(f.model)
          ? wingOnline(l, f.model)
            ? pick("Hizmette|Online")
            : pick("Çalışan birim gerekli|Working unit required")
          : building
            ? pick("İnşaat sürüyor|Under construction") +
              " · " +
              t("common.weeks", { n: s.wingBuild!.due - v.t })
            : used >= capacity
              ? pick("Yer yok|No slots")
              : s.wingBuild || s.construction
                ? pick("İnşaatın bitmesini bekle|Wait for construction")
                : !l.devices.some((d) => baseModel(d.model) === f.model && !d.broken)
                  ? pick("Onarım gerekli|Repair required")
                  : l.cash < wingCost(f.model)
                    ? pick("Bütçe yetersiz|Insufficient funds")
                    : pick("İnşaat için süre yok|Too little time to build");
        return (
          <p key={f.model}>
            <strong>{pick(f.name)}</strong> ·{" "}
            {pick("Proje başına tasarruf|Saving per project")} {money(f.fee)} ·{" "}
            {cmd ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={g.isBusy || g.isReady || v.over}
                onClick={() => g.send(cmd)}
              >
                {pick("Kanat inşa et|Build wing")} · {money(wingCost(f.model))}{" "}
                · {t("common.weeks", { n: wingWeeks })}
              </button>
            ) : (
              status
            )}
          </p>
        );
      })}
      {!list.length && (
        <p>
          {pick(
            "Önce alanınıza uygun bir tesis birimi satın alın. Pazarda seçenek yoksa ilgili dalda bir uzman işe alın.|Buy a facility unit in your field first. If none are available, hire a specialist in a matching field.",
          )}
        </p>
      )}
      <details>
        <summary>
          {pick("Dönemin tesis birimleri|Facility units this year")}
        </summary>
        {facilities
          .filter((f) => market.has(f.model))
          .map((f) => (
            <p key={f.model}>
              {pick(f.name)} · {pick("Kanat maliyeti|Wing cost")}{" "}
              {money(wingCost(f.model))}
            </p>
          ))}
      </details>
    </Card>
  );
}
