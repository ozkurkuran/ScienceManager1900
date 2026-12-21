/**
 * Writes docs/DEVICE-ART.md: every catalogue instrument with a tick when it
 * has its own sprite silhouette. Run: npx tsx tools/device-art-checklist.ts
 */
import { writeFileSync } from "node:fs";
import { catalog } from "../packages/content/index";
import { specifications } from "../packages/content/equipment";
import { instruments, deviceName } from "../packages/content/instruments";
import { hasDeviceShape } from "../apps/web/src/components/pixel";

const ids = [...new Set<number>([
  ...Object.keys(catalog.names).map(Number),
  ...specifications.keys(),
  ...Object.keys(instruments).map(Number),
])].sort((a, b) => a - b);
const yearOf = (m: number) => (m >= 100000 ? String(Math.floor(m / 100)) : "–");
const rows = ids.map((m) => {
  const done = hasDeviceShape(m);
  return `- [${done ? "x" : " "}] ${m} · ${yearOf(m)} · ${deviceName(m).split("|")[0]}`;
});
const done = ids.filter(hasDeviceShape).length;
writeFileSync(
  "docs/DEVICE-ART.md",
  `# Cihaz çizimleri

Her cihaz modelinin kendi silüeti olup olmadığı. Liste \`npx tsx tools/device-art-checklist.ts\` ile üretilir;
işaret, \`hasDeviceShape\` sonucudur. Durum: **${done} / ${ids.length}** çizili.

${rows.join("\n")}
`,
);
console.log(`${done}/${ids.length}`);
