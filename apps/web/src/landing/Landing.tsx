// Landing page for game.mikroscix.com ("/"). The game itself lives at /play.
//
// Everything that moves here is either a CSS transition switched on by an
// IntersectionObserver, or one passive scroll listener that writes a single
// CSS variable and one text node (no React re-render while scrolling).
// prefers-reduced-motion shows every element in its final state.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import "@fontsource/source-serif-4/latin-600.css";
import "@fontsource/source-serif-4/latin-ext-600.css";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-ext-400.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-sans/latin-ext-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-ext-400.css";
import "./landing.css";
import { hasCurrentSave } from "../game/saveDatabase";
import { CAREER_END, COPY, ERA_COLUMNS, ERAS, FIELDS, FIRST_YEAR, GITHUB, LAST_YEAR, PEOPLE } from "./copy";
import type { Lang } from "./copy";

type CopyKey = Exclude<keyof typeof COPY, "stages" | "stageAlt" | "eraAlt">;
type Translate = (key: CopyKey) => string;

const A = import.meta.env.BASE_URL + "assets/v4/";
const ERA_IMG: Record<number, readonly [string, string]> = {
  1900: ["sc_lab1900.jpg", "sc_lab_m.jpg"],
  1955: ["sc_lab1955.jpg", "sc_lab1955_m.jpg"],
  2020: ["sc_lab2020.jpg", "sc_lab2020_m.jpg"],
  2041: ["sc_future.jpg", "sc_future_m.jpg"],
};

/** Turkish for visitors from Turkey, English for everyone else. A language
 * the player already chose (shared with the game's own setting) wins. */
export function landingLanguage(): Lang {
  try {
    const saved = localStorage.lang as string | undefined;
    if (saved) return saved === "tr" ? "tr" : "en";
  } catch {
    /* storage may be blocked */
  }
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  if (langs.some((l) => l?.toLowerCase().startsWith("tr"))) return "tr";
  try {
    if (Intl.DateTimeFormat().resolvedOptions().timeZone === "Europe/Istanbul") return "tr";
  } catch {
    /* no Intl time zone */
  }
  return "en";
}

const reduced = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function initials(name: string) {
  const parts = name.split(/[\s-]+/).filter(Boolean);
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Adds .is-in to every [data-reveal] element once it scrolls into view. */
function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (reduced() || typeof IntersectionObserver !== "function") {
      items.forEach((i) => i.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, [root]);
}

/** True while the element is at least partly on screen. */
function useInView<T extends HTMLElement>(margin = "0px") {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== "function") return setInView(true);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, inView] as const;
}

/** Page scroll drives the year through the career, 1900 to 2100: one CSS
 * variable on the root and one text node, updated at most once per frame. */
function useScrollYear(root: React.RefObject<HTMLElement | null>, year: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;
    let last = -1;
    const update = () => {
      frame = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const p = Math.min(1, Math.max(0, scrollY / max));
      el.style.setProperty("--lp-p", p.toFixed(4));
      const y = Math.round(FIRST_YEAR + p * (CAREER_END - FIRST_YEAR));
      if (y !== last && year.current) {
        year.current.textContent = String(y);
        last = y;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [root, year]);
}

function Picture({ file, mobile, alt, eager, className }: { file: string; mobile?: string; alt: string; eager?: boolean; className?: string }) {
  return (
    <picture>
      {mobile ? <source media="(max-width: 700px)" srcSet={A + mobile} /> : null}
      <img
        className={className}
        src={A + file}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : undefined}
      />
    </picture>
  );
}

function Telegram({ lang, t }: { lang: Lang; t: Translate }) {
  const text = t("telegramBody");
  const [ref, inView] = useInView<HTMLDivElement>("0px 0px -20% 0px");
  const [started, setStarted] = useState(false);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (inView) setStarted(true);
  }, [inView]);
  useEffect(() => setShown((n) => (n > 0 ? text.length : 0)), [lang, text.length]);
  useEffect(() => {
    if (!started) return;
    if (reduced()) return setShown(text.length);
    if (shown >= text.length) return;
    const id = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 450 : 38);
    return () => clearTimeout(id);
  }, [started, shown, text]);
  const done = shown >= text.length;
  return (
    <div className="lp-telegram" ref={ref}>
      <div className="lp-telegram-band">
        <span>{t("telegram")}</span>
        <span>{t("d18")}</span>
      </div>
      <p className="lp-telegram-from">{t("telegramFrom")}</p>
      <p className="lp-telegram-body" aria-label={text + " STOP"}>
        <span aria-hidden="true">
          {text.slice(0, shown)}
          {done ? <em> STOP</em> : <i className="lp-caret" />}
        </span>
      </p>
      <div className={"lp-telegram-stamps" + (done ? " is-done" : "")}>
        <span>
          <small>{t("telegramEvent")}</small>
          {t("d11")}
        </span>
        <span>
          <small>{t("telegramArrive")}</small>
          {t("d18")}
        </span>
        <span className="lp-delay">
          <small>{t("telegramDelay")}</small>
          {t("telegramWeek")}
        </span>
      </div>
    </div>
  );
}

