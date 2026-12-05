import { useState } from "react";
import { flushSync } from "react-dom";
import type { Foco } from "@/components/campana/foco";
import { Lista } from "@/components/campana/Lista";
import type { Campana } from "@/hooks/campana";
import type { Datos } from "@/lib/datos";
import { reducirMovimiento } from "@/lib/movimiento";
import { Matriz } from "./Matriz";
import { Panel } from "./Panel";
import "./decision.css";

/** Vista por defecto (2D): decidir a quién llamar. Es la que va a las diapositivas. */
export function Decision({ d, c }: { d: Datos; c: Campana }) {
  const [perfil, set] = useState<number | null>(null);
  const [abierto, abrir] = useState<number | null>(null);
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
        <Matriz d={d} c={c} foco={foco} />
        <Panel d={d} c={c} />
      </div>
      <Lista d={d} c={c} foco={foco} />
    </>
  );
}
