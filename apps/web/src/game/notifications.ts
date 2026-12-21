import { useEffect, useMemo, useState } from "react";
import type { View } from "../../../../packages/engine";
import type { Command } from "../../../../packages/contracts";
import releases from "../releases.json";
import { markAllNewsSeen, menuKey, seenEvent, seenNews } from "./read";
import { marketModels } from "./selectors";

const destinations: Record<string, string> = {
  trained: "/staff",
  installed: "/labs",
  broken: "/devices/workshop",
  expanded: "/campus",
  accepted: "/network",
  declined: "/network",
  attended: "/congress",
  presented: "/congress",
  succession: "/career",
  prize: "/honors",
  era: "/knowledge",
  funded: "/finance/funds",
  denied: "/finance/funds",
  low: "/finance",
  bankrupt: "/finance",
  published: "/publications",
  cited: "/publications",
  joint: "/publications",
  priority: "/publications",
};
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

/** Above this many unread updates the menus offer "mark all read". */
export const MARK_ALL_THRESHOLD = 20;

export type MenuCount = ((
  paths?: string[],
  exclude?: readonly string[],
) => number) & {
  /** Acknowledges every current update: menu counters and inbox reports. */
  markAll: () => void;
};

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
      for (const n of view.lab.inbox) {
        if (state.read.has(n.id)) continue;
        const id = "news:" + n.id;
        add("/inbox", id);
        const path =
          n.source !== view.lab.id
            ? "/literature"
            : (destinations[n.kind] ?? (n.q >= 0 ? "/research" : null));
        if (path) add(path, id);
      }
      const started = new Set(view.lab.projects.map((p) => p.q));
      for (const q of view.available)
        if (!started.has(q)) add("/research/proposals", "topic:" + q);
      for (const c of acts) {
        if (c.type === "grant")
          add("/finance/funds", `grant:${c.i}:${view.lab.grants[c.i!]}`);
        if (c.type === "basicCall" || c.type === "facilityCall")
          add("/finance/funds", `${c.type}:${c.q}:${view.lab.nextCall ?? 0}`);
      }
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
  // One report can appear in the inbox and in the section it concerns.
  const count = (paths?: string[], exclude: readonly string[] = []) => {
    if (paths?.length === 1) return updates.get(paths[0])?.length ?? 0;
    const ids = new Set<string>();
    for (const [path, list] of updates)
      if (!paths || paths.includes(path)) for (const id of list) ids.add(id);
    for (const path of exclude)
      for (const id of updates.get(path) ?? []) ids.delete(id);
    return ids.size;
  };
  const markAll = () => {
    if (!view) return;
    const all = new Set(seen);
    for (const list of updates.values()) for (const id of list) all.add(id);
    save(menuKey, JSON.stringify([...all]));
    save(versionKey, releases[0].version);
    setState((s) => ({ ...s, seen: all, initial: false, version: releases[0].version }));
    markAllNewsSeen(view.lab.inbox.map((n) => n.id));
  };
  return Object.assign(count, { markAll });
}