function Eras({ lang, t }: { lang: Lang; t: Translate }) {
  const [era, setEra] = useState<number>(1900);
  const [held, setHeld] = useState(false);
  const [ref, inView] = useInView<HTMLDivElement>();
  useEffect(() => {
    if (!inView || held || reduced()) return;
    const id = setTimeout(() => setEra((e) => ERAS[(ERAS.indexOf(e as (typeof ERAS)[number]) + 1) % ERAS.length]), 4200);
    return () => clearTimeout(id);
  }, [inView, held, era]);
  const i = lang === "tr" ? 0 : 1;
  const eraLabel = (y: number) => (y > LAST_YEAR ? `${y} · ${t("fiction")}` : String(y));
  return (
    <div className="lp-eras" ref={ref}>
      <div className="lp-tabs" role="group" aria-label={t("erasPick")}>
        {ERAS.map((y) => (
          <button
            key={y}
            type="button"
            aria-pressed={y === era}
            onClick={() => {
              setHeld(true);
              setEra(y);
            }}
          >
            {eraLabel(y)}
          </button>
        ))}
      </div>
      <div className="lp-era-stage">
        {ERAS.map((y, k) => (
          <div key={y} className={"lp-era-frame" + (y === era ? " is-on" : "")} aria-hidden={y !== era}>
            <Picture file={ERA_IMG[y][0]} mobile={ERA_IMG[y][1]} alt={COPY.eraAlt[k][i]} />
          </div>
        ))}
        <span className="lp-era-year" aria-live="polite">
          {era}
          {era > LAST_YEAR ? <small> · {t("fiction")}</small> : null}
        </span>
      </div>
    </div>
  );
}

