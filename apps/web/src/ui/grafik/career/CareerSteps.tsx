import { starts, type Start } from "../../../../../../packages/contracts";
import { DIFFICULTY, scenarios } from "../../../../../../packages/engine";
import { fields, names as fieldNames } from "../../../../../../packages/content";
import { useGame } from "../../../game/client";
import { labName } from "../../../game/identity";
import { freshSeed, MAX_SEED, NAME_MAX, type NewCareerState } from "../../../game/useNewCareer";
import { useI18n } from "../../../i18n";
import { navigate } from "../../../router";
import { DIFFICULTIES } from "../../../screens/System";
import { BrassPlate, DeviceSprite, firstModels, plain, RoomScene, roomModels } from "./CareerScenes";
import { v4Bust } from "../v4/assets";
const ece = v4Bust("ece");

export type Go = (step: number, focus?: string) => void;
type Props = { c: NewCareerState; go: Go; mobile: boolean };

const SOON =
  "Astronomi, yer bilimleri, elektrik-elektronik, makine, malzeme, bilgisayar bilimleri, yapay zeka, nanoteknoloji, enerji, biyomedikal, tarım, çevre, sinir bilimleri, farmakoloji, psikoloji, havacılık ve uzay, enstrümantasyon|Astronomy, Earth sciences, electrical engineering, mechanical engineering, materials, computer science, AI, nanotechnology, energy, biomedical engineering, agriculture, environment, neuroscience, pharmacology, psychology, aerospace, instrumentation";

export function useStartLabel() {
  const { pick } = useI18n();
  return (guided: boolean) =>
    guided ? pick("Öğreticili oyun|Tutorial") : pick("Serbest oyun|Free play");
}

function Heading({ step, title }: { step: number; title: string }) {
  const { t } = useI18n();
  return (
    <div className="gc-head">
      <p className="gc-eyebrow">{t("wizard.step", { i: step + 1, n: 3 })}</p>
      <h1 id="gc-heading" tabIndex={-1}>
        {title}
      </h1>
    </div>
  );
}

/** Step 1 · Başlangıç: tutorial or free play, first field, career type. */
export function StepStart({ c, mobile }: Props) {
  const g = useGame();
  const { t, pick } = useI18n();
  const startLabel = useStartLabel();
  const title = pick("Nasıl başlamak istersin?|How would you like to start?");
  return (
    <>
      <Heading step={0} title={title} />
      {mobile && (
        <div className="gc-mscene">
          <RoomScene models={roomModels(c.science, c.field)} glow={c.science && c.field !== null} />
        </div>
      )}
      <div className="gc-modes" role="radiogroup" aria-labelledby="gc-heading">
        {[true, false].map((withGuide) => (
          <label key={String(withGuide)} className={"gc-mode" + (c.guided === withGuide ? " on" : "")}>
            <input
              type="radio"
              name="startMode"
              id={"gc-mode-" + withGuide}
              value={withGuide ? "tutorial" : "free"}
              aria-label={startLabel(withGuide)}
              checked={c.guided === withGuide}
              onChange={() => c.setGuided(withGuide)}
            />
            {withGuide ? (
              <img className="gc-portrait" src={ece} alt="" width={48} height={64} />
            ) : (
              <span className="gc-flag" aria-hidden>
                ⚑
              </span>
            )}
            <span className="gc-mode-text">
              <b>{startLabel(withGuide)}</b>
              <span>
                {withGuide
                  ? pick(
                      "İlk makaleni Dr. Bilge ile adım adım yayımla. Bölümler yayın yaptıkça açılır. İstediğin an serbest oyuna geçebilirsin.|Publish your first paper step by step with Dr. Sage. Sections open as you publish. Switch to free play at any time.",
                    )
                  : pick("Rehber kapalı başlar. Tüm menüler hemen açık.|The guide starts closed. All menus are open at once.")}
              </span>
              {withGuide && <span className="gc-chip">{pick("İlk kez oynuyorsan|Playing for the first time")}</span>}
            </span>
          </label>
        ))}
      </div>
      {c.science && (
        <fieldset className="gc-fields">
          <legend className="gc-label">{pick("Başlangıç bilim dalı|Starting discipline")}</legend>
          <p className="gc-hint">
            {pick(
              "Tek dala odaklanırsan daha hızlı çalışırsın. Sonradan başka dallara da geçebilirsin.|Focusing on one field speeds up research. You can expand into other fields later.",
            )}
          </p>
          <div className="gc-field-grid">
            {fields.map((f, i) => (
              <label key={f} className={"gc-field" + (c.field === i ? " on" : "")}>
                <input
                  type="radio"
                  name="field"
                  id={"gc-field-" + i}
                  checked={c.field === i}
                  onChange={() => c.setField(i)}
                />
                <DeviceSprite models={firstModels(i)} />
                <span>{pick(fieldNames[f])}</span>
              </label>
            ))}
            {mobile && (
              <span className="gc-field gc-soon-tile" aria-hidden>
                {pick("Uzman aldıkça açılır · 17 dal|Opens as you hire · 17 fields")}
              </span>
            )}
          </div>
          {c.field === null && (
            <p className="gc-hint gc-need" role="status">
              {pick("Devam etmek için bir dal seç.|Choose a field to continue.")}
            </p>
          )}
          <details className="gc-soon">
            <summary>{pick("Uzman aldıkça açılır · 17 dal|Opens as you hire · 17 fields")}</summary>
            <p>{plain(pick(SOON))}</p>
          </details>
        </fieldset>
      )}
      <div className="gc-type">
        <span>
          <label htmlFor="gc-career-type">{pick("Kariyer türü|Career type")}</label>
          <b>{t(c.science ? "mode.science" : "mode.classic")}</b>
          <small>{t(c.science ? "newGame.scienceHint" : "newGame.classicHint")}</small>
        </span>
        <select
          id="gc-career-type"
          value={c.science ? "science" : "classic"}
          onChange={(e) => c.setScience(e.target.value === "science")}
        >
          <option value="science">{pick("Bilim kariyeri|Science career")}</option>
          <option value="classic">{t("mode.classic")}</option>
        </select>
      </div>
      {!g.room && <QuickOptions c={c} />}
    </>
  );
}

