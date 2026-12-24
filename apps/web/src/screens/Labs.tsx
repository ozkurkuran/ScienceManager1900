import {Retrofit} from "../components/Retrofit";
import {useRisk,useInterface} from "../components/Interface";
import {spriteStates} from "../game/selectors";
import {Standards} from "./Council";
import {
  installedSigma,
  installedRisk,
  afterService,
} from "../game/comparison";
import { DeviceCondition } from "../components/Operations";
import {
  serviceFee,
  resaleValue,
  yearAt,
} from "../../../../packages/engine";
import { DeviceProfile } from "./Profiles";
import { useState } from "react";
import { grid, burn, noisy, active, effectsAt, emission } from "../../../../packages/engine";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { useView } from "../game/client";
import { runway } from "../game/selectors";
import {
  BottomSheet,
  Card,
  ConsequenceLine,
  KeyValue,
  PageHeader,
} from "../components/ui";
import { LabScene } from "../components/LabScene";
import { DeviceChip, useNames } from "./common";
import { FictionMark } from "../features/chapters/FictionMark";

export function useMoveDevice() {
  const g = useView();
  return (d: number, x: number, y: number) => {
    if (!g.isBusy && !g.isReady && !g.view.over)
      g.send({ type: "move", d, x, y });
  };
}

function SourceLabel({ model }: { model: number }) {
  const { t } = useI18n();
  const kind = emission(model);
  return kind ? <p className="hint">{t("lab.zoneKey")} · {t(`effect.${kind}`)}</p> : null;
}

export function DevicePanel({ d }: { d: number }) {
  const g = useView();
  const { view: v, acts } = g;
  const { t, money, num, pick } = useI18n();
  const names = useNames();
  const z = v.lab.devices[d];
  const move = useMoveDevice();
  const size = grid(v.lab);
  const occupied = new Set(v.lab.devices.map(device => device.x + size * device.y));
  const weekly = burn(v.lab);
  const before = runway(v.lab.cash, weekly);
  const project = v.lab.projects.find((p) => active(p) && p.d === d);
  const repair = acts.find((c) => c.type === "repair" && c.d === d);
  const calibrate = acts.find((c) => c.type === "calibrate" && c.d === d);
  const sell = acts.find((c) => c.type === "sell" && c.d === d);
  const price = resaleValue(v.lab, d, v.t, v.papers);
  const sigma = installedSigma(v, d);
  const disabled = g.isBusy || v.over || g.isReady;
  return (
    <div className="device-panel">
      <Standards d={d} />
      <DeviceChip d={d} />
      <Retrofit d={d} />
      <h3>{names.device(d)}</h3>
      {!z.broken && <SourceLabel model={z.model} />}
      <DeviceProfile i={z.model} slot={d} />
      <DeviceCondition d={d} />
      <KeyValue
        rows={[
          [
            t("device.sigma"),
            <span className="mono">σ {num(sigma, 2)}</span>,
            noisy(v.lab, d) ? "warning" : undefined,
          ],
          [
            t("device.zone"),
            [...effectsAt(v.lab, z.x, z.y)].map(kind => t(`effect.${kind}`)).join(", ") || t("device.noZone"),
            noisy(v.lab, d) ? "warning" : undefined,
          ],
          [t("device.calibrations"), <span className="mono">{z.epoch}</span>],
          [
            t("device.position"),
            <span className="mono">
              {z.x + 1}, {z.y + 1}
            </span>,
          ],
          [
            t("device.usedBy"),
            project ? (
              <Link to={"/research/" + project.q}>
                {names.topic(project.q)}
              </Link>
            ) : (
              "—"
            ),
          ],
        ]}
      />
      <div className="device-actions">
        {repair && (
          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={disabled}
            onClick={() => g.send(repair)}
          >
            {t("device.repair")} · {money(serviceFee(z,v.t))}
          </button>
        )}
        {calibrate && (
          <button
            type="button"
            className="btn btn-block"
            disabled={disabled}
            onClick={() => g.send(calibrate)}
          >
            {t("device.calibrate")} · {money(serviceFee(z,v.t))}
          </button>
        )}
        <ConsequenceLine
          cost={serviceFee(z,v.t)}
          runwayBefore={before}
          runwayAfter={runway(
            v.lab.cash - (serviceFee(z,v.t)),
            weekly,
          )}
        />
        {sell ? (
          <>
            <button
              type="button"
              className="btn btn-block"
              disabled={disabled}
              onClick={() => g.send(sell)}
            >
              {t("device.sell")} · +{money(price)}
            </button>
            <p className="hint">
              {t("device.sellHint")} ·{" "}
              {t("device.sellRunway", {
                before: before ?? "—",
                after: runway(v.lab.cash + price, weekly) ?? "—",
              })}
            </p>
          </>
        ) : (
          v.edition === 2 && <p className="hint">{t("device.sellBlocked")}</p>
        )}
        <p className="hint">{t("device.moveHint")}</p>
        <label>
          {pick("Konum|Position")} ({z.x+1}, {z.y+1})
          <select className="btn btn-block" value="" disabled={disabled || occupied.size === size*size}
            onChange={event => {
              const index = Number(event.target.value);
              if(event.target.value) move(d, index % size, Math.floor(index / size));
            }}>
            <option value="" disabled>{pick("Listeden taşı|Move from list")}</option>
            {Array.from({length:size*size},(_,i)=>{
              const x=i%size, y=Math.floor(i/size);
              return occupied.has(i) ? null : <option key={i} value={i}>
                {t("lab.emptyCell",{x:x+1,y:y+1})}
                {[...effectsAt(v.lab, x, y, d)].map(kind => " · " + t(`effect.${kind}`))}
              </option>
            })}
          </select>
        </label>
      </div>
    </div>
  );
}

