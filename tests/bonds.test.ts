import { describe, expect, test } from "vitest";
import {
  BOND_NAME_COUNT, BOND_PUSH, bondLetter, bondLetters, bondName, bondState, bondYears, createWorld, enableHistory,
  isInvented, legalActions, member, partingWarmth, projectView, pushOf, restore, scientistName, serialize, setScenario, step,
  type BondContact, type BondRecord, type BondsState,
} from "../packages/engine";
import { historicalProfiles } from "../packages/engine/development";

type Game = ReturnType<typeof createWorld>;
const start = (seed: string, history = false) => {
  const w = createWorld(seed, 1, true, true, [0]);
  if (history) {
    setScenario(w, "standard");
    enableHistory(w);
  }
  return w;
};
const lab = (w: Game) => w.labs[0];
const bonds = (w: Game): BondsState => bondState(lab(w))!;
const pass = (w: Game, weeks: number) => {
  for (let i = 0; i < weeks; i++) {
    lab(w).cash = Math.max(lab(w).cash, 2_000_000);
    step(w);
  }
};
/** Lets one week go by after a hire, so that the record exists. */
const hire = (w: Game, i: number) => {
  lab(w).cash = 2_000_000;
  step(w, { type: "hire", i });
  pass(w, 2);
  return bonds(w).people[member(lab(w).institute, i).id];
};
/** Puts a letter on the desk, as the weekly post would. */
const ask = (w: Game, s: string, c: BondContact) => {
  const { letters } = bonds(w);
  letters.push({ i: letters.length, t: w.t, s, k: c.k, due: w.t + 26 });
  return letters.length - 1;
};
const reply = (w: Game, i: number, x: number) => step(w, { type: "bond", i, x });
const contact = (w: Game, r: BondRecord) => bonds(w).contacts[r.k!];

/** A small career: research, publish, answer every letter with a rotating choice. */
function play(w: Game, until: number, isRich = true) {
  while (w.t < until && !lab(w).dead) {
    if (isRich) lab(w).cash = Math.max(lab(w).cash, 500_000);
    const v = projectView(w, 0);
    const acts = legalActions(v);
    const open = bonds(w)?.letters.find((r) => r.due !== undefined && r.x === undefined);
    const options = open ? bondLetter(open.s).o!.length : 0;
    if (open)
      for (let j = 0; j < options; j++)
        try {
          reply(w, open.i, (open.i + j) % options);
          break;
        } catch {
          // This choice is not possible now; the next one is tried.
        }
    const busy = v.lab.projects.some((p) => p.status === "active");
    const next =
      acts.find((c) => ["repair", "renew", "submit", "resume", "place"].includes(c.type)) ??
      (busy ? undefined : acts.find((c) => c.type === "open")) ??
      (w.t % 60 === 30 ? acts.find((c) => c.type === "student") : undefined);
    if (next)
      try {
        step(w, next);
      } catch {
        // The advice list may offer something a rule refuses; time goes on.
      }
    step(w);
  }
  return w;
}

