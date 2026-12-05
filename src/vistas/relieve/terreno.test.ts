import { describe, expect, it } from "vitest";
import { altura, corteDelPlan, LADERA, PASO } from "./terreno";

const h = Array.from({ length: 20 }, (_, i) => i / 10); // perfil i a altura i / 10

describe("relieve", () => {
  it("en el centro de un perfil interior, la altura es la de ese perfil", () => {
    expect(altura(h, 0, -0.5 * PASO)).toBeCloseTo(h[7], 12); // fila 1, columna 2
    expect(altura(h, PASO, 0.5 * PASO)).toBeCloseTo(h[13], 12); // fila 2, columna 3
  });

  it("entre dos perfiles queda entre sus alturas y al pie de la ladera baja a 0", () => {
    const y = altura(h, 0.5 * PASO, -0.5 * PASO);
    expect(y).toBeGreaterThan(h[7]);
    expect(y).toBeLessThan(h[8]);
    expect(altura(h, 2.5 * PASO + LADERA, 0)).toBeCloseTo(0, 12);
    expect(altura(h, 2 * PASO, 0.5 * PASO)).toBeCloseTo(h[14], 12); // el perfil del borde conserva su altura
  });

  it("el corte deja encima a los llamados y debajo al resto", () => {
    const t = [0.3, 0.2, 0.25, 0.1];
    const c = corteDelPlan(t, [true, false, true, false]);
    expect(c).toBeCloseTo(0.225, 12);
    expect(corteDelPlan(t, [true, true, true, true])).toBe(0.1);
  });
});
