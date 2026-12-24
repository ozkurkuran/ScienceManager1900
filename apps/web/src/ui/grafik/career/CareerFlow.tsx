import "./career.css";
import { useEffect, useRef, type ReactNode } from "react";
import { fields, names as fieldNames } from "../../../../../../packages/content";
import { LangSelect } from "../../../components/LangSelect";
import { SystemStatusBanner } from "../../../components/Shell";
import { useGame } from "../../../game/client";
import { NewCareerExtras } from "../../../features/returning/NewCareerExtras";
import { useNewCareer, type NewCareerState } from "../../../game/useNewCareer";
import { useI18n, type Lang } from "../../../i18n";
import { navigate } from "../../../router";
import { MOBILE_QUERY, useMedia } from "../../../settings";
import releases from "../../../releases.json";
import { FacadeScene, RoomScene, roomModels, useDeviceNames } from "./CareerScenes";
import { Charter, StepSeal, StepStart, StepWorld, type Go } from "./CareerSteps";

/**
 * Grafik new-career flow: full screen, own top bar, pixel scene on the left
 * and the step panel on the right (one column on mobile). State, validation
 * and start logic are shared with the Metin wizard through useNewCareer.
 */
export function GrafikNewCareer({
  onStart,
  changeLang,
}: {
  onStart: (guided: boolean) => void;
  changeLang: (lang: Lang) => void;
}) {
  const c = useNewCareer(onStart);
  const { lang } = useI18n();
  const mobile = useMedia(MOBILE_QUERY);
  const focus = useRef<string | null>(null);
  useEffect(() => {
    if (!focus.current) return;
    const el = document.getElementById(focus.current) ?? document.getElementById("gc-heading");
    focus.current = null;
    el?.focus();
    el?.scrollIntoView?.({ block: "nearest" });
  }, [c.step]);
  const go: Go = (step, target) => {
    focus.current = target ?? "gc-heading";
    c.setStep(step);
  };
  const Step = [StepStart, StepWorld, StepSeal][c.step] ?? StepStart;
  return (
    <div
      className="graphic g-career"
      data-board="AnaMenu"
      data-screen="/new"
      data-step={c.step + 1} data-mobile={mobile || undefined} lang={lang}>
      {mobile ? <MobileTop c={c} go={go} /> : <Top c={c} go={go} changeLang={changeLang} />}
      <div className="gc-stage">
        {!mobile && <Scene c={c} go={go} />}
        <main id="main" tabIndex={-1} className="gc-panel">
          <div className="gc-scroll">
            <SystemStatusBanner />
            <Step c={c} go={go} mobile={mobile} />
            <NewCareerExtras c={c} />
          </div>
          <Footer c={c} go={go} mobile={mobile} />
        </main>
      </div>
    </div>
  );
}

function useStepNames() {
  const { pick } = useI18n();
  return [
    pick("Başlangıç|Start"),
    pick("Kurum ve dünya|Institute and world"),
    pick("Kuruluş belgesi|Founding charter"),
  ];
}

function Top({ c, go, changeLang }: { c: NewCareerState; go: Go; changeLang: (lang: Lang) => void }) {
  const { t, pick } = useI18n();
  const names = useStepNames();
  return (
    <header className="gc-top">
      <span className="gc-logo">
        ScienceManager<b>1900</b>
      </span>
      <span className="gc-sep" aria-hidden>
        /
      </span>
      <b className="gc-title">{t("newGame.title")}</b>
      <small className="gc-version">v{releases[0].version}</small>
      <ol className="gc-steps" aria-label={t("wizard.step", { i: c.step + 1, n: 3 })}>
        {names.map((name, i) => {
          const state = i < c.step ? "done" : i === c.step ? "on" : "todo";
          const body = (
            <>
              <span className="gc-dot" aria-hidden>
                {i < c.step ? "✓" : i + 1}
              </span>
              {name}
            </>
          );
          return (
            <li key={i} className={state} aria-current={i === c.step ? "step" : undefined}>
              {i < c.step ? (
                <button type="button" onClick={() => go(i)}>
                  {body}
                </button>
              ) : (
                <span>{body}</span>
              )}
            </li>
          );
        })}
      </ol>
      <span className="gc-lang">
        <LangSelect onChange={changeLang} />
      </span>
      {!c.isNewPlayer && (
        <button type="button" className="gc-topbtn" onClick={() => navigate("/start")}>
          {pick("Ana menü|Main menu")}
        </button>
      )}
    </header>
  );
}

