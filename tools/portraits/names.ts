/** Writes extra-names.json (every historical profile name) for build.py. npx tsx tools/portraits/names.ts */
import { writeFileSync } from "node:fs";
import { historicalProfiles } from "../../packages/engine";
writeFileSync("tools/portraits/extra-names.json", JSON.stringify([...new Set(historicalProfiles.map((p) => p.name))].sort()));
