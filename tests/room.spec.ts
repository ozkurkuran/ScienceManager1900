import { test, expect } from "@playwright/test";
import { startInText } from "./interface-mode";
test("local room", async ({ browser }) => {
  const contexts = await Promise.all([1, 2, 3].map(() => browser.newContext()));
  const [a, b, c] = await Promise.all(contexts.map((x) => x.newPage()));
  const room = "local" + Date.now(),
    url = "/?room=" + room;
  await Promise.all([startInText(a), startInText(b)]);
  await a.goto(url);
  await a.getByText("Projeyi başlat").first().waitFor();
  await b.goto(url);
  await b.getByText("Projeyi başlat").first().waitFor();
  const call = (
    p: typeof a,
    type: string,
    expectedRevision: number,
    nonce: string,
  ) =>
    p.request.post("/room/" + room, {
      data: {
        expectedRevision,
        nonce,
        payload: { type, ...(type === "grant" ? { i: 0 } : {}) },
      },
    });
  expect((await call(c, "init", 0, "x")).status()).toBe(403);
  expect((await call(a, "week", 0, "w")).status()).toBe(409);
  const first = await (await call(a, "grant", 0, "g")).json();
  expect(first.view.lab.cash).toBe(187500);
  expect(await (await call(a, "grant", 0, "g")).json()).toEqual(first);
  expect((await call(b, "grant", 0, "clash")).status()).toBe(409);
  const both = await Promise.all([
    call(a, "ready", 1, "a"),
    call(b, "ready", 1, "b"),
  ]);
  expect(both.map((r) => r.status())).toEqual([200, 200]);
  const state = await (await call(b, "init", 0, "read")).json();
  expect(state.view.t).toBe(1);
  expect(state.revision).toBe(3);
  expect(state.view.lab.id).toBe(1);
  expect(state.view.lab.cash).toBe(142900);
  expect(JSON.stringify(state)).not.toMatch(
    /seed|members|labs|world|truth|future|latent/,
  );
  await a.reload();
  await b.reload();
  await a.getByText("8 Ocak 1900").first().waitFor();
  await a.getByText("Hazırım").click();
  await b.getByText("Hazırım").click();
  await b.getByText("15 Ocak 1900").first().waitFor();
  await Promise.all(contexts.map((x) => x.close()));
});
