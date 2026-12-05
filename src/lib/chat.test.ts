import { describe, expect, it } from "vitest";
import { type Enviar, preguntar, vaAlServicio } from "./chat";

const local = () => "respuesta local";
const ok: Enviar = async () => ({ data: { respuesta: "del servicio", fuente: "llm", intencion: "plan" } });

describe("preguntar", () => {
  it("usa la respuesta del servicio y su fuente", async () => {
    expect(await preguntar(ok, "¿a quién llamo?", { capacidad: 0.25 }, local)).toEqual({ texto: "del servicio", fuente: "llm" });
  });

  it("manda mensaje y controles en el cuerpo", async () => {
    let cuerpo: unknown;
    const espia: Enviar = async (b) => { cuerpo = b; return { data: { respuesta: "x", fuente: "plantilla", intencion: "ayuda" } }; };
    await preguntar(espia, "hola", { capacidad: 0.5, escenario: "envio-06" }, local);
    expect(cuerpo).toEqual({ mensaje: "hola", controles: { capacidad: 0.5, escenario: "envio-06" } });
  });

  it("cae a la respuesta local si la red falla", async () => {
    const caido: Enviar = async () => { throw new TypeError("Failed to fetch"); };
    expect(await preguntar(caido, "x", {}, local)).toEqual({ texto: "respuesta local", fuente: "local" });
  });

  it("cae a la respuesta local si el servicio responde con error (503, 422)", async () => {
    const error: Enviar = async () => ({ error: { detail: "datos no cargados" } });
    expect(await preguntar(error, "x", {}, local)).toEqual({ texto: "respuesta local", fuente: "local" });
  });

  it("cae a la respuesta local si la respuesta no trae texto", async () => {
    const raro: Enviar = async () => ({ data: { respuesta: "", fuente: "llm", intencion: "plan" } });
    expect(await preguntar(raro, "x", {}, local)).toEqual({ texto: "respuesta local", fuente: "local" });
  });
});

describe("vaAlServicio", () => {
  it("una pregunta fija con un escenario conocido va al servicio", () => {
    expect(vaAlServicio(true, "envio-06")).toBe(true);
  });

  it("una pregunta fija con ajustes propios se responde en la app: el servicio usaría otro escenario", () => {
    expect(vaAlServicio(true, undefined)).toBe(false);
  });

  it("el texto libre siempre va al servicio", () => {
    expect(vaAlServicio(false, undefined)).toBe(true);
  });
});
