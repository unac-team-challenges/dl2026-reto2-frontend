import { describe, expect, it } from "vitest";
import { armarCsv, campo } from "./csv";

// Pruebas portadas de src-tauri/src/csv_pruebas.rs
const PERFILES = ["P01", "P02", "P03", "P04"];
const FORMA = [2, 1, 0.5, 0.25];
const CLIENTES = [10, 20, 30, 40];

describe("armarCsv", () => {
  it("ordena por tasa y parte el último", () => {
    const filas = armarCsv(PERFILES, FORMA, CLIENTES, 0.2, 1.0, 0.2).split("\n").filter(Boolean);
    expect(filas[0]).toBe("paso,perfil,parte,tasa,clientes_a_llamar");
    // media de la forma 0.65: tasa P01 = 0.2 · 2 / 0.65
    expect(filas[1]).toBe("1,P01,1.000000,0.615385,10");
    expect(filas[2]).toBe("2,P02,0.500000,0.307692,10");
    expect(filas[4]).toBe("4,P04,0.000000,0.076923,0");
    expect(filas).toHaveLength(5);
  });

  it("rechaza entradas malas con un Error y nunca devuelve NaN", () => {
    const malas: [string[], number[], number[], number][] = [
      [PERFILES, FORMA.slice(0, 3), CLIENTES, 0.2],
      [[], [], [], 0.2],
      [PERFILES, FORMA, CLIENTES, -0.1],
      [PERFILES, FORMA, CLIENTES, 1.5],
      [PERFILES, FORMA, CLIENTES, Number.NaN],
      [PERFILES, [1, -1, 1, 1], CLIENTES, 0.2],
      [PERFILES, FORMA, [0, 0, 0, 0], 0.2],
      [PERFILES, [0, 0, 0, 0], CLIENTES, 0.2],
    ];
    for (const [p, f, c, cap] of malas) {
      expect(() => armarCsv(p, f, c, 0.2, 1.0, cap)).toThrow(Error);
    }
  });
});

describe("campo", () => {
  it("escapa comas, comillas y fórmulas", () => {
    expect(campo("P01")).toBe("P01");
    expect(campo('a,"b"')).toBe('"a,""b"""');
    expect(campo("=1+1")).toBe("'=1+1");
  });
});
