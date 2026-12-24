// Opening screen (design artboard "Mobil-Acilis"): the installed app starts
// here; in a browser tab it is one link away under System.
import { labName } from "../game/identity";
import { useI18n } from "../i18n";
import { Link } from "../router";
import { useView } from "../game/client";
import releases from "../releases.json";
import { ownPapers } from "../game/selectors";
import { yearAt } from "../../../../packages/engine";
import { WEEKLY_ROUTE } from "../features/returning/Weekly";
import { BuildingScene } from "../components/BuildingScene";

export function Start() {
  const { view: v, room, isNewPlayer } = useView();
  const { pick, day, money, t, lang } = useI18n();
  const s = v.lab.institute;
  return (
    <div className="setup start">
      <div className="setup-panel start-panel">
        <p className="eyebrow">
          ScienceManager1900 · v{releases[0].version} ·{" "}
          {releases[0].name[lang === "tr" ? 0 : 1]}
        </p>
        <h1 className="start-title">
          ScienceManager<span>1900</span>
        </h1>
        <p className="purpose">
          {pick(
            "1900'de bir araştırma enstitüsü kur; bilimi, parayı ve rakipleri yönet.|Found a research institute in 1900 and manage science, money and rivals.",
          )}
        </p>
        {s && (
          <div className="card-dark start-scene">
            <BuildingScene
              level={s.level}
              building={!!s.construction}
              year={yearAt(v.t)}
              label={labName(v, v.lab.id)}
            />
          </div>
        )}
        <nav className="start-menu" aria-label={pick("Ana menü|Main menu")}>
          <Link to="/" className="btn btn-end btn-block start-continue">
            <span>
              {v.over
                ? pick("Kariyer özeti|Career summary")
                : pick("Devam et|Continue")}
            </span>
            <small>
              {room ? room + " · " : ""}
              {labName(v, v.lab.id)} · {day(v.t)} · {money(v.lab.cash)} ·{" "}
              {t("pub.published")} {ownPapers(v).length}
            </small>
          </Link>
          {!room && !v.over && !ownPapers(v).length && (
            <Link to="/first-paper" className="btn btn-block">
              {pick("İlk makalem · Adım adım|My first paper · Step by step")}
            </Link>
          )}
          {!room && (
            <Link to="/new" className="btn btn-block">
              {t("system.newCareer")}
            </Link>
          )}
          {!room && !isNewPlayer && (
            <Link to={WEEKLY_ROUTE} className="btn btn-block">
              {pick("Haftanın kariyeri|Career of the week")}
            </Link>
          )}
          {!room && <Link to="/future" className="btn btn-block">{pick("Gelecek laboratuvarı · 2027–2100|Future lab · 2027–2100")}</Link>}
          <Link to="/system" className="btn btn-block">
            {pick("Kayıtlar ve yükleme|Saves and loading")}
          </Link>
          <Link to="/system/settings" className="btn btn-block">
            {t("nav.settings")}
          </Link>
          <Link to="/system/help" className="btn btn-block">
            {t("nav.help")}
          </Link>
          <Link to="/system/manual" className="btn btn-block">
            {t("nav.manual")}
          </Link>
        </nav>
        <p className="hint">
          {pick(
            "Oyun bu tarayıcıda otomatik kaydedilir ve çevrimdışı da çalışır.|The game autosaves in this browser and also works offline.",
          )}
        </p>
      </div>
    </div>
  );
}