describe("letters", () => {
  test("every letter can be reached: its mark, writer and years fit together", () => {
    const life = ["kept", "dismissed", "offer", "placed", "friendly"];
    const marks = new Set([...life, ...bondLetters.flatMap((s) => [s.id, ...(s.o ?? []).map((o) => o.f ?? "")])]);
    const intros = new Map<string, number>();
    for (const s of bondLetters) {
      expect(s.y[0], s.id).toBeLessThanOrEqual(s.y[1]);
      if (s.after) {
        expect(marks.has(s.after[0]), s.id).toBe(true);
        const source = bondLetters.filter((x) => x.id === s.after![0] || x.o?.some((o) => o.f === s.after![0]));
        if (source.length)
          expect(Math.min(...source.map((x) => x.y[0])) + s.after[1] / 52, s.id).toBeLessThanOrEqual(s.y[1]);
      }
      if (s.intro) intros.set(s.by, (intros.get(s.by) ?? 0) + 1);
    }
    const people = ["grad", "kept", "alum", "rival", "near", "retired", "ending"];
    for (const s of bondLetters) if (!people.includes(s.by)) expect(intros.get(s.by), s.id).toBeGreaterThan(0);
    expect(new Set(bondLetters.map((s) => s.id)).size).toBe(bondLetters.length);
    expect(bondLetters.length).toBeGreaterThanOrEqual(35);
  });

  test("every question can be answered without money, a student place or a loss", () => {
    for (const s of bondLetters.filter((x) => x.o)) {
      expect(s.o!.length, s.id).toBeGreaterThan(1);
      expect(s.o!.some((o) => !o.c && o.act !== "student" && o.act !== "protege"), s.id).toBe(true);
    }
  });

  test("a career gets post early, regularly and never the same letter twice", () => {
    const w = play(start("bonds-post"), 52 * 12);
    const { letters, contacts } = bonds(w);
    const ids = letters.map((r) => r.s);
    expect(new Set(ids).size).toBe(ids.length);
    expect(letters[0].t).toBeLessThan(156);
    expect(letters.length).toBeGreaterThanOrEqual(7);
    expect(letters.length).toBeLessThanOrEqual(18);
    for (const r of letters) {
      expect(contacts[r.k], r.s).toBeDefined();
      const c = contacts[r.k];
      if (c.id !== undefined) expect(isInvented(c.id)).toBe(true);
    }
    // Only a question may stop time.
    for (const n of lab(w).inbox.filter((x) => x.kind.startsWith("bond"))) expect(n.score >= 90).toBe(n.kind === "bondReply");
  });

  test("replies are checked", () => {
    const w = start("bonds-valid");
    const c = contact(w, hire(w, 1));
    const i = ask(w, "nTired", c);
    const bad = [
      { i, x: 2 }, { i, x: -1 }, { i, x: 0.5 }, { i: i + 1, x: 0 }, { i }, { i, n: 1 }, { i, x: 0, n: 0 }, { i, x: 0, d: 1 }, { x: 0 },
    ];
    for (const extra of bad) expect(() => step(w, { type: "bond", ...extra } as never), JSON.stringify(extra)).toThrow();
    step(w, { type: "bond", i, n: 0 });
    expect(() => step(w, { type: "bond", i, n: 0 })).toThrow();
    reply(w, i, 1);
    expect(() => reply(w, i, 0)).toThrow();
    const dear = ask(w, "aJoint1", c);
    lab(w).cash = 100;
    expect(() => reply(w, dear, 0)).toThrow();
    reply(w, dear, 1);
  });

  test("an answer nobody gives lapses; only a letter you have read cools the writer", () => {
    const w = start("bonds-lapse");
    const c = contact(w, hire(w, 1));
    const [read, unread] = [ask(w, "aRefer", c), ask(w, "aJoint1", c)];
    step(w, { type: "bond", i: read, n: 0 });
    const before = c.warmth;
    pass(w, 27);
    expect(bonds(w).letters[read].x).toBe(-1);
    expect(bonds(w).letters[unread].x).toBe(-1);
    expect(c.warmth).toBe(before - 1);
  });
});

describe("people", () => {
  test("a dismissed colleague competes a little, and peace ends it", () => {
    const w = start("bonds-rival");
    const r = hire(w, 1);
    const c = contact(w, r);
    pass(w, 20);
    step(w, { type: "dismiss", i: 1 });
    pass(w, 1);
    expect(r.how).toBe("dismissed");
    expect(c.status).toBe("rival");
    expect(c.push).toBe(BOND_PUSH);
    const rival = w.labs[c.lab!];
    expect(pushOf(lab(w), rival.id)).toBe(BOND_PUSH);
    const strength = rival.competition!;
    reply(w, ask(w, "hPeace", c), 0);
    expect(c.status).toBe("away");
    expect(rival.competition).toBe(strength - BOND_PUSH);
    expect(lab(w).institute.partners[rival.id]).toBeGreaterThan(w.t);
  });

  test("several former members never add more than twice the effect of one", () => {
    const w = start("bonds-limit");
    const people = [1, 2, 3].map((i) => hire(w, i));
    for (const i of [1, 2, 3]) step(w, { type: "dismiss", i });
    pass(w, 1);
    for (const r of people) expect(contact(w, r).status).toBe("rival");
    for (const l of w.labs) expect(pushOf(lab(w), l.id)).toBeLessThanOrEqual(2 * BOND_PUSH);
  });

  test("somebody who comes back is a colleague again, and the time apart does not count", () => {
    const w = start("bonds-back");
    const r = hire(w, 1);
    step(w, { type: "dismiss", i: 1 });
    pass(w, 60);
    const c = contact(w, r);
    const hired = r.hired!;
    c.flags.welcome = w.t;
    hire(w, 1);
    expect(r.left).toBeUndefined();
    expect(c.status).toBe("near");
    expect(c.push).toBeUndefined();
    expect(r.hired! - hired).toBeGreaterThanOrEqual(59);
    expect(member(lab(w).institute, 1).loyalty).toBeGreaterThanOrEqual(8);
  });

  test("a young correspondent becomes a student, a graduate and a former student", () => {
    const w = start("bonds-young");
    const c = contact(w, hire(w, 1));
    // Any acquaintance from outside will do.
    Object.assign(c, { role: "youth1", status: "circle", id: undefined });
    delete bonds(w).people[member(lab(w).institute, 1).id].k;
    reply(w, ask(w, "y1Ready", c), 0);
    expect(c.status).toBe("training");
    const row = lab(w).council!.students!.at(-1)!;
    expect(row.id).toBe(c.student);
    pass(w, 27);
    c.warmth = 3;
    reply(w, ask(w, "gStay", c), 1);
    expect(row.dest).toBeGreaterThan(0);
    expect(["away", "rival"]).toContain(c.status);
    expect(c.lab).toBe(row.dest);
  });

  test("a student taken in by letter cannot block the place for ever", () => {
    const w = start("bonds-release");
    const c = contact(w, hire(w, 1));
    reply(w, ask(w, "aGift1", c), 0);
    const row = lab(w).council!.students!.at(-1)!;
    expect(bonds(w).contacts.at(-1)!.sentBy).toBe(c.k);
    pass(w, 26 + 104 + 26);
    expect(row.dest).toBeDefined();
  });

  test("a life ends once, with an obituary, and nothing is written afterwards", () => {
    const w = play(start("bonds-end"), 60);
    const r = hire(w, 1);
    step(w, { type: "dismiss", i: 1 });
    pass(w, 1);
    const c = contact(w, r);
    c.end = w.t + 26;
    pass(w, 60);
    expect(c.status).toBe("gone");
    expect(c.push).toBeUndefined();
    const mine = bonds(w).letters.filter((x) => x.k === c.k);
    expect(mine.filter((x) => bondLetter(x.s).need === "end").length).toBe(1);
    expect(mine.at(-1)!.who).toBe(c.k);
  });

  test("goodwill at the door adds up from recorded events", () => {
    const r: BondRecord = { id: 8, papers: 8, tired: 0, prizes: 1, paid: 1, moments: [] };
    expect(partingWarmth(r, "release", bondYears(10))).toBe(6);
    expect(partingWarmth({ ...r, papers: 0, prizes: 0, paid: 0, tired: 60 }, "dismissed", 50)).toBe(-4);
  });
});

