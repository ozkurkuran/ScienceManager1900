import { campusStages, growthRequirements, profileFor } from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { format, useI18n } from "../../i18n";
import { useNames } from "../../screens/common";
import { growthOptions, type Growth } from "./growth";
import { Line, Modal } from "./Modal";

/** What the savings carry: one more researcher or the next campus floor. */
export function GrowthDialog({ onClose }: { onClose: () => void }) {
  const g = useView();
  const { view: v, acts } = g;
  const { pick } = useI18n();
  const options = growthOptions(v, acts);
  return (
    <Modal title={pick("Kurumu büyüt|Grow the institute")} className="rescue-wide" onClose={onClose}>
      {(close) => (
        <>
          <p className="rescue-lead">
            {pick(
              options.length
                ? "Bu adımlar şart değil. Birikimin onları taşıdığı için öneriliyor.|None of these steps is required. They are offered because your savings carry them."
                : "Şu anda birikiminin rahatça taşıyacağı bir büyüme adımı yok.|Right now there is no step your savings would carry comfortably.",
            )}
          </p>
          <div className="rescue-paths">
            {options.map((o) => (
              <Option
                key={o.kind}
                option={o}
                choose={() => {
                  close();
                  g.setSpeed(0);
                  g.send(o.command);
                }}
              />
            ))}
          </div>
          {options.length > 0 && (
            <small>
              {pick(
                "Tahmin temkinli: yeni gelenin yazacağı makaleler sayılmadı. Denge eksiyse aradaki farkı birikimin kapatır; birikim azalırsa daha küçük bir ekip öneririz.|The estimate is prudent: papers a newcomer may write are not counted. If the balance is negative, your savings cover the gap; if they run low, a smaller team will be suggested.",
              )}
            </small>
          )}
        </>
      )}
    </Modal>
  );
}

function Option({ option: o, choose }: { option: Growth; choose: () => void }) {
  const { view: v, isBusy } = useView();
  const { pick, money } = useI18n();
  const names = useNames();
  const { command, cost, plan } = o;
  const signed = (n: number) => (n < 0 ? "−" : "+") + money(Math.abs(n));
  const tone = (n: number) => (n < 0 ? "danger" : "success");
  const stage = campusStages[v.lab.institute.level + 1];
  const isPerson = o.kind === "person";
  const title = !isPerson
    ? pick(stage.name)
    : command.type === "recruit"
      ? profileFor(command.d!)!.name
      : names.person(command.i!);
  return (
    <article className="rescue-path">
      <h3>{title}</h3>
      <p className="rescue-motto">
        {isPerson
          ? format(
              pick(
                "Herkes meşgul ve konular bekliyor. Yeni gelen hemen {n} konudan birine başlayabilir.|Everyone is at work and topics are waiting. A newcomer could start one of {n} topics right away.",
              ),
              { n: o.topics },
            )
          : pick(stage.opens)}
      </p>
      <dl>
        <Line label={pick("Bugün ödenecek|To pay today")}>{money(cost)}</Line>
        {!isPerson && (
          <Line label={pick("İnşaat süresi|Building time")}>
            {format(pick("{n} hafta|{n} weeks"), { n: growthRequirements(v.lab)?.weeks ?? 0 })}
          </Line>
        )}
        <Line label={pick("Yıllık denge|Yearly balance")} tone={tone(plan.balance)}>
          {signed(plan.balance)}
        </Line>
        <Line label={pick("Bir yıl sonra kasada|Cash after a year")} tone={tone(plan.later)}>
          {money(plan.later)}
        </Line>
      </dl>
      <button type="button" className="btn btn-primary" disabled={isBusy} onClick={choose}>
        {isPerson ? pick("İşe al|Hire") : pick("İnşaatı başlat|Start building")}
      </button>
    </article>
  );
}
