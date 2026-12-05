import { defineConfig } from "@playwright/test";

// Prueba de humo sobre el sitio compilado (`pnpm build`), servido sin red como en la demo.
// NAVEGADOR: ruta a un Chromium del sistema (p. ej. /usr/bin/brave) si no se bajaron los de Playwright.
export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  use: { baseURL: "http://127.0.0.1:4174", viewport: { width: 1440, height: 1000 } },
  webServer: { command: "pnpm preview --host 127.0.0.1 --port 4174 --strictPort", url: "http://127.0.0.1:4174" },
  projects: [{ name: "chromium", use: { browserName: "chromium", launchOptions: { executablePath: process.env.NAVEGADOR || undefined, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } } }],
});
