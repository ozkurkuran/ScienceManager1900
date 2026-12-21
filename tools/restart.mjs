import assert from "node:assert/strict";
process.env.WRANGLER_SEND_METRICS = "false";
const { unstable_dev } = await import("wrangler");
const start = () =>
  unstable_dev("apps/rooms/room.ts", {
    config: "apps/rooms/wrangler.jsonc",
    local: true,
    ip: "127.0.0.1",
    port: 0,
    persistTo: "test-results/restart",
    experimental: { disableExperimentalWarning: true },
  });
let worker = await start();
const path = "/room/restart" + Date.now();
let cookie = "";
const send = async (type) => {
  const res = await fetch("http://127.0.0.1:" + worker.port + path, {
    method: "POST",
    headers: { cookie },
    body: JSON.stringify({
      payload: { type, i: 0 },
      nonce: type,
      expectedRevision: 0,
    }),
  });
  assert.equal(res.status, 200);
  if (!cookie) cookie = res.headers.get("set-cookie").split(";")[0];
  return res.json();
};
try {
  await send("init");
  const granted = await send("grant");
  assert.equal(granted.revision, 1);
  await worker.stop();
  worker = await start();
  assert.deepEqual(await send("init"), granted);
  console.log("SQLite restart OK");
} finally {
  await worker.stop();
}
