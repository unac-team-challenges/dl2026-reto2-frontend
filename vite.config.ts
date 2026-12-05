import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// base relativa: el mismo dist sirve en Vercel, en `vite preview` y dentro de Tauri
// datos.json lleva agregados de la competencia: en Vercel no se construye hasta que el equipo decida D5
if (process.env.VERCEL && process.env.D5_PUBLICAR !== "si") {
  throw new Error("D5 sin decidir: no se publica datos.json (docs/mvp/09-decisiones.md). Define D5_PUBLICAR=si.");
}
export default defineConfig({ plugins: [react()], base: "./", resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } } });
