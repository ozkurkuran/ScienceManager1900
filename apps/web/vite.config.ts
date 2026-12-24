import { defineConfig } from "vite";

/** "/" on a domain of its own; "/ScienceManager1900/" on GitHub Pages. */
const base = (process.env.SITE_BASE ?? "").replace(/\/*$/, "") + "/";

export default defineConfig({
  base,
  server: { proxy: { "/room/": "http://127.0.0.1:8787" } },
});
