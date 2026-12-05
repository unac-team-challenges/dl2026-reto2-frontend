import { expect, type Page, test } from "@playwright/test";

// La guía se abre sola en la primera visita: en estas pruebas ya está vista (salvo en la suya)
test.beforeEach(async ({ page }, info) => {
  // El servicio local no corre en las pruebas: se simula su /salud para que la consola quede limpia
  await page.route("**/api/v1/salud", (r) =>
    r.fulfill({ json: { servicio: "ok", datos: true, ollama: false }, headers: { "access-control-allow-origin": "*" } }));
  // Chat apagado por defecto: el asistente responde con las cifras de la app, como sin servicio
  await page.route("**/api/v1/chat", (r) => r.abort("connectionrefused"));
  if (!info.title.startsWith("guía")) await page.addInitScript(() => localStorage.setItem("guia-vista", "1"));
});

/** Junta errores de la página: la demo no puede mostrar ni uno. */
function errores(page: Page) {
  const lista: string[] = [];
  page.on("pageerror", (e) => lista.push(e.message));
  // Un fallo de red hacia el servicio local (/api/v1/…) no es un error: la app sigue sin él
  page.on("console", (m) => { if (m.type() === "error" && !m.location().url.includes("/api/v1/")) lista.push(m.text()); });
  return lista;
}

