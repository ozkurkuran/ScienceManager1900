import { futureStart } from "../../../../../packages/content";
import { canGoOn, deviceYear, isFuturePerson, type View } from "../../../../../packages/engine";

/** The choice belongs to a living solo career that has reached the end of 2026. */
export const offersFuture = (v: View, room?: string | null): boolean => !room && canGoOn(v);

/** Topics and people after 2026 are made up for the game. */
export const isInvented = (q?: number, person?: number): boolean =>
  (q !== undefined && q >= futureStart) || (person !== undefined && isFuturePerson(person));

/** Instruments first sold after 2026 are invented too. */
export const isInventedDevice = (model: number): boolean => deviceYear(model) > 2026;

/** From 2027 on every candidate is invented, so the archive must not call them historical. */
export const isInventedPool = (pool: readonly { id: number }[]): boolean => pool.some((p) => isFuturePerson(p.id));
export const INVENTED_PEOPLE = {
  title: "Dönemin araştırmacıları|Researchers of the period",
  tab: "Araştırmacılar|Researchers",
  about: "2027 ve sonrasının araştırmacılarını biz uydurduk. Hiçbiri gerçek bir kişi değildir.|We invented the researchers of 2027 and later. None of them is a real person.",
  vacancy: "Başvurulardan ya da dönemin araştırmacılarından birini işe al.|Hire from the applications or the researchers of the period.",
  hiring:
    "Bu kişiler en düşük maaşlı boş kadroya atanır. Dönemleri bitince aynı maaşla görevi normal kadro devralır. Her birini bir kez işe alabilirsin.|They take the lowest-paid open post. When their period ends, a regular researcher takes over at the same pay. Each can be hired once.",
} as const;

/** Title of the last screen when the career crossed into the invented years. */
export const CENTURY_TITLE = "İki yüz yıllık bir kurum|An institute of two hundred years";
