import { useState } from "react";

const KEY = "sm1900.shown.";

/**
 * How many rows of a long list are open. Kept for the visit, so returning
 * from a record finds the list as long as it was and the scroll position fits.
 */
export function useShown(list: string, page: number) {
  const [count, setCount] = useState(() => {
    try {
      return Math.max(page, Number(sessionStorage.getItem(KEY + list)) || 0);
    } catch {
      return page;
    }
  });
  const more = () => {
    const next = count + page;
    setCount(next);
    try {
      sessionStorage.setItem(KEY + list, String(next));
    } catch {
      /* storage unavailable: the length lasts until the page is left */
    }
  };
  return [count, more] as const;
}