/** The other quick starts of the Metin wizard: last settings, replay, random career. */
function QuickOptions({ c }: { c: NewCareerState }) {
  const { t, pick } = useI18n();
  const startLabel = useStartLabel();
  const previous = c.previous;
  return (
    <details className="gc-more quick-career">
      <summary>{pick("Hızlı başlangıç|Quick start")}</summary>
      <p className="gc-hint">
        {startLabel(c.guided)}{!c.isNewPlayer && " · " + t("newGame.overwrite")}
      </p>
      <div className="gc-row gc-wrap">
        {previous && (
          <>
            <button
              type="button"
              className="gc-btn"
              disabled={c.disabled}
              onClick={() => c.launch({ ...previous, seed: freshSeed() })}
            >
              {pick("Son ayarlarımla yeni dünya|New world with current settings")}
            </button>
            <button type="button" className="gc-btn" disabled={c.disabled} onClick={() => c.launch(previous)}>
              {pick("Aynı dünyayı yeniden oyna|Replay this world")} · {previous.seed}
            </button>
          </>
        )}
        <button type="button" className="gc-btn" disabled={c.disabled} onClick={c.startRandom}>
          {pick("Rastgele kariyer başlat|Start a random career")}
        </button>
        <button
          type="button"
          className="gc-btn"
          onClick={(e) => {
            e.currentTarget.closest("details")!.open = false;
            document
              .querySelector<HTMLElement>(c.science ? 'input[name="field"]' : "#gc-career-type")
              ?.focus();
          }}
        >
          {pick("Özel kariyer oluştur|Create a custom career")}
        </button>
      </div>
    </details>
  );
}

const WORDS = {
  cash: ["bol|plenty", "az|little"],
  grant: ["kolay|easier", "zor|harder"],
  failure: ["sık|frequent", "seyrek|rare"],
} as const;
/** Qualitative word for a difficulty factor compared with normal (engine data). */
function word(d: 0 | 1 | 2, key: keyof typeof WORDS) {
  const f = DIFFICULTY[d][key],
    base = DIFFICULTY[1][key];
  return f === base ? "dengeli|balanced" : f > base ? WORDS[key][0] : WORDS[key][1];
}
const DIFF_ROWS: [string, keyof typeof WORDS][] = [
  ["Başlangıç parası|Starting money", "cash"],
  ["Fon kabulü|Grant acceptance", "grant"],
  ["Cihaz arızası|Equipment breakdowns", "failure"],
];

