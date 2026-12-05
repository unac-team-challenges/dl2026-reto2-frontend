import { describe, expect, it, vi } from "vitest";
import { hornearEstilos, PROPIEDADES } from "./png";

describe("hornearEstilos", () => {
  it("copia los estilos calculados de cada nodo al clon, en el mismo orden", () => {
    const nodo = () => ({ style: { setProperty: vi.fn() } });
    const raiz = (hijos: unknown[]) => ({ ...nodo(), querySelectorAll: () => hijos });
    const [h1, h2] = [nodo(), nodo()];
    const [c1, c2] = [nodo(), nodo()];
    const origen = raiz([{ id: "a" }, { id: "b" }]);
    const clon = raiz([c1, c2]);
    void h1; void h2;
    const valores: Record<string, Record<string, string>> = {
      a: { fill: "rgb(1, 2, 3)", "font-size": "12px" },
      b: { stroke: "rgb(9, 9, 9)", opacity: "0.5" },
    };
    const estiloDe = (el: Element) => ({
      getPropertyValue: (p: string) => valores[(el as unknown as { id?: string }).id ?? ""]?.[p] ?? "",
    });
    hornearEstilos(origen as unknown as Element, clon as unknown as Element, estiloDe);
    expect(c1.style.setProperty.mock.calls).toEqual([["fill", "rgb(1, 2, 3)"], ["font-size", "12px"]]);
    expect(c2.style.setProperty.mock.calls).toEqual([["stroke", "rgb(9, 9, 9)"], ["opacity", "0.5"]]);
    expect(clon.style.setProperty).not.toHaveBeenCalled(); // la raíz no tenía valores
  });

  it("cubre las propiedades que pide la exportación", () => {
    for (const p of ["fill", "stroke", "color", "font-family", "font-size", "font-weight", "opacity"]) {
      expect(PROPIEDADES).toContain(p);
    }
  });
});
