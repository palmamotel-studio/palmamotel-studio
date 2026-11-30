import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Chemins relatifs : la même version tourne sur le web (sous-dossier) et dans l'appli native (Capacitor).
export default defineConfig({ base: "./", plugins: [react()] });