/** Step 2 · Kurum ve dünya: names, difficulty, scenario and world seed. */
export function StepWorld({ c, go, mobile }: Props) {
  const { t, pick, lang } = useI18n();
  const startLabel = useStartLabel();
  return (
    <>
      <div className="gc-head">
        <p className="gc-eyebrow">
          {t("wizard.step", { i: 2, n: 3 })} ·{" "}
          <button type="button" className="gc-answer" onClick={() => go(0)}>
            {startLabel(c.guided)} · {c.science ? c.selected : t("mode.classic")} <span aria-hidden>✎</span>
          </button>
        </p>
        <h1 id="gc-heading" tabIndex={-1}>
          {pick("Kurumun ve dünyan|Your institute and world")}
        </h1>
      </div>
      {mobile && (
        <BrassPlate lab={c.identity.lab} founder={c.identity.founder} lang={lang} label={pick("Kapı levhası|Door plate")} />
      )}
      <div className="gc-input">
        <label htmlFor="lab-name">{t("newGame.labName")}</label>
        <div className="gc-row">
          <input
            id="lab-name"
            value={c.labName}
            maxLength={NAME_MAX}
            placeholder={c.suggestedNames.lab}
            onChange={(e) => c.setLabName(e.target.value)}
          />
          <button type="button" className="gc-btn" onClick={c.suggestLab}>
            {pick("Başka ad öner|Suggest another name")}
          </button>
        </div>
      </div>
      <div className="gc-input">
        <label htmlFor="founder-name">
          {t("newGame.founderName")} · {pick("kurucu|founder")}
        </label>
        <div className="gc-row">
          <input
            id="founder-name"
            value={c.founder}
            maxLength={NAME_MAX}
            placeholder={c.suggestedNames.founder}
            aria-describedby="gc-names-hint"
            onChange={(e) => c.setFounder(e.target.value)}
          />
          <button type="button" className="gc-btn" onClick={c.suggestFounder}>
            {pick("Başka ad öner|Suggest another name")}
          </button>
        </div>
        <p className="gc-hint" id="gc-names-hint">
          {t("newGame.namesHint")}
        </p>
      </div>
      {c.science && (
        <fieldset className="gc-difficulty">
          <legend className="gc-label">{pick("Zorluk|Difficulty")}</legend>
          <div className="gc-diff-grid">
            {DIFFICULTIES.map(([d, title, hint]) => (
              <label key={d} className={"gc-diff" + (c.difficulty === d ? " on" : "")} title={pick(hint)}>
                <span className="gc-diff-title">
                  <input
                    type="radio"
                    name="difficulty"
                    id={"gc-difficulty-" + d}
                    checked={c.difficulty === d}
                    onChange={() => c.setDifficulty(d)}
                  />
                  {pick(title)}
                </span>
                <dl>
                  {DIFF_ROWS.map(([label, key]) => (
                    <div key={key}>
                      <dt>{pick(label)}</dt>
                      <dd>{pick(word(d, key))}</dd>
                    </div>
                  ))}
                </dl>
              </label>
            ))}
          </div>
          <p className="gc-hint">{pick("Rakipler her zorlukta aynıdır.|Rivals are the same at every difficulty.")}</p>
        </fieldset>
      )}
      <div className={"gc-pair" + (c.science ? "" : " single")}>
        {c.science && (
          <div className="gc-input">
            <label htmlFor="scenario">{pick("Başlangıç senaryosu|Starting scenario")}</label>
            <select
              id="scenario"
              value={c.scenario}
              aria-describedby="gc-scenario-hint"
              onChange={(e) => c.setScenario(e.target.value as Start)}
            >
              {starts.map((key) => (
                <option key={key} value={key}>
                  {pick(scenarios[key][0])}
                </option>
              ))}
            </select>
            <p className="gc-hint" id="gc-scenario-hint">
              {pick(scenarios[c.scenario][1])}
            </p>
          </div>
        )}
        <div className="gc-input">
          <label htmlFor="seed">{t("newGame.seed")}</label>
          <div className="gc-row">
            <input
              id="seed"
              className="gc-seed"
              value={c.seed}
              maxLength={MAX_SEED}
              aria-invalid={!c.valid}
              aria-describedby="gc-seed-help"
              onChange={(e) => c.setSeed(e.target.value)}
            />
            <button
              type="button"
              className="gc-btn"
              aria-label={pick("Rastgele bir dünya seç|Choose a random world")}
              onClick={() => c.setSeed(freshSeed())}
            >
              <span aria-hidden>⚄ {pick("Rastgele|Random")}</span>
            </button>
          </div>
          {!c.valid && (
            <p className="gc-error" role="alert">
              {t("newGame.seedInvalid")}
            </p>
          )}
        </div>
      </div>
      <details className="gc-seedhelp" id="gc-seed-help" open={mobile || undefined}>
        <summary>{pick("Dünya tohumu nedir?|What is a world seed?")}</summary>
        <p>{t("newGame.seedHint")}</p>
        <p>{t("newGame.seedRepeat")}</p>
      </details>
    </>
  );
}

