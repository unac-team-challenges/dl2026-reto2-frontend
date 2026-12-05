import { expect, type Page, test } from "@playwright/test";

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
  await expect(page.locator(".aviso")).toContainText("Te alejas del centro");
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
