import { useEffect, useMemo, useState } from "react";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { useI18n } from "../i18n";
import { MANUALS } from "../locales/manual";
import { navigate, useRouteParam } from "../router";
import { useKept } from "./Listing";
import { Card } from "./ui";
import "../styles/manual.css";

export function Manual() {
  const { lang, t } = useI18n();
  const manual = MANUALS[lang];
  const [query, setQuery] = useState("");
  // The chosen section is part of the address; which ones are unfolded lasts for the session.
  const asked = useRouteParam("section");
  const selected = manual.sections.some((s) => s.id === asked) ? asked! : "all";
  const setSelected = (id: string) =>
    navigate("/system/manual" + (id === "all" ? "" : "?section=" + id));
  const [kept, keep] = useKept("manual.open");
  const openIds = useMemo(
    () => new Set(kept ? kept.split(",") : [manual.sections[0].id]),
    [kept, manual.sections],
  );
  const setOpenIds = (ids: Set<string>) => keep([...ids].join(",") || "none");
  const [jump, setJump] = useState<string | null>(null);
  useEffect(() => {
    if (!jump) return;
    document.getElementById("manual-" + jump)?.scrollIntoView({ block: "start" });
    setJump(null);
  }, [jump]);

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return manual.sections
      .filter((sec) => selected === "all" || sec.id === selected)
      .map((sec) => {
        if (!normalizedQuery) return sec;
        const secMatches =
          sec.title.toLowerCase().includes(normalizedQuery) ||
          sec.summary.toLowerCase().includes(normalizedQuery);
        if (secMatches) return sec;
        const items = sec.items.filter((item) => {
          const hay = [
            item.heading,
            item.body,
            item.formula ?? "",
            ...(item.effects ?? []),
          ]
            .join(" ")
            .toLowerCase();
          return hay.includes(normalizedQuery);
        });
        return items.length ? { ...sec, items } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [manual.sections, selected, normalizedQuery]);

  const totalItems = useMemo(
    () => filtered.reduce((sum, s) => sum + s.items.length, 0),
    [filtered],
  );

  const toggleSection = (id: string) => {
    const next = new Set(openIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setOpenIds(next);
  };

  const expandAll = () =>
    setOpenIds(new Set(manual.sections.map((s) => s.id)));
  const collapseAll = () => setOpenIds(new Set());

  const jumpTo = (id: string) => {
    setOpenIds(new Set(openIds).add(id));
    setJump(id);
  };

  return (
    <Card title={manual.title}>
      <div className="manual" data-testid="user-manual">
        <div className="manual-header">
          <p className="manual-subtitle">{manual.subtitle}</p>
          <p className="hint"><strong>{t("help.about")}</strong> · {t("help.fiction")}</p>
        </div>

        <div className="manual-controls">
          <div className="manual-search-row">
            <input
              type="search"
              className="manual-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={manual.searchPlaceholder}
              aria-label={manual.searchPlaceholder}
            />
            <button type="button" className="btn" onClick={expandAll}>
              {manual.expandAll}
            </button>
            <button type="button" className="btn" onClick={collapseAll}>
              {manual.collapseAll}
            </button>
          </div>

          <div className="manual-pills" role="group" aria-label={manual.tocLabel}>
            <button
              type="button"
              className="manual-pill"
              aria-pressed={selected === "all"}
              onClick={() => setSelected("all")}
            >
              {manual.allCategories}
            </button>
            {manual.sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                className="manual-pill"
                aria-pressed={selected === sec.id}
                onClick={() => setSelected(sec.id)}
              >
                {sec.title}
              </button>
            ))}
          </div>

          <p className="manual-meta">
            <BookOpen size={14} aria-hidden style={{ verticalAlign: "-2px", marginRight: 6 }} />
            {manual.sectionCountLabel
              .replace("{s}", String(filtered.length))
              .replace("{n}", String(totalItems))}
          </p>
        </div>

        {!normalizedQuery && selected === "all" && (
          <nav className="manual-toc" aria-label={manual.tocLabel}>
            {manual.sections.map((sec) => (
              <button key={sec.id} type="button" onClick={() => jumpTo(sec.id)}>
                {sec.title}
              </button>
            ))}
          </nav>
        )}

        {filtered.length === 0 ? (
          <p className="hint">{manual.noResults}</p>
        ) : (
          <div className="manual-sections">
            {filtered.map((sec) => {
              const isOpen = !!normalizedQuery || selected !== "all" || openIds.has(sec.id);
              return (
                <section
                  key={sec.id}
                  id={"manual-" + sec.id}
                  className="manual-section"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    className="manual-section-summary"
                    aria-expanded={isOpen}
                    onClick={() => toggleSection(sec.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleSection(sec.id);
                      }
                    }}
                  >
                    <div className="manual-section-head">
                      <span>{sec.title}</span>
                      {isOpen ? (
                        <ChevronUp size={16} aria-hidden />
                      ) : (
                        <ChevronDown size={16} aria-hidden />
                      )}
                    </div>
                    <span className="manual-section-desc">{sec.summary}</span>
                  </div>
                  {isOpen && (
                    <div className="manual-section-body">
                      {sec.items.map((item) => (
                        <article key={item.heading} className="manual-item">
                          <h3>{item.heading}</h3>
                          <p>{item.body}</p>
                          {item.formula && (
                            <div className="manual-formula">
                              <span className="manual-formula-label">
                                {manual.formulaLabel}
                              </span>
                              <span>{item.formula}</span>
                            </div>
                          )}
                          {item.effects && item.effects.length > 0 && (
                            <>
                              <span className="manual-effects-label">
                                {manual.effectsLabel}
                              </span>
                              <ul className="manual-effects">
                                {item.effects.map((ef) => (
                                  <li key={ef}>{ef}</li>
                                ))}
                              </ul>
                            </>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        <p className="manual-note">{manual.note}</p>
      </div>
    </Card>
  );
}
