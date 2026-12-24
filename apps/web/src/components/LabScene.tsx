import { useCrew, type Selection } from "../ui/grafik/crew";
import { useEffect, useState } from "react";
import { useMedia } from "../settings";
import { apparatus, geometry, occupants, shell, type State } from "../ui/grafik/art";
import { roomStyle } from "./roomStyle";
import type { KeyboardEvent } from "react";
import type { Lab } from "../../../../packages/contracts";
import { useI18n } from "../i18n";
import { PixelCanvas } from "./PixelCanvas";
import { LabPlan3D } from "../ui/grafik/v4/LabPlan3D";
import { v4EraForYear } from "../ui/grafik/v4/assets";
import { feet } from "../ui/grafik/walkers";
import { drawDevices, drawRoom, labGeometry } from "./pixel";
import { roomLook } from "./roomLook";
import { furnishFlat, lookPaint } from "./roomPeriod";
import { useRoom } from "../features/chapters/room";
import {
  emission,
  effectsAt,
  grid as gridOf,
  member,
} from "../../../../packages/engine";

/** Wall heights of the two flat rooms, in art pixels. */
const SHELL_WALL = 64;
const ROOM_WALL = 42;
const HW = 16;
const HH = 8;
const PIN_RADIUS = 11; // CSS px
const HIT_RADIUS = 22; // CSS px → 44 px target

const tilePath = (inset = 0) => {
  const w = HW - inset * 2,
    h = HH - inset;
  return `M${-w} 0L0 ${-h} ${w} 0 0 ${h}Z`;
};

const deviceHitPaths = new Map<number, string>();
function deviceHitPath(model: number) {
  let path = deviceHitPaths.get(model);
  if (path === undefined) {
    const rectangles: string[] = [];
    apparatus((x, y, w, h) => {
      rectangles.push(`M${x} ${y}h${w}v${h}h${-w}Z`);
    }, 1900, model, "bosta", 0, 0, 0);
    path = rectangles.join("");
    deviceHitPaths.set(model, path);
  }
  return path;
}

/**
 * Lab plan drawn from game data: 3D in Grafik mode (pixel art where WebGL is missing
 * and in Metin mode). The SVG overlay
 * carries pins, zones, targets and keyboard access. Desktop and mobile both
 * use "select device → select empty cell", so no precise dragging is needed.
 */
