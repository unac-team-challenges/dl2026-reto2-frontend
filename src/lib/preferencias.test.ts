import { afterEach, describe, expect, it, vi } from "vitest";
import { leerGuiaVista } from "./preferencias";

const guardar = (v: Record<string, string>) =>
  vi.stubGlobal("localStorage", { getItem: (k: string) => v[k] ?? null });

describe("preferencias guardadas", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("leerGuiaVista es false si localStorage está bloqueado (modo privado)", () => {
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("bloqueado"); } });
    expect(leerGuiaVista()).toBe(false);
  });

  it("leerGuiaVista es true solo con el valor «1»", () => {
    guardar({ "guia-vista": "1" });
    expect(leerGuiaVista()).toBe(true);
    guardar({ "guia-vista": "si" });
    expect(leerGuiaVista()).toBe(false);
  });
});
