import monoLicense from "@fontsource/ibm-plex-mono/LICENSE?raw";
import sansLicense from "@fontsource/ibm-plex-sans/LICENSE?raw";
import serifLicense from "@fontsource/source-serif-4/LICENSE?raw";
import iconLicense from "../../../../node_modules/lucide-react/LICENSE?raw";
import { EndComparison, EndTimeline } from "../components/DesignCards";
import { ReputationParts } from "../components/Reputation";
import { ScientificCorrespondence } from "../components/ScientificCorrespondence";
import { ResearchGroups } from "../components/ResearchGroups";
import { InstitutionPanel } from "../components/InstitutionPanel";
import { CareerMapPanel } from "../components/CareerMapPanel";
import releases from "../releases.json";
import { useState } from "react";
import { starts, type Start } from "../../../../packages/contracts";
import { scenarios } from "../../../../packages/engine";
import {
  b,
  fields,
  disciplines,
  names as fieldNames,
} from "../../../../packages/content";
import { LANGUAGE_META, LANGUAGES, format, useI18n } from "../i18n";
import type { MessageKey } from "../messages";
import { Link, navigate } from "../router";
import { useGame, useView } from "../game/client";
import { NewCareerExtras } from "../features/returning/NewCareerExtras";
import { CareerFarewell } from "../features/returning/Farewell";
import { CENTURY_TITLE } from "../features/chapters/future";
import { CenturyEnd, GoOn } from "../features/chapters/GoOn";
import { SoundOptions } from "../features/returning/SoundControls";
import { freshSeed, MAX_SEED, NAME_MAX, useNewCareer } from "../game/useNewCareer";
import { ownPapers, citations, careerEnd } from "../game/selectors";
import { CampaignCard, ScienceRecord } from "./Campaign";
import type { Settings } from "../settings";
import type { Slot } from "../../../../packages/contracts";
import {
  Card,
  Chip,
  EmptyState,
  KeyValue,
  PageHeader,
  Segmented,
  StatTile,
  Toggle,
} from "../components/ui";
import { StatusPill } from "../components/Shell";
import { useKindLabel, useNames } from "./common";

const MAX_IMPORT_BYTES = 5_000_000;

