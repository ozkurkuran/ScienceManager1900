import type { Command, Lab, Project } from "../contracts";
import { grid, member } from "./academy";

export type Point = { x: number; y: number };
export const distance = (a: Point, b: Point) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const jobFor = (l: Lab, i: number) =>
  l.projects.find((p) => p.status === "active" && p.team.includes(i));
export const staffAvailable = (l: Lab, i: number) =>
  l.paidWork?.slot !== i && !jobFor(l, i);
export function floorTiles(l: Lab) {
  const n = grid(l);
  return Array.from({ length: n * n }, (_, i) => ({
    x: i % n,
    y: Math.floor(i / n),
  })).filter((a) => !l.devices.some((b) => !distance(a, b)));
}

// People can pass each other. Instruments block movement. Paths include the origin.
export function route(
  tiles: Point[],
  from: Point,
  to: Point,
  radius = 0,
): Point[] {
  const queue = [[from]],
    seen = new Set([from.x + "," + from.y]);
  for (const path of queue) {
    const a = path[path.length - 1];
    if (distance(a, to) <= radius) return path;
    for (const b of tiles) {
      const key = b.x + "," + b.y;
      if (distance(a, b) !== 1 || seen.has(key)) continue;
      seen.add(key);
      queue.push([...path, b]);
    }
  }
  return [];
}
export function home(l: Lab, i: number, tiles: Point[]) {
  const s = member(l.institute, i);
  return s.waypoint ?? s.desk ?? tiles[l.staff.indexOf(i) % tiles.length];
}
export function floorCommand(l: Lab, c: Command) {
  if (
    Object.keys(c).length !== 4 ||
    !l.staff.includes(c.i!) ||
    l.paidWork?.slot === c.i ||
    !Number.isInteger(c.x) ||
    !Number.isInteger(c.y)
  )
    return false;
  const tiles = floorTiles(l),
    target = tiles.find((a) => a.x === c.x && a.y === c.y);
  if (
    !target ||
    l.staff.some((i) => {
      const s = member(l.institute, i);
      return (
        i !== c.i && [s.desk, s.waypoint].some((t) => t && !distance(t, target))
      );
    })
  )
    return false;
  const i = c.i!,
    p = jobFor(l, i),
    z = p && l.devices[p.d];
  const origin = home(l, i, tiles);
  if (!origin) return false;
  if (c.type === "walk" && z && !member(l.institute, i).waypoint) {
    const path = route(tiles, origin, z, 1);
    return route(tiles, path.at(-1) ?? origin, target).length > 0;
  }
  return route(tiles, origin, target).length > 0;
}

// No order or personal desk means neutral output, preserving previous replay logs.
export function floorRate(l: Lab, p: Pick<Project, "team"> & { d?: number }) {
  let points = 0;
  const z = p.d === undefined ? undefined : l.devices[p.d];
  for (const i of p.team) {
    const s = member(l.institute, i),
      start = s.waypoint ?? s.desk;
    if (!start) continue;
    if (!z) {
      if (s.desk && !distance(start, s.desk)) points += 5;
      continue;
    }
    const path = route(floorTiles(l), start, z, 1);
    points += !path.length
      ? -10
      : path.length === 1
        ? 5
        : path.length <= 3
          ? 2
          : -5;
  }
  return 1 + points / (100 * Math.max(1, p.team.length));
}

export function atDesk(l: Lab, i: number) {
  const s = member(l.institute, i);
  return !!s.desk && (!s.waypoint || distance(s.desk, s.waypoint) === 0);
}
export function tidyFloor(l: Lab, week: boolean) {
  for (const i of l.staff) {
    const s = member(l.institute, i);
    if (s.desk && l.devices.some((z) => !distance(z, s.desk!))) delete s.desk;
    if (
      week ||
      (s.waypoint && l.devices.some((z) => !distance(z, s.waypoint!)))
    )
      delete s.waypoint;
  }
}
