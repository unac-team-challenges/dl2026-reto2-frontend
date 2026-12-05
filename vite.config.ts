import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// base relativa: el mismo dist sirve en Vercel, en `vite preview` y dentro de Tauri
export default defineConfig({ plugins: [react()], base: "./" });
