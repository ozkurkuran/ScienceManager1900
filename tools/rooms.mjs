// Local room server for the multiplayer pilot (Playwright starts it on 8787).
// wrangler's bin only runs when it is the main module, so importing it does
// nothing and exits 0; start it as a child process instead.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const bin = fileURLToPath(
  new URL("../node_modules/wrangler/bin/wrangler.js", import.meta.url),
);
const args = [
  "dev",
  "--local",
  "--ip",
  "127.0.0.1",
  "--port",
  "8787",
  "-c",
  "apps/rooms/wrangler.jsonc",
];
const child = spawn(process.execPath, [bin, ...args], {
  cwd: root,
  stdio: "inherit",
  env: {
    ...process.env,
    WRANGLER_SEND_METRICS: "false",
    WRANGLER_HIDE_BANNER: "true",
    WRANGLER_LOG: "error",
  },
});
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => child.kill(signal));
child.on("error", (error) => {
  console.error("Room server failed to start:", error.message);
  process.exit(1);
});
child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