export function Landing() {
  const playHref = import.meta.env.BASE_URL + "play";
  const [lang, setLang] = useState<Lang>(landingLanguage);
  const [hasSave, setHasSave] = useState(false);
  useEffect(() => {
    void hasCurrentSave().then(setHasSave);
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  const i = lang === "tr" ? 0 : 1;
  const t: Translate = (key) => COPY[key][i];
  const root = useRef<HTMLDivElement>(null);
  const yearRef = useRef<HTMLSpanElement>(null);
  useReveal(root);
  useScrollYear(root, yearRef);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = COPY.title[i];
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = COPY.description[i];
  }, [lang, i]);

  const pick = (l: Lang) => {
    setLang(l);
    try {
      localStorage.lang = l;
    } catch {
      /* storage may be blocked */
    }
  };

  const newHref = playHref + "#/new";
  const primary = (
    <a className="lp-btn lp-btn-primary" href={playHref}>
      {t(hasSave ? "resume" : "play")} <ArrowRight aria-hidden="true" size={18} />
    </a>
  );
  const ladder = t("ladder").split("|");

  const section = (id: string, kicker: string, title: string, children: ReactNode, aside?: string, tone?: string) => (
    <section id={id} className={"lp-section" + (tone ? " " + tone : "")} aria-labelledby={id + "-h"}>
      <div className="lp-wrap">
        <header className="lp-head" data-reveal>
          <div>
            <p className="lp-kicker">{kicker}</p>
            <h2 id={id + "-h"}>{title}</h2>
          </div>
          {aside ? <p className="lp-aside">{aside}</p> : null}
        </header>
        {children}
      </div>
    </section>
  );

  return (
    <div className="lp" ref={root}>
      <a className="lp-skip" href="#lp-main">
        {t("skip")}
      </a>
      <header className="lp-bar">
        <div className="lp-wrap lp-bar-in">
          <a className="lp-logo" href="#lp-top" aria-label="ScienceManager1900">
            ScienceManager<span>1900</span>
          </a>
          <span className="lp-clock" aria-hidden="true">
            <span className="lp-clock-label">{t("yearNow")}</span>
            <span ref={yearRef}>1900</span>
          </span>
          <nav className="lp-nav" aria-label="ScienceManager1900">
            <a href="#dallar">{t("navFields")}</a>
            <a href="#arsiv">{t("navPeople")}</a>
            <a href="#oyun">{t("navHow")}</a>
            <a href="#acik">{t("navOpen")}</a>
          </nav>
          <div className="lp-lang" role="group" aria-label={t("langLabel")}>
            <button type="button" aria-pressed={lang === "tr"} onClick={() => pick("tr")} lang="tr">
              TR
            </button>
            <button type="button" aria-pressed={lang === "en"} onClick={() => pick("en")} lang="en">
              EN
            </button>
          </div>
          <a className="lp-btn lp-btn-primary lp-btn-small" href={playHref}>
            {hasSave ? t("resume") : t("play")}
          </a>
        </div>
        <div className="lp-rail" aria-hidden="true">
          <span />
        </div>
      </header>

      <main id="lp-main">
        <section className="lp-hero" id="lp-top" aria-labelledby="lp-hero-h">
          <div className="lp-dust" aria-hidden="true" />
          <div className="lp-wrap lp-hero-in">
            <div className="lp-hero-copy">
              <p className="lp-kicker lp-rise">{t("kicker")}</p>
              <h1 id="lp-hero-h" className="lp-rise">
                <span>{t("heroA")}</span> <span className="lp-hero-b">{t("heroB")}</span>
              </h1>
              <p className="lp-lead lp-rise">{t("heroText")}</p>
              <div className="lp-cta lp-rise">
                {primary}
                {hasSave ? (
                  <a className="lp-btn lp-btn-ghost" href={newHref}>
                    {t("newGame")}
                  </a>
                ) : (
                  <a className="lp-btn lp-btn-ghost" href="#oyun">
                    {t("navHow")}
                  </a>
                )}
              </div>
              <p className="lp-note lp-rise">{t("heroNote")}</p>
            </div>
            <figure className="lp-hero-art lp-rise">
              <div className="lp-hero-frame">
                <span className="lp-glow" aria-hidden="true" />
                <Picture file="sc_lab1900.jpg" mobile="sc_lab_m.jpg" alt={t("heroAlt")} eager className="lp-hero-img" />
                <figcaption>
                  <b>1900</b> {t("heroBadge")}
                </figcaption>
              </div>
              <div className="lp-card lp-hero-card" aria-label={t("archive") + ": Lise Meitner"}>
                <p className="lp-card-top">
                  <span>{t("archive")}</span>
                  <span>1900–1914</span>
                </p>
                <div className="lp-card-who">
                  <span className="lp-mono">LM</span>
                  <span>
                    <b>Lise Meitner</b>
                    <small>{PEOPLE[1].subject[i]}</small>
                  </span>
                </div>
                <p className="lp-card-hire">{t("hire")}</p>
              </div>
            </figure>
          </div>
          <div className="lp-wrap">
            <div className="lp-ruler" aria-hidden="true">
              <span className="lp-ruler-fill" />
              {[FIRST_YEAR, 1940, 1980, 2020, 2060, CAREER_END].map((y) => (
                <span key={y}>{y}</span>
              ))}
            </div>
          </div>
        </section>

        {section(
          "dallar",
          t("fieldsKicker"),
          t("fieldsTitle"),
          <>
            <div className="lp-tl" role="table" aria-label={t("fieldsKicker")}>
              <div className="lp-tl-row lp-tl-headrow" role="row">
                <span role="columnheader">{t("fieldsHead")}</span>
                {ERA_COLUMNS.map((c) => (
                  <span key={c} role="columnheader">
                    {c}
                  </span>
                ))}
              </div>
              {FIELDS.map((f, r) => (
                <div className="lp-tl-row" role="row" key={f.id} style={{ ["--c" as string]: f.color }}>
                  <span className="lp-tl-name" role="rowheader">
                    <i aria-hidden="true" />
                    {f.name[i]}
                  </span>
                  {f.cells.map(([y, tr, en], k) => (
                    <span
                      className="lp-tl-cell"
                      role="cell"
                      key={y}
                      data-reveal
                      style={{ ["--d" as string]: `${k * 90 + r * 40}ms` }}
                    >
                      <small>{y}</small>
                      {lang === "tr" ? tr : en}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <p className="lp-fine" data-reveal>
              {t("fieldsNote")}
            </p>
          </>,
          t("fieldsText"),
          "lp-tone",
        )}

        {section(
          "arsiv",
          t("peopleKicker"),
          t("peopleTitle"),
          <ul className="lp-people">
            {PEOPLE.map((p, k) => (
              <li key={p.name} className="lp-card" data-reveal style={{ ["--d" as string]: `${(k % 4) * 80}ms` }}>
                <p className="lp-card-top">
                  <span>{t("archive")}</span>
                  <span>{p.era}</span>
                </p>
                <div className="lp-card-who">
                  <span className="lp-mono">{initials(p.name)}</span>
                  <b>{p.name}</b>
                </div>
                <p className="lp-card-sub">{p.subject[i]}</p>
                <span className="lp-chip">{p.field[i]}</span>
              </li>
            ))}
          </ul>,
          t("peopleText"),
        )}

        {section(
          "oyun",
          t("howKicker"),
          t("howTitle"),
          <div className="lp-steps">
            <article className="lp-step" data-reveal>
              <p className="lp-step-n">{t("step1")}</p>
              <h3>{t("step1Title")}</h3>
              <p>{t("step1Text")}</p>
              <div className="lp-ladder" aria-label={ladder.join(", ")}>
                {ladder.map((l, k) => (
                  <span key={l} style={{ ["--k" as string]: k }} className={k < 3 ? "is-up" : undefined}>
                    <i />
                    <small>{l}</small>
                  </span>
                ))}
              </div>
              <div className="lp-devices">
                {["dev_prizma.png", "dev_galvanometre.png", "dev_mikroskop.png", "dev_osiloskop.png"].map((d) => (
                  <img key={d} src={A + d} alt="" loading="lazy" decoding="async" />
                ))}
                <small>{t("devices")}</small>
              </div>
            </article>
            <article className="lp-step" data-reveal style={{ ["--d" as string]: "120ms" }}>
              <p className="lp-step-n">{t("step2")}</p>
              <h3>{t("step2Title")}</h3>
              <p>{t("step2Text")}</p>
              <Telegram lang={lang} t={t} />
            </article>
            <article className="lp-step" data-reveal style={{ ["--d" as string]: "240ms" }}>
              <p className="lp-step-n">{t("step3")}</p>
              <h3>{t("step3Title")}</h3>
              <p>{t("step3Text")}</p>
              <div className="lp-journal">
                <p className="lp-journal-mast">
                  <span>Annales Polaris</span>
                  <span>1901</span>
                </p>
                <p className="lp-journal-field">{t("journalField")}</p>
                <p className="lp-journal-title">{t("journalTitle")}</p>
                <p className="lp-journal-abs">
                  <b>{t("journalAbstract")}</b> {t("journalText")}
                </p>
                <div className="lp-journal-stats">
                  <span>
                    <b>6</b> {t("journalWeeks")}
                  </span>
                  <span>
                    <b className="lp-count">3</b> {t("journalCited")}
                  </span>
                </div>
                <span className="lp-stamp" aria-hidden="true">
                  1901
                </span>
              </div>
            </article>
          </div>,
          undefined,
          "lp-tone",
        )}

        {section(
          "kurum",
          t("growKicker"),
          t("growTitle"),
          <ol className="lp-grow">
            {COPY.stages.map((s, k) => {
              const [name, text] = s[i].split("|");
              return (
                <li key={k} data-reveal style={{ ["--d" as string]: `${k * 260}ms` }}>
                  <div className="lp-grow-art">
                    <img src={`${A}gr_fac${k + 1}.png`} alt={COPY.stageAlt[k][i]} loading="lazy" decoding="async" />
                  </div>
                  <p className="lp-step-n">
                    {t("stage")} {k + 1}
                  </p>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </li>
              );
            })}
          </ol>,
        )}

        {section("donemler", t("erasKicker"), t("erasTitle"), <Eras lang={lang} t={t} />, t("erasText"), "lp-tone")}

        <section id="acik" className="lp-section" aria-label={t("navOpen")}>
          <div className="lp-wrap lp-open">
            <article data-reveal>
              <h3>{t("open1")}</h3>
              <p>{t("open1Text")}</p>
            </article>
            <article data-reveal style={{ ["--d" as string]: "100ms" }}>
              <h3>{t("open2")}</h3>
              <p>{t("open2Text")}</p>
            </article>
            <article data-reveal style={{ ["--d" as string]: "200ms" }} className="lp-open-gh">
              <h3>{t("open3")}</h3>
              <p>{t("open3Text")}</p>
              <a className="lp-btn lp-btn-ghost lp-btn-small" href={GITHUB} target="_blank" rel="noopener">
                {t("github")} <ExternalLink aria-hidden="true" size={15} />
              </a>
            </article>
          </div>
        </section>

        <section className="lp-end" aria-labelledby="lp-end-h">
          <Picture file="sc_future.jpg" mobile="sc_future_m.jpg" alt="" className="lp-end-img" />
          <div className="lp-end-in" data-reveal>
            <p className="lp-kicker">{t("endKicker")}</p>
            <h2 id="lp-end-h">{t("endTitle")}</h2>
            <p>{t("endText")}</p>
            <div className="lp-cta lp-cta-center">{primary}</div>
          </div>
        </section>
      </main>

      <footer className="lp-foot">
        <div className="lp-wrap lp-foot-in">
          <span>ScienceManager1900 · game.mikroscix.com</span>
          <a href={GITHUB} target="_blank" rel="noopener">
            GitHub
          </a>
          <span className="lp-foot-by">{t("byline")}</span>
        </div>
      </footer>
    </div>
  );
}
