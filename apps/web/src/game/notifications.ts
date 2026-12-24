import { useEffect, useMemo, useState } from "react";
import type { View } from "../../../../packages/engine";
import type { Command } from "../../../../packages/contracts";
import releases from "../releases.json";
import { markAllNewsSeen, menuKey, seenEvent, seenNews } from "./read";
import { teamHandles } from "./delegation";
import { marketModels } from "./selectors";
import { waitingDecisions } from "./waiting";

const versionKey = "sm1900.seenRelease";
function stored(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Optional when storage is unavailable. */
  }
}
function readState() {
  const raw = stored(menuKey);
  let acknowledged: string[] = [];
  try {
    const ids = JSON.parse(raw ?? "[]");
    if (Array.isArray(ids)) acknowledged = ids;
  } catch {
    /* Ignore invalid preferences. */
  }
  return {
    read: seenNews(),
    seen: new Set(acknowledged),
    initial: !raw,
    version: stored(versionKey),
  };
}

/** Above this many unseen items the menus offer "mark all read". */
export const MARK_ALL_THRESHOLD = 20;

type Paths = readonly string[];
/** Decisions waiting on the given menu pages (all pages by default). Only these get a number. */
export type MenuCount = ((paths?: Paths, exclude?: Paths) => number) & {
  /** Whether a page has something new that asks for nothing: a quiet dot. */
  fresh: (paths: Paths) => boolean;
  /** Unseen items on the given pages. */
  unseen: (paths?: Paths) => number;
  /** Acknowledges everything new: menu dots and inbox reports. Decisions stay. */
  markAll: () => void;
};

/** What the player has not looked at yet, by page. The inbox alone tells the news. */
function novelties(view: View, acts: Command[]): [path: string, id: string][] {
  const started = new Set(view.lab.projects.map((p) => p.q));
  return [
    ...view.available
      .filter((q) => !started.has(q))
      .map((q): [string, string] => ["/research/proposals", "topic:" + q]),
    ...acts.flatMap((c): [string, string][] => {
      if (c.type === "grant" && !teamHandles(view.lab, "grants", 0))
        return [["/finance/funds", `grant:${c.i}:${view.lab.grants[c.i!]}`]];
      if (c.type === "basicCall" || c.type === "facilityCall")
        return [["/finance/funds", `${c.type}:${c.q}:${view.lab.nextCall ?? 0}`]];
      return [];
    }),
  ];
}

export function useMenuCount(
  view: View | undefined | null,
  route: string,
  acts: Command[],
  shows: (path: string) => boolean = () => true,
  stage = 0,
): MenuCount {
  const [state, setState] = useState(readState);
  useEffect(() => {
    const refresh = () => setState(readState());
    window.addEventListener(seenEvent, refresh);
    return () => window.removeEventListener(seenEvent, refresh);
  }, []);
  const waiting = useMemo(() => (view ? waitingDecisions(view, acts) : []), [view, acts]);
  const { updates, seen } = useMemo(() => {
    const updates = new Map<string, string[]>();
    const seen = new Set(state.seen);
    function add(path: string, id: string) {
      // Sections that are not in the menu yet do not ask for attention.
      if (!shows(path)) return;
      if (path !== "/inbox") {
        if (route === path) seen.add(id);
        if (seen.has(id)) return;
      }
      const list = updates.get(path) ?? [];
      list.push(id);
      updates.set(path, list);
    }
    if (view) {
      for (const n of view.lab.inbox) if (!state.read.has(n.id)) add("/inbox", "news:" + n.id);
      for (const [path, id] of novelties(view, acts)) add(path, id);
      for (const model of marketModels(view)) {
        const id = "model:" + model;
        if (state.initial) seen.add(id);
        add("/devices/market", id);
      }
      const last = releases.findIndex((r) => r.version === state.version);
      if (route !== "/changelog")
        for (const release of releases.slice(0, last < 0 ? 1 : last)) {
          release.changes.forEach((_, i) =>
            add("/changelog", release.version + ":" + i),
          );
        }
    }
    return { updates, seen };
  }, [view, route, acts, state, stage]);
  useEffect(() => {
    if (!view) return;
    const version =
      route === "/changelog" ? releases[0].version : state.version;
    if (version !== state.version && version) save(versionKey, version);
    if (state.initial || seen.size !== state.seen.size)
      save(menuKey, JSON.stringify([...seen]));
    if (
      state.initial ||
      seen.size !== state.seen.size ||
      version !== state.version
    )
      setState({ ...state, seen, initial: false, version });
  }, [view, route, seen, state]);
  // A decision on a page that is not in the menu yet still shows, on the home screen.
  const pageOf = (path: string) => (shows(path) ? path : "/");
  const count = (paths?: Paths, exclude: Paths = []) =>
    waiting.filter(({ path }) => {
      const page = pageOf(path);
      return (!paths || paths.includes(page)) && !exclude.includes(page);
    }).length;
  const unseen = (paths: Paths = [...updates.keys()]) =>
    paths.reduce((sum, path) => sum + (updates.get(path)?.length ?? 0), 0);
  const fresh = (paths: Paths) => unseen(paths) > 0;
  const markAll = () => {
    if (!view) return;
    const all = new Set(seen);
    for (const list of updates.values()) for (const id of list) all.add(id);
    save(menuKey, JSON.stringify([...all]));
    save(versionKey, releases[0].version);
    setState((s) => ({ ...s, seen: all, initial: false, version: releases[0].version }));
    markAllNewsSeen(view.lab.inbox.map((n) => n.id));
  };
  return Object.assign(count, { fresh, unseen, markAll });
}
