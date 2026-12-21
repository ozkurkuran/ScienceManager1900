import type {
  DurableObjectNamespace,
  DurableObjectState,
} from "@cloudflare/workers-types";
import { createWorld, step, projectView, pack } from "../../packages/engine";
import type { World, Command } from "../../packages/contracts";
const fail = (status = 400) => Response.json({ error: true }, { status });
export default {
  async fetch(req: Request, env: { ROOMS: DurableObjectNamespace }) {
    const url = new URL(req.url);
    if (!["127.0.0.1", "localhost"].includes(url.hostname)) return fail(403);
    if (url.pathname === "/") return new Response("Local ScienceManager1900");
    if (
      !/^\/room\/[a-zA-Z0-9_-]{1,32}$/.test(url.pathname) ||
      req.method !== "POST"
    )
      return fail();
    const id = env.ROOMS.idFromName(url.pathname);
    return env.ROOMS.get(id).fetch(req as never);
  },
};
type State = {
  world: World;
  rev: number;
  ready: number[];
  members: string[];
  pack: string;
};
export class Room {
  constructor(private ctx: DurableObjectState) {
    ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS game(id INTEGER PRIMARY KEY CHECK(id=1),state TEXT NOT NULL); CREATE TABLE IF NOT EXISTS receipt(actor INTEGER, nonce TEXT, result TEXT, PRIMARY KEY(actor,nonce))",
    );
  }
  async fetch(req: Request) {
    const raw = await req.text();
    if (raw.length > 2048) return fail();
    try {
      const {
        nonce,
        expectedRevision,
        payload: c,
      } = JSON.parse(raw) as {
        nonce: string;
        expectedRevision: number;
        payload: Command;
      };
      if (typeof nonce !== "string" || !nonce.length || nonce.length > 80 || !c)
        return fail();
      const token = req.headers
        .get("cookie")
        ?.match(/(?:^|; *)sm=([a-f0-9-]+)/)?.[1];
      return this.ctx.storage.transactionSync(() => {
        const sql = this.ctx.storage.sql;
        const row = sql.exec("SELECT state FROM game").toArray()[0];
        const s: State = row
          ? JSON.parse(String(row.state))
          : {
              world: createWorld(crypto.randomUUID(), 2),
              rev: 0,
              ready: [],
              members: [],
              pack,
            };
        if (s.pack !== pack) return fail(409);
        let a = token ? s.members.indexOf(token) : -1;
        const headers = new Headers({
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        });
        if (a === -1) {
          if (c.type !== "init" || s.members.length >= 2) return fail(403);
          const value = crypto.randomUUID();
          a = s.members.push(value) - 1;
          headers.set(
            "Set-Cookie",
            "sm=" +
              value +
              "; HttpOnly; SameSite=Strict; Path=" +
              new URL(req.url).pathname,
          );
        }
        const view = () => ({
          revision: s.rev,
          ready: s.ready.includes(a),
          view: projectView(s.world, a),
        });
        if (c.type !== "init") {
          const old = sql
            .exec(
              "SELECT result FROM receipt WHERE actor=? AND nonce=?",
              a,
              nonce,
            )
            .toArray()[0];
          if (old) return new Response(String(old.result), { headers });
          const pair =
            c.type === "ready" &&
            s.ready.length === 1 &&
            !s.ready.includes(a) &&
            expectedRevision === s.rev - 1;
          if (
            !Number.isInteger(expectedRevision) ||
            (expectedRevision !== s.rev && !pair) ||
            s.ready.includes(a) ||
            c.type === "week" ||
            s.world.labs.slice(0, 2).some((l) => l.dead)
          )
            return Response.json(view(), { status: 409 });
          if (c.type === "ready") {
            s.ready.push(a);
            if (s.ready.length === 2) {
              step(s.world);
              s.ready = [];
            }
          } else step(s.world, c, a);
          s.rev++;
        }
        const result = JSON.stringify(view());
        sql.exec("INSERT OR REPLACE INTO game VALUES(1,?)", JSON.stringify(s));
        if (c.type !== "init")
          sql.exec("INSERT INTO receipt VALUES(?,?,?)", a, nonce, result);
        return new Response(result, { headers });
      });
    } catch {
      return fail();
    }
  }
}
