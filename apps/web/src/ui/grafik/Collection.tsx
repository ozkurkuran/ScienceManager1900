import { useState } from "react";
import {
  BookOpen,
  Landmark,
  Medal,
  RadioTower,
  Save,
  Orbit,
} from "lucide-react";
import { useView } from "../../game/client";
import {
  currentRunway,
  ownPapers,
  rivals,
  spriteStates,
} from "../../game/selectors";
import { useI18n } from "../../i18n";
import { useInterface } from "../../components/Interface";
import { Link } from "../../router";
import { DeviceChip, useNames, useKindLabel } from "../../screens/common";
import { PixelCanvas } from "../../components/PixelCanvas";
import { roomStyle } from "../../components/roomStyle";
import { v4DeviceThumb, v4LabScene, v4WorldMapScene } from "./v4/assets";
import {
  atlas,
  apparatus,
  geometry,
  occupants,
  shell,
  type State,
} from "./art";
import type { Board } from "./routes";
import { labName } from "../../game/identity";

export function Instrument({
  model,
  state = "bosta",
  maxScale = 3,
  label,
  inline,
}: {
  model: number;
  state?: State;
  maxScale?: number;
  label?: string;
  inline?: boolean;
}) {
  const { view: v } = useView(),
    { year } = useI18n();
  const { mode } = useInterface();
  if (mode === "graphic") {
    const px = Math.max(48, 48 * maxScale);
    return (
      <span
        className={inline ? "v4-dev-tile v4-dev-tile-inline" : "v4-dev-tile"}
        style={inline ? undefined : { width: px, height: px }}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      >
        <img src={v4DeviceThumb(model)} alt={label ?? ""} />
      </span>
    );
  }
  const style = roomStyle(year(v.t));
  return (
    <PixelCanvas
      width={48}
      height={48}
      maxScale={maxScale}
      label={label}
      inline={inline}
      staticKey={["specimen", model, state, style.era].join("-")}
      staticLayer={(px) =>
        apparatus(style.paint(px), style.era, model, state, 24, 40, 0)
      }
      draw={() => {}}
      deps=""
    />
  );
}
function Instruments({
  models,
  index,
  set,
}: {
  models: number[];
  index: number;
  set: (n: number) => void;
}) {
  const { view: v } = useView();
  const names = useNames();
  const { t, pick } = useI18n();
  const i = models[index] === undefined ? 0 : index,
    model = models[i],
    state = spriteStates(v)[i];
  return (
    <>
      <h2>{t("nav.workshop")}</h2>
      {model !== undefined && (
        <>
          <Instrument model={model} state={state} />
          <div className="g-note">
            <strong>{names.model(model)}</strong>
            <DeviceChip d={i} />
          </div>
          <select
            aria-label={t("device.name")}
            value={i}
            onChange={(e) => set(Number(e.target.value))}
          >
            {models.map((_, k) => (
              <option value={k} key={k}>
                {names.device(k)}
              </option>
            ))}
          </select>
          <div className="g-pages">
            <button disabled={!i} onClick={() => set(i - 1)}>
              ← {t("wizard.back")}
            </button>
            <span>
              {i + 1} / {models.length}
            </span>
            <button
              disabled={i + 1 >= models.length}
              onClick={() => set(i + 1)}
            >
              {pick("Sonraki|Next")} →
            </button>
          </div>
        </>
      )}
      <Link className="g-slip" to="/labs">
        {t("lab.inventory")}
      </Link>
    </>
  );
}
export function Collection({ board }: { board: Board }) {
  const g = useView(),
    v = g.view,
    l = v.lab,
    names = useNames(),
    kind = useKindLabel();
  const { t, pick, year, day, money } = useI18n();
  const [index, set] = useState(0);
  const [focus, choose] = useState(0);
  const { mode } = useInterface();
  if (board === "Atolye")
    return (
      <Instruments
        models={l.devices.map((z) => z.model)}
        index={index}
        set={set}
      />
    );
  if (board === "Finans") {
    const entries = l.ledger.slice(-14).reverse(),
      weeks = currentRunway(v);
    return (
      <>
        <h2>
          <Landmark />
          {t("stat.cash")}
        </h2>
        <strong className="g-amount">{money(l.cash)}</strong>
        <p>
          {t("stat.runway")} ·{" "}
          {weeks === null ? "—" : t("common.approxWeeks", { n: weeks })}
        </p>
        <div className="g-ledger">
          {entries.map(([at, k, value], i) => (
            <div key={i}>
              <small>{day(at)}</small>
              <span>{kind.ledger(k)}</span>
              <b>{money(value)}</b>
            </div>
          ))}
        </div>
      </>
    );
  }
  if (board === "Yayinlar")
    return (
      <>
        <h2>
          <BookOpen />
          {t("nav.publications")}
        </h2>
        <strong className="g-amount">{ownPapers(v).length}</strong>
        {ownPapers(v)
          .slice(-8)
          .reverse()
          .map((p) => (
            <Link className="g-volume" key={p.q} to={"/research/" + p.q}>
              {year(p.t)} · {names.topic(p.q)}
            </Link>
          ))}
        <Link className="g-slip" to="/literature">
          {t("nav.literature")}
        </Link>
      </>
    );
  if (board === "Dunya") {
    const style = roomStyle(year(v.t));
    const known = rivals(v),
      r = known[focus] ?? known[0];
    return (
      <>
        <h2>
          <RadioTower />
          {t("nav.world")}
        </h2>
        {mode === "graphic" ? (
          <img className="ux-map" src={v4WorldMapScene()} alt="" aria-hidden />
        ) : (
          <PixelCanvas
            width={240}
            height={120}
            maxScale={4}
            staticKey={"atlas-" + style.era}
            staticLayer={(px) => atlas(style.paint(px))}
            draw={() => {}}
            deps=""
          />
        )}
        <div className="g-network">
          <strong>{labName(v, l.id)}</strong>
          {known.map((a, i) => (
            <button key={a.id} aria-pressed={a === r} onClick={() => choose(i)}>
              {names.lab(a.id)}
            </button>
          ))}
        </div>
        {r && (
          <div className="g-note">
            <strong>{names.lab(r.id)}</strong>
            <p>
              {t("nav.publications")} · {r.papers.length}
            </p>
            <p>
              {t("stat.cash")} · {pick("Bilinmiyor|Unknown")}
            </p>
            {r.notices.slice(-2).map((n) => (
              <p key={n.id}>
                {names.topic(n.q)} · {n.arrival - n.t}{" "}
                {pick("hafta gecikmeli|weeks delayed")}
              </p>
            ))}
          </div>
        )}
      </>
    );
  }
  if (board === "Kariyer")
    return (
      <>
        <h2>
          <Medal />
          {t("nav.career")}
        </h2>
        <strong className="g-amount">{year(v.t)}</strong>
        <div className="g-note">
          {labName(v, l.id)}
          <p>
            {t("stat.reputation")} · {l.rep}
          </p>
        </div>
        {ownPapers(v)
          .slice(-6)
          .reverse()
          .map((p) => (
            <Link key={p.q} className="g-slip" to={"/research/" + p.q}>
              {day(p.t)} · {names.topic(p.q)}
            </Link>
          ))}
        <Link className="g-volume" to="/honors">
          {t("nav.honors")}
        </Link>
      </>
    );
  if (board === "Ayarlar")
    return (
      <>
        <h2>
          <Save />
          {t("nav.saves")}
        </h2>
        <div className="g-slots">
          {g.slots.map((slot, i) => (
            <Link key={i} to="/system">
              <Save />
              <strong>{i + 1}</strong>
              {slot ? slot.name : pick("Boş|Empty")}
            </Link>
          ))}
        </div>
        <Link className="g-slip" to="/system/manual">
          {t("nav.manual")}
        </Link>
      </>
    );
  if (board === "Gelecek") {
    const style = roomStyle(2027),
      room = geometry(6);
    return (
      <>
        <h2>
          <Orbit />
          2027–2100
        </h2>
        {mode === "graphic" ? (
          <img className="ux-scene" src={v4LabScene(2041)} alt="" aria-hidden />
        ) : (
        <PixelCanvas
          width={room.w}
          height={room.h}
          staticKey="future-room"
          staticLayer={(px) => shell(style.paint(px), room, 2027)}
          draw={(px) => occupants(px, l, room, 2027, spriteStates(v), 0)}
          deps={JSON.stringify([l.devices, l.staff])}
        />
        )}
        <Link className="g-slip" to="/start">
          {t("nav.start")}
        </Link>
      </>
    );
  }
  return null;
}
