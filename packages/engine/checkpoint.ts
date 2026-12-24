import type { World } from "../contracts";
import { serialize, step } from "./index";

/**
 * Continues a career from a stored world instead of replaying all of it.
 * `world` must come from the same rules (see __RULES__); it is changed in place.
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