test("resumen: portada por defecto, lista frente a azar y qué hacer el lunes", async ({ page }) => {
  const e = errores(page);
  await page.goto("/");
  await expect(page.getByRole("tab", { name: "Resumen" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Llama primero");
  // Las cifras cuentan desde 0 al abrir: se espera a que lleguen a su valor
  await expect(page.locator(".dato.principal .cifra")).toHaveText("4,598");
  await expect(page.locator(".dato").nth(1).locator(".cifra")).toHaveText("+1,186");
  await expect(page.locator(".dato").nth(2).locator(".cifra")).toHaveText("3.2×");
  await expect(page.locator(".clave.modelo")).toContainText("34 %");
  await expect(page.locator(".lunes .ficha")).toHaveCount(6);
  await page.locator("#capacidad-resumen").fill("0.5");
  await expect(page.locator(".dato.principal .cifra")).not.toHaveText("4,598");
  await expect(page.locator(".clave.azar")).toContainText("50 %");
  expect(e).toEqual([]);
});

test("asistente: responde con las cifras de la pantalla y cambia de preguntas con la pestaña", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Preguntas" }).click();
  await page.getByRole("button", { name: /Cuánto mejor que llamar al azar/ }).click();
  await expect(page.locator(".asistente-respuesta")).toContainText("≈ 4,598");
  await page.getByRole("button", { name: "Campañas" }).click();
  await expect(page.locator(".asistente-respuesta")).toContainText("Elige una pregunta");
  await page.getByRole("button", { name: /Por qué un perfil se llama solo en parte/ }).click();
  await expect(page.locator(".asistente-respuesta")).toContainText("P18");
  await page.keyboard.press("Escape");
  await expect(page.locator(".asistente-panel")).toBeHidden();
});

test("áreas: cada una muestra sus pantallas y el centro de llamadas calcula agentes", async ({ page }) => {
  const e = errores(page);
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Gerencia" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("tab")).toHaveText(["Resumen", "Cómo lo sabemos"]);
  await page.getByRole("button", { name: "Centro de llamadas" }).click();
  await expect(page.getByRole("tab", { name: "Centro de llamadas" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tab")).toHaveCount(1);
  const agentes = page.locator(".centro .kpis .nuestro");
  const antes = await agentes.textContent();
  await page.getByLabel("Llamadas por agente al día").fill("25");
  await expect(agentes).not.toHaveText(antes ?? "");
  await page.getByLabel("Llamadas por agente al día").fill("");
  await expect(agentes).toHaveText("—");
  await expect(page.locator(".centro .lista tbody tr")).toHaveCount(6);
  expect(e).toEqual([]);
});

test("decidir: el centro por defecto, 34 % al 25 % y la lista corta", async ({ page }) => {
  const e = errores(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Campañas" }).click();
  await expect(page.locator(".resultado .grande")).toHaveText("34 %");
  // Por defecto el mapa es de bloques: 6 con turno de llamada; la matriz queda a un clic
  await expect(page.locator("#mapa-bloques .mb-bloque.llamada")).toHaveCount(6);
  await page.getByRole("button", { name: "Matriz" }).click();
  await expect(page.locator(".celda.llamada")).toHaveCount(6);
  await expect(page.locator(".lista tbody tr")).toHaveCount(6);
  await page.getByRole("button", { name: /Ver también los 14/ }).click();
  await expect(page.locator(".lista tbody tr")).toHaveCount(20);
  // Las barras de acumulado crecen en las 20 filas, también en las que no se llaman
  const anchos = await page.locator(".lista .barra i").evaluateAll((es) =>
    es.map((el) => new DOMMatrix(getComputedStyle(el).transform).a));
  for (let k = 1; k < anchos.length; k++) expect(anchos[k]).toBeGreaterThan(anchos[k - 1]);
  expect(e).toEqual([]);
});

test("decidir: la capacidad cambia el plan y la celda lleva a su fila", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Campañas" }).click();
  await page.getByRole("button", { name: "Matriz" }).click();
  await page.locator("#capacidad").fill("0.5");
  await expect(page.locator(".celda.llamada").first()).toBeVisible();
  await expect(page.locator(".resultado .grande")).not.toHaveText("34 %");
  // El «por qué» no aparece solo: se despliega con clic en la celda o en el perfil de la lista
  await expect(page.locator(".porque")).toHaveCount(0);
  await page.getByRole("button", { name: /^P05:/ }).click();
  await expect(page.locator("#porque-4")).toContainText("Toda su deuda ya está en este banco");
  await page.getByRole("button", { name: "P05 · por qué" }).click();
  await expect(page.locator(".porque")).toHaveCount(0);
  await page.getByRole("button", { name: /^P16:/ }).click();
  await expect(page.locator("#fila-15")).toBeInViewport();
});

test("ajustes: alejarse del centro avisa lo que costó en Kaggle", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Campañas" }).click();
  await page.getByText("Cambiar el escenario o los supuestos").click();
  await page.getByRole("radio", { name: /más demanda/ }).check();
  await expect(page.locator(".aviso")).toContainText("fuera del top 10");
  await page.getByRole("radio", { name: /ajuste de la columna/ }).check();
  await expect(page.locator(".aviso")).toContainText("también habría quedado 1.º");
});

test("3D y evidencia: cargan, se puede ir y volver sin errores", async ({ page }) => {
  const e = errores(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Campañas" }).click();
  await page.getByRole("tab", { name: "Explorar en 3D" }).click();
  await expect(page.locator(".relieve canvas")).toBeVisible({ timeout: 15_000 });
  // Un turno por perfil llamado, sobre su cima (drei Html a veces perdía el primero)
  const pasos = page.locator(".relieve .relieve-paso");
  await expect(pasos).toHaveCount(6);
  expect((await pasos.allTextContents()).sort()).toEqual(["1", "2", "3", "4", "5", "6"]);
  // Tocar una torre (justo debajo del turno 1) muestra su perfil, tasa y clientes
  // El mouse sobre el lienzo detiene el vaivén lento de la cámara (en una esquina, para no tocar ninguna torre)
  await page.locator(".relieve canvas").hover({ position: { x: 4, y: 4 } });
  // Las torres crecen al abrir: se espera a que el turno 1 deje de moverse antes de tocar
  const turno1 = pasos.filter({ hasText: /^1$/ });
  let caja = await turno1.boundingBox();
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(150);
    const ahora = await turno1.boundingBox();
    if (ahora && caja && Math.abs(ahora.y - caja.y) < 0.5 && Math.abs(ahora.x - caja.x) < 0.5) { caja = ahora; break; }
    caja = ahora;
  }
  if (!caja) throw new Error("el turno 1 no tiene caja");
  await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height + 24);
  await expect(page.locator(".relieve .relieve-tip")).toContainText(/^P\d{2} · .* % · .* clientes$/);
  await page.getByRole("button", { name: "Riesgos" }).click();
  await expect(page.getByRole("heading", { name: "Lo que predijimos y lo que pasó" })).toBeVisible();
  // «Cómo lo sabemos» ya no trae el resultado en Kaggle ni la tabla de envíos
  await expect(page.getByText("C · Resultado en Kaggle")).toBeHidden();
  await page.getByRole("button", { name: "Campañas" }).click();
  await page.getByRole("tab", { name: "Explorar en 3D" }).click();
  await expect(page.locator(".relieve canvas")).toBeVisible();
  await page.getByRole("tab", { name: "Decidir" }).click();
  await expect(page.locator(".resultado .grande")).toBeVisible();
  await page.getByRole("button", { name: "Legal y tecnología" }).click();
  await expect(page.getByRole("heading", { name: "Cómo lo usaría el banco mañana" })).toBeVisible();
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

test("ayuda «?»: explica la pantalla activa y resalta lo que se ve", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Centro de llamadas" }).click();
  await page.getByRole("button", { name: "Ver la guía de nuevo" }).click();
  const guia = page.getByRole("dialog");
  await expect(guia).toContainText("1 de 5");
  // El primer paso es una tarjeta centrada, no la rejilla de 12 columnas de `.centro` (panel.css)
  const caja = await guia.locator(".guia-tarjeta").boundingBox();
  expect(caja?.width).toBeGreaterThan(300);
  expect(Math.abs((caja?.x ?? 0) + (caja?.width ?? 0) / 2 - 720)).toBeLessThan(4);
  await guia.getByRole("button", { name: "Siguiente" }).click();
  await expect(guia).toContainText("Tu centro de llamadas");
  await page.keyboard.press("Escape");
  // En Decidir, «capacidad» también existe en el Resumen oculto: debe resaltar la copia visible
  await page.getByRole("button", { name: "Campañas" }).click();
  await page.getByRole("button", { name: "Ver la guía de nuevo" }).click();
  await guia.getByRole("button", { name: "Siguiente" }).click();
  await guia.getByRole("button", { name: "Siguiente" }).click();
  await expect(guia).toContainText("Cuántos puedes llamar");
  await expect.poll(async () => (await page.locator(".guia-foco").boundingBox())?.width ?? 0).toBeGreaterThan(100);
});

test("móvil: la matriz, el panel y el centro de llamadas caben sin scroll horizontal", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  await expect(page.locator(".dato.principal .cifra")).toHaveText("4,598");
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(ancho).toBeLessThanOrEqual(360);
  // En pantallas angostas la barra lateral es un cajón: se abre con el botón de la cabecera
  await expect(page.getByRole("button", { name: "Campañas" })).toBeHidden();
  await page.getByRole("button", { name: "Abrir el menú de áreas" }).click();
  await page.getByRole("button", { name: "Campañas" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Campañas" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Abrir el menú de áreas" })).toBeFocused();
  await expect(page.locator(".tablero")).toBeVisible();
  // Tras la transición de entrada: durante ella la vista aún se está moviendo
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.getByRole("button", { name: "Abrir el menú de áreas" }).click();
  await page.getByRole("button", { name: "Centro de llamadas" }).click();
  await expect(page.getByRole("button", { name: "Centro de llamadas" })).toBeHidden();
  await expect(page.locator(".centro .lista tbody tr")).toHaveCount(6);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("ruta: cada pantalla tiene su URL, sobrevive a recargar y corrige las que no existen", async ({ page }) => {
  const e = errores(page);
  await page.goto("/#/campanas/decision");
  await page.reload();
  await expect(page.getByRole("tab", { name: "Decidir" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("button", { name: "Campañas" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Riesgos" }).click();
  await expect(page).toHaveURL(/#\/riesgos\/evidencia$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/campanas\/decision$/);
  await page.goto("/#/campanas/evidencia"); // «evidencia» no es de Campañas
  await expect(page).toHaveURL(/#\/campanas\/decision$/);
  await page.goto("/#/nada/xyz");
  await expect(page).toHaveURL(/#\/gerencia\/resumen$/);
  expect(e).toEqual([]);
});

test("ruta: una URL con otra forma también se corrige sin dejar la pantalla en blanco", async ({ page }) => {
  const e = errores(page);
  for (const [url, esperada] of [
    ["/#/gerencia", /#\/gerencia\/resumen$/],
    ["/#/x/y/z", /#\/gerencia\/resumen$/],
    ["/#/campanas/decision/extra", /#\/campanas\/decision$/],
  ] as const) {
    await page.goto(url);
    await expect(page).toHaveURL(esperada);
    await expect(page.getByRole("tab").first()).toBeVisible();
  }
  expect(e).toEqual([]);
});

test("ruta: Atrás con la guía abierta no rompe la app y la guía empieza de nuevo", async ({ page }) => {
  const e = errores(page);
  await page.goto("/#/gerencia/resumen");
  await page.getByRole("button", { name: "Campañas" }).click();
  await expect(page).toHaveURL(/#\/campanas\/decision$/);
  await page.getByRole("button", { name: "Ver la guía de nuevo" }).click();
  for (let k = 0; k < 6; k++) await page.getByRole("button", { name: "Siguiente" }).click();
  await page.goBack();
  await expect(page).toHaveURL(/#\/gerencia\/resumen$/);
  await expect(page.locator(".guia-cuenta")).toHaveText(/^1 de /);
  expect(e).toEqual([]);
});

test("servicio: el indicador dice «activo» o «apagado» y la web funciona igual", async ({ page }) => {
  const e = errores(page);
  await page.unroute("**/api/v1/salud");
  await page.route("**/api/v1/salud", (r) => r.abort("connectionrefused"));
  await page.goto("/");
  await expect(page.locator(".servicio")).toContainText("Servicio apagado");
  await expect(page.getByRole("tab", { name: "Resumen" })).toHaveAttribute("aria-selected", "true");
  await page.unroute("**/api/v1/salud");
  await page.route("**/api/v1/salud", (r) =>
    r.fulfill({ json: { servicio: "ok", datos: true, ollama: false }, headers: { "access-control-allow-origin": "*" } }));
  await page.reload();
  await expect(page.locator(".servicio")).toContainText("Servicio activo");
  expect(e.filter((m) => !/ERR_CONNECTION|Failed to load resource/.test(m))).toEqual([]);
});

test("chat: con servicio responde el servicio; sin él, la app y el texto libre avisa", async ({ page }) => {
  const e = errores(page);
  await page.goto("/#/campanas/decision");
  await page.getByRole("button", { name: "Preguntas" }).click();
  await page.locator(".asistente-preguntas button").first().click();
  await expect(page.locator(".asistente-origen")).toHaveText("Calculado en esta página.");
  await page.getByRole("textbox", { name: "Escribe tu pregunta" }).fill("¿qué es esto?");
  await page.getByRole("button", { name: "Preguntar", exact: true }).click();
  await expect(page.locator(".asistente-respuesta")).toContainText("El servicio local no responde");
  await page.unroute("**/api/v1/chat");
  await page.route("**/api/v1/chat", (r) => r.fulfill({
    json: { respuesta: "Llama primero a P16.", fuente: "llm", intencion: "plan", resultado: null },
    headers: { "access-control-allow-origin": "*" },
  }));
  await page.getByRole("textbox", { name: "Escribe tu pregunta" }).fill("¿a quién llamo?");
  await page.getByRole("button", { name: "Preguntar", exact: true }).click();
  await expect(page.locator(".asistente-respuesta")).toHaveText("Llama primero a P16.");
  await expect(page.locator(".asistente-origen")).toContainText("IA local");
  expect(e).toEqual([]);
});

test("marco: barra lateral con áreas y pantallas, barra superior con título, contexto y slot de acciones", async ({ page }) => {
  await page.goto("/");
  const lateral = page.getByRole("navigation", { name: "Áreas del banco" });
  await expect(lateral.getByRole("button")).toHaveText(["Gerencia", "Campañas", "Centro de llamadas", "Riesgos", "Legal y tecnología"]);
  await expect(page.getByRole("button", { name: "Abrir el menú de áreas" })).toBeHidden();
  const cab = page.locator("header.cabecera");
  await expect(cab).toContainText("Oct 2025");
  await expect(cab).toContainText("Modelo 06");
  await expect(cab.locator(".servicio")).toContainText("Servicio activo");
  await expect(cab.locator(".cab-slot")).toBeAttached();
  // La barra superior queda fija al desplazar el contenido, y la lateral también
  await page.evaluate(() => scrollTo(0, 600));
  expect(Math.abs((await cab.boundingBox())?.y ?? 99)).toBeLessThan(1);
  expect(Math.abs((await page.locator(".lateral").boundingBox())?.y ?? 99)).toBeLessThan(1);
  // El chat abierto nace bajo la barra superior: no tapa la ayuda ni el tema
  await page.getByRole("button", { name: "Abrir chat" }).click();
  await page.getByRole("button", { name: "Ver la guía de nuevo" }).click({ trial: true });
  await page.getByRole("button", { name: /^Cambiar a modo/ }).click({ trial: true });
  await page.getByRole("button", { name: "Cerrar chat" }).click();
  // Una pantalla no-portada pone su título corto como h1 en la barra superior
  await page.getByRole("button", { name: "Campañas" }).click();
  await expect(cab.getByRole("heading", { level: 1 })).toHaveText("A quién llamar y en qué orden");
  await expect(page.getByRole("tab", { name: "Decidir" })).toHaveAttribute("aria-selected", "true");
});
