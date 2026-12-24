import { demo } from "../../../../packages/content";
import { archive, scientistName, type View } from "../../../../packages/engine";

/** Founder of the player's institute (first generation). */
const FOUNDER = 0;

/** Period notes such as "(Klein–Hilbert dönemi)" describe the real past, not the invented years. */
const PERIOD_NOTE = / \([^)]*(dönemi|era|period)\)$/;

/** Institute name, using the name the player chose for their own lab. */
export const labName = (v: Pick<View, "identity" | "lab"> & Partial<Pick<View, "future">>, a: number) => {
  if (a === v.lab.id && v.identity) return v.identity.lab;
  const name = archive[v.lab.history?.rivals[a] ?? -1]?.label ?? demo.labs[a];
  return v.future ? name.replace(PERIOD_NOTE, "") : name;
};

/** Scientist name, using the name the player chose for their founder. */
export const personName = (v: Pick<View, "identity">, id: number) =>
  id === FOUNDER && v.identity ? v.identity.founder : scientistName(id);
