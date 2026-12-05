import { useState } from "react";
import { flushSync } from "react-dom";
import type { Foco } from "@/components/campana/foco";
import { Lista } from "@/components/campana/Lista";
import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { reducirMovimiento } from "@/lib/movimiento";
import { Bloques } from "./Bloques";
import { Matriz } from "./Matriz";
import { Panel } from "./Panel";
import "./decision.css";

/** Vista por defecto (2D): decidir a quién llamar. Es la que va a las diapositivas. */
export function Decision({ d, c }: { d: Datos; c: Campana }) {
  const [perfil, set] = useState<number | null>(null);
  const [abierto, abrir] = useState<number | null>(null);
  const [modo, setModo] = useState<"bloques" | "matriz">("bloques");
  // Clic en una celda: despliega su «por qué» en la lista y lleva hasta ahí
  const ir = (i: number) => {
    flushSync(() => abrir(i));
    const fila = document.getElementById(`fila-${i}`);
    fila?.scrollIntoView({ block: "center", behavior: reducirMovimiento() ? "auto" : "smooth" });
    const resalte = getComputedStyle(document.documentElement).getPropertyValue("--llamar-suave");
    fila?.animate([{ backgroundColor: resalte }, { backgroundColor: "transparent" }], { duration: 1200 });
  };
  const foco: Foco = { perfil, set, ir, abierto, abrir };
  return (
    <>
      <div className="tablero">
        <div className="mapa-caja" data-guia="matriz">
          <div className="selector-mapa" role="toolbar" aria-label="Forma del mapa">
            <button type="button" aria-pressed={modo === "bloques"} onClick={() => setModo("bloques")}>Bloques</button>
            <button type="button" aria-pressed={modo === "matriz"} onClick={() => setModo("matriz")}>Matriz</button>
          </div>
          {modo === "bloques" ? (
            <section className="figura" aria-labelledby="t-bloques">
              <p className="etiqueta">Mapa de la cartera</p>
              <h2 id="t-bloques" className="figura-titulo">Dónde están los clientes y cuáles tienen más probabilidad de tomar un crédito en octubre</h2>
              <Bloques d={d} c={c} foco={foco} />
            </section>
          ) : (
            <Matriz d={d} c={c} foco={foco} />
          )}
        </div>
        <Panel d={d} c={c} />
      </div>
      <Lista d={d} c={c} foco={foco} />
    </>
  );
}
