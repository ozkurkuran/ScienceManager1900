import {generations} from "../content/technology";
import {ageFactor} from "./technology";
import {supply} from "./historical";
import type { Command, Lab, Paper, Project, World } from "../contracts";
import { b, pilot } from "../content";
import { fieldOf, grid, member } from "./academy";
import { parentOf, unlockYear, yearAt, yearEnd } from "./career";
import { deviceCost, historicalTight } from "./edition";
import { random } from "./math";
import type { View } from "./index";

export type StudentRecord = {
  /** Career-wide immutable student identifier (1-based). */
  id?: number;
  /** Immutable Scientist.id of the adviser. */
  mentor: number;
  /** Optional parent student ID when the adviser was themselves a graduate of this institute. */
  parentStudentId?: number;
  /** Optional Scientist.id if a retained graduate later joins the research staff. */
  scientistId?: number;
  /** Week training began (recorded on enrollment). */
  started?: number;
  /** Expected completion week (never treated as actual graduation). */
  due: number;
  /** Actual graduation / placement week (recorded on retain or place). */
  placedAt?: number;
  /** 0 = retained at institute, 1..3 = rival institute, undefined = awaiting decision. */
  dest?: number;
};

export type Council = {
  bridges?: number[];
  appeals?: Record<number, boolean>;
  orders?: { model: number; due: number; vendor: number };
  students?: StudentRecord[];
  seats?: number;
  guest?: { until: number; relocation: boolean; returned?: boolean };
  nomination?: { year: number; q: number; individual: boolean };
  compute?: number[];
  extra?: true;
};
export const vendorNames = [
  "Meridyen · Yerli|Meridian · Domestic",
  "Atlas · İthal|Atlas · Import",
  "Kuzey · Bölgesel|North · Regional",
];
export function quote(l: Lab, t: number, model: number, vendor: number) {
  const restricted = vendor === 1 && (historicalTight(yearAt(t)) || !!l.history?.embargo);
  const partner=vendor===1?supply(l):undefined;
  const weeks = Math.max(1,[2, 4, 1][vendor] + (restricted ? 8 : 0) - (vendor===1?(l.history?.transit??0)+(partner?.express??0):0));
  return {
    weeks,
    ...(partner?{supplier:partner.name}:{}),
    restricted,
    price: Math.round(
      deviceCost(model, l, yearAt(t)) * [1, 0.86, 1.16][vendor] * (1-(partner?.discount??0)/100),
    ),
    warranty: [26, 13, 52][vendor],
    service: [0, 0, 2][vendor],
  };
}
export function bridgeTargets(v: View) {
  if (v.edition !== 2 || v.lab.id !== 0) return [];
  const year = yearAt(v.t);
  const known = new Set(v.papers.filter((p) => p.p >= b.pre).map((p) => p.q));
  return pilot.flatMap((_, q) => {
    const parent = parentOf(q, true),
      date = unlockYear(q, true);
    if (
      parent < 0 ||
      year < date ||
      year >= date + 2 ||
      known.has(parent) ||
      v.lab.council?.bridges?.includes(q) ||
      v.lab.projects.some((p) => p.q === q) ||
      (v.lab.shelved?.[q] ?? 0) > v.t
    )
      return [];
    if (v.departments && !v.departments.includes(fieldOf(q, true))) return [];
    return [q];
  });
}
export function dispute(v: View, q: number) {
  const own = v.papers.find((p) => p.q === q && p.a === 0 && p.p >= b.pre);
  if (!own) return;
  const rival = v.papers.find(
    (p) =>
      p.q === q && p.a !== 0 && p.priority && p.t <= own.t && own.t - p.t <= 13,
  );
  if (!rival) return;
  const observed = (p: Paper) =>
    v.observations.find((r) => r.q === q && r.a === p.a)?.t;
  const a = observed(own),
    r = observed(rival);
  if (a === undefined || r === undefined) return;
  const announced = v.lab.projects.find((p) => p.q === q)?.announced;
  return {
    own,
    rival,
    a,
    r,
    announced,
    won: a < r && (announced ?? own.t) <= rival.t,
  };
}
export const prices: Record<string, number> = {
  bridge: 5200,
  appeal: 1200,
  standard: 1800,
  reference: 3400,
  interlab: 2400,
  deposit: 1300,
  software: 1100,
  seat: 8500,
  student: 4500,
  place: 0,
  retain: 0,
  guest: 4000,
  relocation: 3000,
  returnGuest: 0,
  nominate: 1000,
  allocate: 0,
  releaseCpu: 0,
  capacity: 12000,
};
export function councilActions(
  v: View,
  add: (k: string, args: Partial<Command>, cost: number) => void,
) {
  const { lab: l, t } = v,
    c = l.council ?? {};
  const offer = (k: string, args: Partial<Command> = {}) =>
    add(k, args, prices[k]);
  for (const q of bridgeTargets(v)) offer("bridge", { q });
  for (const p of l.projects) {
    const q = p.q;
    if (p.status === "published") {
      if (c.appeals?.[q] === undefined && dispute(v, q)) offer("appeal", { q });
      if (p.deposited === undefined) offer("deposit", { q });
      if (p.software === undefined) offer("software", { q });
      const paper = v.papers.find((x) => x.a === 0 && x.q === q);
      if (
        paper &&
        paper.p >= b.pre &&
        paper.t > yearEnd(yearAt(t) - 1) - 2 &&
        paper.t <= yearEnd(yearAt(t)) - 2 &&
        c.nomination?.year !== yearAt(t)
      ) {
        offer("nominate", { q, i: 0 });
        if (paper.authors?.length) offer("nominate", { q, i: 1 });
      }
    }
    if (p.status === "active") {
      if (c.compute?.includes(q)) offer("releaseCpu", { q });
      else if ((c.compute?.length ?? 0) < (c.extra ? 2 : 1))
        offer("allocate", { q });
    }
  }
  l.devices.forEach((z, d) => {
    if (z.broken) return;
    if (z.standard === undefined) {
      offer("standard", { d });
      offer("reference", { d });
    } else if (z.compared === undefined)
      for (let i = 1; i <= 3; i++) offer("interlab", { d, i });
  });
  const seats = c.seats ?? 1,
    students = c.students ?? [];
  if (seats < 3) offer("seat");
  if (students.filter((s) => s.dest === undefined).length < seats)
    for (const i of l.staff)
      if (
        !students.some(
          (s) =>
            s.dest === undefined && s.mentor === member(l.institute, i).id,
        )
      )
        offer("student", { i });
  students.forEach((s, i) => {
    if (s.dest === undefined && s.due <= t) {
      offer("retain", { i });
      for (let d = 1; d <= 3; d++) offer("place", { i, d });
    }
  });
  if (!c.guest || c.guest.until <= t) {
    if (
      historicalTight(yearAt(t)) ||
      (yearAt(t) >= 1933 && yearAt(t) <= 1945) ||
      t % 104 < 13
    )
      offer("guest");
  } else {
    if (!c.guest.relocation) offer("relocation");
    offer("returnGuest");
  }
  if (!c.extra) offer("capacity");
}
export function councilCommand(
  w: World,
  l: Lab,
  k: Command,
  book: (key: string, value: number) => void,
  view: () => View,
) {
  const { type, i = 0, d = 0, q = 0 } = k;
  if (type !== "orderDevice" && !Object.hasOwn(prices, type)) return false;
  const c = (l.council ??= {}),
    z = l.devices[d],
    p = l.projects.find((x) => x.q === q);
  if (prices[type]) book(type, -prices[type]);
  switch (type) {
    case "bridge":
      (c.bridges ??= []).push(q);
      break;
    case "appeal": {
      const won = dispute(view(), q)!.won;
      (c.appeals ??= {})[q] = won;
      if (won) l.rep += 2;
      break;
    }
    case "standard":
    case "reference":
      z.standard = type === "standard" ? 1 : 2;
      z.epoch++;
      break;
    case "interlab":
      z.compared = i;
      z.comparison = [
        100 +
          (random(w.seed, "standard", d, z.epoch) - 0.5) *
            (z.standard === 2 ? 0.4 : 0.8),
        100 + (random(w.seed, "partner", i, d, z.epoch) - 0.5) * 0.4,
      ];
      z.epoch++;
      break;
    case "orderDevice": {
      const a = quote(l, w.t, i, d);
      book("orderDevice", -a.price);
      c.orders = { model: i, due: w.t + a.weeks, vendor: d };
      break;
    }
    case "deposit":
      p!.deposited = w.t;
      break;
    case "software":
      p!.software = w.t;
      break;
    case "seat":
      c.seats = (c.seats ?? 1) + 1;
      break;
    case "student": {
      const list = (c.students ??= []);
      const nextId =
        list.reduce((max, s) => Math.max(max, s.id ?? 0), 0) + 1;
      list.push({
        id: nextId,
        mentor: member(l.institute, i).id,
        started: w.t,
        due: w.t + 26 - (l.history?.training ?? 0),
      });
      break;
    }
    case "retain":
    case "place": {
      const s = c.students![i];
      s.dest = type === "retain" ? 0 : d;
      s.placedAt = w.t;
      if (s.dest) {
        l.rep += 2;
        w.labs[d].rep++;
      } else {
        const lead = member(l.institute, 0);
        lead.skill = Math.min(20, lead.skill + 1);
        l.rep++;
      }
      break;
    }
    case "guest":
      c.guest = { until: w.t + 13, relocation: false };
      break;
    case "relocation":
      c.guest!.until += 13;
      c.guest!.relocation = true;
      break;
    case "returnGuest":
      c.guest!.until = w.t;
      c.guest!.returned = true;
      break;
    case "nominate":
      c.nomination = { year: yearAt(w.t), q, individual: !!i };
      break;
    case "allocate":
      (c.compute ??= []).push(q);
      break;
    case "releaseCpu":
      c.compute = c.compute!.filter((x) => x !== q);
      break;
    case "capacity":
      c.extra = true;
      break;
  }
  return true;
}
export function labWeek(l: Lab, t: number) {
  const c = l.council;
  if (!c) return false;
  c.compute = c.compute?.filter((q) =>
    l.projects.some((p) => p.q === q && p.status === "active"),
  );
  const order = c.orders;
  if (!order || order.due > t) return false;
  const terms = quote(l, t, order.model, order.vendor);
  let pos = 0;
  while (l.devices.some((z) => z.x + grid(l) * z.y === pos)) pos++;
  l.devices.push({
    model: order.model,
    x: pos % grid(l),
    y: Math.floor(pos / grid(l)),
    epoch: 0,
    broken: false,
    condition: 100,
    serviced: t,
    warranty: t + terms.warranty,
    visits: terms.service,
  });
  delete c.orders;
  return true;
}
export function councilRate(l: Lab, p: Pick<Project, "q" | "team">, t: number) {
  const c = l.council;
  if (!c) return 1;
  const supervising = c.students?.some(
    (s) =>
      s.dest === undefined &&
      s.due >= t &&
      p.team.some((i) => member(l.institute, i).id === s.mentor),
  );
  return (
    (supervising ? 0.9 : 1) *
    ((c.guest?.until ?? -1) >= t && !c.guest?.returned ? 1.1 : 1) *
    (c.compute?.includes(p.q) ? 1.2 : 1)
  );
}
export function traceFactor(z: Lab["devices"][number]) {
  return (
    (z.standard === 2 ? 0.9 : z.standard === 1 ? 0.95 : 1) *
    (z.compared ? 0.95 : 1)
  );
}

export function serviceFee(
  z: Pick<Lab["devices"][number], "broken" | "warranty" | "visits"> & {
    model?: number;
    retrofit?: number;
  },
  t: number,
  action: "repair" | "calibrate" = z.broken ? "repair" : "calibrate",
) {
  const factor =
    z.model !== undefined && generations.has(z.model)
      ? ageFactor({ model: z.model, retrofit: z.retrofit }, yearAt(t))
      : 1;
  return action === "repair"
    ? (z.warranty ?? -1) >= t
      ? 0
      : Math.round(b.repair * factor)
    : (z.visits ?? 0) > 0
      ? 0
      : Math.round(b.service * factor);
}
