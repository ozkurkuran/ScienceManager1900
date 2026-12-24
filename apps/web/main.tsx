import { createRoot } from "react-dom/client";

function enableOfflinePlay() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  // When a new release takes over an already controlled page, reload once so
  // the page and its scripts come from the same release.
  const controlled = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!controlled || reloading) return;
    reloading = true;
    location.reload();
  });
  void navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw.js", { updateViaCache: "none" });
}

// "/" is the landing page and "/play" is the game. Old links that carry a
// game route in the hash ("/#/research") or a room ("/?room=x") open the game
// where they are, so hash navigation inside the game never reloads the page.
const root = createRoot(document.getElementById("root")!);
const gameHash = () => location.hash.startsWith("#/") || location.href.endsWith("#");
let game = false;
function showGame() {
  if (game) return;
  game = true;
  // index.html carries the landing title for search engines.
  document.title = "ScienceManager1900";
  removeEventListener("hashchange", onHash);
  // The service worker precaches the game. Wait until the player opens it.
  enableOfflinePlay();
  void import("./src/App").then(({ App }) => root.render(<App />));
}
function onHash() {
  if (gameHash()) showGame();
}
const gameLink =
  /\/play\/?$/.test(location.pathname) || new URLSearchParams(location.search).has("room");
if (gameLink || gameHash()) showGame();
else {
  addEventListener("hashchange", onHash);
  void import("./src/landing/Landing").then(({ Landing }) => {
    if (!game) root.render(<Landing />);
  });
}
