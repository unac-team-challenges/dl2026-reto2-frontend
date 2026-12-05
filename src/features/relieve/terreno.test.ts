import { describe, expect, it } from "vitest";
import {
  ALTO, AMP_VAIVEN, alturaEscalonada, alturaTorre, apagada, COLS, corteDelPlan, FILAS, indiceMax, PASO, PISO, posicion,
  pulso, RETARDO_MAX, retardoTorre, vaiven,
} from "./terreno";

describe("torres", () => {
  it("la torre más baja mide PISO y la más alta ALTO", () => {
    expect(alturaTorre(0.1, 0.1, 0.4)).toBeCloseTo(PISO, 12);
    expect(alturaTorre(0.4, 0.1, 0.4)).toBeCloseTo(ALTO, 12);
  });

  it("con todas las tasas iguales no hay NaN", () => {
    const y = alturaTorre(0.2, 0.2, 0.2);
    expect(Number.isFinite(y)).toBe(true);
    expect(y).toBeCloseTo(PISO, 12);
  });

  it("posicion centra la cuadrícula de 4 × 5", () => {
    const [x7, z7] = posicion(7); // fila 1, columna 2
    expect(x7).toBeCloseTo(0, 12);
    expect(z7).toBeCloseTo(-0.5 * PASO, 12);
    const [x0, z0] = posicion(0);
    expect(x0).toBeCloseTo(-2 * PASO, 12);
    expect(z0).toBeCloseTo(-1.5 * PASO, 12);
    const [x19, z19] = posicion(19);
    expect(x19).toBeCloseTo(2 * PASO, 12);
    expect(z19).toBeCloseTo(1.5 * PASO, 12);
  });
});

describe("corte del plan", () => {
  it("el corte deja encima a los llamados y debajo al resto", () => {
    const t = [0.3, 0.2, 0.25, 0.1];
    const c = corteDelPlan(t, [true, false, true, false]);
    expect(c).toBeCloseTo(0.225, 12);
    expect(corteDelPlan(t, [true, true, true, true])).toBe(0.1);
  });
});

describe("entrada escalonada", () => {
  it("la fila de adelante sube primero y la de atrás al final, en cada columna", () => {
    for (let c = 0; c < COLS; c++) {
      const frente = retardoTorre((FILAS - 1) * COLS + c), fondo = retardoTorre(c);
      expect(frente).toBeLessThan(fondo);
      for (let f = 1; f < FILAS; f++) expect(retardoTorre(f * COLS + c)).toBeLessThan(retardoTorre((f - 1) * COLS + c));
    }
  });

  it("los retardos van de 0 a RETARDO_MAX: la onda cubre todo el rango", () => {
    const r = Array.from({ length: FILAS * COLS }, (_, i) => retardoTorre(i));
    expect(Math.min(...r)).toBe(0);
    expect(Math.max(...r)).toBeCloseTo(RETARDO_MAX, 12);
  });

  it("en una misma fila, el centro sube antes que los bordes", () => {
    expect(retardoTorre(2)).toBeLessThan(retardoTorre(0));
    expect(retardoTorre(2)).toBeLessThan(retardoTorre(4));
    expect(retardoTorre(0)).toBeCloseTo(retardoTorre(4), 12);
  });

  it("antes de su turno la torre no se mueve; después converge a la meta sin pasarse", () => {
    expect(alturaEscalonada(0, 2, 0.016, 0.1, 0.3)).toBe(0);
    let h = 0;
    for (let k = 0; k < 600; k++) {
      const antes = h;
      h = alturaEscalonada(h, 2, 0.016, 1, 0.3);
      expect(h).toBeGreaterThanOrEqual(antes);
      expect(h).toBeLessThanOrEqual(2);
    }
    expect(h).toBeCloseTo(2, 3);
  });

  it("también baja a una meta menor, y un cuadro largo no se pasa de la meta", () => {
    expect(alturaEscalonada(2, 1, 0.5, 1, 0)).toBeLessThan(2);
    expect(alturaEscalonada(2, 1, 0.5, 1, 0)).toBeGreaterThan(1);
    expect(alturaEscalonada(0, 2, 1e6, 1, 0)).toBeCloseTo(2, 12);
  });
});

describe("vida de la escena", () => {
  it("el pulso queda entre 0 y 1 y cada turno va desfasado del anterior", () => {
    for (let t = 0; t < 10; t += 0.13) {
      for (let paso = 1; paso <= 6; paso++) {
        const p = pulso(t, paso);
        expect(p).toBeGreaterThanOrEqual(0);
        expect(p).toBeLessThanOrEqual(1);
      }
    }
    expect(pulso(0.7, 1)).not.toBeCloseTo(pulso(0.7, 2), 3);
  });

  it("el vaivén parte del encuadre inicial y nunca pasa de su amplitud", () => {
    expect(vaiven(0)).toBe(0);
    for (let t = 0; t < 120; t += 0.37) expect(Math.abs(vaiven(t))).toBeLessThanOrEqual(AMP_VAIVEN + 1e-12);
  });

  it("indiceMax elige la torre más alta, la primera si hay empate", () => {
    expect(indiceMax([0.1, 0.4, 0.2, 0.4])).toBe(1);
    expect(indiceMax([0.3])).toBe(0);
  });

  it("apagada: sin torre activa nada se apaga; con una, se apagan las demás", () => {
    expect(apagada(3, null)).toBe(false);
    expect(apagada(3, 3)).toBe(false);
    expect(apagada(2, 3)).toBe(true);
  });
});
