import { beforeEach, describe, expect, it, vi } from "vitest";
import { useEstado } from "./estado";

const e = () => useEstado.getState();

describe("estado", () => {
  beforeEach(() => useEstado.setState(useEstado.getInitialState()));

  it("arranca con capacidad 0.25, guía cerrada y 3D sin visitar", () => {
    expect(e().capacidad).toBe(0.25);
    expect(e().guiaAbierta).toBe(false);
    expect(e().con3D).toBe(false);
  });

  it("setCapacidad cambia la capacidad", () => {
    e().setCapacidad(0.5);
    expect(e().capacidad).toBe(0.5);
  });

  it("iniciar fija el escenario con una sola notificación y es idempotente", () => {
    const fn = vi.fn();
    const baja = useEstado.subscribe(fn);
    e().iniciar({ forma: "f19", nivel: 0.2, gamma: 1 });
    expect(fn).toHaveBeenCalledTimes(1);
    const una = e();
    e().iniciar({ forma: "f19", nivel: 0.2, gamma: 1 });
    baja();
    expect(una).toMatchObject({ forma: "f19", nivel: 0.2, gamma: 1 });
    expect(e()).toEqual(una);
  });

  it("elegir cambia forma, nivel y gamma con una sola notificación", () => {
    const fn = vi.fn();
    const baja = useEstado.subscribe(fn);
    e().elegir({ forma: "f07", nivel: 0.25, gamma: 0.9 });
    baja();
    expect(fn).toHaveBeenCalledTimes(1);
    expect({ forma: e().forma, nivel: e().nivel, gamma: e().gamma }).toEqual({ forma: "f07", nivel: 0.25, gamma: 0.9 });
  });

  it("setNivel y setGamma cambian solo su campo", () => {
    e().iniciar({ forma: "f19", nivel: 0.2, gamma: 1 });
    e().setNivel(0.18);
    expect(e().gamma).toBe(1);
    e().setGamma(1.1);
    expect({ forma: e().forma, nivel: e().nivel, gamma: e().gamma }).toEqual({ forma: "f19", nivel: 0.18, gamma: 1.1 });
  });

  it("abrirGuia y cerrarGuia alternan guiaAbierta", () => {
    e().abrirGuia();
    expect(e().guiaAbierta).toBe(true);
    e().cerrarGuia();
    expect(e().guiaAbierta).toBe(false);
  });

  it("marcar3D deja con3D en true y no vuelve a false", () => {
    e().marcar3D();
    e().marcar3D();
    expect(e().con3D).toBe(true);
  });
});
