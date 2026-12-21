import { useEffect, useRef, useState } from "react";
import { SlotArchive } from "./ArchiveFace";
import {
  fatigue,
  floorCommand,
  floorRate,
  isTired,
  jobFor,
  member,
  motivation,
} from "../../../../../packages/engine";
import { useView } from "../../game/client";
import { setupCost } from "../../game/selectors";
import { useNames } from "../../screens/common";
import { useI18n } from "../../i18n";
import { useMedia } from "../../settings";
import { feet, useWalkers, type Pose } from "./walkers";
import type { geometry } from "./art";

export type Selection = { id: number | null; set: (id: number | null) => void };
export function useCrew(
  control: Selection | undefined,
  inspect: (d: number) => void,
  enabled: boolean,
) {
  const g = useView(),
    v = g.view,
    l = v.lab,
    names = useNames();
  const { pick, t, money, preferences } = useI18n();
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const poses = useWalkers(
    l,
    reduced || ("reduceMotion" in preferences && !!preferences.reduceMotion),
    v.t,
  );
  const [local, setLocal] = useState<number | null>(null);
  const { id, set } = control ?? { id: local, set: setLocal };
  const selected = id !== null && l.staff.includes(id) ? id : null;
  const [hover, peek] = useState<number | null>(null);
  const [desk, place] = useState(false);
  const [device, show] = useState<number | null>(null);
  const [notice, tell] = useState("");
  const offers = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (device !== null) offers.current?.scrollIntoView({ block: "nearest" });
  }, [device]);
  const select = (i: number | null) => {
    set(i);
    place(false);
    show(null);
    tell("");
    peek(null);
  };
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (selected !== null && e.key === "Escape") select(null);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [set, selected]);
  const job = selected === null ? undefined : jobFor(l, selected);
  const person = selected === null ? undefined : member(l.institute, selected);
  const assign = (q: number) =>
    g.acts.find((a) => a.type === "assign" && a.q === q && a.i === selected);
  const remove = g.acts.find(
    (a) => a.type === "remove" && a.q === job?.q && a.i === selected,
  );
  const order = (x: number, y: number) => ({
    type: desk ? "desk" : "walk",
    x,
    y,
    i: selected!,
  });
  const valid = (x: number, y: number) =>
    enabled && selected !== null && floorCommand(l, order(x, y));
  const sendTo = (x: number, y: number) => {
    if (!valid(x, y)) {
      tell(pick("Bu kareye geçilemiyor.|This tile is unavailable."));
      return;
    }
    g.send(order(x, y));
    place(false);
    show(null);
    tell("");
  };
  const project = (d: number) =>
    l.projects.find((p) => p.status === "active" && p.d === d);
  const choose = (d: number) => {
    if (selected === null || l.devices[d].broken) {
      select(null);
      inspect(d);
      return;
    }
    if (!enabled) return;
    if (l.paidWork?.slot === selected) {
      tell(pick("Bu araştırmacı ücretli işte.|This researcher is on a paid assignment."));
      return;
    }
    const p = project(d),
      cmd = p && assign(p.q);
    place(false);
    show(null);
    tell("");
    if (cmd) {
      g.send(cmd);
      return;
    }
    if (p || job) {
      tell(
        p === job
          ? pick("Zaten bu ekipte.|Already on this team.")
          : job
            ? pick(
                "Önce mevcut görevden ayrılmalı.|Leave the current team first.",
              )
            : pick("Ekip dolu.|The team is full."),
      );
      return;
    }
    show(d);
  };
  const status = (i: number) => {
    if (l.paidWork?.slot === i)
      return pick("Ücretli iş|Paid work") + " · " + pick(l.paidWork.title);
    const p = jobFor(l, i),
      pose = poses.find((a) => a.id === i);
    const action = pose?.activity;
    const state =
      action === "walk"
        ? pick("Yürüyor|Walking")
        : action === "blocked"
          ? pick("Yol kapalı|Path blocked")
          : action === "rest"
            ? pick("Dinleniyor|Resting")
            : p && l.devices[p.d]?.broken
              ? t("device.broken")
              : p
                ? pick("Çalışıyor|Working")
                : action === "visit"
                  ? pick("Cihazı inceliyor|Inspecting")
                  : t("staff.free");
    return [state, p && names.topic(p.q), p && p.d >= 0 && names.device(p.d)]
      .filter(Boolean)
      .join(" · ");
  };
  const comment = (p: Pose) => {
    const z = l.devices[p.device ?? -1],
      s = member(l.institute, p.id);
    if (p.activity === "rest")
      return pick("Biraz mola iyi geldi.|I needed a break.");
    if (p.activity === "blocked")
      return pick("Yolum kapalı!|My path is blocked!");
    if (z?.broken) return pick("Onarım gerekiyor.|This needs repair.");
    if (p.peer !== undefined && Math.floor(p.step / 64) % 2 === 0)
      return pick("Notları karşılaştıralım mı?|Shall we compare notes?");
    if (isTired(s)) return pick("Biraz dinlenmeliyim.|I should rest.");
    if (z && p.activity === "visit")
      return (z.condition ?? 100) < 70
        ? pick("Kalibrasyon zamanı.|Time to calibrate.")
        : pick("Bu cihaz hazır.|Ready for a run.");
    if (p.activity === "work")
      return pick("Verileri kaydediyorum.|Recording the data.");
    return "";
  };
  const overlay = (room: ReturnType<typeof geometry>, scale: number) => {
    const tick = poses[0]?.step ?? 0;
    const first = poses[Math.floor(tick / 64) % poses.length];
    const reply =
      first?.peer !== undefined &&
      tick % 64 >= 38 &&
      Math.floor(tick / 64) % 2 === 0;
    const speaker = reply ? poses.find((p) => p.id === first.peer) : first;
    const focus = poses.find((p) => p.id === (hover ?? selected));
    const bubble =
      focus ??
      (selected === null &&
      tick % 64 >= 15 &&
      tick % 64 < (reply ? 60 : 38) &&
      speaker?.activity !== "walk"
        ? speaker
        : undefined);
    const words =
      bubble &&
      (focus
        ? (focus.id === selected && notice) || status(focus.id)
        : reply
          ? pick("Defterimi getiriyorum!|I’ll bring my notes!")
          : comment(bubble));
    return (
      <>
        {poses.map((p) => {
          const [x, y] = feet(p, room.tileCenter),
            on = p.id === selected;
          return (
            <g
              key={p.id}
              className="lab-person"
              role="button"
              aria-label={names.person(p.id) + " · " + status(p.id)}
              aria-pressed={on}
              tabIndex={0}
              transform={`translate(${x} ${y})`}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") peek(p.id);
              }}
              onPointerLeave={() => peek(null)}
              onFocus={() => peek(p.id)}
              onBlur={() => peek(null)}
              onClick={() => select(on ? null : p.id)}
              onKeyDown={(e) => {
                if (["Enter", " "].includes(e.key)) {
                  e.preventDefault();
                  e.stopPropagation();
                  select(on ? null : p.id);
                }
              }}
            >
              <ellipse
                rx={8}
                ry={3}
                fill="none"
                stroke={on ? "#ffcd64" : "transparent"}
                strokeWidth={2 / scale}
              />
              <rect
                className="lab-person-hit"
                x={-Math.max(6, 19 / scale)}
                y={-21}
                width={Math.max(12, 38 / scale)}
                height={21}
                rx={2}
                fill="transparent"
              />
            </g>
          );
        })}
        {bubble &&
          words &&
          (() => {
            const [x, y] = feet(bubble, room.tileCenter),
              width = Math.min(room.w * scale - 8, focus ? 260 : 186);
            return (
              <foreignObject
                pointerEvents="none"
                transform={`scale(${1 / scale})`}
                x={Math.max(
                  4,
                  Math.min(room.w * scale - width - 4, x * scale - width / 2),
                )}
                y={Math.max(0, (y - 22) * scale - (focus ? 106 : 59))}
                width={width}
                height={focus ? 108 : 64}
              >
                <div
                  className="lab-speech"
                  role={focus ? "tooltip" : undefined}
                >
                  {focus && (
                    <strong>
                      {names.person(focus.id)} ·{" "}
                      {member(l.institute, focus.id).skill}/20
                      <br />
                    </strong>
                  )}
                  {words}
                </div>
              </foreignObject>
            );
          })()}
      </>
    );
  };
  const options = g.acts.filter((a) => a.type === "open" && a.d === device);
  const panel = (
    <div className="lab-roster">
      <div className="row">
        {l.staff.map((i) => (
          <button
            key={i}
            className="btn"
            aria-pressed={i === selected}
            onClick={() => select(i === selected ? null : i)}
          >
            <SlotArchive slot={i} />
            {names.person(i)}
          </button>
        ))}
      </div>
      {person && selected !== null && (
        <section className="lab-person-card">
          <div className="row">
            <strong><SlotArchive slot={selected} />{names.person(selected)}</strong>
            <button className="btn" onClick={() => select(null)}>
              {pick("Kapat|Close")} ×
            </button>
          </div>
          <div>
            {t(selected ? "staff.researcher" : "staff.founder")} ·{" "}
            {status(selected)}
          </div>
          <div>
            {t("staff.skill")} {person.skill}/20{" "}
            {v.operations === 1 && (
              <>
                {" "}
                · {pick("Motivasyon|Motivation")} {motivation(person)}/100 ·{" "}
                {pick("Yorgunluk|Fatigue")} {fatigue(person)}/100
              </>
            )}
          </div>
          {job && (
            <div>
              {pick("Ekip verimine yerleşim etkisi|Team layout effect")}{" "}
              {floorRate(l, job) > 1
                ? pick("Olumlu|Positive")
                : floorRate(l, job) < 1
                  ? pick("Olumsuz|Negative")
                  : pick("Etkisiz|Neutral")}{" "}
              · {job.team.map((i) => names.person(i)).join(", ")}
            </div>
          )}
          {person.desk && (
            <div>
              {pick("Masam|My desk")} ({person.desk.x + 1}, {person.desk.y + 1})
            </div>
          )}
          <p>
            {desk
              ? pick("Masa için bir kare seçin.|Choose a desk tile.")
              : pick(
                  "Bir haftalık konum için kareye, görev için cihaza veya projeye dokunun.|Tap a tile for this week or an instrument or project for work.",
                )}
          </p>
          <div className="row">
            <button
              className="btn"
              disabled={!enabled}
              aria-pressed={desk}
              onClick={() => {
                place(!desk);
                show(null);
                tell("");
              }}
            >
              {desk ? pick("Vazgeç|Cancel") : pick("Masa yerleştir|Place desk")}
            </button>
            {remove && (
              <button
                className="btn"
                disabled={!enabled}
                onClick={() => g.send(remove)}
              >
                {pick("Ekipten ayrıl|Leave team")}
              </button>
            )}
            {!job &&
              l.projects.map((p) => {
                const a = assign(p.q);
                return (
                  a && (
                    <button
                      key={p.q}
                      disabled={!enabled}
                      className="btn"
                      onClick={() => g.send(a)}
                    >
                      {pick("Katıl|Join")} · {names.topic(p.q)}
                    </button>
                  )
                );
              })}
            {!job && g.acts.some((a) => a.type === "open" && a.d === -1) && (
              <button className="btn" onClick={() => show(-1)}>
                {t("device.none")}
              </button>
            )}
          </div>
          <details>
            <summary>{pick("Yerleşim ve dinlenme|Layout and rest")}</summary>
            {pick(
              "Cihaza en yakın kare en verimlisidir. Yol uzadıkça ekip yavaşlar. Cihazsız projelerde masada çalışmak verimi artırır. Bitişik masalardaki ekip arkadaşları haftada 1 motivasyon kazanır. Yorgun ve boşta olanlar masada haftada 12 yorgunluk atar ve 1 motivasyon kazanır.|An adjacent tile works best. Longer paths slow the team down. Desks help with work without an instrument. Teammates at adjacent desks gain 1 motivation weekly. Tired idle staff at a desk recover 12 fatigue and gain 1 motivation per week.",
            )}
          </details>
          {notice && <div role="status">{notice}</div>}
          {device !== null && (device === -1 || l.devices[device]) && !job && (
            <div ref={offers} className="lab-offers">
              <strong>
                {names.device(device)} · {names.person(selected)}
              </strong>
              {!options.length && (
                <p>
                  {pick("Başlatılabilecek proje yok.|No available project.")}
                </p>
              )}
              {options.map((a) => (
                <button
                  className="btn"
                  key={a.q + "-" + a.m}
                  disabled={!enabled}
                  onClick={() => {
                    g.send({ ...a, i: selected });
                    show(null);
                  }}
                >
                  {pick("Başlat|Start")} · {names.topic(a.q!)} ·{" "}
                  {names.method(a.q!, a.m!)} · {money(setupCost(v, a.q!))}
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
  return {
    poses,
    desks: l.staff.map((i) => member(l.institute, i).desk),
    selected,
    choose,
    sendTo,
    valid,
    overlay,
    panel,
    highlight: job?.d,
    eligible: (d: number) =>
      selected !== null &&
      !l.devices[d].broken &&
      (!!assign(project(d)?.q ?? -1) ||
        (!job && g.acts.some((a) => a.type === "open" && a.d === d))),
  };
}
