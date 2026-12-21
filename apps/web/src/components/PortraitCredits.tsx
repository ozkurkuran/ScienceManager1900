import "../ui/grafik/sketch.css";
import credits from "../portraits/credits.json";
import { useI18n } from "../i18n";
import { Card } from "./ui";

type Credit = { name: string; file: string; url: string; license: string; author: string };
const COMMONS = "https://commons.wikimedia.org/wiki/";
// Only Commons file pages are linked; anything else in the data is shown as plain text.
const safe = (url: string) => url.startsWith(COMMONS);

/** Attribution for the sketch portraits drawn from CC BY / CC BY-SA photographs. */
export function PortraitCredits() {
  const { pick } = useI18n();
  const list = credits as Credit[];
  return (
    <Card title={pick("Portre atıfları|Portrait credits")}>
      <p>
        {pick(
          "Tarihi bilim insanlarının kalem eskizleri, Wikimedia Commons'taki fotoğraflardan çizim yoluyla türetilmiştir (renkler ve ayrıntılar değiştirilmiş, çizgi eskize dönüştürülmüştür). Aşağıdaki eskizler kaynak görselin lisansıyla (CC BY veya CC BY-SA) paylaşılır; diğerleri kamu malıdır.|Pencil sketches of historical scientists are derived by drawing from photographs on Wikimedia Commons (recoloured, simplified and converted to line sketches). The sketches below are shared under the licence of their source picture (CC BY or CC BY-SA); the others are in the public domain.",
        )}
      </p>
      <details>
        <summary>{pick("Atıf listesi|Credit list")} ({list.length})</summary>
        <ul className="portrait-credits">
          {list.map((c) => (
            <li key={c.name}>
              <strong>{c.name}</strong> ·{" "}
              {safe(c.url) ? (
                <a href={c.url} target="_blank" rel="noopener noreferrer">
                  {c.file}
                </a>
              ) : (
                c.file
              )}{" "}
              · {c.author || "—"} · {c.license}
            </li>
          ))}
        </ul>
      </details>
    </Card>
  );
}
