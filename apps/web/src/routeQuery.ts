/** Pure hash-route helpers, kept free of React so tests can run them in node. */

/**
 * Splits a hash route into its path and query (`/research/3?tab=publish`).
 * Route matching uses the path only, so a query never changes which screen opens.
 */
export function splitRoute(raw: string): { path: string; query: URLSearchParams } {
  const at = raw.indexOf("?");
  const path = (at < 0 ? raw : raw.slice(0, at)) || "/";
  return { path, query: new URLSearchParams(at < 0 ? "" : raw.slice(at + 1)) };
}
