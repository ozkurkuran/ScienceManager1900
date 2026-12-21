import { useEffect, useState } from "react";
import type { Lab } from "../../../../../packages/contracts";
import {
  atDesk,
  distance,
  fatigue,
  floorTiles,
  home,
  jobFor,
  member,
  route,
  type Point,
} from "../../../../../packages/engine";

export type Pose = Point & {
  id: number;
  step: number;
  activity: "walk" | "rest" | "work" | "visit" | "wait" | "blocked";
  device?: number;
  peer?: number;
  offset: number;
};
type Walker = { at: Point; next?: Point; phase: number };

export function useWalkers(lab: Lab, still: boolean, week: number) {
  const [poses, set] = useState<Pose[]>([]);
  const [walkers] = useState(() => new Map<number, Walker>());
  useEffect(() => {
    const tiles = floorTiles(lab);
    let tick = 0;
    const update = () => {
      const occupied: Point[] = [];
      const present = lab.staff.filter((id) => id !== lab.paidWork?.slot);
      const group = present.map((id, index): Pose => {
        const s = member(lab.institute, id),
          job = jobFor(lab, id);
        const base = home(lab, id, tiles);
        if (!base)
          return {
            id,
            x: index % 4,
            y: Math.floor(index / 4),
            offset: 0,
            step: 0,
            activity: "blocked",
          };
        let w = walkers.get(id);
        if (
          !w ||
          !tiles.some((t) => !distance(t, w!.at)) ||
          (w.next && !tiles.some((t) => !distance(t, w!.next!)))
        ) {
          w = { at: base, phase: 0 };
          walkers.set(id, w);
        }
        const cycle = Math.floor(tick / 70) + week + index;
        const resting = !job && atDesk(lab, id) && fatigue(s) > 0;
        const visit = !job && !resting && !s.waypoint && lab.devices.length > 0;
        const device = visit ? cycle % lab.devices.length : job?.d;
        const z = device === undefined ? undefined : lab.devices[device];
        const target = s.waypoint ?? z ?? base;
        const radius = z && !s.waypoint ? 1 : 0;
        let activity: Pose["activity"] = job
          ? "work"
          : resting
            ? "rest"
            : visit
              ? "visit"
              : "wait";
        if (still) {
          w.next = undefined;
          w.phase = 0;
        }
        if (!w.next) {
          let path = route(tiles, w.at, target, radius);
          if (radius && path.length) {
            const options = tiles.filter(
              (t) =>
                distance(target, t) === 1 &&
                !occupied.some((a) => !distance(a, t)),
            );
            if (occupied.some((a) => !distance(a, path.at(-1)!))) {
              const alternate = options
                .map((t) => route(tiles, w!.at, t))
                .filter((a) => a.length)
                .sort((a, b) => a.length - b.length)[0];
              if (alternate) path = alternate;
            }
          }
          if (!path.length) activity = "blocked";
          else if (still) w.at = path[path.length - 1];
          else w.next = path[1];
        }
        if (w.next && ++w.phase >= 4) {
          w.at = w.next;
          w.next = undefined;
          w.phase = 0;
        }
        const { at, next, phase } = w;
        const offset = occupied.filter((a) => !distance(a, at)).length;
        occupied.push(at);
        return {
          id,
          x: at.x + (((next?.x ?? at.x) - at.x) * phase) / 4,
          y: at.y + (((next?.y ?? at.y) - at.y) * phase) / 4,
          step: still ? 0 : tick,
          activity: next ? "walk" : activity,
          device,
          offset,
        };
      });
      for (const a of group)
        if (a.activity !== "walk")
          a.peer = group.find(
            (b) =>
              b.id !== a.id && b.activity !== "walk" && distance(a, b) <= 1,
          )?.id;
      set(group);
      tick++;
    };
    update();
    if (!still) {
      const timer = setInterval(update, 125);
      return () => clearInterval(timer);
    }
  }, [lab, week, still, walkers]);
  return poses.filter((p) => p.id !== lab.paidWork?.slot && lab.staff.includes(p.id));
}
export function feet(
  p: Pose,
  center: (x: number, y: number) => [number, number],
) {
  const [x, y] = center(p.x, p.y);
  return [
    x + (p.offset % 2 ? 1 : -1) * Math.ceil(p.offset / 2) * 9,
    y + 3,
  ] as const;
}
