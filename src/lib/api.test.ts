import { describe, expect, it } from "vitest";
import { estadoServicio } from "./api";

describe("estadoServicio", () => {
  it("«activo» cuando el servicio responde ok", () => {
    expect(estadoServicio({ isPending: false, isError: false, data: { servicio: "ok" } })).toBe("activo");
  });

  it("«apagado» cuando la consulta falla (servicio apagado o inalcanzable)", () => {
    expect(estadoServicio({ isPending: false, isError: true, data: undefined })).toBe("apagado");
  });

  it("«comprobando» mientras no hay respuesta", () => {
    expect(estadoServicio({ isPending: true, isError: false, data: undefined })).toBe("comprobando");
  });

  it("«apagado» si responde pero no dice ok", () => {
    expect(estadoServicio({ isPending: false, isError: false, data: { servicio: "error" } })).toBe("apagado");
  });
});
