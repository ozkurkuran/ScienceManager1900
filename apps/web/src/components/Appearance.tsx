import {
  appearance,
  densities,
  type Appearance,
  type Destination,
} from "../settings";
import { useI18n } from "../i18n";
import { Card, StatTile, Toggle } from "./ui";
import {
  Armchair,
  FlaskConical,
  Building2,
  Users,
  Mail,
  Wallet,
  Microscope,
  BookOpen,
  Newspaper,
  Trophy,
  Target,
  GraduationCap,
  Landmark,
  Settings,
} from "lucide-react";
import type { MessageKey } from "../messages";

export const shortcuts: Record<
  Destination,
  [MessageKey, string, typeof Armchair]
> = {
  "/": ["tab.desk", "Masa|Desk", Armchair],
  "/research": ["tab.research", "Ar-Ge|R&D", FlaskConical],
  "/labs": ["tab.lab", "Lab|Lab", Building2],
  "/inbox": ["tab.inbox", "Gelen|Inbox", Mail],
  "/staff": ["nav.staff", "Ekip|Staff", Users],
  "/finance": ["nav.finance", "Mali|Funds", Wallet],
  "/devices/market": ["nav.market", "Cihaz|Gear", Microscope],
  "/publications": ["nav.publications", "Yayın|Papers", BookOpen],
  "/literature": ["nav.literature", "Bilim|News", Newspaper],
  "/rivals": ["nav.rivals", "Rakip|Rivals", Trophy],
  "/goals": ["nav.goals", "Hedef|Goals", Target],
  "/scientists": ["nav.scientists", "Bilgin|People", GraduationCap],
  "/campus": ["nav.campus", "Bina|Site", Landmark],
  "/system/settings": ["nav.settings", "Ayar|Setup", Settings],
};
const toggles = [
  ["labels", "Menü simgelerinin adlarını göster|Show tab labels"],
  ["slim", "Kompakt üst panel|Compact header"],
  ["collapse", "Kaydırırken üst paneli küçült|Shrink header on scroll"],
  ["clock", "Kompakt zaman kontrolü|Compact time controls"],
  ["lists", "Kart yerine liste görünümü|Show lists instead of cards"],
  ["landscape", "Yatay oyun düzeni|Landscape game layout"],
  ["columns", "Yatay ekranda çift sütun|Two columns in landscape"],
] as const;
const densityLabels = {
  relaxed: "Rahat|Relaxed",
  standard: "Standart|Standard",
  compact: "Kompakt|Compact",
  dense: "Yoğun|Dense",
};
type AppearanceProps = {
  value: Appearance;
  change: (v: Appearance) => void;
};

export function DensityPreview({ value, change }: AppearanceProps) {
  const { pick, t } = useI18n();
  return (
    <fieldset className="field density-choice">
      <legend>{pick("Mobil ekran yoğunluğu|Mobile display density")}</legend>
      <div className="density-options">
        {densities.map((density) => (
          <button
            key={density}
            type="button"
            className={value.density === density ? "btn btn-primary" : "btn"}
            aria-pressed={value.density === density}
            onClick={() => change({ ...value, density })}
          >
            {pick(densityLabels[density])}
          </button>
        ))}
      </div>
      <p className="hint">{pick("Ön izleme|Preview")}</p>
      <div className="app-mobile stats density-preview" data-density={value.density}>
        <StatTile
          label={t("nav.staff")}
          value="3"
          note={t("overview.freeStaff", { n: 2 })}
        />
        <StatTile label={t("stat.reputation")} value="12" />
      </div>
    </fieldset>
  );
}

export function AppearancePanel({ value: m, change }: AppearanceProps) {
  const { pick: x, t } = useI18n();
  const set = (patch: Partial<Appearance>) => change({ ...m, ...patch });
  return (
    <Card title={x("Mobil görünüm|Mobile layout")}>
      <label className="field">
        {x("Ekran yoğunluğu|Display density")}
        <select
          value={m.density}
          onChange={(e) =>
            set({ density: e.target.value as Appearance["density"] })
          }
        >
          {densities.map((d) => (
            <option key={d} value={d}>
              {x(densityLabels[d])}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        {x("Arayüz ölçeği|Interface scale")} · ×{(m.scale / 100).toFixed(2)}
        <input
          className="mobile-scale"
          type="range"
          min={85}
          max={115}
          step={5}
          value={m.scale}
          onChange={(e) => set({ scale: e.target.valueAsNumber })}
        />
      </label>
      <p className="hint">
        {x(
          "Ölçek yazı ve boşlukları değiştirir. Dokunma alanları korunur. Büyük metin ayarı önceliklidir.|Scale adjusts type and spacing while preserving tap targets. Large text takes priority.",
        )}
      </p>
      <label className="field">
        {x("Alt menüdeki simge sayısı|Bottom tab count")}
        <select value={m.tabs} onChange={(e) => set({ tabs: +e.target.value })}>
          {[5, 6, 7].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <details className="profile">
        <summary>{x("Alt menüyü özelleştir|Customise shortcuts")}</summary>
        <p className="hint">
          {x(
            "Listeden bir kısayol seç. Kullanımdaki iki kısayol yer değiştirir. Menü hep son sırada kalır.|Choose a shortcut. Selecting an existing shortcut swaps the two positions. Menu stays last.",
          )}
        </p>
        {m.pins.slice(0, m.tabs - 1).map((p, i) => (
          <label key={i} className="pin-row">
            {i + 1}
            <select
              aria-label={x("Kısayol|Shortcut") + " " + (i + 1)}
              value={p}
              onChange={(e) => {
                const pins = [...m.pins],
                  j = pins.indexOf(e.target.value as Destination);
                [pins[i], pins[j]] = [pins[j], pins[i]];
                set({ pins });
              }}
            >
              {Object.entries(shortcuts).map(([path, [key]]) => (
                <option key={path} value={path}>
                  {t(key)}
                </option>
              ))}
            </select>
          </label>
        ))}
      </details>
      {toggles.map(([key, label]) => (
        <Toggle
          key={key}
          checked={m[key]}
          label={x(label)}
          hint={
            key === "landscape"
              ? x(
                  "Telefonu yan çevirince bilgi şeridi ve gruplu menü açılır. Çift sütunda seçimler ve ayrıntılar yan yana görünür.|Turn your phone sideways for a status bar and grouped menu. Two columns show selections alongside their details.",
                )
              : undefined
          }
          onChange={(v) => set({ [key]: v })}
        />
      ))}
      <button type="button" className="btn" onClick={() => change(appearance)}>
        {x("Mobil görünümü sıfırla|Reset mobile layout")}
      </button>
    </Card>
  );
}
