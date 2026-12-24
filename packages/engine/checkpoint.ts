import type { World } from "../contracts";
import { serialize, step } from "./index";

/**
 * Names the rules a stored world was played under: a digest of the rule code and
 * the game data, without comments and texts. tests/rulesId.test.ts works it out
 * and fails with the new value when it changes.
 */
export const RULES_ID = "a3041b50601fdc51";
/**
 * Earlier names of the very same rules, kept when code was only rewritten or made
 * faster. Empty this list whenever a rule or its data changes: worlds stored under
 * other rules must be replayed. The entry is v1.68.0 and v1.69.0, which named their rules after
 * the bytes of the source files.
 */
const SAME_RULES: readonly string[] = ["f551f5ef529649d4"];
export const isCurrentRules = (id: unknown): boolean => id === RULES_ID || SAME_RULES.includes(id as string);

/**
 * Continues a career from a stored world instead of replaying all of it.
 * `world` must come from the same rules (see isCurrentRules); it is changed in place.
 * Returns undefined unless the result is exactly the career in `save`; the
 * caller then replays the save from its first command.
 */
export function resume(world: World, save: string): World | undefined {
  if (!world.campaign) return undefined;
  const { seed, commands } = JSON.parse(save) as { seed?: unknown; commands?: World["log"] };
  const known = world.log.length;
  if (seed !== world.seed || !Array.isArray(commands) || commands.length < known) return undefined;
  if (JSON.stringify(commands.slice(0, known)) !== JSON.stringify(world.log)) return undefined;
  try {
    for (const [lab, command] of commands.slice(known)) step(world, command, lab);
  } catch {
    return undefined; // A command the rules reject: restore() knows how to skip it.
  }
  return serialize(world) === save ? world : undefined;
}
