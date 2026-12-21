import { useEffect, useState } from "react";
import { useI18n } from "../i18n";
import { useMedia } from "../settings";
import { Card } from "./ui";
import { Download, Maximize, Minimize, X } from "lucide-react";

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// The browser can offer installation before the player opens Settings.
let offer: InstallEvent | undefined;
let installed = false;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  offer = event as InstallEvent;
  installed = false;
});
window.addEventListener("appinstalled", () => {
  installed = true;
  offer = undefined;
});

let welcomeDismissed = false;

export function InstallApp({ welcome = false }: { welcome?: boolean }) {
  const { pick } = useI18n();
  const standalone = useMedia("(display-mode: standalone)");
  const [done, setDone] = useState(installed);
  const [help, setHelp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dismissed, setDismissed] = useState(welcomeDismissed);
  const [full, setFull] = useState(!!document.fullscreenElement);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  async function toggleFullscreen() {
    setFailed(false);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setFailed(true);
    }
  }

  useEffect(() => {
    const finish = () => setDone(true);
    window.addEventListener("appinstalled", finish);
    return () => window.removeEventListener("appinstalled", finish);
  }, []);

  const canInstall =
    !done &&
    !standalone &&
    !(navigator as Navigator & { standalone?: boolean }).standalone;
  if (welcome && (dismissed || !canInstall)) return null;
  if (!canInstall && !document.fullscreenEnabled) return null;

  async function install() {
    if (!offer) return setHelp(!help);
    const event = offer;
    offer = undefined;
    setBusy(true);
    setHelp(false);
    try {
      await event.prompt();
      if ((await event.userChoice).outcome === "accepted") setDone(true);
    } catch {
      setHelp(true);
    } finally {
      setBusy(false);
    }
  }

  const appleMobile =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return (
    <Card className="play-options">
      {canInstall && !full && (
        <p>
          {pick(
            "Oyunu yükleyip simgesinden açarsan sekmeler ve adres çubuğu görünmez.|Install the game and open it from its icon to play without tabs or an address bar.",
          )}
          {document.fullscreenEnabled &&
            pick(
              " Yüklemeden de tam ekran oynayabilirsin.| You can also play in full screen without installing.",
            )}
        </p>
      )}
      <div className="play-buttons">
        {canInstall && !full && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={install}
          >
            <Download size={16} aria-hidden />
            {pick("Uygulama olarak yükle|Install as app")}
          </button>
        )}
        {document.fullscreenEnabled && (
          <button type="button" className="btn" onClick={toggleFullscreen}>
            {full ? (
              <Minimize size={16} aria-hidden />
            ) : (
              <Maximize size={16} aria-hidden />
            )}
            {full
              ? pick("Tam ekrandan çık|Exit full screen")
              : pick("Tam ekran oyna|Play full screen")}
          </button>
        )}
      </div>
      {welcome && !full && (
        <button
          type="button"
          className="btn play-dismiss"
          aria-label={pick("Oynama seçeneklerini gizle|Hide play options")}
          onClick={() => {
            welcomeDismissed = true;
            setDismissed(true);
          }}
        >
          <X size={16} aria-hidden />
        </button>
      )}
      {failed && (
        <p role="status">
          {pick(
            "Tarayıcı tam ekran değişikliğine izin vermedi.|Your browser blocked the full screen change.",
          )}
        </p>
      )}
      {help && canInstall && !full && (
        <p role="status">
          {appleMobile
            ? pick(
                "Safari’de Paylaş → Ana Ekrana Ekle’yi seçin. Varsa “Web Uygulaması Olarak Aç”ı etkinleştirip Ekle’ye dokunun.|In Safari, choose Share → Add to Home Screen. Enable “Open as Web App” if shown, then tap Add.",
              )
            : pick(
                "Tarayıcı menüsünde “Uygulamayı yükle” veya “Ana ekrana ekle” seçeneğini arayın. Mac’te Safari’den Dosya → Dock’a Ekle’yi seçin. Seçenek yoksa Chrome veya Edge ile deneyin.|Look for “Install app” or “Add to Home screen” in the browser menu. In Safari on Mac, choose File → Add to Dock. If unavailable, try Chrome or Edge.",
              )}
        </p>
      )}
    </Card>
  );
}