type Props = {
  selection?: Selection;
  lab: Lab;
  selected: number | null;
  onSelect: (d: number) => void;
  onMove: (x: number, y: number) => void;
  label: (d: number) => string;
  canMove: boolean;
  graphic?: { year: number; states: State[] };
  compact?: boolean;
};
export function LabScene(props: Props) {
  return props.graphic ? <Interactive {...props} /> : <Scene {...props} />;
}
function Interactive(props: Props) {
  const crew = useCrew(props.selection, props.onSelect, props.canMove);
  return (
    <Scene
      {...props}
      selected={crew.selected === null ? props.selected : null}
      crew={crew}
      onSelect={crew.choose}
    />
  );
}
function Scene({
  crew,
  lab,
  selected,
  onSelect,
  onMove,
  label,
  canMove,
  graphic,
  compact = false,
}: Props & { crew?: ReturnType<typeof useCrew> }) {
  const { t } = useI18n();
  const GRID = gridOf(lab);
  const LAB = graphic ? geometry(GRID) : labGeometry(GRID);
  const room = useRoom(graphic?.year);
  const look = roomLook(room.year);
  const style = roomStyle(room.year);
  const small = useMedia("(max-width: 760px)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const { preferences } = useI18n();
  const [tick, setTick] = useState(0);
  const [flat, setFlat] = useState(false);
  const solid = !!graphic && !flat;
  const animate =
    !solid &&
    !!graphic?.states.some((s) => s === "calisiyor" || s === "ariza") &&
    !reduced &&
    !("reduceMotion" in preferences && preferences.reduceMotion);
  useEffect(() => {
    if (!animate) return;
    const timer = setInterval(() => setTick((i) => (i + 1) % 12), 200);
    return () => clearInterval(timer);
  }, [animate]);
  const frame = animate ? tick : 0;
  const sources = new Set(
    lab.devices.flatMap((z) => {
      const kind = emission(z.model);
      return kind && !z.broken ? [kind] : [];
    }),
  );
  const cells = Array.from({ length: GRID * GRID }, (_, i) => [
    i % GRID,
    Math.floor(i / GRID),
  ]).sort(([a, b], [c, d]) => a + b - c - d || a - c);
  const activate = (x: number, y: number, d: number) => {
    if (d >= 0) onSelect(d);
    else if (crew && crew.selected !== null) crew.sendTo(x, y);
    else if (selected !== null && canMove) onMove(x, y);
  };
  const key = (e: KeyboardEvent, x: number, y: number, d: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      activate(x, y, d);
    }
  };
  const devices = lab.devices.map(({ model, x, y, broken }) => ({
    model,
    x,
    y,
    broken,
  }));
  const overlay = (scale: number) => {
    const u = 1 / scale; // one CSS pixel in art units
    return (
      <svg
        className="pixel-overlay"
        viewBox={`0 0 ${LAB.w} ${LAB.h}`}
        role="group"
        aria-label={t("lab.sceneLabel")}
      >
        {cells.map(([x, y]) => {
          const d = lab.devices.findIndex((z) => z.x === x && z.y === y);
          const z = lab.devices[d];
          const [cx, cy] = LAB.tileCenter(x, y);
          const on = (d === selected || d === crew?.highlight) && d >= 0;
          const zone = [...effectsAt(lab, x, y)];
          const description = zone
            .map((kind) => t(`effect.${kind}`))
            .join(", ");
          const empty = d < 0;
          const target =
            empty && canMove && (selected !== null || crew?.valid(x, y));
          return (
            <g
              key={x + GRID * y}
              transform={`translate(${cx} ${cy})`}
              role="button"
              tabIndex={empty && !target ? -1 : 0}
              aria-label={
                (z
                  ? label(d) + (z.broken ? " · " + t("device.broken") : "")
                  : t("lab.emptyCell", { x: x + 1, y: y + 1 })) +
                (description ? " · " + description : "")
              }
              aria-pressed={z ? on : undefined}
              className={"cell" + (target ? " cell-target" : "")}
              onClick={() => activate(x, y, d)}
              onKeyDown={(e) => key(e, x, y, d)}
            >
              <path className="cell-floor" d={tilePath()} fill="transparent" />
              {graphic && z && (solid ? (
                // The 3D model has no SVG outline: an invisible box keeps the instrument tappable.
                <rect x={-11} y={-26} width={22} height={26} fill="transparent" />
              ) : (
                <path className="cell-device" d={deviceHitPath(z.model)} fill="transparent" />
              ))}
              {description && <title>{description}</title>}
              {description && (
                <path
                  className="zone"
                  d={tilePath(1.5)}
                  fill="rgba(226,184,102,.14)"
                  stroke="#e2b866"
                  strokeDasharray={`${5 * u} ${4 * u}`}
                  strokeWidth={1.5 * u}
                />
              )}
              {target && (
                <g className="plus" pointerEvents="none">
                  <path
                    d={tilePath(2.5)}
                    fill="none"
                    stroke="#9aa6b4"
                    strokeDasharray={`${4 * u} ${4 * u}`}
                    strokeWidth={u}
                  />
                  <text
                    y={5 * u}
                    textAnchor="middle"
                    fontSize={16 * u}
                    fill="#d6dce4"
                  >
                    +
                  </text>
                </g>
              )}
              {z && crew?.eligible(d) && (
                <path
                  d={tilePath()}
                  stroke="#83dab6"
                  fill="#83dab62a"
                  strokeWidth={2 * u}
                />
              )}
              {on && (
                <path
                  d={tilePath()}
                  fill="#e2b86638"
                  stroke="#e2b866"
                  strokeWidth={2.5 * u}
                  pointerEvents="none"
                />
              )}
              {z && (
                <g className="pin" transform={`translate(0 ${HH * 0.6})`}>
                  <circle r={HIT_RADIUS * u} fill="transparent" />
                  <circle
                    r={PIN_RADIUS * u}
                    fill={z.broken ? "#b4532a" : on ? "#e2b866" : "#f4efe4"}
                    stroke={z.broken ? "#f6e1dc" : "#141b24"}
                    strokeWidth={1.5 * u}
                  />
                  <text
                    y={4.5 * u}
                    fontSize={12 * u}
                    fontWeight="600"
                    textAnchor="middle"
                    fill={z.broken ? "#fff" : "#141b24"}
                  >
                    {d + 1}
                  </text>
                </g>
              )}
            </g>
          );
        })}
        {crew?.overlay(LAB, scale)}
      </svg>
    );
  };
  return (
    <div className={"scene" + (compact ? " scene-compact" : "")}>
      {solid ? (
        <LabPlan3D
          model={{
            n: GRID,
            era: v4EraForYear(room.year),
            look: room.year < 2030 ? look : undefined,
            trophies: room.trophies,
            devices: lab.devices.map((z, i) => ({
              model: z.model,
              x: z.x,
              y: z.y,
              state: z.broken ? "ariza" : graphic.states[i],
            })),
            people: (crew?.poses ?? []).map((p) => ({
              id: p.id,
              x: p.x,
              y: p.y,
              dx: feet(p, () => [0, 0])[0],
            })),
            desks: lab.staff.flatMap((id) => {
              const desk = member(lab.institute, id).desk;
              return desk ? [{ x: desk.x, y: desk.y }] : [];
            }),
          }}
          width={LAB.w}
          height={LAB.h}
          maxScale={6}
          overlay={overlay}
          onFail={() => setFlat(true)}
        />
      ) : (
      <PixelCanvas
        width={LAB.w}
        height={LAB.h}
        staticKey={
          (graphic ? "studio-" : "lab-room-") + style.era + "-" + look.year + "-" + GRID + "-" + room.trophies.join()
        }
        staticLayer={(px) => {
          if (graphic) shell(style.paint(px), LAB, style.era);
          else drawRoom(lookPaint(px, look), LAB);
          furnishFlat(px, LAB, look, room.trophies, graphic ? SHELL_WALL : ROOM_WALL);
        }}
        draw={(px) =>
          graphic
            ? occupants(
                px,
                lab,
                LAB,
                graphic.year,
                graphic.states,
                frame,
                crew?.poses,
              )
            : drawDevices(px, devices, LAB)
        }
        deps={JSON.stringify([
          devices,
          graphic,
          lab.staff,
          frame,
          crew?.poses,
          crew?.desks,
        ])}
        overlay={overlay}
        maxScale={graphic ? (small ? 2 : GRID === 6 ? 3 : 4) : compact ? 3 : 5}
      />
      )}
      {crew?.panel}
      {!compact && (
        <>
          <ol className="legend" aria-label={t("lab.legend")}>
            {lab.devices.map((z, d) => (
              <li key={d}>
                <button
                  type="button"
                  aria-pressed={d === selected}
                  className={z.broken ? "tone-danger" : ""}
                  onClick={() => onSelect(d)}
                >
                  {label(d)}
                  {z.broken && " · " + t("device.broken")}
                </button>
              </li>
            ))}
          </ol>
          <ul className="legend-keys">
            {sources.size > 0 && (
              <li>
                <span className="key key-zone" aria-hidden /> {t("lab.zoneKey")}{" "}
                · {[...sources].map((kind) => t(`effect.${kind}`)).join(", ")}
              </li>
            )}
            <li>
              <span className="key key-broken" aria-hidden />{" "}
              {t("lab.brokenKey")}
            </li>
            <li>
              <span className="key key-empty" aria-hidden />{" "}
              {t("lab.emptyKey", { n: GRID * GRID - lab.devices.length })}
            </li>
          </ul>
        </>
      )}
    </div>
  );
}
