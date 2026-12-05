import { describe, expect, it } from "vitest";
import { squarify } from "./treemap";

const W = 960, H = 460;
const area = (r: { w: number; h: number }) => r.w * r.h;

function solapan(a: { x: number; y: number; w: number; h: number }, b: typeof a) {
  const e = 1e-6;
  return a.x < b.x + b.w - e && b.x < a.x + a.w - e && a.y < b.y + b.h - e && b.y < a.y + a.h - e;
}

const muestra = [5120, 4800, 3900, 3100, 2800, 2500, 2200, 1900, 1500, 1200, 900, 800, 640, 500, 410, 300, 220, 150, 90, 40];

describe("squarify", () => {
  it("la suma de áreas es w·h", () => {
    const r = squarify(muestra, W, H);
    expect(r.reduce((s, x) => s + area(x), 0)).toBeCloseTo(W * H, 6);
  });

  it("devuelve un rectángulo por valor, en el mismo orden, con área proporcional", () => {
    const desordenado = [3, 30, 7, 60, 1];
    const r = squarify(desordenado, 100, 50);
    expect(r).toHaveLength(desordenado.length);
    const total = desordenado.reduce((a, b) => a + b, 0);
    r.forEach((x, i) => { expect(area(x)).toBeCloseTo((desordenado[i] / total) * 100 * 50, 6); });
  });

  it("no se solapan y quedan dentro del lienzo", () => {
    const r = squarify(muestra, W, H);
    r.forEach((a, i) => {
      expect(a.x).toBeGreaterThanOrEqual(-1e-9);
      expect(a.y).toBeGreaterThanOrEqual(-1e-9);
      expect(a.x + a.w).toBeLessThanOrEqual(W + 1e-6);
      expect(a.y + a.h).toBeLessThanOrEqual(H + 1e-6);
      for (let j = i + 1; j < r.length; j++) expect(solapan(a, r[j])).toBe(false);
    });
  });

  it("es determinista y estable con valores iguales", () => {
    const iguales = Array(7).fill(10);
    const a = squarify(iguales, 300, 200), b = squarify(iguales, 300, 200);
    expect(a).toEqual(b);
    a.forEach((x) => { expect(area(x)).toBeCloseTo((300 * 200) / 7, 6); });
  });

  it("un solo valor llena todo el lienzo", () => {
    expect(squarify([42], 120, 80)).toEqual([{ x: 0, y: 0, w: 120, h: 80 }]);
  });

  it("lista vacía devuelve lista vacía", () => {
    expect(squarify([], 100, 100)).toEqual([]);
  });

  it("valores 0, negativos o no finitos reciben rectángulo vacío y no restan área", () => {
    const r = squarify([10, 0, -5, Number.NaN, 30, Number.POSITIVE_INFINITY], 100, 40);
    for (const i of [1, 2, 3, 5]) expect(area(r[i])).toBe(0);
    expect(area(r[0]) + area(r[4])).toBeCloseTo(100 * 40, 6);
    expect(area(r[4])).toBeCloseTo(3 * area(r[0]), 6);
  });

  it("todo cero o dimensiones no positivas: todos vacíos, sin NaN", () => {
    for (const r of [squarify([0, 0, 0], 100, 100), squarify([1, 2], 0, 100), squarify([1, 2], 100, -3)]) {
      r.forEach((x) => { expect(x).toEqual({ x: 0, y: 0, w: 0, h: 0 }); });
    }
  });

  it("mantiene bloques razonablemente cuadrados", () => {
    const r = squarify(muestra.slice(0, 12), W, H);
    r.forEach((x) => { expect(Math.max(x.w / x.h, x.h / x.w)).toBeLessThan(6); });
  });

  it("funciona en lienzos altos y angostos", () => {
    const r = squarify(muestra, 100, 900);
    expect(r.reduce((s, x) => s + area(x), 0)).toBeCloseTo(100 * 900, 6);
    r.forEach((a, i) => { for (let j = i + 1; j < r.length; j++) expect(solapan(a, r[j])).toBe(false); });
  });
});