export function Career() {
  const { view: v } = useView();
  const { t, day, pick } = useI18n();
  const kind = useKindLabel();
  const names = useNames();
  const own = ownPapers(v);
  const milestones = v.lab.inbox
    .filter(
      (n) =>
        n.source === v.lab.id &&
        [
          "opened",
          "published",
          "funded",
          "cited",
          "installed",
          "prize",
          "expanded",
          "succession",
          "presented",
          "accepted",
        ].includes(n.kind),
    )
    .sort((a, z) => z.t - a.t);
  return (
    <>
      <PageHeader
        label={t("nav.career")}
        title={t("nav.careerPage")}
        purpose={t("career.purpose")}
        actions={
          <Link className="btn" to="/reports">
            {t("nav.annualReport")}
          </Link>
        }
      />
      <div className="stats">
        <StatTile label={t("stat.reputation")} value={v.lab.rep} />
        {v.lab.institute && (
          <StatTile
            label={t("personal") + " · " + t("staff.founder")}
            value={v.lab.institute.people[v.lab.institute.generation * 7].fame}
          />
        )}
        {v.campaign && (
          <StatTile
            label={pick("Zorluk|Difficulty")}
            value={pick(DIFFICULTIES[v.difficulty ?? 1][1])}
          />
        )}
        <StatTile label={t("pub.published")} value={own.length} />
        <StatTile
          label={t("pub.citations")}
          value={own.reduce((s, r) => s + citations(v, r.a, r.q), 0)}
        />
        <StatTile
          label={t("career.verifications")}
          value={own.filter((p) => p.verification).length}
        />
        <StatTile
          label={t("career.remaining")}
          value={t("common.weeks", { n: Math.max(0, careerEnd(v) - v.t) })}
          note={t("career.endsOn", { date: day(careerEnd(v)) })}
        />
      </div>
      <CareerFarewell />
      <ReputationParts />
      <ScientificCorrespondence />
      <CareerMapPanel />
      <InstitutionPanel />
      <ResearchGroups />
      <CampaignCard />
      <ScienceRecord />
      <Card title={t("career.history")}>
        {milestones.length ? (
          <ol className="timeline">
            {milestones.map((n) => (
              <li key={n.id}>
                <span className="mono">{day(n.t)}</span> {kind.news(n.kind)}
                {n.q >= 0 ? " · " + names.topic(n.q) : ""}
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState title={t("career.noHistory")} />
        )}
      </Card>
    </>
  );
}

function Slots() {
  const g = useGame();
  const { pick, day, money, t } = useI18n();
  const [name, setName] = useState("");
  const title = pick("Kayıt yuvası|Save slot");
  return (
    <section className="stack">
      <h2>{pick("10 manuel kayıt yuvası|10 manual save slots")}</h2>
      <p className="hint">
        {pick(
          "Otomatik kayıt ayrıdır. Yeni oyun ve yükleme yalnız otomatik kaydı değiştirir. Yuvalar bu tarayıcıda saklanır.|Autosave is separate. Starting or loading a game replaces only the autosave. Slots stay in this browser.",
        )}
      </p>
      <label className="field">
        {pick("Kayıt adı (isteğe bağlı)|Save name (optional)")}
        <input
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <div className="grid-cards">
        {g.slots.map((s, i) => (
          <article
            key={i}
            className="candidate"
            style={{ overflowWrap: "anywhere" }}
          >
            <h3>
              {title} {i + 1} · {s ? s.name || day(s.t) : pick("Boş|Empty")}
            </h3>
            {s && <SlotState s={s} />}
            {s && (
              <>
                <p>
                  {day(s.t)} · {money(s.cash)} · {t("pub.published")} {s.papers}
                </p>
                <p className="hint">
                  {s.departments
                    ? s.departments
                        .map((j) => pick(fieldNames[disciplines[j]]))
                        .join(", ")
                    : t(s.science ? "mode.science" : "mode.classic")}
                </p>
              </>
            )}
            <div className="row">
              <button
                type="button"
                className="btn"
                disabled={g.isBusy || g.isBlocked}
                onClick={() => {
                  g.setSpeed(0);
                  if (
                    s &&
                    !confirm(
                      pick(
                        "Bu yuvadaki kaydın üzerine yazılsın mı?|Overwrite this slot?",
                      ),
                    )
                  )
                    return;
                  g.send({
                    type: "saveSlot",
                    i,
                    name: name.trim() || s?.name || "",
                    replace: !!s,
                  });
                  setName("");
                }}
              >
                {s ? pick("Üzerine yaz|Overwrite") : pick("Kaydet|Save")}
              </button>
              {s && (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={g.isBusy}
                    onClick={() => {
                      g.setSpeed(0);
                      g.send({ type: "loadSlot", i });
                    }}
                  >
                    {pick("Yükle|Load")}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    disabled={g.isBusy || g.isBlocked}
                    onClick={() => {
                      g.setSpeed(0);
                      if (
                        confirm(
                          pick(
                            "Bu yuvadaki kayıt silinsin mi?|Delete this saved game?",
                          ),
                        )
                      )
                        g.send({ type: "deleteSlot", i });
                    }}
                  >
                    {pick("Sil|Delete")}
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
        <BackupSlot />
      </div>
    </section>
  );
}
/** Version that wrote a save, and whether it can still be read (brief §9). */
function SlotState({ s }: { s: Slot }) {
  const { pick } = useI18n();
  const current = releases[0].version;
  return (
    <p className="chips">
      <span className="mono hint">
        {pick("Sürüm|Version")} {s.version ? "v" + s.version : pick("0.32 öncesi|before 0.32")}
      </span>
      {s.corrupt ? (
        <Chip tone="danger">{pick("Bozuk kayıt: yüklenemiyor|Corrupt save: cannot load")}</Chip>
      ) : (
        s.version &&
        s.version !== current && (
          <Chip tone="neutral">{pick("Eski sürümle kaydedildi|Saved by an older version")}</Chip>
        )
      )}
    </p>
  );
}

/** The rolling automatic backup, kept apart from the autosave and the slots. */
function BackupSlot() {
  const g = useGame();
  const { pick, day, money } = useI18n();
  const s = g.backup;
  return (
    <article className="slot-backup">
      <h3>{pick("Otomatik yedek|Automatic backup")}</h3>
      {s ? (
        <>
          <SlotState s={s} />
          <p>
            {day(s.t)} · {money(s.cash)}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            disabled={g.isBusy || !!s.corrupt}
            onClick={() => {
              g.setSpeed(0);
              if (confirm(pick("Yedek yüklensin mi? Şu anki ilerleme otomatik kayıttan çıkar.|Load the backup? Current progress leaves the autosave.")))
                g.send({ type: "loadAuto" });
            }}
          >
            {pick("Yedeği yükle|Load backup")}
          </button>
        </>
      ) : (
        <p className="hint">
          {pick(
            "Henüz yedek yok. Sıklığı Ayarlar bölümünden seçin.|No backup yet. Choose how often in Settings.",
          )}
        </p>
      )}
    </article>
  );
}

function Saves({ onNew }: { onNew: () => void }) {
  const g = useGame();
  const { t } = useI18n();
  const [fileError, setFileError] = useState(false);
  if (g.room)
    return (
      <Card title={t("system.saves")}>
        <p>{t("system.roomNoSaves")}</p>
      </Card>
    );
  return (
    <Card title={t("system.saves")} action={<StatusPill />}>
      <p>{t("system.autosave")}</p>
      <div className="row">
        <button
          type="button"
          className="btn"
          onClick={() => g.send({ type: "export" })}
        >
          {t("system.export")}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            g.setSpeed(0);
            g.send({ type: "undo" });
          }}
        >
          {t("system.undo")}
        </button>
        <button type="button" className="btn btn-primary" onClick={onNew}>
          {t("system.newCareer")}
        </button>
      </div>
      <label className="file-field">
        <span>{t("system.import")}</span>
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            g.setSpeed(0);
            const f = e.target.files?.[0];
            if (f && f.size <= MAX_IMPORT_BYTES) {
              setFileError(false);
              g.send({ type: "import", file: await f.text() });
            } else setFileError(true);
          }}
        />
      </label>
      {fileError && (
        <p className="banner banner-danger" role="alert">
          {t("system.fileTooLarge")}
        </p>
      )}
      <p className="hint">{t("system.privacy")}</p>
      <Slots />
    </Card>
  );
}

import {useInterface,InterfaceSettings} from "../components/Interface";
import { InstallApp } from "../components/InstallApp";
import { PortraitCredits } from "../components/PortraitCredits";
import { AppearancePanel, DensityPreview } from "../components/Appearance";
import { Manual } from "../components/Manual";
export function SettingsPanel({
  settings,
  update,
}: {
  settings: Settings;
  update: (p: Partial<Settings>) => void;
}) {
  const { t, pick } = useI18n();
  return (
    <Card title={t("nav.settings")}>
      <div className="field">
        <p className="label">{t("settings.language")}</p>
        <Segmented
          label={t("settings.language")}
          value={settings.lang}
          options={LANGUAGES.map((code) => [code, LANGUAGE_META[code].label])}
          onChange={(lang) => update({ lang })}
        />
      </div>
      <label className="field">
        {pick("Para birimi simgesi|Currency symbol")}
        <select
          value={settings.currency}
          onChange={(e) =>
            update({ currency: e.target.value as Settings["currency"] })
          }
        >
          {["₤", "₺", "€", "$"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <span className="hint">
          {pick(
            "Oyun parası aynı değerde kalır. Kur dönüşümü yapılmaz.|Game money retains its value. No exchange rates apply.",
          )}
        </span>
      </label>
      <label className="field">
        {pick("Makale ve açıklama uzunluğu|Article and description length")}
        <select
          value={settings.length}
          onChange={(e) =>
            update({ length: e.target.value as Settings["length"] })
          }
        >
          <option value="short">{pick("Kısa|Short")}</option>
          <option value="full">{pick("Ayrıntılı|Detailed")}</option>
        </select>
      </label>
      <label className="field">
        {pick("Ana ekranda bildirimler|Dashboard notifications")}
        <select
          value={settings.notices}
          onChange={(e) =>
            update({ notices: e.target.value as Settings["notices"] })
          }
        >
          <option value="all">{pick("Tümü|All")}</option>
          <option value="weekly">
            {pick(
              "Haftada bir ve tüm acil haberler|Weekly plus all urgent news",
            )}
          </option>
          <option value="urgent">{pick("Yalnız acil|Urgent only")}</option>
        </select>
        <span className="hint">
          {pick(
            "Gelen kutusunda tüm haberler saklanır.|All messages remain in the inbox.",
          )}
        </span>
      </label>
      <label className="field">
        {pick("Bilim bülteni sıklığı|Science bulletin frequency")}
        <select
          value={settings.articles}
          onChange={(e) =>
            update({ articles: e.target.value as Settings["articles"] })
          }
        >
          <option value="monthly">{pick("Aylık|Monthly")}</option>
          <option value="quarterly">{pick("Üç ayda bir|Quarterly")}</option>
          <option value="yearly">{pick("Yıllık|Yearly")}</option>
          <option value="off">{pick("Kapalı|Off")}</option>
        </select>
      </label>
      <Toggle
        label={pick("Gelecek dönem haberlerini göster|Show upcoming period news")}
        hint={pick(
          "Literatür · Dönem ve tarih görünümünde henüz yaşanmamış kurgu haberlerin başlıklarını açar.|Reveals the titles of fictional news that has not happened yet in Literature · Era and history.",
        )}
        checked={settings.futureNews}
        onChange={(futureNews) => update({ futureNews })}
      />
      <SoundOptions value={settings.sound} change={(sound) => update({ sound })} />
      <Toggle
        label={t("settings.autoPause")}
        hint={t("settings.autoPauseHint")}
        checked={settings.autoPause}
        onChange={(autoPause) => update({ autoPause })}
      />
      {settings.autoPause && (
        <fieldset className="field">
          <legend>{pick("Zamanı durduran olaylar|Events that pause time")}</legend>
          {(
            [
              ["breakdown", "Cihaz arızası|Device breakdown"],
              ["decision", "Süreli karar (revizyon, personel)|Decision with a deadline (revision, staff)"],
              ["rival", "Rakip yayını ve duyurusu|Rival publication or notice"],
              ["cash", "Nakit sıkıntısı|Cash shortage"],
            ] as const
          ).map(([key, label]) => (
            <Toggle
              key={key}
              label={pick(label)}
              checked={settings.pauseOn[key]}
              onChange={(on) =>
                update({ pauseOn: { ...settings.pauseOn, [key]: on } })
              }
            />
          ))}
          <span className="hint">
            {pick(
              "Oyun sonu, yükleme ve hatalar her zaman durdurur.|Game end, loading and errors always pause.",
            )}
          </span>
        </fieldset>
      )}
      <label className="field">
        {pick("Otomatik yedek sıklığı|Automatic backup frequency")}
        <select
          value={settings.backupEvery}
          onChange={(e) =>
            update({
              backupEvery: Number(e.target.value) as Settings["backupEvery"],
            })
          }
        >
          <option value={4}>{pick("4 haftada bir|Every 4 weeks")}</option>
          <option value={13}>{pick("13 haftada bir|Every 13 weeks")}</option>
          <option value={52}>{pick("Yılda bir|Once a year")}</option>
          <option value={0}>{pick("Kapalı|Off")}</option>
        </select>
        <span className="hint">
          {pick(
            "Oyun her hafta otomatik kaydedilir. Yedek ayrı tutulur; otomatik kayıt bozulursa oradan dönebilirsiniz.|The game autosaves every week. The backup is kept apart, so you can return to it if the autosave breaks.",
          )}
        </span>
      </label>
      <Toggle
        label={t("settings.largeText")}
        checked={settings.largeText}
        onChange={(largeText) => update({ largeText })}
      />
      <Toggle
        label={t("settings.highContrast")}
        checked={settings.highContrast}
        onChange={(highContrast) => update({ highContrast })}
      />
      <Toggle
        label={t("settings.reduceMotion")}
        checked={settings.reduceMotion}
        onChange={(reduceMotion) => update({ reduceMotion })}
      />
    </Card>
  );
}

function Help() {
  const { t } = useI18n();
  const keys: [string, MessageKey][] = [
    ["Space", "help.keySpace"],
    ["Enter", "help.keyEnter"],
    ["Esc", "help.keyEsc"],
  ];
  return (
    <>
      <Card title={t("nav.help")}>
        <p className="label">{t("help.shortcuts")}</p>
        <KeyValue rows={keys.map(([k, m]) => [<kbd>{k}</kbd>, t(m)])} />
        <p className="label">{t("help.rules")}</p>
        <ul className="plain">
          <li>{t("help.rule1")}</li>
          <li>{t("help.rule2")}</li>
          <li>{t("help.rule3")}</li>
          <li>{t("help.rule4")}</li>
        </ul>
        <h3>{t("help.about")}</h3>
        <p>{t("help.fiction")}</p>
        {[
          ["IBM Plex Mono", monoLicense],
          ["IBM Plex Sans", sansLicense],
          ["Source Serif 4", serifLicense],
          ["Lucide", iconLicense],
        ].map(([name, license]) => (
          <details key={name}>
            <summary>{name} · LICENSE</summary>
            <p lang="en" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {license}
            </p>
          </details>
        ))}
        <p>
          <Link to="/system/manual">{t("nav.manual")} →</Link>
        </p>
      </Card>
    </>
  );
}

export function System({
  section,
  settings,
  update,
}: {
  section: "saves" | "settings" | "help" | "manual";
  settings: Settings;
  update: (p: Partial<Settings>) => void;
}) {
  const { t, pick } = useI18n();
  const tabs: [string, MessageKey][] = [
    ["/system", "nav.saves"],
    ["/system/settings", "nav.settings"],
    ["/system/help", "nav.help"],
    ["/system/manual", "nav.manual"],
  ];
  const current = section === "saves" ? "/system" : "/system/" + section;
  return (
    <>
      <PageHeader label={t("nav.system")} title={t("system.title")} />
      <nav className="tabs" aria-label={t("system.title")}>
        {tabs.map(([to, key]) => (
          <Link key={to} to={to} current={to === current} className="tab-link">
            {t(key)}
          </Link>
        ))}
      </nav>
      {section === "saves" && <Saves onNew={() => navigate("/new")} />}
      {section === "settings" && (
        <>
          <InterfaceSettings />
          <InstallApp />
          <AppearancePanel
            value={settings.mobile}
            change={(mobile) => update({ mobile })}
          />
          <SettingsPanel settings={settings} update={update} />
          <p>
            <a href="https://github.com/ozkurkuran/ScienceManager1900" target="_blank" rel="noopener noreferrer">
              {pick("Kaynak kodu|Source code")} · GNU AGPLv3
            </a>
          </p>
          <PortraitCredits />
        </>
      )}
      {section === "help" && <Help />}
      {section === "manual" && <Manual />}
    </>
  );
}

export const DIFFICULTIES: [0 | 1 | 2, string, string][] = [
  [0, "Kolay|Easy", "Daha çok başlangıç parası, fon başvuruları daha kolay kabul edilir, cihazlar daha seyrek bozulur.|More starting money, grants are approved more easily and instruments break less often."],
  [1, "Normal|Normal", "Oyunun dengelendiği koşullar.|The conditions the game is balanced for."],
  [2, "Zor|Hard", "Daha az başlangıç parası, fonlar daha zor çıkar, cihazlar daha sık bozulur. Rakipler değişmez.|Less starting money, grants are harder to win and instruments break more often. Rivals are unchanged."],
];

/** New career: same wizard on desktop (centred) and mobile. */
export function NewCareer({
  mobile,
  changeMobile,
  onStart,
}: {
  onStart: (guided: boolean) => void;
  mobile?: Settings["mobile"];
  changeMobile: (mobile: Settings["mobile"]) => void;
}) {
  const { mode } = useInterface();
  const g = useGame();
  const { t, pick } = useI18n();
  const c = useNewCareer(onStart);
  const {
    field,
    setField,
    departments,
    selected,
    labName,
    setLabName,
    founder,
    setFounder,
    suggestedNames,
    identity,
    step,
    setStep,
    science,
    setScience,
    seed,
    setSeed,
    difficulty,
    setDifficulty,
    valid,
    scenario,
    setScenario,
    guided,
    setGuided,
    launch,
    start,
    previous,
    disabled,
  } = c;
  const steps = [t("newGame.mode"), t("newGame.seed"), t("newGame.confirm")];
  const startLabel = (withGuide: boolean) =>
    withGuide
      ? pick("Öğreticili oyun|Tutorial")
      : pick("Serbest oyun|Free play");
  return (
    <div className="setup">
      <div className="setup-panel">
        <p className="eyebrow">
          {t("wizard.step", { i: step + 1, n: steps.length })} · {steps[step]} ·
          v{releases[0].version}
        </p>
        <h1>{t("newGame.title")}</h1>
        {step === 0 && (
          <fieldset className="field">
            <legend>
              {pick("Nasıl başlamak istersin?|How would you like to start?")}
            </legend>
            <div className="options">
              {[true, false].map((withGuide) => (
                <label
                  key={String(withGuide)}
                  className={"option" + (guided === withGuide ? " on" : "")}
                >
                  <input
                    type="radio"
                    name="startMode"
                    value={withGuide ? "tutorial" : "free"}
                    aria-label={startLabel(withGuide)}
                    checked={guided === withGuide}
                    onChange={() => setGuided(withGuide)}
                  />
                  <span className="option-title">{startLabel(withGuide)}</span>
                  <span className="hint">
                    {withGuide
                      ? pick(
                          "İlk makaleni adım adım yayımla. Bölümler yayın yaptıkça açılır. İstediğin an çıkabilirsin.|Publish your first paper step by step. Sections open as you publish. Leave the tutorial at any time.",
                        )
                      : pick(
                          "Rehber kapalı başlar. Tüm menülere hemen erişirsin.|Start with the guide closed and all menus available.",
                        )}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {step === 0 && !g.room && (
          <details className="quick-career">
            <summary>{pick("Hızlı başlangıç|Quick start")}</summary>
            <p>
              {startLabel(guided)}{!c.isNewPlayer && " · " + t("newGame.overwrite")}
            </p>
            {previous && (
              <>
                <button
                  className="btn"
                  disabled={disabled}
                  onClick={() => launch({ ...previous, seed: freshSeed() })}
                >
                  {pick(
                    "Son ayarlarımla yeni dünya|New world with current settings",
                  )}
                </button>
                <button
                  className="btn"
                  disabled={disabled}
                  onClick={() => launch(previous)}
                >
                  {pick("Aynı dünyayı yeniden oyna|Replay this world")} ·{" "}
                  {previous.seed}
                </button>
              </>
            )}
            <button
              className="btn"
              disabled={disabled}
              onClick={c.startRandom}
            >
              {pick("Rastgele kariyer başlat|Start a random career")}
            </button>
            <button
              className="btn"
              onClick={(e) => {
                e.currentTarget.closest("details")!.open = false;
                document
                  .querySelector<HTMLElement>(
                    science
                      ? 'input[name="field"]'
                      : ".career-scenario summary",
                  )
                  ?.focus();
              }}
            >
              {pick("Özel kariyer oluştur|Create a custom career")}
            </button>
          </details>
        )}
        {step > 0 && (
          <div className="chips">
            <button
              type="button"
              className="answer-chip"
              onClick={() => setStep(0)}
            >
              {startLabel(guided)} · {science ? selected : t("mode.classic")} ✎
            </button>
            {step > 1 && (
              <button
                type="button"
                className="answer-chip"
                onClick={() => setStep(1)}
              >
                {t("newGame.seed")}: {seed} ✎
              </button>
            )}
          </div>
        )}
        {step === 0 && (
          <fieldset className="field">
            <legend>{pick("Kariyer türü|Career type")}</legend>
            <details className="career-scenario">
              <summary>{t(science ? "mode.science" : "mode.classic")}</summary>
              <div className="options">
                {[true, false].map((s) => (
                  <label
                    key={String(s)}
                    className={"option" + (science === s ? " on" : "")}
                  >
                    <input
                      type="radio"
                      name="mode"
                      checked={science === s}
                      onChange={() => setScience(s)}
                    />
                    <span className="option-title">
                      {t(s ? "mode.science" : "mode.classic")}
                    </span>
                    <span className="hint">
                      {t(s ? "newGame.scienceHint" : "newGame.classicHint")}
                    </span>
                  </label>
                ))}
              </div>
            </details>
            {science && (
              <fieldset className="field">
                <legend>
                  {pick("Başlangıç bilim dalı|Starting discipline")}
                </legend>
                <p>
                  {pick(
                    "Tek dala odaklanırsan daha hızlı çalışırsın. Sonradan başka dallara da geçebilirsin.|Focusing on one field speeds up research. You can expand into other fields later.",
                  )}
                </p>
                <div className="row">
                  {fields.map((f, i) => (
                    <label
                      className={"option" + (field === i ? " on" : "")}
                      key={f}
                    >
                      <input
                        type="radio"
                        name="field"
                        checked={field === i}
                        onChange={() => setField(i)}
                      />
                      {pick(fieldNames[f])}
                    </label>
                  ))}
                </div>
                {field === null && (
                  <p className="hint" role="status">
                    {pick(
                      "Devam etmek için bir dal seç.|Choose a field to continue.",
                    )}
                  </p>
                )}
                <details className="hint">
                  <summary>
                    {pick("Yakında · 17 dal|Coming soon · 17 fields")}
                  </summary>
                  {pick(
                    "Astronomi, yer bilimleri, elektrik-elektronik, makine, malzeme, bilgisayar bilimleri, yapay zekâ, nanoteknoloji, enerji, biyomedikal, tarım, çevre, sinir bilimleri, farmakoloji, psikoloji, havacılık ve uzay, enstrümantasyon|Astronomy, Earth sciences, electrical engineering, mechanical engineering, materials, computer science, AI, nanotechnology, energy, biomedical engineering, agriculture, environment, neuroscience, pharmacology, psychology, aerospace, instrumentation",
                  )}
                </details>
              </fieldset>
            )}
          </fieldset>
        )}
        {step === 1 && (
          <div className="field">
            {science && (
              <>
                <label htmlFor="scenario">
                  {pick("Başlangıç senaryosu|Starting scenario")}
                </label>
                <select
                  id="scenario"
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value as Start)}
                >
                  {starts.map((key) => (
                    <option key={key} value={key}>
                      {pick(scenarios[key][0])}
                    </option>
                  ))}
                </select>
                <p className="hint">{pick(scenarios[scenario][1])}</p>
              </>
            )}
            <label htmlFor="lab-name">{t("newGame.labName")}</label>
            <input
              id="lab-name"
              value={labName}
              maxLength={NAME_MAX}
              placeholder={suggestedNames.lab}
              onChange={(e) => setLabName(e.target.value)}
            />
            <button type="button" className="btn name-suggest" onClick={c.suggestLab}>
              {pick("Başka ad öner|Suggest another name")}
            </button>
            <label htmlFor="founder-name">{t("newGame.founderName")}</label>
            <input
              id="founder-name"
              value={founder}
              maxLength={NAME_MAX}
              placeholder={suggestedNames.founder}
              onChange={(e) => setFounder(e.target.value)}
            />
            <button type="button" className="btn name-suggest" onClick={c.suggestFounder}>
              {pick("Başka ad öner|Suggest another name")}
            </button>
            <p className="hint">{t("newGame.namesHint")}</p>
            <label htmlFor="seed">{t("newGame.seed")}</label>
            <input
              id="seed"
              aria-describedby="seed-hint seed-repeat"
              value={seed}
              maxLength={MAX_SEED}
              onChange={(e) => setSeed(e.target.value)}
            />
            <p className="hint" id="seed-hint">
              {t("newGame.seedHint")}
            </p>
            <p className="hint" id="seed-repeat">
              {t("newGame.seedRepeat")}
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => setSeed(freshSeed())}
            >
              {pick("Rastgele bir dünya seç|Choose a random world")}
            </button>
            {!valid && (
              <p className="tone-danger">{t("newGame.seedInvalid")}</p>
            )}
            {science && (
              <fieldset className="field">
                <legend>{pick("Zorluk|Difficulty")}</legend>
                <div className="options">
                  {DIFFICULTIES.map(([d, title, hint]) => (
                    <label
                      key={d}
                      className={"option" + (difficulty === d ? " on" : "")}
                    >
                      <input
                        type="radio"
                        name="difficulty"
                        checked={difficulty === d}
                        onChange={() => setDifficulty(d)}
                      />
                      <span className="option-title">{pick(title)}</span>
                      <span className="hint">{pick(hint)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </div>
        )}
        {step === 2 && (
          <div className="field">
            <KeyValue
              rows={[
                [t("newGame.mode"), startLabel(guided)],
                [
                  pick("Kariyer türü|Career type"),
                  science ? selected : t("mode.classic"),
                ],
                ...(science
                  ? [
                      [
                        pick("Başlangıç senaryosu|Starting scenario"),
                        pick(scenarios[scenario][0]),
                      ] as [string, string],
                    ]
                  : []),
                [t("newGame.seed"), <span className="mono">{seed}</span>],
                ...(science
                  ? [
                      [
                        pick("Zorluk|Difficulty"),
                        pick(DIFFICULTIES[difficulty][1]),
                      ] as [string, string],
                    ]
                  : []),
                [t("newGame.institute"), identity.lab],
                [t("newGame.founderName"), identity.founder],
              ]}
            />
            {g.view && !g.room && !c.isNewPlayer && (
              <p className="callout callout-warning">
                {t("newGame.overwrite")}
              </p>
            )}
          </div>
        )}
        <NewCareerExtras c={c} />
        <div className="wizard-nav">
          <button
            type="button"
            className="btn"
            onClick={() => (step ? setStep(step - 1) : navigate(c.isNewPlayer ? "/system" : "/"))}
          >
            {step ? t("wizard.back") : c.isNewPlayer ? pick("Kayıt yükle|Load a save") : t("common.cancel")}
          </button>
          {step < 2 ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={
                (step === 1 && !valid) || (science && !departments.length)
              }
              onClick={() => setStep(step + 1)}
            >
              {t("wizard.next")}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-end"
              disabled={!valid || g.isBusy || !!g.room}
              onClick={start}
            >
              {t("newGame.start")}
            </button>
          )}
        </div>
        {step === 0 && mobile && (
          <DensityPreview value={mobile} change={changeMobile} />
        )}
        {step === 0 && mode === "text" && <InstallApp welcome />}
      </div>
    </div>
  );
}

export function EndOfGame() {
  const { view: v, room } = useView();
  const { t, day, pick } = useI18n();
  const own = ownPapers(v);
  const rescued = v.lab.dead ? (v.lab.features?.rescue?.falls?.length ?? 0) : 0;
  return (
    <>
      <PageHeader
        label={t("end.label")}
        title={v.lab.dead ? t("end.bankrupt") : v.future ? pick(CENTURY_TITLE) : t("end.complete")}
        purpose={t("end.purpose", { date: day(v.t) })}
        chips={
          <Chip tone={v.lab.dead ? "danger" : "success"}>
            {v.lab.dead ? t("end.bankruptChip") : t("end.completeChip")}
          </Chip>
        }
      />
      <GoOn />
      <CenturyEnd />
      <div className="stats">
        <StatTile label={t("pub.published")} value={own.length} />
        <StatTile label={t("stat.reputation")} value={v.lab.rep} />
        {v.lab.institute && (
          <StatTile
            label={t("personal") + " · " + t("staff.founder")}
            value={v.lab.institute.people[v.lab.institute.generation * 7].fame}
          />
        )}
        <StatTile
          label={t("pub.citations")}
          value={own.reduce((s, r) => s + citations(v, r.a, r.q), 0)}
        />
        <StatTile
          label={t("career.verifications")}
          value={own.filter((p) => p.verification).length}
        />
      </div>
      {rescued > 0 && (
        <p>
          {format(
            pick("Alacaklılar bu laboratuvarı {n} kez kurtardı. On yıl içindeki üçüncü iflasta masaya oturan kalmadı.|Creditors rescued this laboratory {n} times. At the third insolvency within ten years nobody came to the table."),
            { n: rescued },
          )}
        </p>
      )}
      <Link to="/goals">{t("nav.goals")}</Link>
      <CareerFarewell />
      <div className="split">
        <EndComparison />
        <EndTimeline />
      </div>
      <ScienceRecord />
      <Card>
        <div className="row">
          {!room && (
            <Link className="btn btn-primary" to="/new">
              {t("system.newCareer")}
            </Link>
          )}
          <Link className="btn" to="/career">
            {pick("Kariyeri gözden geçir|Review career")}
          </Link>
          <Link className="btn" to="/knowledge">
            {pick("Bilim dünyasına dön|Return to the world")}
          </Link>
          {!room && (
            <Link className="btn" to="/system">
              {t("system.export")}
            </Link>
          )}
        </div>
      </Card>
    </>
  );
}
