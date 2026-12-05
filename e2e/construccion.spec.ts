import { expect, test } from "@playwright/test";

// Prueba de construcción: no usa datos de la competencia (D5). Fuerza el 404 de datos.json para que
// pase igual con o sin `public/datos.json` en local (el preview devuelve index.html con 200 a rutas inexistentes).
test("construcción: el bundle arranca y avisa que falta datos.json", async ({ page }) => {
  const errores: string[] = [];
  const fallos: string[] = [];
  page.on("pageerror", (e) => errores.push(e.message));
  page.on("requestfailed", (r) => fallos.push(r.url()));
  await page.route("**/datos.json", (r) => r.fulfill({ status: 404, body: "" }));
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("datos.json: HTTP 404");
  expect(errores).toEqual([]);
  expect(fallos).toEqual([]);
});
