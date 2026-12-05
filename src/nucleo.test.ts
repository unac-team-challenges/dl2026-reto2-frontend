import { describe, expect, it } from "vitest";
import { plan, tasas } from "./nucleo";

// Pruebas portadas de backend/crates/nucleo/src/lib_pruebas.rs
const FORMA = [2, 1, 0.5, 0.25];
const CLIENTES = [10, 20, 30, 40];

const media = (t: number[]) => t.reduce((a, v, i) => a + v * CLIENTES[i], 0) / 100;

describe("tasas", () => {
  it("la media ponderada es el nivel", () => {
    for (const gamma of [0.9, 1.0, 1.05]) {
      expect(media(tasas(FORMA, CLIENTES, 0.2, gamma))).toBeCloseTo(0.2, 12);
    }
  });

  it("gamma menor acerca los perfiles", () => {
    const rango = (t: number[]) => t[0] - t[3];
    expect(rango(tasas(FORMA, CLIENTES, 0.2, 0.9))).toBeLessThan(rango(tasas(FORMA, CLIENTES, 0.2, 1.0)));
  });

  it("recorta a uno", () => {
    expect(tasas(FORMA, CLIENTES, 0.9, 1.0)[0]).toBe(1);
  });

  it("rechaza largos distintos", () => {
    expect(() => tasas([1, 2], [1], 0.2, 1)).toThrow(Error);
  });

  it("no devuelve NaN con clientes en cero: lanza un error en español", () => {
    expect(() => tasas(FORMA, [0, 0, 0, 0], 0.2, 1)).toThrow(/clientes/);
  });
});

describe("plan", () => {
  it("plan completo y vacío", () => {
    const t = tasas(FORMA, CLIENTES, 0.2, 1.0);
    const todo = plan(t, CLIENTES, 1.0);
    expect(todo.captado).toBeCloseTo(1, 12);
    expect(todo.llamados).toBeCloseTo(1, 12);
    expect(Math.abs(todo.no_molestados)).toBeLessThan(1e-9);
    const nada = plan(t, CLIENTES, 0.0);
    expect([nada.captado, nada.llamados]).toEqual([0, 0]);
    expect(nada.no_molestados).toBeCloseTo(80, 9); // 100 clientes × (1 − 0.2)
  });

  it("llama de mayor a menor y el último en parte", () => {
    const t = tasas(FORMA, CLIENTES, 0.2, 1.0);
    const p = plan(t, CLIENTES, 0.2); // 20 clientes: los 10 del perfil 0 y la mitad del perfil 1
    expect(p.perfiles).toEqual([0, 1, 2, 3]);
    for (const [i, esperado] of [1, 0.5, 0, 0].entries()) expect(p.partes[i]).toBeCloseTo(esperado, 12);
    expect(p.llamados).toBeCloseTo(0.2, 12);
    // media de la forma 0.65; demanda 20; captado 0.2 / 0.65 · (10 · 2 + 10 · 1) / 20 = 6/13
    expect(p.captado).toBeCloseTo(6 / 13, 12);
  });

  it("rechaza largos distintos", () => {
    expect(() => plan([0.1], [1, 2], 0.5)).toThrow(Error);
  });
});
