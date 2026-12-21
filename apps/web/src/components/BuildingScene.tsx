import {useInterface} from "./Interface";
import {Facade} from "../ui/grafik/Facade";
import { PixelCanvas } from "./PixelCanvas";
import { BUILDING, WINGS, drawBuilding, drawGrounds, type WingState } from "./pixel";

/**
 * Pixel-art view of the institute: the main laboratory plus up to two wings.
 * `level` is the number of finished wings; `building` marks the next one as
 * under construction. Numbered pins match the text below the scene.
 */
export function BuildingScene({
  level,
  building,
  label,
  year,
}: {
  level: number;
  building: boolean;
  label: string;
  year?: number;
}) {
  const {mode}=useInterface();
  if(mode==="graphic")return <Facade level={level} building={building} label={label} year={year}/>;
  const states: WingState[] = WINGS.map((_, i) =>
    i === 0 || i <= level ? "built" : i === level + 1 && building ? "building" : "empty",
  );
  const overlay = (scale: number) => {
    const u = 1 / scale;
    return (
      <svg className="pixel-overlay" viewBox={`0 0 ${BUILDING.w} ${BUILDING.h}`} aria-hidden>
        {WINGS.map((w, i) => (
          <g key={i}>
            {states[i] === "empty" && (
              <rect
                x={w.x}
                y={BUILDING.ground - w.h}
                width={w.w}
                height={w.h}
                fill="none"
                stroke="#9aa6b4"
                strokeDasharray={`${4 * u} ${4 * u}`}
                strokeWidth={u}
              />
            )}
            <g transform={`translate(${w.x + 10} ${BUILDING.ground - 8})`}>
              <circle
                r={11 * u}
                fill={states[i] === "built" ? "#f4efe4" : "#e2b866"}
                stroke="#141b24"
                strokeWidth={1.5 * u}
              />
              <text y={4.5 * u} fontSize={12 * u} fontWeight="600" textAnchor="middle" fill="#141b24">
                {i + 1}
              </text>
            </g>
          </g>
        ))}
      </svg>
    );
  };
  return (
    <div className="scene">
      <PixelCanvas
        width={BUILDING.w}
        height={BUILDING.h}
        staticKey="grounds"
        staticLayer={drawGrounds}
        draw={(px) => drawBuilding(px, states, level >= 3)}
        deps={states.join() + ":" + (level >= 3 ? 1 : 0)}
        label={label}
        overlay={overlay}
      />
    </div>
  );
}
