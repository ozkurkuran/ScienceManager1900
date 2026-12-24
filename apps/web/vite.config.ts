import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

/** Changes whenever the rules or their data change, so stored worlds are never reused across them. */
function rulesFingerprint(): string {
  const root = fileURLToPath(new URL("../../packages/", import.meta.url));
  const hash = createHash("sha256");
  const files = readdirSync(root, { recursive: true, encoding: "utf8" })
    .map((name) => name.replaceAll("\\", "/"))
    .filter((name) => /\.(ts|json)$/.test(name))
    .sort();
  for (const name of files) hash.update(name).update(readFileSync(root + name));
  return hash.digest("hex").slice(0, 16);
}

/** "/" on a domain of its own; "/ScienceManager1900/" on GitHub Pages. */
const base = (process.env.SITE_BASE ?? "").replace(/\/*$/, "") + "/";

export default defineConfig({
  base,
  define: { __RULES__: JSON.stringify(rulesFingerprint()) },
  server: { proxy: { "/room/": "http://127.0.0.1:8787" } },
});