/** Rows of the founding charter, each with the step and control it edits. */
function useCharterRows(c: NewCareerState) {
  const { t, pick } = useI18n();
  const startLabel = useStartLabel();
  const rows: [string, string, number, string][] = [
    [t("newGame.institute"), c.identity.lab, 1, "lab-name"],
    [pick("Kurucu|Founder"), c.identity.founder, 1, "founder-name"],
    c.science
      ? [pick("Bilim dalı|Discipline"), c.selected + " · " + pick("tek dal|one field"), 0, "gc-field-" + c.field]
      : [pick("Kariyer türü|Career type"), t("mode.classic"), 0, "gc-career-type"],
    [t("newGame.mode"), startLabel(c.guided), 0, "gc-mode-" + c.guided],
  ];
  if (c.science) {
    rows.push([pick("Senaryo|Scenario"), pick(scenarios[c.scenario][0]), 1, "scenario"]);
    rows.push([pick("Zorluk|Difficulty"), pick(DIFFICULTIES[c.difficulty][1]), 1, "gc-difficulty-" + c.difficulty]);
  }
  rows.push([t("newGame.seed"), c.seed, 1, "seed"]);
  return rows;
}

export function Charter({ c, go }: { c: NewCareerState; go: Go }) {
  const { pick, day } = useI18n();
  const rows = useCharterRows(c);
  return (
    <article className="gc-charter" aria-labelledby="gc-charter-title">
      <p className="gc-charter-date">{day(0)}</p>
      <h2 id="gc-charter-title">{pick("Kuruluş belgesi|Founding charter")}</h2>
      <p className="gc-charter-sub">{pick("Bir araştırma kurumu kurulmuştur|A research institute is founded")}</p>
      <dl>
        {rows.map(([label, value, step, focus]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <span className={focus === "seed" ? "gc-mono" : undefined}>{value}</span>
              <button
                type="button"
                className="gc-pencil"
                aria-label={pick("Düzenle|Edit") + ": " + label}
                onClick={() => go(step, focus)}
              >
                <span aria-hidden>✎</span>
              </button>
            </dd>
          </div>
        ))}
      </dl>
      <p className="gc-seal" role="img" aria-label={pick("Mühür bekliyor|Seal pending")}>
        <span aria-hidden>{pick("Mühür|Seal")}</span>
        <small aria-hidden>{pick("bekliyor|pending")}</small>
      </p>
    </article>
  );
}

const LESSON = [
  "Projeyi başlat|Start the project",
  "ilk ölçüm|first reading",
  "kanıt düzeyi|evidence level",
  "4 ölçüm|4 readings",
  "dergi seç|choose a journal",
  "hakem|review",
  "yayın|publication",
];

/** Step 3 · Kuruluş belgesi: what happens next and the autosave warning. */
export function StepSeal({ c, go, mobile }: Props) {
  const g = useGame();
  const { pick, day } = useI18n();
  const v = g.view;
  return (
    <>
      <Heading step={2} title={pick("Belgeyi mühürle|Seal the charter")} />
      {mobile && <Charter c={c} go={go} />}
      {c.guided ? (
        <>
          <p className="gc-lead">
            {pick(
              "Öğreticili oyunda ilk iş olarak Dr. Ece Bilge seni karşılar ve ilk araştırmanı başlatmana yardım eder. Yedi adımda ilk makaleni yayımlarsın. Personel, cihaz pazarı ve diğer bölümler yayın yaptıkça açılır.|In the tutorial, Dr. Ece Sage welcomes you first and helps you start your first research. You publish your first paper in seven steps. Staff, the device market and other sections open as you publish.",
            )}
          </p>
          <div className="gc-next">
            <img className="gc-portrait" src={ece} alt="" width={48} height={64} />
            <span>
              <b>{pick("İlk makalem · 7 adım|My first paper · 7 steps")}</b>
              <span>{LESSON.map((s) => pick(s)).join(" → ")}</span>
            </span>
          </div>
        </>
      ) : (
        <p className="gc-lead">
          {pick(
            "Serbest oyunda rehber kapalı başlar ve tüm menüler hemen açıktır. İlk makalen yayımlanana kadar laboratuvardan İlk makalem dersine geçebilirsin.|Free play starts with the guide closed and every menu open. Until your first paper is published you can open the My first paper lesson from the lab.",
          )}
        </p>
      )}
      {v && !g.room && (
        <div className="gc-warn" role="note">
          <p>
            <b>{pick("Mevcut otomatik kayıt değişir.|The current autosave will be replaced.")}</b>{" "}
            {labName(v, v.lab.id)} · {day(v.t)} ·{" "}
            {pick(
              "Bu oyun silinir. Saklamak istiyorsan önce bir yuvaya kaydet veya JSON indir.|This game will be deleted. To keep it, save it to a slot or download JSON first.",
            )}
          </p>
          <div className="gc-row gc-wrap">
            <button type="button" className="gc-btn" onClick={() => navigate("/system")}>
              {pick("Bir yuvaya kaydet|Save to a slot")}
            </button>
            <button type="button" className="gc-btn" onClick={() => g.send({ type: "export" })}>
              {pick("JSON indir|Download JSON")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
