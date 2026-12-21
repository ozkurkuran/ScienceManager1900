import { createRoot } from "react-dom/client";
import { App } from "./src/App";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  // When a new release takes over an already controlled page, reload once so
  // the page and its scripts come from the same release.
  const controlled = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!controlled || reloading) return;
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
}

createRoot(document.getElementById("root")!).render(<App />);
