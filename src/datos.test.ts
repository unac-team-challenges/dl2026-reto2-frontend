import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validarDatos } from "./datos";

const RUTA = "public/datos.json";

describe("validarDatos", () => {
  it("rechaza algo que no es un objeto, en español", () => {
    expect(() => validarDatos(null)).toThrow(/datos\.json/);
  });

  it("avisa la versión cuando no es la 1", () => {
    expect(() => validarDatos({ version: 2 })).toThrow("datos.json versión 2; se esperaba 1");
  });

  it("nombra el campo que falta", () => {
    expect(() => validarDatos({ version: 1 })).toThrow(/perfiles/);
  });

  it.skipIf(!existsSync(RUTA))("acepta el datos.json real e ignora campos extra", () => {
    const real = JSON.parse(readFileSync(RUTA, "utf8"));
    expect(validarDatos({ ...real, campo_nuevo: 1 }).version).toBe(1);
  });
});
