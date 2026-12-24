import { useEffect, useRef, useState } from "react";
import { Copy, Download, Share2 } from "lucide-react";
import { useI18n } from "../../i18n";
import type { CardData } from "./card";
import { cardBlob, paintCard, SIZE, type Shape } from "./drawCard";
import { copyText, saveImage, shareCard } from "./share";
import "./share.css";

export const siteAddress = () => (location.host + import.meta.env.BASE_URL).replace(/\/$/, "");

const DONE = {
  shared: "Paylaşıldı.|Shared.",
  saved: "Resim indirildi.|Picture downloaded.",
  savedCopied: "Resim indirildi, metin kopyalandı.|Picture downloaded, text copied.",
  copied: "Metin kopyalandı.|Text copied.",
  noCopy: "Kopyalanamadı. Metni aşağıdan seçebilirsin.|Could not copy. You can select the text below.",
  failed: "Resim hazırlanamadı.|The picture could not be made.",
} as const;
type Note = keyof typeof DONE | null;

/** Preview of the picture with share, download and copy actions. */
export function ShareCard({ data, text }: { data: CardData; text: string }) {
  const { pick } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shape, setShape] = useState<Shape>("wide");
  const [note, setNote] = useState<Note>(null);
  const [busy, setBusy] = useState(false);
  const key = JSON.stringify(data);
  useEffect(() => {
    if (canvas.current) void paintCard(canvas.current, shape, JSON.parse(key) as CardData, siteAddress());
  }, [key, shape]);
  const withPicture = async (action: (blob: Blob) => Note | Promise<Note>) => {
    if (!canvas.current) return;
    setBusy(true);
    try {
      setNote(await action(await cardBlob(canvas.current)));
    } catch {
      setNote("failed");
    } finally {
      setBusy(false);
    }
  };
  const [width, height] = SIZE[shape];
  return (
    <div className="ret-share">
      <canvas
        ref={canvas}
        width={width}
        height={height}
        data-shape={shape}
        role="img"
        aria-label={pick("Paylaşım kartı|Share card") + ": " + text.replaceAll("\n", ". ")}
      />
      <div className="ret-shapes" role="group" aria-label={pick("Kart biçimi|Card shape")}>
        {(["wide", "tall"] as const).map((s) => (
          <button type="button" key={s} aria-pressed={shape === s} onClick={() => setShape(s)}>
            {s === "wide" ? pick("Yatay|Wide") : pick("Dikey|Tall")}
          </button>
        ))}
      </div>
      <div className="row">
        <button
          type="button"
          className="btn btn-primary"
          disabled={busy}
          onClick={() =>
            withPicture(async (blob) => {
              const { how, copied } = await shareCard(blob, text);
              return how === "cancelled" ? null : how === "saved" && copied ? "savedCopied" : how;
            })
          }
        >
          <Share2 size={16} aria-hidden /> {pick("Paylaş|Share")}
        </button>
        <button
          type="button"
          className="btn"
          disabled={busy}
          onClick={() =>
            withPicture((blob) => {
              saveImage(blob);
              return "saved";
            })
          }
        >
          <Download size={16} aria-hidden /> {pick("Resmi indir|Download picture")}
        </button>
        <button type="button" className="btn" onClick={async () => setNote((await copyText(text)) ? "copied" : "noCopy")}>
          <Copy size={16} aria-hidden /> {pick("Metni kopyala|Copy text")}
        </button>
      </div>
      <p className="hint" role="status">
        {note && pick(DONE[note])}
      </p>
      {note === "noCopy" && <pre className="ret-text">{text}</pre>}
    </div>
  );
}
