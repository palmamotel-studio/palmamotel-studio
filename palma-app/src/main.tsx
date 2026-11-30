import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";

createRoot(document.getElementById("racine")!).render(<App />);

// Hors ligne : l'appli reste ouvrable sans réseau (web et écran d'accueil).
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}

// Tests en local uniquement.
if (import.meta.env.DEV) import("./etat").then((m) => ((window as any).__etat = m.useEtat));
