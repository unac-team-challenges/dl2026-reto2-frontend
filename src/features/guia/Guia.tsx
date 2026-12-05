import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { reducirMovimiento } from "@/lib/movimiento";
import type { Paso } from "./pasos";
import "./guia.css";

type Caja = { top: number; left: number; width: number; height: number };
const MARGEN = 8;

/** Guía paso a paso: resalta cada parte, se salta con Esc o «Saltar» y devuelve el foco al cerrar. */
export function Guia({ pasos, cerrar }: { pasos: Paso[]; cerrar: () => void }) {
  const [i, setI] = useState(0);
  const [caja, setCaja] = useState<Caja | null>(null);
  const siguiente = useRef<HTMLButtonElement>(null);
  const paso = pasos[i], ultimo = i === pasos.length - 1;

  useLayoutEffect(() => {
    // Resumen y Decidir quedan montadas aunque estén ocultas: se resalta la copia que se ve
    const el = paso.ancla ? [...document.querySelectorAll<HTMLElement>(`[data-guia="${paso.ancla}"]`)]
      .find((e) => e.getClientRects().length) : null;
    if (!el) { setCaja(null); return; }
    el.scrollIntoView({ block: innerWidth <= 560 ? "start" : "center", behavior: reducirMovimiento() ? "auto" : "smooth" });
    const medir = () => {
      const r = el.getBoundingClientRect();
      setCaja({ top: r.top - MARGEN, left: r.left - MARGEN, width: r.width + 2 * MARGEN, height: r.height + 2 * MARGEN });
    };
    // Mide durante el desplazamiento suave y luego solo ante resize/scroll: sin bucle permanente
    const fin = performance.now() + 900;
    let id = requestAnimationFrame(function bucle(t) { medir(); if (t < fin) id = requestAnimationFrame(bucle); });
    addEventListener("resize", medir);
    addEventListener("scroll", medir, true);
    return () => { cancelAnimationFrame(id); removeEventListener("resize", medir); removeEventListener("scroll", medir, true); };
  }, [paso.ancla]);

  useEffect(() => {
    const raiz = document.getElementById("raiz"), antes = document.activeElement as HTMLElement | null;
    raiz?.setAttribute("inert", "");
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") cerrar(); };
    addEventListener("keydown", tecla);
    return () => { raiz?.removeAttribute("inert"); removeEventListener("keydown", tecla); antes?.focus(); };
  }, [cerrar]);
  useEffect(() => siguiente.current?.focus(), []);

  // Debajo del resaltado si cabe; si no, encima; si el resaltado es muy alto, al pie de la ventana
  const abajo = caja && caja.top + caja.height + 220 < innerHeight;
  const tarjeta = caja
    ? { top: abajo ? caja.top + caja.height + 12 : Math.min(innerHeight - 12, Math.max(240, caja.top - 12)), left: Math.min(Math.max(12, caja.left), innerWidth - 372), transform: abajo ? undefined : "translateY(-100%)" }
    : undefined;
  return createPortal(
    <div className="guia" role="dialog" aria-modal="true" aria-labelledby="guia-t" aria-describedby="guia-x">
      <div className={`guia-foco${caja ? "" : " vacio"}`} style={caja ?? undefined} />
      <div className={`guia-tarjeta${caja ? "" : " guia-medio"}`} style={tarjeta} key={i}>
        <p className="guia-cuenta">{i + 1} de {pasos.length}</p>
        <h2 id="guia-t">{paso.titulo}</h2>
        <p id="guia-x" aria-live="polite">{paso.texto}</p>
        <div className="guia-botones">
          <button type="button" className="fantasma" onClick={cerrar}>Saltar</button>
          {i > 0 && <button type="button" onClick={() => setI(i - 1)}>Atrás</button>}
          <button type="button" ref={siguiente} className="primario" onClick={() => (ultimo ? cerrar() : setI(i + 1))}>
            {ultimo ? "Empezar" : "Siguiente"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
