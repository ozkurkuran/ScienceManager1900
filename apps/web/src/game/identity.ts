import { demo } from "../../../../packages/content";
import { archive, scientistName, type View } from "../../../../packages/engine";

/** Founder of the player's institute (first generation). */
const FOUNDER = 0;

/** Institute name, using the name the player chose for their own lab. */
export const labName = (v: Pick<View, "identity" | "lab">, a: number) =>
  a === v.lab.id && v.identity ? v.identity.lab : archive[v.lab.history?.rivals[a]??-1]?.label ?? demo.labs[a];

/** Scientist name, using the name the player chose for their founder. */
export const personName = (v: Pick<View, "identity">, id: number) =>
  id === FOUNDER && v.identity ? v.identity.founder : scientistName(id);