export function Labs({ isMobile }: { isMobile: boolean }) {
  const g = useView();
  const { view: v } = g;
  const { t, num } = useI18n();
  const names = useNames();
  const {mode}=useInterface();
  const [selected, setSelected] = useState<number | null>(isMobile ? null : 0);
  const [sheet, setSheet] = useState(false);
  const move = useMoveDevice();
  const current =
    selected !== null && v.lab.devices[selected]
      ? selected
      : !isMobile && v.lab.devices.length
        ? 0
        : null;
  const inZone = v.lab.devices.filter((_, i) => noisy(v.lab, i)).length;
  const broken = v.lab.devices.filter((z) => z.broken).length;
  return (
    <>
      <PageHeader
        label={t("nav.institute")}
        title={t("nav.labs")}
        purpose={t("lab.purpose")}
        actions={
          <>
            <Link className="btn" to="/campus">
              {t("nav.campus")}
            </Link>
            <Link className="btn" to="/devices/workshop">
              {t("nav.workshop")}
            </Link>
            <Link className="btn btn-primary" to="/devices/market">
              {t("nav.market")}
            </Link>
          </>
        }
      />
      <p className="strip">
        <span>
          {t("lab.devices")}{" "}
          <b className="mono">
            {v.lab.devices.length} / {grid(v.lab) ** 2}
          </b>
        </span>
        <span>
          {t("lab.staff")} <b className="mono">{v.lab.staff.length}</b>
        </span>
        <span>
          {t("lab.inZone")} <b className="mono">{inZone}</b>
        </span>
        <span>
          {t("lab.broken")} <b className="mono">{broken}</b>
        </span>
      </p>
      <div className="split split-lab">
        <Card
          title={t("lab.layout")}
          action={<span className="hint">{t("lab.layoutHint")}</span>}
          className="card-scene"
        >
          <LabScene
            graphic={mode==="graphic"?{year:yearAt(v.t),states:spriteStates(v)}:undefined}
            lab={v.lab}
            selected={current}
            canMove={!g.isBusy && !g.isReady && !v.over}
            onSelect={(d) => {
              setSelected(d);
              setSheet(isMobile);
            }}
            onMove={(x, y) => current !== null && move(current, x, y)}
            label={names.device}
          />
          <p className="hint">{t("lab.noiseRule")}</p>
        </Card>
        {!isMobile && current !== null && (
          <Card key={current}>
            <DevicePanel d={current} />
          </Card>
        )}
      </div>
      {isMobile && sheet && current !== null && (
        <BottomSheet
          title={names.device(current)}
          onClose={() => setSheet(false)}
        >
          <DevicePanel d={current} />
        </BottomSheet>
      )}
      <Card title={t("lab.inventory")}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">{t("device.name")}</th>
                <th scope="col">{t("device.state")}</th>
                <th scope="col" className="num">
                  σ
                </th>
                <th scope="col" className="num">
                  {t("device.calibrations")}
                </th>
                <th scope="col">{t("device.usedBy")}</th>
              </tr>
            </thead>
            <tbody>
              {v.lab.devices.map((z, d) => {
                const p = v.lab.projects.find((x) => active(x) && x.d === d);
                return (
                  <tr key={d}>
                    <td className="mono">{d + 1}</td>
                    <th scope="row">{names.model(z.model)}</th>
                    <td>
                      <DeviceChip d={d} />
                    </td>
                    <td className="num mono">{num(installedSigma(v, d), 2)}</td>
                    <td className="num mono">#{z.epoch}</td>
                    <td>
                      {p ? (
                        <Link to={"/research/" + p.q}>{names.topic(p.q)} <FictionMark q={p.q} /></Link>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

export function Workshop() {
  const risk=useRisk();
  const g = useView();
  const { view: v, acts } = g;
  const { t, money, num, pick } = useI18n();
  const names = useNames();
  const disabled = g.isBusy || v.over || g.isReady;
  const weekly = burn(v.lab);

  return (
    <>
      <PageHeader
        label={t("nav.institute")}
        title={t("nav.workshop")}
        purpose={t("workshop.purpose")}
      />
      <Card title={t("workshop.maintenance")}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("device.name")}</th>
                <th scope="col">{t("device.state")}</th>
                <th scope="col" className="num">
                  {t("device.calibrations")}
                </th>
                <th scope="col">{t("workshop.action")}</th>
              </tr>
            </thead>
            <tbody>
              {v.lab.devices.map((z, d) => {
                const c = acts.find(
                  (x) =>
                    (x.type === "repair" || x.type === "calibrate") &&
                    x.d === d,
                );
                const cost = serviceFee(z,v.t);
                const next = afterService(v, d);
                return (
                  <tr key={d}>
                    <th scope="row">{names.device(d)}</th>
                    <td>
                      <DeviceChip d={d} />
                      <DeviceCondition d={d} />
                      <Standards d={d} />
                      {v.operations === 1 && (
                        <div className="hint">
                          {pick("Şimdi → Bakım sonrası|Now → After service")}
                          <br />σ {num(installedSigma(v, d), 2)} →{" "}
                          {num(next.sigma, 2)}
                          <br />
                          {pick(
                            "Haftalık arıza riski|Weekly failure risk",
                          )}{" "}
                          {risk(installedRisk(v, d))} → {risk(next.risk)}
                        </div>
                      )}
                    </td>
                    <td className="num mono">#{z.epoch}</td>
                    <td>
                      <button
                        type="button"
                        className={
                          "btn btn-sm" + (z.broken ? " btn-primary" : "")
                        }
                        disabled={disabled || !c}
                        onClick={() => c && g.send(c)}
                      >
                        {t(z.broken ? "device.repair" : "device.calibrate")}{" "}
                        {money(cost)}
                      </button>
                      <ConsequenceLine
                        runwayBefore={runway(v.lab.cash, weekly)}
                        runwayAfter={runway(v.lab.cash - cost, weekly)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="hint">
          {t("workshop.calibrationNote")}{" "}
          {v.operations === 1 && t("ops.wearHint")}
        </p>
      </Card>
    </>
  );
}
