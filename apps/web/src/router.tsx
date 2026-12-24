import { useSyncExternalStore } from "react";
import type { ReactNode, MouseEvent } from "react";
import { splitRoute } from "./routeQuery";

export { splitRoute };

/** Hash routes keep static hosting and the offline service worker simple. */
const read = () => decodeURI(location.hash.replace(/^#/, "")) || "/";

const lesson = "/first-paper";
function usePath() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("hashchange", cb);
      return () => window.removeEventListener("hashchange", cb);
    },
    read,
    () => "/",
  );
}

export function useTutorial() {
  const path = splitRoute(usePath()).path;
  return path === lesson || path.startsWith(lesson + "/");
}

export function useRoute(): string {
  const path = splitRoute(usePath()).path;
  return path === lesson ? "/" : path.startsWith(lesson + "/") ? path.slice(lesson.length) : path;
}

/** One value of the current route's query, e.g. `useRouteParam("tab")` on `#/research/3?tab=publish`. */
export function useRouteParam(name: string): string | null {
  return splitRoute(usePath()).query.get(name);
}

export function navigate(path: string) {
  if ((read() === lesson || read().startsWith(lesson + "/")) && (path.startsWith("/research") || path === "/more"))
    path = lesson + path;
  if (read() !== path) location.hash = path;
  window.scrollTo({ top: 0 });
}

/**
 * Puts the selected item of a list in the address (`null` removes it). The
 * entry is replaced, so Back leaves the page and the scroll position stays.
 */
export function setRouteParam(name: string, value: string | null) {
  const { path, query } = splitRoute(read());
  if (value === null) query.delete(name);
  else query.set(name, value);
  const text = [...query].map(([k, x]) => k + "=" + x).join("&");
  history.replaceState(history.state, "", "#" + path + (text && "?" + text));
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export function match(route: string, pattern: string): string[] | null {
  const a = splitRoute(route).path.split("/").filter(Boolean);
  const p = pattern.split("/").filter(Boolean);
  if (a.length !== p.length) return null;
  const params: string[] = [];
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(":")) params.push(a[i]);
    else if (p[i] !== a[i]) return null;
  }
  return params;
}

export function Link({
  to,
  children,
  className,
  current,
  ...rest
}: {
  to: string;
  children: ReactNode;
  className?: string;
  current?: boolean;
  "aria-label"?: string;
  "data-group"?: string;
  "data-next-step"?: string;
  title?: string;
}) {
  return (
    <a
      href={"#" + to}
      className={className}
      aria-current={current ? "page" : undefined}
      onClick={(e: MouseEvent) => {
        if (e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
