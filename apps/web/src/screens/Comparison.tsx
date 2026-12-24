import {useInterface, useRisk} from "../components/Interface";
import { serviceFee } from "../../../../packages/engine";
import { b } from "../../../../packages/content";
import { CircleHelp } from "lucide-react";
import { useState } from "react";
import {
  breakRate,
  condition,
  deviceCost,
  deviceSigma,
  noisy,
  scatter,
  yearAt,
} from "../../../../packages/engine";
import { useView } from "../game/client";
import {
  alternatives,
  installedRisk,
  afterService,
  installedSigma,
  matches,
  placement,
  researchNeeds,
} from "../game/comparison";
import { marketModels } from "../game/selectors";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { DeviceChip, useNames } from "./common";
import { FictionMark } from "../features/chapters/FictionMark";

export function Compare({
  model,
  needs,
  topic,
}: {
  topic?: number;
  model: number;
  needs: ReturnType<typeof researchNeeds>;
}) {
  const { view: v } = useView(),
    l = v.lab;
  const risk=useRisk();
  const graphic = useInterface().mode === "graphic";
  const { pick: x, num, t, money, percent } = useI18n(),
    names = useNames();
  const [open, setOpen] = useState(false);
  const same = l.devices.filter((z) => z.model === model).length;
  const spot = placement(v, model);
  const groups = open
    ? needs.flatMap((g) => {
        const topics = g.topics.filter(
          (q) =>
            (topic === undefined || topic === q) && matches(v, model, q, g.m),
        );
        return topics.length ? [{ ...g, topics }] : [];
      })
    : [];
  const missing = groups
    .filter((g) => !g.options.length)
    .reduce((n, g) => n + g.topics.length, 0);
  const sigma = spot?.sigma ?? deviceSigma(l, model);
  const price = deviceCost(model, l, yearAt(v.t));
  return (
    <details
      className="compare"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>
        <CircleHelp size={17} aria-hidden /> {x("Karşılaştır|Compare")} ·{" "}
        {x("Bende|Owned")} {same}
      </summary>
      {open && (
        <>
          <p>
            <strong>{x("Alırsam|If I buy")}</strong> ·{" "}
            {spot ? (
              <>
                {x("Konum|Position")} ({spot.x + 1}, {spot.y + 1}) · σ{" "}
                {num(sigma, 2)}
                {sigma > deviceSigma(l, model) && " · " + t("device.inZone")}
                <br />
                {l.cash >= price ? (
                  <>
                    {x("Kalan nakit|Cash left")} {money(l.cash - price)}
                  </>
                ) : (
                  <>
                    {x("Eksik nakit|Cash shortfall")} {money(price - l.cash)}
                  </>
                )}
                {spot.affected.length > 0 && (
                  <>
                    <br />
                    {x(
                      "Etkilenecek cihazlar|Affected devices",
                    )}{" "}
                    · {spot.affected.map(names.device).join(", ")}
                  </>
                )}
              </>
            ) : (
              t("market.full")
            )}
          </p>
          {spot && missing > 0 && (
            <p>
              <strong>
                {x("Yeni konu–yöntem seçenekleri|New topic and method options")}{" "}
                · {missing}
              </strong>
            </p>
          )}
          <strong>{x("Almazsam|If I skip")}</strong> · {x("Nakit|Cash")}{" "}
          {money(l.cash)}
          {groups.length > 0 && !missing && (
            <p>
              {x(
                "Bu yöntemler için zaten uygun seçenekleriniz var.|You already have compatible options for these methods.",
              )}
            </p>
          )}
          {topic !== undefined && l.projects.some((p) => p.q === topic) ? (
            <p>
              {x(
                "Bu konuya zaten başladınız. Yeni cihaz bu projenin cihazını değiştirmez.|You have already started this topic. A purchase will not change the project’s instrument.",
              )}
            </p>
          ) : (
            !groups.length && (
              <p>
                {x(
                  "Bu cihaz, şu anda başlayabileceğiniz yeni konuların hiçbirine uygun değil.|This model fits none of your available, unstarted topics.",
                )}
              </p>
            )
          )}
          {!spot && (
            <p>
              {x(
                "Kıyaslama, çevresel etkilerden uzak bir yer varsayar.|Comparison assumes a slot without environmental interference.",
              )}
            </p>
          )}
          {groups.map(({ m, topics, options, best }) => {
            const q = topics[0];
            const before =
              best === undefined ? undefined : installedSigma(v, best);
            return (
              <div className="compare-group" key={q + "-" + m}>
                <b>
                  {names.method(q, m)} · {topics.length} {x("konu|topics")}
                </b>
                <div>
                  <Link to={"/research/new/" + q}>{names.topic(q)}</Link> <FictionMark q={q} />
                  {topics.length > 1 && (
                    <details>
                      <summary>
                        {x("Diğer konular|Other topics")} ({topics.length - 1})
                      </summary>
                      {topics.slice(1).map((id) => (
                        <div key={id}>
                          <Link to={"/research/new/" + id}>
                            {names.topic(id)} <FictionMark q={id} />
                          </Link>
                        </div>
                      ))}
                    </details>
                  )}
                </div>
                {best === undefined || before === undefined ? (
                  options.length ? (
                    <>
                      {x(
                        "Uygun cihazlar şu an müsait değil.|Compatible devices are unavailable.",
                      )}{" "}
                      {options.map((d) => (
                        <div key={d}>
                          {names.device(d)} <DeviceChip d={d} />
                          {l.devices[d].broken ? (
                            <>
                              {" "}
                              · {t("device.repair")} {money(serviceFee(l.devices[d], v.t))} → σ{" "}
                              {num(afterService(v, d).sigma, 2)}
                            </>
                          ) : (
                            <> · σ {num(installedSigma(v, d), 2)}</>
                          )}
                        </div>
                      ))}
                    </>
                  ) : (
                    x(
                      "Bu yöntem için uygun cihazınız yok. Başka bir yöntem deneyin.|You lack equipment for this method. Try another method.",
                    )
                  )
                ) : (
                  <>
                    {x("En düşük σ|Lowest σ")} ·{" "}
                    {best < 0 ? t("device.without") : names.device(best)}
                    <div className="mono">
                      σ {num(before, 2)} → {num(sigma, 2)}
                    </div>
                    {sigma === before ? (
                      x(
                        "Aynı hassasiyet. Ek cihaz eş zamanlı kullanım sağlar.|Same precision. An extra device allows parallel use.",
                      )
                    ) : (
                      <>
                        {graphic
                          ? "σ ×" + num(sigma / before, 2)
                          : percent(Math.abs(1 - sigma / before), 1)}{" "}
                        {sigma < before
                          ? x("daha az saçılım|less scatter")
                          : x("daha fazla saçılım|more scatter")}
                      </>
                    )}
                    {best >= 0 && noisy(l, best) && (
                      <div>
                        {x(
                          "Etki alanından çıkarırsanız|If moved outside the affected area",
                        )}{" "}
                        · σ {num(before / b.noise, 2)}
                      </div>
                    )}
                    {best >= 0 && (
                      <div>
                        {x("Haftalık arıza riski|Weekly failure risk")}{" "}
                        {risk(installedRisk(v, best))} →{" "}
                        {risk(breakRate(l, model, v.t + 1))}
                        {v.operations === 1 &&
                          condition(l.devices[best]) < 100 && (
                            <div>
                              {t("device.calibrate")} · {money(serviceFee(l.devices[best], v.t))} → σ{" "}
                              {num(afterService(v, best).sigma, 2)}
                            </div>
                          )}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
          <p className="hint">
            {x(
              "Oklar, kullanıma hazır en hassas seçenekle yeni cihazı karşılaştırır. Düşük σ daha az saçılım demektir. Ekip ve başlangıç bütçesi ayrıca gerekir. Süren projelerin cihazı değişmez.|Arrows compare the best available option with the new device. Lower σ means less scatter. Staff and startup funds are still required. Active projects keep their devices.",
            )}
          </p>
          <Link to="/labs">{t("nav.labs")} →</Link>
          {" · "}
          <Link to="/devices/workshop">{t("nav.workshop")} →</Link>
        </>
      )}
    </details>
  );
}

export function ResearchComparison({ q, m }: { q: number; m: number }) {
  const { view: v } = useView();
  const { pick: x, num, t, money } = useI18n(),
    names = useNames();
  const { best, options: owned } = alternatives(v, q, m);
  const options = marketModels(v)
    .filter((i) => matches(v, i, q, m))
    .map((i) => ({
      model: i,
      price: deviceCost(i, v.lab, yearAt(v.t)),
      spot: placement(v, i),
    }))
    .sort((a, b) => a.price - b.price);
  const baseline =
    best === undefined ? undefined : installedSigma(v, best) * scatter(m);
  return (
    <details className="compare">
      <summary>
        <CircleHelp size={17} aria-hidden />{" "}
        {x(
          "Bu yöntem için cihaz gerekir mi?|Do I need a device for this method?",
        )}
      </summary>
      {owned.includes(-1) && (
        <p>
          {x(
            "Cihaz olmadan da çalışabilirsiniz.|You can work without an instrument.",
          )}
        </p>
      )}
      {best === undefined ? (
        x(
          "Şu an kullanabileceğiniz uygun cihaz yok.|No compatible unit is ready.",
        )
      ) : (
        <>
          {x("Satın almadan en düşük σ|Lowest σ without buying")} ·{" "}
          {best < 0 ? t("device.without") : names.device(best)} ·{" "}
          {num(baseline!, 2)}
        </>
      )}
      <p className="hint">
        {x(
          "Daha düşük σ, aynı ekiple daha az ölçüm saçılımı sağlar. Değerler yöntemi ve konumu içerir, ekip etkisini içermez.|Lower σ reduces scatter with the same team. Values include method and placement, before team effects.",
        )}
      </p>
      {!options.length
        ? x("Pazarda uygun model yok.|No matching models on sale.")
        : !options[0].spot
          ? t("market.full")
          : options.map(({ model, price, spot }) => (
              <div className="compare-group" key={model}>
                {names.model(model)} · {money(price)} · σ{" "}
                {num(spot!.sigma * scatter(m), 2)}
              </div>
            ))}
      <p>
        <Link to="/devices/market">{t("nav.market")} →</Link>
      </p>
    </details>
  );
}