function MobileTop({ c, go }: { c: NewCareerState; go: Go }) {
  const { t, pick } = useI18n();
  return (
    <header className="gc-mtop">
      <div className="gc-mbar">
        {(c.step > 0 || !c.isNewPlayer) && (
          <button
            type="button"
            className="gc-back"
            aria-label={c.step ? pick("Önceki adım|Previous step") : t("common.cancel")}
            onClick={() => (c.step ? go(c.step - 1) : navigate("/"))}
          >
            <span aria-hidden>←</span>
          </button>
        )}
        <b>
          {t("newGame.title")} · {c.step + 1}/3
        </b>
      </div>
      <ol className="gc-progress" aria-label={t("wizard.step", { i: c.step + 1, n: 3 })}>
        {[0, 1, 2].map((i) => (
          <li key={i} className={i < c.step ? "done" : i === c.step ? "on" : ""} />
        ))}
      </ol>
    </header>
  );
}

function Scene({ c, go }: { c: NewCareerState; go: Go }) {
  const { pick, day } = useI18n();
  const names = useDeviceNames();
  const models = roomModels(c.science, c.field);
  let note: ReactNode;
  if (c.step === 0) {
    if (!c.science)
      note = (
        <>
          {pick("Klasik demo standart cihazlarla başlar:|The classic demo starts with the standard instruments:")}{" "}
          <b>{names(models)}</b>.
        </>
      );
    else if (c.field === null)
      note = pick(
        "Bir bilim dalı seç: ilk cihazın odanın ortasına yerleşir.|Choose a discipline: your first instrument goes in the middle of the room.",
      );
    else
      note = (
        <>
          <b className="gc-gold">{pick(fieldNames[fields[c.field]])}</b>{" "}
          {pick("seçildi. İlk cihazın odanın ortasında:|selected. Your first instrument stands in the middle of the room:")}{" "}
          <b>{names(models)}</b>.{" "}
          {pick("Dal, ilk araştırma konularını ve ilk cihazı belirler.|The field sets your first research topics and first instrument.")}
        </>
      );
  } else if (c.step === 1)
    note = pick(
      "Kapıdaki levha yazdıkça değişir. Bu ad mektuplarda, dergilerde ve rakiplerin haberlerinde görünür.|The door plate changes as you type. This name appears in letters, journals and rivals' news.",
    );
  else
    note = pick(
      "Belgedeki her satırın kalemine basarak geri dönüp değiştirebilirsin. Mühürlenince kariyer başlar.|Press the pencil on any line to go back and change it. The career starts once the charter is sealed.",
    );
  return (
    <section className={"gc-scene gc-scene-" + (c.step + 1)} aria-label={pick("Sahne|Scene")}>
      {c.step === 0 && (
        <>
          <div className="gc-scene-title">
            <span className="gc-mono">{day(0)}</span>
            <b>{pick("Kiralık bir oda, bir kurucu|A rented room, a founder")}</b>
          </div>
          <RoomScene models={models} glow={c.science && c.field !== null} />
        </>
      )}
      {c.step === 1 && <FacadeScene lab={c.identity.lab} founder={c.identity.founder} />}
      {c.step === 2 && (
        <div className="gc-desk">
          <Charter c={c} go={go} />
        </div>
      )}
      <p className="gc-note">{note}</p>
    </section>
  );
}

function Footer({ c, go, mobile }: { c: NewCareerState; go: Go; mobile: boolean }) {
  const g = useGame();
  const { t, pick } = useI18n();
  const names = useStepNames();
  const canNext = c.step === 0 ? c.hasField : c.valid && c.hasField;
  return (
    <footer className="gc-foot">
      {c.step === 0 && c.isNewPlayer ? (
        <button type="button" className="gc-btn" onClick={() => navigate("/system")}>
          {pick("Kayıt yükle|Load a save")}
        </button>
      ) : c.step === 0 ? (
        !mobile && (
          <button type="button" className="gc-btn" onClick={() => navigate("/")}>
            {t("common.cancel")}
          </button>
        )
      ) : (
        <button type="button" className="gc-btn" onClick={() => go(c.step - 1)}>
          {t("wizard.back")}
        </button>
      )}
      {!mobile && <span className="gc-grow" />}
      {c.step === 0 && !g.room && (
        <button
          type="button"
          className="gc-btn"
          disabled={!c.hasField || c.disabled}
          title={pick(
            "Önerilen kurum adı, Standart senaryo, Normal zorluk|Suggested institute name, Standard scenario, Normal difficulty",
          )}
          onClick={c.startWithDefaults}
        >
          {mobile ? pick("Hızlı başla|Quick start") : pick("Hızlı başlangıç · hemen oyna|Quick start · play now")}
        </button>
      )}
      {c.step < 2 ? (
        <button
          type="button"
          className="gc-btn gc-primary"
          aria-label={t("wizard.next")}
          disabled={!canNext}
          onClick={() => go(c.step + 1)}
        >
          {t("wizard.next")}
          {!mobile && <span aria-hidden> · {names[c.step + 1]}</span>}
        </button>
      ) : (
        <button
          type="button"
          className="gc-btn gc-seal-btn"
          disabled={!c.valid || !c.hasField || g.isBusy || !!g.room}
          onClick={c.start}
        >
          {pick("Mühürle ve kariyeri başlat|Seal and start career")}
        </button>
      )}
    </footer>
  );
}
