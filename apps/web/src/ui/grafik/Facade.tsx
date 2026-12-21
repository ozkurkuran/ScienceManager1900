import { campusStages, MAX_INSTITUTE_LEVEL } from "../../../../../packages/engine";
import { useI18n } from "../../i18n";
import { v4EraForYear, v4GrowthFacade } from "./v4/assets";
import { LiveDiorama } from "./v4/LiveDiorama";

/**
 * Grafik v4 3D facade view. Reads institute level from game state:
 * level 0 -> 1 (Kiralık oda), 1 -> 2 (Laboratuvar katı), 2 -> 3 (Bina ve kanatlar), 3 -> 4 (Enstitü).
 * Construction progress uses discrete indicators, never percentages.
 */
export function Facade({
  level,
  building,
  label,
  year = 1900,
}: {
  level: number;
  building: boolean;
  label: string;
  year?: number;
}) {
  const { pick } = useI18n();
  const idx = Math.max(0, Math.min(MAX_INSTITUTE_LEVEL, level));
  const stage = (idx + 1) as 1 | 2 | 3 | 4;
  const stageName = pick(campusStages[idx].name);

  return (
    <figure className="g-facade-v4">
      <LiveDiorama
        set="facade"
        era={v4EraForYear(year)}
        level={stage}
        fallbackSrc={v4GrowthFacade(stage)}
        alt={label}
      />
      <figcaption>
        <span>
          <strong>{stageName}</strong> · {pick(`Aşama ${stage} / 4|Stage ${stage} / 4`)}
        </span>
        {building && (
          <span className="v4-lab-badge">
            {pick("İnşaat sürüyor|Construction in progress")}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
