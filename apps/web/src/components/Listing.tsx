import { useId, useState, type ReactNode } from "react";
import { format, useI18n } from "../i18n";
import { Link, useRouteParam } from "../router";
import { readRecord, writeRecord } from "../features/returning/storage";
import "./Listing.css";

/**
 * Building blocks for pages that would otherwise grow with the career: sections
 * kept in the address, lists shown in steps, and rows that open on demand.
 */

/** The open section lives in the address (`#/career?section=history`), so links and reloads keep it. */
export function useSection<T extends string>(ids: readonly T[]): T {
  const asked = useRouteParam("section");
  return ids.find((id) => id === asked) ?? ids[0];
}

export type SectionTab<T extends string> = { id: T; label: string; count?: number };

/** The first tab is the page's plain address. */
export function SectionTabs<T extends string>({
  path,
  label,
  current,
  tabs,
}: {
  path: string;
  label: string;
  current: T;
  tabs: SectionTab<T>[];
}) {
  return (
    <nav className="tabs section-tabs" aria-label={label}>
      {tabs.map(({ id, label: text, count }, k) => (
        <Link
          key={id}
          to={k ? path + "?section=" + id : path}
          current={id === current}
          className="tab-link"
        >
          {text}
          {count !== undefined && <span className="tab-count mono">{count}</span>}
        </Link>
      ))}
    </nav>
  );
}

/** A filter that survives the reload after a release, for this browser session only. */
export function useKept(name: string): [string, (value: string) => void] {
  const key = "sm1900.list." + name;
  const [value, setValue] = useState(() => {
    const stored = readRecord(key, "session");
    return typeof stored === "string" ? stored : "";
  });
  return [
    value,
    (next) => {
      setValue(next);
      writeRecord(key, next, "session");
    },
  ];
}

/**
 * Shows a long list in steps. `filter` names the current filter: a new one starts
 * from the first step. The button stays in place at the end, so focus is not lost.
 */
export function useSteps<T>(rows: readonly T[], step: number, filter = "") {
  const { pick } = useI18n();
  const [state, setState] = useState({ filter, count: step });
  const count = state.filter === filter ? state.count : step;
  const left = rows.length - count;
  return {
    shown: rows.slice(0, count),
    more: rows.length > step && (
      <button
        type="button"
        className="btn list-more"
        onClick={() => setState({ filter, count: left > 0 ? count + step : step })}
      >
        {left > 0
          ? format(pick("Daha fazla göster · {n} kayıt kaldı|Show more · {n} left"), { n: left })
          : pick("Listeyi kısalt|Shorten the list")}
      </button>
    ),
  };
}

/** One line of a long list; its content is only built while it is open. */
export function FoldRow({
  title,
  meta,
  chip,
  children,
}: {
  title: ReactNode;
  meta?: ReactNode;
  chip?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <details className="fold-row" onToggle={(e) => e.target === e.currentTarget && setOpen(e.currentTarget.open)}>
      <summary>
        <span className="fold-text">
          <strong>{title}</strong>
          {meta && <small>{meta}</small>}
        </span>
        {chip}
      </summary>
      {open && <div className="fold-body">{children}</div>}
    </details>
  );
}

const decade = (year: number) => String(Math.floor(year / 10) * 10);

/** Decade filter for records with a year; an unknown stored decade means "all". */
export function useDecade<T>(name: string, rows: readonly T[], yearOf: (row: T) => number) {
  const { pick } = useI18n();
  const [kept, keep] = useKept(name);
  const id = useId();
  const decades = [...new Set(rows.map((r) => decade(yearOf(r))))].sort().reverse();
  const value = decades.includes(kept) ? kept : "";
  return {
    value,
    rows: value ? rows.filter((r) => decade(yearOf(r)) === value) : rows,
    select: decades.length > 1 && (
      <label className="field" htmlFor={id}>
        <span>{pick("Dönem|Decade")}</span>
        <select id={id} value={value} onChange={(e) => keep(e.target.value)}>
          <option value="">{pick("Tüm yıllar|All years")}</option>
          {decades.map((d) => (
            <option key={d} value={d}>
              {d}–{Number(d) + 9}
            </option>
          ))}
        </select>
      </label>
    ),
  };
}

/** Search text without case, accents or the Turkish dotless i. */
export const plainSearch = (s: string) =>
  s.toLocaleLowerCase("tr").normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i");
