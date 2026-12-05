import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";

export const reducirMovimiento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Número que se desliza a su nuevo valor: el usuario ve cuánto cambió, no solo el resultado.
 * Con `desde`, la primera vez cuenta desde ahí (el Resumen cuenta desde 0 al abrir).
 */
export function useTween(valor: number, ms = 320, desde = valor) {
  const [v, setV] = useState(desde);
  const actual = useRef(desde);
  useEffect(() => {
    if (reducirMovimiento()) { actual.current = valor; setV(valor); return; }
    const desde = actual.current, t0 = performance.now();
    let id = 0;
    const paso = (t: number) => {
      const k = Math.min(1, (t - t0) / ms), x = desde + (valor - desde) * (1 - (1 - k) ** 3);
      actual.current = x;
      setV(x);
      if (k < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [valor, ms]);
  return v;
}

/** FLIP: cuando cambia el orden (`clave`), cada fila se desliza desde su puesto anterior. Filas con data-k. */
export function useFlip(ref: RefObject<HTMLElement | null>, clave: string) {
  const antes = useRef(new Map<string, number>());
  // biome-ignore lint/correctness/useExhaustiveDependencies: `clave` es el disparador: cambia cuando cambia el orden
  useLayoutEffect(() => {
    const filas = [...(ref.current?.children ?? [])] as HTMLElement[];
    const ahora = new Map(filas.map((f) => [f.dataset.k ?? "", f.offsetTop]));
    if (!reducirMovimiento()) {
      for (const f of filas) {
        const y0 = antes.current.get(f.dataset.k ?? "");
        const dy = y0 === undefined ? 0 : y0 - f.offsetTop;
        if (Math.abs(dy) > 1) {
          f.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }],
            { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)" });
        }
      }
    }
    antes.current = ahora;
  }, [ref, clave]);
}
