import { expect, type Page, test } from "@playwright/test";

// La guía se abre sola en la primera visita: en estas pruebas ya está vista (salvo en la suya)
test.beforeEach(async ({ page }, info) => {
  if (!info.title.startsWith("guía")) await page.addInitScript(() => localStorage.setItem("guia-vista", "1"));
});

/** Junta errores de la página: la demo no puede mostrar ni uno. */
function errores(page: Page) {
  const lista: string[] = [];
  page.on("pageerror", (e) => lista.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") lista.push(m.text()); });
  return lista;
}

test("decidir: el centro por defecto, 34 % al 25 % y la lista corta", async ({ page }) => {
  const e = errores(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Llama primero");
  await expect(page.locator(".resultado .grande")).toHaveText("34 %");
  await expect(page.locator(".celda.llamada")).toHaveCount(6);
  await expect(page.locator(".lista tbody tr")).toHaveCount(6);
  await page.getByRole("button", { name: /Ver también los 14/ }).click();
  await expect(page.locator(".lista tbody tr")).toHaveCount(20);
  expect(e).toEqual([]);
});

test("decidir: la capacidad cambia el plan y la celda lleva a su fila", async ({ page }) => {
  await page.goto("/");
  await page.locator("#capacidad").fill("0.5");
  await expect(page.locator(".celda.llamada").first()).toBeVisible();
  await expect(page.locator(".resultado .grande")).not.toHaveText("34 %");
  await page.getByRole("button", { name: /^P16:/ }).click();
  await expect(page.locator("#fila-15")).toBeInViewport();
});

test("ajustes: alejarse del centro avisa lo que costó en Kaggle", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Cambiar el escenario o los supuestos").click();
  await page.getByRole("radio", { name: /más demanda/ }).check();
  await expect(page.locator(".aviso")).toContainText("fuera del top 10");
  await page.getByRole("radio", { name: /ajuste de la columna/ }).check();
  await expect(page.locator(".aviso")).toContainText("también habría quedado 1.º");
});

test("3D y evidencia: cargan, se puede ir y volver sin errores", async ({ page }) => {
  const e = errores(page);
  await page.goto("/");
  await page.getByRole("tab", { name: "Explorar en 3D" }).click();
  await expect(page.locator(".relieve canvas")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("tab", { name: "Cómo lo sabemos" }).click();
  await expect(page.getByRole("heading", { name: "Lo que predijimos y lo que pasó" })).toBeVisible();
  await page.getByRole("tab", { name: "Explorar en 3D" }).click();
  await page.getByRole("tab", { name: "Decidir" }).click();
  await expect(page.locator(".resultado .grande")).toBeVisible();
  expect(e).toEqual([]);
});

test("guía: aparece en la primera visita, se salta con Esc y no vuelve", async ({ page }) => {
  await page.goto("/");
  const guia = page.getByRole("dialog");
  await expect(guia).toContainText("1 de 6");
  await guia.getByRole("button", { name: "Siguiente" }).click();
  await expect(guia).toContainText("Cuántos puedes llamar");
  await page.keyboard.press("Escape");
  await expect(guia).toBeHidden();
  await page.reload();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "Ver la guía de nuevo" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("móvil: la matriz y el panel caben sin scroll horizontal", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(ancho).toBeLessThanOrEqual(360);
  await expect(page.locator(".celda.llamada")).toHaveCount(6);
});
