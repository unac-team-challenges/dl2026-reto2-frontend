import { describe, expect, it } from "vitest";
import { armarCsv } from "@/lib/csv";
import { csvExcel, csvPlan, fechaIso, jsonPlan, nombreArchivo, resumenTexto } from "./formatos";
import { calcularPlan, type Entrada } from "./plan";

const E: Entrada = {
  perfiles: ["P01", "P02", "P03", "P04"],
  forma: [2, 1, 0.5, 0.25],
  formaNombre: "may-oct",
  modelo: "Modelo de prueba",
  clientes: [10, 20, 30, 40],
  nivel: 0.2,
  gamma: 1,
  capacidad: 0.2,
};
const AHORA = new Date(2026, 11, 5, 21, 30); // hora local: no debe saltar a «mañana»

describe("fechas y nombres", () => {
  it("usa la fecha local AAAA-MM-DD", () => {
    expect(fechaIso(AHORA)).toBe("2026-12-05");
    expect(fechaIso(new Date(2026, 0, 3))).toBe("2026-01-03");
    expect(nombreArchivo("plan-llamadas", "csv", AHORA)).toBe("plan-llamadas-2026-12-05.csv");
  });
});

describe("calcularPlan", () => {
  it("coincide con el CSV de siempre", () => {
    const p = calcularPlan(E);
    expect(p.filas.map((f) => [f.turno, f.perfil, f.llamar])).toEqual([[1, "P01", 10], [2, "P02", 10], [3, "P03", 0], [4, "P04", 0]]);
    expect(p.llamadas).toBe(20);
    expect(p.totalClientes).toBe(100);
    expect(p.perfilesConLlamadas).toBe(2);
    expect(p.demanda).toBeCloseTo(20, 9); // nivel × clientes
  });

  it("rechaza entradas malas con un Error en español", () => {
    expect(() => calcularPlan({ ...E, capacidad: 1.5 })).toThrow(/Capacidad/);
    expect(() => calcularPlan({ ...E, forma: [1, 2] })).toThrow(/un valor por perfil/);
    expect(() => calcularPlan({ ...E, perfiles: [], forma: [], clientes: [] })).toThrow(/un valor por perfil/);
    expect(() => calcularPlan({ ...E, nivel: Number.NaN })).toThrow(/finitos/);
  });
});

describe("csvPlan", () => {
  it("reutiliza armarCsv", () => {
    expect(csvPlan(E)).toBe(armarCsv(E.perfiles, E.forma, E.clientes, E.nivel, E.gamma, E.capacidad));
  });
});

describe("csvExcel", () => {
  const filas = csvExcel(E).split("\r\n");

  it("lleva BOM UTF-8, separador ; y encabezados legibles", () => {
    const texto = csvExcel(E);
    expect(texto.charCodeAt(0)).toBe(0xfeff);
    expect(Buffer.from(texto).subarray(0, 3)).toEqual(Buffer.from([0xef, 0xbb, 0xbf]));
    expect(filas[0]).toBe("﻿Turno;Perfil;Clientes a llamar;Probabilidad %;Clientes del perfil");
    expect(texto.endsWith("\r\n")).toBe(true);
    expect(filas).toHaveLength(6); // encabezado + 4 perfiles + cola vacía
  });

  it("usa coma decimal en la probabilidad", () => {
    expect(filas[1]).toBe("1;P01;10;61,54;10");
    expect(filas[4]).toBe("4;P04;0;7,69;40");
  });

  it("escapa fórmulas y entrecomilla lo que trae ; coma o comillas", () => {
    const raro: Entrada = { ...E, perfiles: ["=SUMA(A1)", "a;b", 'c"d', "e,f"] };
    const r = csvExcel(raro).split("\r\n");
    expect(r[1]).toBe("1;'=SUMA(A1);10;61,54;10");
    expect(r[2]).toBe('2;"a;b";10;30,77;20');
    expect(r[3]).toBe('3;"c""d";0;15,38;30');
    expect(r[4]).toBe('4;"e,f";0;7,69;40');
  });

  it("también escapa +, - y @ al inicio", () => {
    const r = csvExcel({ ...E, perfiles: ["+1", "-2", "@x", "ok"] }).split("\r\n");
    expect(r.slice(1, 5).map((f) => f.split(";")[1])).toEqual(["'+1", "'-2", "'@x", "ok"]);
  });
});

describe("jsonPlan", () => {
  const j = JSON.parse(jsonPlan(E, AHORA));

  it("trae metadatos y supuestos", () => {
    expect(j.version).toBe(1);
    expect(j.fecha).toBe("2026-12-05");
    expect(j.generado).toBe(AHORA.toISOString());
    expect(j.modelo.nombre).toBe("Modelo de prueba");
    expect(j.capacidad).toBe(0.2);
    expect(j.supuestos).toEqual({ nivel: 0.2, gamma: 1, forma: "may-oct" });
    expect(j.resumen.clientes_total).toBe(100);
    expect(j.resumen.clientes_a_llamar).toBe(20);
  });

  it("lista el plan en orden con números, no textos", () => {
    expect(j.plan).toHaveLength(4);
    expect(j.plan[0]).toEqual({
      turno: 1, perfil: "P01", parte: 1, probabilidad: 0.615385, clientes_a_llamar: 10, clientes_perfil: 10,
    });
    expect(j.plan[1].parte).toBe(0.5);
    expect(j.plan[3].clientes_a_llamar).toBe(0);
  });
});

describe("resumenTexto", () => {
  const lineas = resumenTexto(E, AHORA).split("\n");

  it("son seis líneas con las cifras clave", () => {
    expect(lineas).toHaveLength(6);
    expect(lineas[0]).toContain("2026-12-05");
    expect(lineas[1]).toBe("Capacidad: 20 % de los clientes (20 llamadas de 100).");
    expect(lineas[2]).toBe("Se llama a 2 de 4 perfiles; se empieza por P01, P02.");
    expect(lineas[3]).toMatch(/^Se captan unos \d+ créditos: \d+ % de los 20 esperados\.$/);
    expect(lineas[4]).toContain("llamadas sin interés");
    expect(lineas[5]).toContain("«Modelo de prueba»");
    expect(lineas[5]).toContain("nivel 20 %");
  });

  it("con capacidad 0 no inventa perfiles ni divide entre cero", () => {
    const r = resumenTexto({ ...E, capacidad: 0 }, AHORA).split("\n");
    expect(r[2]).toBe("Con esta capacidad no se llama a ningún perfil.");
    expect(r[4]).toContain("no se puede calcular");
    expect(r.join("\n")).not.toMatch(/NaN|Infinity/);
  });
});
