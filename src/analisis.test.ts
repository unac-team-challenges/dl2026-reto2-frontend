import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { acumulado, captacion, centroLlamadas, molestias, molestiasAzar, porQue, rangoCreditos, robustez, tasasDe } from "./analisis";
import type { Datos } from "./datos";
import init from "./nucleo/nucleo_web";

// datos.json es local (agregados del reto, fuera de git): `pnpm datos` lo genera
const d: Datos = JSON.parse(readFileSync(new URL("../public/datos.json", import.meta.url), "utf8"));
const total = d.clientes.reduce((a, b) => a + b, 0);

// Antes de recolectar las pruebas: los `describe` llaman al núcleo al cargarse
await init({ module_or_path: readFileSync(new URL("./nucleo/nucleo_web_bg.wasm", import.meta.url)) });

describe("molestias por crédito (ficha 500 §363 y niveles de cierre-kaggle.md)", () => {
  it("mayo al 25 %: el modelo pide 3.0 llamadas sin interés por crédito; el azar, 4.5", () => {
    const m = d.evidencia.meses["2025-05"];
    expect(molestias(0.25, m.modelo * m.nivel)).toBeCloseTo(3.03, 2);
    expect(molestiasAzar(m.nivel)).toBeCloseTo(4.49, 2);
  });
});

describe("robustez de la lista al 25 %", () => {
  const t = tasasDe(d, d.escenarios[d.por_defecto]);
  const pruebas = robustez(d, t, 0.25);

  it("la lista solo cambia con 07 (el perfil que se llama en parte) y con 11 (otra forma)", () => {
    const distintos = pruebas.filter((p) => !p.mismaLista).map((p) => p.escenario);
    expect(distintos).toEqual(["envio-07", "envio-11"]);
    expect(pruebas.find((x) => x.escenario === "envio-07")!.costo).toBeLessThan(0.0001);
  });

  it("donde la lista es la misma, equivocarse de escenario no cuesta nada", () => {
    for (const p of pruebas.filter((x) => x.mismaLista)) expect(p.costo).toBeLessThan(1e-9);
  });

  it("si octubre fuera como el 11, se perderían menos de 0.5 puntos", () => {
    const p = pruebas.find((x) => x.escenario === "envio-11")!;
    expect(p.costo).toBeGreaterThan(0);
    expect(p.costo).toBeLessThan(0.005);
  });

  it("captar con la lista óptima al 100 % es todo; al 25 %, el 33.7 % del 06", () => {
    expect(captacion(t, t, d.clientes, 1)).toBeCloseTo(1, 12);
    expect(captacion(t, t, d.clientes, 0.25)).toBeCloseTo(0.337, 3);
  });
});

it("rango de créditos: niveles oficiales de mayo (18.2 %) a julio (28.4 %)", () => {
  const [lo, hi] = rangoCreditos(d, total);
  expect(lo / total).toBeCloseTo(0.182, 6);
  expect(hi / total).toBeCloseTo(0.284, 6);
});

describe("demanda acumulada de la lista completa", () => {
  const t = tasasDe(d, d.escenarios[d.por_defecto]);
  const orden = t.map((_, i) => i).sort((a, b) => t[b] - t[a]);
  const a = acumulado(t, d.clientes, orden);

  it("crece en las 20 filas, también en las que no se llaman, y llega a toda la demanda", () => {
    for (let k = 1; k < a.length; k++) expect(a[k]).toBeGreaterThan(a[k - 1]);
    expect(a.at(-1)).toBeCloseTo(1, 12);
  });

  it("el primer paso es la parte de la demanda del primer perfil", () => {
    const demanda = t.reduce((s, x, i) => s + x * d.clientes[i], 0);
    expect(a[0]).toBeCloseTo((t[orden[0]] * d.clientes[orden[0]]) / demanda, 12);
  });
});

describe("centro de llamadas", () => {
  it("1 000 llamadas, 400 créditos, tasa 20 %, 50 por agente: 1 agente al mes y 1 000 llamadas ahorradas", () => {
    expect(centroLlamadas(1000, 400, 0.2, 50)).toEqual({ agentes: 1, ahorro: 1000, diasAgente: 20 });
  });

  it("redondea agentes hacia arriba y no divide entre 0", () => {
    expect(centroLlamadas(1001, 400, 0.2, 50).agentes).toBe(2);
    expect(centroLlamadas(1000, 400, 0.2, 0)).toEqual({ agentes: 0, ahorro: 1000, diasAgente: 0 });
  });

  it("con el plan por defecto al 25 % ahorra llamadas frente al azar", () => {
    const t = tasasDe(d, d.escenarios[d.por_defecto]);
    const demanda = t.reduce((a, x, i) => a + x * d.clientes[i], 0);
    const llamadas = 0.25 * total, creditos = captacion(t, t, d.clientes, 0.25) * demanda;
    expect(centroLlamadas(llamadas, creditos, demanda / total, 50).ahorro).toBeGreaterThan(0);
  });
});

describe("por qué de cada perfil", () => {
  const t = tasasDe(d, d.escenarios[d.por_defecto]);

  it("P16, el primero: por encima de la media, deuda afuera y turno 1", () => {
    const { motivos: [tasa, , deuda], plan } = porQue(d, t, 15, { paso: 1, parte: 1 });
    expect(tasa.texto).toContain("veces la media");
    expect(deuda.texto).toContain("otros bancos");
    expect(plan).toContain("es el perfil con más probabilidad");
  });

  it("P05, columna del 100 %: por debajo de la media y no se llama", () => {
    const { motivos: [tasa, , deuda], plan } = porQue(d, t, 4, { paso: 20, parte: 0 });
    expect(tasa.texto).toContain("por debajo de la media");
    expect(deuda.texto).toContain("Toda su deuda ya está en este banco");
    expect(plan).toMatch(/^No se llama: es el 20\.º/);
  });

  it("solo llama a la columna del 100 % «la que menos pide» si de verdad es la más baja", () => {
    const plano = t.map(() => 0.2); // todas las columnas iguales: es la mínima, empatada
    expect(porQue(d, plano, 4, { paso: 20, parte: 0 }).motivos[2].texto).toContain("menos crédito pide");
    const alta = t.map((v, j) => (j % 5 === 4 ? 0.5 : v)); // la columna del 100 % pasa a ser la más alta
    expect(porQue(d, alta, 4, { paso: 1, parte: 1 }).motivos[2].texto).not.toContain("menos crédito pide");
  });

  it("dice cuánto se llama de un perfil en parte y usa el singular con un solo perfil delante", () => {
    expect(porQue(d, t, 17, { paso: 6, parte: 0.42 }).plan).toContain("solo al 42 % del perfil");
    expect(porQue(d, t, 10, { paso: 2, parte: 1 }).plan).toContain("solo un perfil tiene más probabilidad");
  });
});
