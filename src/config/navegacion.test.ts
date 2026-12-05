import { describe, expect, it } from "vitest";
import { AREAS, resolverResto, resolverRuta } from "./navegacion";

describe("resolverRuta", () => {
  it("deja pasar una ruta válida", () => {
    expect(resolverRuta("riesgos", "evidencia")).toEqual({ area: "riesgos", vista: "evidencia" });
  });

  it("si la vista no es del área, abre la primera del área", () => {
    expect(resolverRuta("campanas", "evidencia")).toEqual({ area: "campanas", vista: "decision" });
  });

  it("si el área no existe, abre la primera pantalla de Gerencia", () => {
    expect(resolverRuta("nada", "resumen")).toEqual({ area: "gerencia", vista: "resumen" });
  });

  it("sin área ni vista, abre Gerencia · Resumen", () => {
    expect(resolverRuta(undefined, undefined)).toEqual({ area: "gerencia", vista: "resumen" });
  });
});

describe("AREAS", () => {
  it("cada área tiene un slug único y al menos una vista", () => {
    const slugs = AREAS.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const a of AREAS) expect(a.vistas.length).toBeGreaterThan(0);
  });
});

describe("resolverResto", () => {
  it.each([
    ["", { area: "gerencia", vista: "resumen" }],
    ["gerencia", { area: "gerencia", vista: "resumen" }],
    ["gerencia/", { area: "gerencia", vista: "resumen" }],
    ["x/y/z", { area: "gerencia", vista: "resumen" }],
    ["campanas/decision/extra", { area: "campanas", vista: "decision" }],
    ["campanas%2Fdecision", { area: "gerencia", vista: "resumen" }],
  ])("«%s» cae en una ruta válida", (resto, esperado) => {
    expect(resolverResto(resto)).toEqual(esperado);
  });
});