describe("real people", () => {
  test("invented names are not names of real scientists or of the staff", () => {
    const real = new Set(historicalProfiles.map((p) => p.name.toLowerCase()));
    expect(real.size).toBeGreaterThan(50);
    const staff = new Set(Array.from({ length: 200 }, (_, i) => scientistName(i).toLowerCase()));
    const names = Array.from({ length: BOND_NAME_COUNT }, (_, n) => bondName(n).toLowerCase());
    expect(new Set(names).size).toBe(BOND_NAME_COUNT);
    for (const n of names) expect(real.has(n) || staff.has(n), n).toBe(false);
  });

  test("a scientist from the archive has a record but never a letter, a grudge or an end", () => {
    const w = start("bonds-real", true);
    pass(w, 1);
    const recruit = legalActions(projectView(w, 0)).find((c) => c.type === "recruit")!;
    step(w, recruit);
    pass(w, 30);
    const real = Object.values(bonds(w).people).filter((r) => !isInvented(r.id));
    expect(real.length).toBe(1);
    const slot = lab(w).staff.find((i) => member(lab(w).institute, i).id === real[0].id)!;
    step(w, { type: "dismiss", i: slot });
    pass(w, 30);
    expect(real[0].left).toBeDefined();
    expect(real[0].k).toBeUndefined();
    for (const c of bonds(w).contacts) if (c.id !== undefined) expect(isInvented(c.id)).toBe(true);
  });
});

describe("careers", () => {
  test("a saved career replays to the same letters", () => {
    const w = play(start("bonds-replay"), 200, false);
    expect(bonds(w).letters.length).toBeGreaterThan(0);
    const again = restore(serialize(w));
    expect(bonds(again)).toEqual(bonds(w));
    expect(serialize(again)).toBe(serialize(w));
  });

  test("a career from before the rules starts to remember when it goes on", () => {
    const saved = JSON.parse(serialize(play(start("bonds-old"), 60, false)));
    delete saved.renewalStart;
    saved.commands = saved.commands.filter(([, c]: [number, { type: string }]) => c.type !== "bond");
    const w = restore(JSON.stringify(saved));
    expect(bondState(lab(w))).toBeUndefined();
    pass(w, 1);
    const s = bonds(w);
    expect(s.since).toBeGreaterThan(50);
    expect(s.letters).toEqual([]);
    const own = w.papers.filter((p) => p.a === 0 && p.authors?.includes(member(lab(w).institute, 0).id));
    expect(s.people[member(lab(w).institute, 0).id].papers).toBe(own.length);
    play(w, w.t + 60);
    expect(bonds(w).letters.length).toBeGreaterThan(0);
  });

  test("other laboratories and simulations have no letters", () => {
    const w = play(start("bonds-only"), 30);
    for (const l of w.labs.slice(1)) expect(l.features?.bonds).toBeUndefined();
  });
});
